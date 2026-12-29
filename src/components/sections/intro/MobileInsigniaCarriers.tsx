'use client';

import {
    useEffect,
    useMemo,
    useRef,
} from 'react';

import {
    useFrame,
    useThree,
} from '@react-three/fiber';

import type { MotionValue } from 'motion/react';

import * as THREE from 'three';

import type {
    CopperInsigniaGeometry,
} from '../hero/hero-copper-insignia';


const UNIT = 0.01;

const PLATE_DEPTH = 0.10;
const BEVEL = 0.025;

const FACE_Z =
    PLATE_DEPTH / 2 + BEVEL;


/* ============================================================
   APPROVED PROFESSIONAL INTERESTS
   ============================================================ */

const CONTENT = [
    {
        eyebrow: 'ENGINEERING INTERESTS',
        title: 'Software & Systems',

        lines: [
            'Full-stack Development ·',
            'Software Architecture · AI & ML',
        ],

        metal: '#B8A38A',
        ink: '#302821',
        highlight: '#57483A',
    },

    {
        eyebrow: 'CREATIVE INTERESTS',
        title: 'Design & Interaction',

        lines: [
            'Digital Experiences ·',
            'Creative Development · Interface Design',
        ],

        metal: '#645047',
        ink: '#F3E7D5',
        highlight: '#D8C4AC',
    },
] as const;


/* ============================================================
   FIXED SCRAMBLED LETTER DISTRIBUTION

   Every number identifies one original physical letter.

   SOFTWARE: 0–7
   ENGINEER: 8–15

   No duplicated or missing letters.
   ============================================================ */

const RACKS = [
    [8, 4, 13, 1, 10, 7, 14, 2],
    [6, 12, 0, 9, 5, 15, 3, 11],
] as const;

const RELEASE_ORDER = [
    10, 4, 13, 1,
    9, 6, 15, 2,
    12, 0, 8, 5,
    14, 3, 11, 7,
] as const;


/* ============================================================
   SHARED MECHANICAL TIMELINE
   ============================================================ */

const ENTRY_STARTS = [
    0.10,
    0.18,
] as const;

const RELEASE_START = 0.692;

const RELEASE_STAGGER = 0.0078;

const RELEASE_DURATION = 0.058;

const phase = (
    p: number,
    start: number,
    end: number,
) =>
    THREE.MathUtils.smoothstep(
        p,
        start,
        end,
    );

const mix = THREE.MathUtils.lerp;


type Letter =
    CopperInsigniaGeometry['letters'][number];

type RackSlot = {
    letterIndex: number;
    card: number;

    x: number;
    y: number;
    z: number;

    hookX: number;
    hookY: number;

    hookReach: number;
};

type CarrierLayout = {
    width: number;
    height: number;

    x: number;
    z: number;

    centers: number[];

    poleY: number;
    poleHeight: number;

    slots: RackSlot[];
    entryDrop?: number;
};


/* ============================================================
   PRECISE LETTER DIMENSIONS

   Use the actual manufactured geometries.

   This avoids resizing the letters simply to make
   them fit on the carrier plates.
   ============================================================ */

function measureLetter(letter: Letter) {
    letter.body.computeBoundingBox();

    const box =
        letter.body.boundingBox!;

    const width =
        box.max.x - box.min.x;

    const height =
        box.max.y - box.min.y;


    /*
     * Find an actual upper contour point for the hook.
     * A hook must meet the letter, not an arbitrary
     * point in the empty middle of its bounding box.
     */

    const position =
        letter.body.getAttribute('position');

    let anchorX = 0;

    let closest = Infinity;

    const tolerance =
        Math.max(0.008, height * 0.025);

    for (let i = 0; i < position.count; i++) {
        const y = position.getY(i);

        if (y < box.max.y - tolerance) {
            continue;
        }

        const x = position.getX(i);

        if (Math.abs(x) < closest) {
            closest = Math.abs(x);

            anchorX = x;
        }
    }

    return {
        width,
        height,

        top: box.max.y,

        anchorX,
    };
}


/* ============================================================
   CARRIER ARCHITECTURE

   Coordinate system is identical to the third
   physical alloy sheet.
   ============================================================ */

export function createCarrierLayout(
    geometry: CopperInsigniaGeometry,

    viewportWidth: number,
    viewportHeight: number,
): CarrierLayout {
    const dimensions =
        geometry.letters.map(measureLetter);

    const tallest = Math.max(
        ...dimensions.map(item => item.height),
    );

    const widestRack = Math.max(
        ...RACKS.map(rack =>
            rack.reduce<number>(
    (total, index) =>
        total + dimensions[index].width,
    0,
),
        ),
    );


    const width = Math.max(
        widestRack + 0.66,

        Math.min(
            viewportWidth * 0.38 * UNIT,
            viewportHeight * 0.82 * UNIT,
            6.4,
        ),
    );

    const height = Math.max(
        viewportHeight * 0.155 * UNIT,
        tallest + 0.28,
    );

    const gap = Math.max(
        0.14,
        viewportHeight * 0.018 * UNIT,
    );


    /*
     * The plates remain below the completed
     * signature and optical artifact.
     */

    const top = Math.min(
        viewportHeight * 0.52,

        viewportHeight
            - (height * 2 + gap) / UNIT
            - viewportHeight * 0.035,
    );

    const centers = [
        (
            viewportHeight * 0.72
            - top
        ) * UNIT - height / 2,

        (
            viewportHeight * 0.72
            - top
        ) * UNIT - height * 1.5 - gap,
    ];


    /*
     * The vertical spine is centred behind the plates.
     *
     * A left-edge hinge would swing the entire plate
     * outside the viewport during a full revolution.
     */

    const x =
        (
            viewportWidth * 0.255
            - viewportWidth * 0.78
        ) * UNIT;

    const z = 0.13;

    const slots: RackSlot[] = [];


    RACKS.forEach((rack, card) => {
        const occupied = rack.reduce<number>(
    (total, index) =>
        total + dimensions[index].width,
    0,
);

        const spacing =
            (width - occupied) / (rack.length + 1);

        let cursor =
            -width / 2 + spacing;

        const topOfLetter =
            height / 2 - 0.22;

        for (const letterIndex of rack) {
            const letter =
                geometry.letters[letterIndex];

            const measured =
                dimensions[letterIndex];

            const slotX =
                cursor + measured.width / 2;

            const slotY =
                topOfLetter - measured.top;

            /*
             * Rear-facing inserts retain their
             * manufactured depth.
             */

            const slotZ =
                -FACE_Z
                - letter.depth * UNIT
                - 0.018;

            slots[letterIndex] = {
                letterIndex,
                card,

                x: -slotX,
                y: slotY,
                z: slotZ,

                hookX:
                    -slotX
                    - measured.anchorX,

                hookY:
                    topOfLetter,

                hookReach:
                    Math.abs(slotZ)
                    - FACE_Z
                    + 0.045,
            };

            cursor +=
                measured.width + spacing;
        }
    });


    return {
        width,
        height,

        x,
        z,

        centers,

        poleY:
            (centers[0] + centers[1]) / 2,

        poleHeight:
            height * 2 + gap + 0.24,

        slots,
    };
}


/* ============================================================
   PHYSICAL POLE ROTATION

   Entry -> front-facing information
   -> half revolution -> rear discovery
   -> letter release -> completed revolution
   ============================================================ */

export function getCarrierPose(
    layout: CarrierLayout,

    card: number,

    progress: number,
) {
    const entryStart =
        ENTRY_STARTS[card];

    const entry = phase(
        progress,
        entryStart,
        entryStart + 0.22,
    );

    const firstHalf = phase(
        progress,
        0.605 + card * 0.004,
        0.670 + card * 0.004,
    );

    const secondHalf = phase(
        progress,
        0.826 + card * 0.004,
        0.880 + card * 0.004,
    );

    const angle =
        Math.PI * firstHalf
        + Math.PI * secondHalf;

    return {
        x: layout.x,

        y:
            layout.centers[card]
            - (layout.entryDrop ?? 8) * (1 - entry),

        z:
            layout.z,

        angle,

        visible:
            progress > entryStart,
    };
}


function getReleaseStart(index: number) {
    const rank =
        RELEASE_ORDER.indexOf(
            index as (typeof RELEASE_ORDER)[number],
        );

    return (
        RELEASE_START
        + Math.max(0, rank) * RELEASE_STAGGER
    );
}


/* ============================================================
   TRUE ATTACHMENT TO THE REAR CARRIER

   The letter consumes exactly the same rotational
   transformation as its parent physical plaque.
   ============================================================ */

function getMountedLetterPose(
    layout: CarrierLayout,

    slot: RackSlot,

    progress: number,
) {
    const carrier =
        getCarrierPose(
            layout,
            slot.card,
            progress,
        );

    const axis =
        new THREE.Vector3(0, 1, 0);

    const position =
        new THREE.Vector3(
            slot.x,
            slot.y,
            slot.z,
        )
        .applyAxisAngle(
            axis,
            carrier.angle,
        )
        .add(
            new THREE.Vector3(
                carrier.x,
                carrier.y,
                carrier.z,
            ),
        );

    const quaternion =
        new THREE.Quaternion()
            .setFromAxisAngle(
                axis,

                carrier.angle + Math.PI,
            );

    return {
        position,
        quaternion,

        visible: carrier.visible,
    };
}


/* ============================================================
   INDIVIDUAL LETTER TRANSPORTATION

   01. Remain mounted.
   02. Clear the retaining hook.
   03. Travel to the corresponding engraving.
   04. Align with the surface.
   05. Insert straight into the cavity.
   ============================================================ */

export function getTransportedLetterPose(
    letter: Letter,

    letterIndex: number,

    layout: CarrierLayout,

    progress: number,
) {
    const slot =
        layout.slots[letterIndex];

    const start =
        getReleaseStart(letterIndex);

    if (progress <= start) {
        return getMountedLetterPose(
            layout,
            slot,
            progress,
        );
    }


    /*
     * Freeze the departure pose at the precise
     * instant this particular insert is released.
     */

    const source =
        getMountedLetterPose(
            layout,
            slot,
            start,
        );

    const t = THREE.MathUtils.clamp(
        (progress - start)
            / RELEASE_DURATION,
        0,
        1,
    );


    /* Move towards the viewer to clear the plate. */

    const forward =
        new THREE.Vector3(0, 0, 1)
            .applyQuaternion(source.quaternion);

    const lifted =
        source.position.clone()
            .addScaledVector(forward, 0.30);

    lifted.y += 0.045;


    /* Exact destination in the original copper geometry. */

    const destination =
        new THREE.Vector3(
            letter.pivot[0],
            letter.pivot[1],
            0,
        );

    const alignmentDepth =
        Math.max(
            0.12,
            (letter.depth + 2) * UNIT,
        );

    const aligned =
        destination.clone();

    aligned.z = alignmentDepth;


    /*
     * Phase 01 — disengage from the rear hook.
     */

    if (t <= 0.17) {
        const release =
            phase(t, 0, 0.17);

        return {
            visible: true,

            position:
                source.position.clone().lerp(
                    lifted,
                    release,
                ),

            quaternion:
                source.quaternion.clone(),
        };
    }


    /*
     * Phase 02 — individual spatial journey.
     *
     * Vary each route deterministically, rather than
     * sending sixteen letters along the same line.
     */

    if (t <= 0.80) {
        const travel =
            phase(t, 0.17, 0.80);

        const arc =
            Math.sin(Math.PI * travel);

        const rank =
            RELEASE_ORDER.indexOf(
                letterIndex as (
                    typeof RELEASE_ORDER
                )[number],
            );

        const lane =
            (rank % 5 - 2) * 0.09;

        const position =
            lifted.clone().lerp(
                aligned,
                travel,
            );

        position.y += arc * lane;

        position.z +=
            arc * (
                0.24
                + (rank % 3) * 0.05
            );

        const quaternion =
            source.quaternion.clone()
                .slerp(
                    new THREE.Quaternion(),
                    travel,
                )
                .multiply(
                    new THREE.Quaternion()
                        .setFromEuler(
                            new THREE.Euler(
                                -arc * 0.12,

                                arc * (
                                    rank % 2 === 0
                                        ? 0.24
                                        : -0.24
                                ),

                                arc * lane,
                            ),
                        ),
                );

        return {
            visible: true,
            position,
            quaternion,
        };
    }


    /*
     * Phase 03 — precision insertion.
     *
     * Orientation and XY are already aligned.
     * Only the depth changes.
     */

    const insertion =
        phase(t, 0.80, 1);

    return {
        visible: true,

        position:
            aligned.clone().lerp(
                destination,
                insertion,
            ),

        quaternion:
            new THREE.Quaternion(),
    };
}


/* ============================================================
   MACHINED PLAQUE PROFILE
   ============================================================ */

function roundedRectangle(
    width: number,
    height: number,
    radius: number,
) {
    const x = -width / 2;
    const y = -height / 2;

    const shape = new THREE.Shape();

    shape.moveTo(x + radius, y);

    shape.lineTo(x + width - radius, y);

    shape.quadraticCurveTo(
        x + width,
        y,
        x + width,
        y + radius,
    );

    shape.lineTo(
        x + width,
        y + height - radius,
    );

    shape.quadraticCurveTo(
        x + width,
        y + height,
        x + width - radius,
        y + height,
    );

    shape.lineTo(
        x + radius,
        y + height,
    );

    shape.quadraticCurveTo(
        x,
        y + height,
        x,
        y + height - radius,
    );

    shape.lineTo(
        x,
        y + radius,
    );

    shape.quadraticCurveTo(
        x,
        y,
        x + radius,
        y,
    );

    shape.closePath();

    return shape;
}


/* ============================================================
   CRISP FRONT-FACE TYPOGRAPHY

   Generated at runtime using our existing local fonts.

   The texture contains only information lettering.
   The carrier itself is genuine metallic geometry.
   ============================================================ */

function createLabelTexture(
    width: number,
    height: number,
) {
    const canvas =
        document.createElement('canvas');

    const ratio = Math.min(
        3,

        2048 / Math.max(width, height),
    );

    canvas.width =
        Math.ceil(width * ratio);

    canvas.height =
        Math.ceil(height * ratio);

    const texture =
        new THREE.CanvasTexture(canvas);

    texture.colorSpace =
        THREE.SRGBColorSpace;

    texture.anisotropy = 8;

    return texture;
}


function drawLabel(
    texture: THREE.CanvasTexture,

    card: number,

    width: number,

    height: number,
) {
    const definition =
        CONTENT[card];

    const canvas =
        texture.image as HTMLCanvasElement;

const context =
    canvas.getContext('2d');

if (!context) return;

const ctx: CanvasRenderingContext2D =
    context;

    ctx.setTransform(
        canvas.width / width,
        0,
        0,
        canvas.height / height,
        0,
        0,
    );

    ctx.clearRect(
        0, 0, width, height,
    );

    ctx.textBaseline = 'middle';

    const padding =
        Math.max(18, width * 0.065);

    const available =
        width - padding * 2;


    function line(
        value: string,
        y: number,
        initialSize: number,
        family: string,
        color: string,
        weight = 400,
    ) {
        let size = initialSize;

        ctx.font =
            `${weight} ${size}px ${family}`;

        while (
            ctx.measureText(value).width
                > available
            && size > 9
        ) {
            size -= 0.5;

            ctx.font =
                `${weight} ${size}px ${family}`;
        }

        ctx.fillStyle = color;

        ctx.fillText(
            value,
            padding,
            y,
        );
    }


    const labelSize =
        Math.min(12, height * 0.105);

    const titleSize =
        Math.min(28, height * 0.24);

    const descriptionSize =
        Math.min(14, height * 0.115);


    line(
        definition.eyebrow,

        height * 0.18,

        labelSize,

        '"Pogonia", Arial, sans-serif',

        definition.highlight,

        600,
    );

    line(
        definition.title,

        height * 0.44,

        titleSize,

        '"Belyga", Georgia, serif',

        definition.ink,
    );

    line(
        definition.lines[0],

        height * 0.70,

        descriptionSize,

        '"Pogonia", Arial, sans-serif',

        definition.ink,
    );

    line(
        definition.lines[1],

        height * 0.86,

        descriptionSize,

        '"Pogonia", Arial, sans-serif',

        definition.ink,
    );

    texture.needsUpdate = true;
}


/* ============================================================
   REAR RETAINING HOOK

   A small physical bent-metal attachment,
   not an image or an ornamental line.
   ============================================================ */

function createHookCurve(reach: number) {
    return new THREE.CatmullRomCurve3(
        [
            new THREE.Vector3(
                0, 0.10, 0,
            ),

            new THREE.Vector3(
                0, 0.065, -reach * 0.35,
            ),

            new THREE.Vector3(
                0, 0.035, -reach,
            ),

            new THREE.Vector3(
                0, -0.025, -reach,
            ),

            new THREE.Vector3(
                0, -0.035, -reach + 0.018,
            ),
        ],
    );
}


/* ============================================================
   COMPLETE THREE.JS CARRIER ASSEMBLY
   ============================================================ */

export function InsigniaCarriers({
    layout,

    progress,

    brushing,

}: {
    layout: CarrierLayout;

    progress: MotionValue<number>;

    brushing: THREE.Texture | null;
}) {
    const { invalidate } = useThree();

    const cards = useRef<
        (THREE.Group | null)[]
    >([]);

    const hooks = useRef<
        (THREE.Group | null)[]
    >([]);

    const pole =
        useRef<THREE.Group>(null);


    const plateShape = useMemo(
        () =>
            roundedRectangle(
                layout.width - BEVEL * 2,

                layout.height - BEVEL * 2,

                0.055,
            ),

        [layout.width, layout.height],
    );


    const extrusion = useMemo(
        () => ({
            depth: PLATE_DEPTH,

            bevelEnabled: true,

            bevelThickness: BEVEL,

            bevelSize: BEVEL,

            bevelSegments: 3,

            steps: 1,

            curveSegments: 10,
        }),

        [],
    );


    const labelWidth =
        (layout.width - 0.05) / UNIT;

    const labelHeight =
        (layout.height - 0.05) / UNIT;

    const textures = useMemo(
        () =>
            CONTENT.map((_, index) => {
                const texture =
                    createLabelTexture(
                        labelWidth,
                        labelHeight,
                    );

                drawLabel(
                    texture,
                    index,
                    labelWidth,
                    labelHeight,
                );

                return texture;
            }),

        [labelWidth, labelHeight],
    );


    useEffect(() => {
        let disposed = false;

        const redraw = () => {
            if (disposed) return;

            textures.forEach(
                (texture, index) => {
                    drawLabel(
                        texture,
                        index,
                        labelWidth,
                        labelHeight,
                    );
                },
            );

            invalidate();
        };

        redraw();

        Promise.allSettled([
            document.fonts.load(
                '24px Belyga',
            ),

            document.fonts.load(
                '14px Pogonia',
            ),
        ]).then(redraw);

        return () => {
            disposed = true;

            textures.forEach(
                texture => texture.dispose(),
            );
        };
    }, [
        textures,
        labelWidth,
        labelHeight,
        invalidate,
    ]);


    const hookCurves = useMemo(
        () =>
            layout.slots.map(
                slot =>
                    createHookCurve(
                        slot.hookReach,
                    ),
            ),

        [layout],
    );


    useFrame(() => {
        const p = progress.get();

        if (pole.current) {
            const extension =
                phase(p, 0.40, 0.48);

            pole.current.visible =
                extension > 0.001;

            pole.current.scale.y =
                Math.max(0.001, extension);
        }

        cards.current.forEach(
            (group, index) => {
                if (!group) return;

                const pose =
                    getCarrierPose(
                        layout,
                        index,
                        p,
                    );

                group.visible =
                    pose.visible;

                group.position.set(
                    pose.x,
                    pose.y,
                    pose.z,
                );

                group.rotation.y =
                    pose.angle;
            },
        );

        layout.slots.forEach(slot => {
            const hook =
                hooks.current[slot.letterIndex];

            if (!hook) return;

            const start =
                getReleaseStart(
                    slot.letterIndex,
                );

            const unlock =
                phase(
                    p,
                    start - 0.004,
                    start + 0.010,
                );

            hook.rotation.x =
                unlock * 0.55;
        });
    });


    return (
        <group>

            {/* ================================================
                SOLID VERTICAL MECHANICAL SPINE
                ================================================ */}

            <group
                ref={pole}
                position={[
                    layout.x,
                    layout.poleY,
                    layout.z,
                ]}
                visible={false}
            >
                <mesh>
                    <cylinderGeometry
                        args={[
                            0.048,
                            0.048,

                            layout.poleHeight,

                            32,
                        ]}
                    />

                    <meshPhysicalMaterial
                        color="#9E8870"
                        metalness={1}
                        roughness={0.23}
                        envMapIntensity={1.4}
                    />
                </mesh>

                {[-1, 1].map(side => (
                    <mesh
                        key={side}
                        position={[
                            0,

                            side
                            * layout.poleHeight
                            / 2,

                            0,
                        ]}
                    >
                        <cylinderGeometry
                            args={[
                                0.076,
                                0.076,
                                0.08,
                                32,
                            ]}
                        />

                        <meshPhysicalMaterial
                            color="#D3BEA2"
                            metalness={1}
                            roughness={0.17}
                        />
                    </mesh>
                ))}
            </group>


            {/* ================================================
                TWO INDEPENDENT MACHINED PLAQUES
                ================================================ */}

            {CONTENT.map((card, index) => (
                <group
                    key={card.title}

                    ref={node => {
                        cards.current[index] = node;
                    }}

                    visible={false}
                >
                    {/* Main solid metal body */}

                    <mesh
                        position={[
                            0,
                            0,

                            -PLATE_DEPTH / 2,
                        ]}
                    >
                        <extrudeGeometry
                            args={[
                                plateShape,
                                extrusion,
                            ]}
                        />

                        <meshPhysicalMaterial
                            attach="material-0"

                            color={card.metal}

                            metalness={0.96}

                            roughness={0.34}

                            normalMap={brushing}

                            normalScale={
                                new THREE.Vector2(
                                    0.13,
                                    0.13,
                                )
                            }

                            anisotropy={0.35}

                            envMapIntensity={0.95}
                        />

                        <meshPhysicalMaterial
                            attach="material-1"

                            color="#C9BBA9"

                            metalness={1}

                            roughness={0.19}

                            envMapIntensity={1.4}
                        />
                    </mesh>


                    {/* Front editorial lettering */}

                    <mesh
                        position={[
                            0,
                            0,
                            FACE_Z + 0.004,
                        ]}

                        renderOrder={40}
                    >
                        <planeGeometry
                            args={[
                                layout.width - 0.05,
                                layout.height - 0.05,
                            ]}
                        />

                        <meshBasicMaterial
                            map={textures[index]}
                            transparent
                            depthWrite={false}
                            toneMapped={false}
                        />
                    </mesh>


                    {/* Upper and lower spindle bearings */}

                    {[-1, 1].map(side => (
                        <mesh
                            key={side}

                            position={[
                                0,

                                side * (
                                    layout.height / 2
                                    + 0.022
                                ),

                                0,
                            ]}
                        >
                            <cylinderGeometry
                                args={[
                                    0.09,
                                    0.09,
                                    0.055,
                                    32,
                                ]}
                            />

                            <meshPhysicalMaterial
                                color="#B4A18A"
                                metalness={1}
                                roughness={0.20}
                            />
                        </mesh>
                    ))}


                    {/* Rear retaining rail */}

                    <mesh
                        position={[
                            0,

                            layout.height / 2
                            - 0.12,

                            -FACE_Z - 0.025,
                        ]}

                        rotation={[
                            0,
                            0,

                            Math.PI / 2,
                        ]}
                    >
                        <cylinderGeometry
                            args={[
                                0.024,
                                0.024,

                                layout.width - 0.18,

                                20,
                            ]}
                        />

                        <meshPhysicalMaterial
                            color="#D1C7B8"
                            metalness={1}
                            roughness={0.22}
                        />
                    </mesh>


                    {/* Individual letter retaining hooks */}

                    {layout.slots
                        .filter(
                            slot => slot.card === index,
                        )
                        .map(slot => (
                            <group
                                key={slot.letterIndex}

                                ref={node => {
                                    hooks.current[
                                        slot.letterIndex
                                    ] = node;
                                }}

                                position={[
                                    slot.hookX,

                                    slot.hookY,

                                    -FACE_Z - 0.012,
                                ]}
                            >
                                <mesh>
                                    <tubeGeometry
                                        args={[
                                            hookCurves[
                                                slot.letterIndex
                                            ],

                                            20,
                                            0.012,
                                            10,

                                            false,
                                        ]}
                                    />

                                    <meshPhysicalMaterial
                                        color="#E0D8CC"

                                        metalness={1}

                                        roughness={0.18}

                                        envMapIntensity={1.3}
                                    />
                                </mesh>
                            </group>
                        ))}
                </group>
            ))}

        </group>
    );
}