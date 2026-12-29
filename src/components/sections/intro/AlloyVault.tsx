'use client';

import {
    useEffect,
    useMemo,
} from 'react';

import {
    Canvas,
    useThree,
} from '@react-three/fiber';

import {
    OrbitControls,
    ContactShadows,
} from '@react-three/drei';

import * as THREE from 'three';

import {
    engravePortfolioLid,
} from './vault-portfolio-engraving';

import {
    AlloyPen,
} from '@/components/sections/hero/HeroAlloyPen';

/* =========================================================
   AETHER & ALLOY
   AETHER COCOON

   Continuous sculptural surfaces.
   Hollow articulated alloy shells.
   Precision mechanical interior.
   ========================================================= */

type Vec3 = [number, number, number];

export type AlloyVaultProps = {
    progress?: number;
    shellColor?: string;
    metalColor?: string;
    accentColor?: string;
    interiorColor?: string;
    roughness?: number;
    showPen?: boolean;
};

type PreviewProps = AlloyVaultProps & {
    interactive?: boolean;
    resetKey?: number;
    rotation?: Vec3;
};

const LENGTH = 10.6;
const HALF_LENGTH = LENGTH / 2;
const AXIS_Y = 1.68;

const DEFAULT_SHELL = '#625C61';
const DEFAULT_METAL = '#A39A98';
const DEFAULT_ACCENT = '#B17B5D';
const DEFAULT_INTERIOR = '#35232E';

const TAU = Math.PI * 2;

/* =========================================================
   DETERMINISTIC MECHANICAL TIMELINE
   ========================================================= */

function clamp(n: number) {
    return Math.max(0, Math.min(1, n));
}

function smooth(n: number) {
    const t = clamp(n);

    return t * t * t *
        (t * (t * 6 - 15) + 10);
}

function phase(
    p: number,
    start: number,
    end: number,
) {
    return smooth(
        (p - start) /
        Math.max(0.0001, end - start),
    );
}

export function getVaultPose(progress: number) {
    const p = clamp(progress);

    return {
        press:
            phase(p, 0.03, 0.12) *
            (1 - phase(p, 0.16, 0.25)),

        power: phase(p, 0.09, 0.23),

        unlock: phase(p, 0.18, 0.33),

        panelLift: phase(p, 0.30, 0.44),

        panelSlide: phase(p, 0.39, 0.68),

        cradleLift: phase(p, 0.68, 0.81),

penLift: phase(p, 0.79, 0.94),

penRotation: phase(p, 0.85, 1),

penTilt: phase(p, 0.82, 0.96),
    };
}

/* =========================================================
   CONTROLLED STUDIO REFLECTION ENVIRONMENT
   ========================================================= */

export function CocoonEnvironment() {
    const {
        scene,
        gl,
        invalidate,
    } = useThree();

    useEffect(() => {
        const canvas =
            document.createElement('canvas');

        canvas.width = 2048;
        canvas.height = 1024;

        const ctx = canvas.getContext('2d');

        if (!ctx) return;

        const background =
            ctx.createLinearGradient(
                0, 0, 0, 1024,
            );

        background.addColorStop(0, '#77706D');
        background.addColorStop(0.30, '#494448');
        background.addColorStop(0.62, '#252327');
        background.addColorStop(1, '#171416');

        ctx.fillStyle = background;

        ctx.fillRect(
            0, 0, 2048, 1024,
        );

        function softbox(
            x: number,
            y: number,
            w: number,
            h: number,
            color: string,
            blur = 30,
        ) {
            if (!ctx) return;

            ctx.save();

            ctx.shadowColor = color;
            ctx.shadowBlur = blur;

            ctx.fillStyle = color;

            ctx.fillRect(x, y, w, h);

            ctx.restore();
        }

// ====================================================
// AETHER & ALLOY — PRECISION REFLECTION STUDIO
// ====================================================

// Large soft photographic reflection.

softbox(
    100, 65, 370, 790,
    '#E8DDD2', 65,
);

// Secondary graduated titanium reflection.

softbox(
    510, 130, 155, 690,
    '#B9B6BE', 45,
);

// Jewellery-grade narrow edge highlight.

softbox(
    720, 90, 22, 800,
    '#FFF2E4', 12,
);

// Warm reflected alloy.

softbox(
    820, 240, 120, 520,
    '#C0A28E', 35,
);

// Cool metallic separation.

softbox(
    1080, 70, 330, 780,
    '#D5DDE8', 60,
);

// Narrow contrasting studio strip.

softbox(
    1460, 110, 28, 740,
    '#F2ECE4', 10,
);

// Broad warm secondary reflection.

softbox(
    1580, 150, 290, 650,
    '#BCA79B', 55,
);

// Fine silhouette highlight.

softbox(
    1950, 80, 18, 810,
    '#F4E4D5', 8,
);

        const texture =
            new THREE.CanvasTexture(canvas);

        texture.colorSpace =
            THREE.SRGBColorSpace;

        texture.mapping =
            THREE.EquirectangularReflectionMapping;

        const pmrem =
            new THREE.PMREMGenerator(gl);

        const environment =
            pmrem.fromEquirectangular(texture);

        const previous = scene.environment;

        scene.environment =
            environment.texture;

        invalidate();

        texture.dispose();
        pmrem.dispose();

        return () => {
            if (
                scene.environment ===
                environment.texture
            ) {
                scene.environment = previous;
            }

            environment.dispose();
        };
    }, [scene, gl, invalidate]);

    return null;
}

/* =========================================================
   ALLOY MATERIAL SYSTEM
   ========================================================= */

function useCocoonMaterials(
    shellColor: string,
    metalColor: string,
    accentColor: string,
    interiorColor: string,
    roughness: number,
) {
    const materials = useMemo(() => ({
shell: new THREE.MeshPhysicalMaterial({
    color: shellColor,

    metalness: 0.97,
    roughness,

    envMapIntensity: 2.15,

    clearcoat: 0.48,
    clearcoatRoughness: 0.15,

    specularIntensity: 1,

    flatShading: false,
}),

polished: new THREE.MeshPhysicalMaterial({
    color: metalColor,

    metalness: 1,
    roughness: 0.15,

    envMapIntensity: 2.25,

    clearcoat: 0.55,
    clearcoatRoughness: 0.11,

    specularIntensity: 1,

    flatShading: false,
}),

        copper: new THREE.MeshPhysicalMaterial({
            color: accentColor,
            metalness: 0.97,
            roughness: 0.27,
            envMapIntensity: 1.8,
            clearcoat: 0.35,
        }),

        dark: new THREE.MeshPhysicalMaterial({
            color: '#252229',
            metalness: 0.92,
            roughness: 0.31,
            envMapIntensity: 1.4,
        }),

        interior: new THREE.MeshPhysicalMaterial({
            color: interiorColor,
            metalness: 0.45,
            roughness: 0.42,
            envMapIntensity: 1.25,
        }),

        gasket: new THREE.MeshStandardMaterial({
            color: '#19171B',
            metalness: 0.05,
            roughness: 0.76,
        }),
    }), [
        shellColor,
        metalColor,
        accentColor,
        interiorColor,
        roughness,
    ]);

    useEffect(() => {
        return () => {
            Object.values(materials).forEach(
                (material) => material.dispose(),
            );
        };
    }, [materials]);

    return materials;
}

type Materials =
    ReturnType<typeof useCocoonMaterials>;

/* =========================================================
   CONTINUOUS SCULPTURAL PROFILE

   All enclosure surfaces share the same mathematical
   silhouette. No stacked rectangular blocks.
   ========================================================= */

function cocoonProfile(x: number) {
    const u = Math.min(
        1,
        Math.abs(x) / HALF_LENGTH,
    );

    const envelope = Math.pow(
        Math.max(
            0.000001,
            1 - Math.pow(u, 5.2),
        ),
        0.43,
    );

    const waist =
        0.92 +
        0.08 * Math.sin(
            Math.PI * (1 - u),
        );

    return {
        ry: 1.13 * envelope * waist,
        rz: 1.56 * envelope,
    };
}

function surfacePoint(
    x: number,
    angle: number,
    inset = 0,
) {
    const profile = cocoonProfile(x);

    const ry = Math.max(
        0.004,
        profile.ry - inset,
    );

    const rz = Math.max(
        0.004,
        profile.rz - inset,
    );

    return new THREE.Vector3(
        x,
        Math.sin(angle) * ry,
        Math.cos(angle) * rz,
    );
}

/* =========================================================
   HOLLOW SHELL GEOMETRY

   Continuous outer surface.
   Independent inner surface.
   Rounded longitudinal edges.
   Closed end walls.

   Each shell is a substantial hollow component.
   ========================================================= */

function createShellGeometry(
    startAngle: number,
    endAngle: number,
    thickness = 0.115,

    engraving?: {
        shellColor: THREE.Color;
        inlayColor: THREE.Color;
    },
) {
    const xSegments = 144;
    const angleSegments = 64;

    const positions: number[] = [];
    const indices: number[] = [];

    const xLimit = HALF_LENGTH - 0.045;

    const ringSize = angleSegments + 1;

    const layerSize =
        (xSegments + 1) * ringSize;

    function pushPoint(
        point: THREE.Vector3,
    ) {
        positions.push(
            point.x,
            point.y,
            point.z,
        );
    }

    // Outer and inner curved surfaces.

    for (let layer = 0; layer < 2; layer++) {
        for (let i = 0; i <= xSegments; i++) {
            const t = i / xSegments;

            const x =
                -xLimit + t * xLimit * 2;

            for (
                let j = 0;
                j <= angleSegments;
                j++
            ) {
                const v = j / angleSegments;

                const angle =
                    startAngle +
                    (endAngle - startAngle) * v;

                const edgeDistance =
                    Math.min(v, 1 - v);

                const edgeRound =
                    0.026 *
                    (1 - smooth(
                        edgeDistance / 0.035,
                    ));

                pushPoint(
                    surfacePoint(
                        x,
                        angle,
                        layer === 0
                            ? edgeRound
                            : thickness,
                    ),
                );
            }
        }
    }

    for (let layer = 0; layer < 2; layer++) {
        const offset = layer * layerSize;

        for (let i = 0; i < xSegments; i++) {
            for (
                let j = 0;
                j < angleSegments;
                j++
            ) {
                const a =
                    offset + i * ringSize + j;

                const b = a + 1;
                const c = a + ringSize;
                const d = c + 1;

                if (layer === 0) {
                    indices.push(
                        a, c, b,
                        b, c, d,
                    );
                } else {
                    indices.push(
                        a, b, c,
                        b, d, c,
                    );
                }
            }
        }
    }

    const surfaceCount = indices.length;

    // Longitudinal thickness walls.

    for (let i = 0; i < xSegments; i++) {
        const a = i * ringSize;
        const b = a + ringSize;

        const c = a + layerSize;
        const d = b + layerSize;

        indices.push(
            a, c, b,
            b, c, d,
        );

        const e = a + angleSegments;
        const f = b + angleSegments;

        const g = e + layerSize;
        const h = f + layerSize;

        indices.push(
            e, f, g,
            f, h, g,
        );
    }

    // End thickness walls.

    for (
        let j = 0;
        j < angleSegments;
        j++
    ) {
        const a = j;
        const b = j + 1;

        indices.push(
            a, b, a + layerSize,
            b, b + layerSize, a + layerSize,
        );

        const c = xSegments * ringSize + j;
        const d = c + 1;

        indices.push(
            c, c + layerSize, d,
            d, c + layerSize, d + layerSize,
        );
    }

    const geometry =
        new THREE.BufferGeometry();

    geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
            positions,
            3,
        ),
    );

    geometry.setIndex(indices);

    geometry.computeVertexNormals();

    geometry.addGroup(
        0,
        surfaceCount / 2,
        0,
    );

    geometry.addGroup(
        surfaceCount / 2,
        surfaceCount / 2,
        1,
    );

        geometry.addGroup(
        surfaceCount,
        indices.length - surfaceCount,
        2,
    );


    /* =====================================================
       PERMANENT PORTFOLIO INSIGNIA

       The letters are machined directly into the curved
       enclosure surface before the shell is rendered.
       ===================================================== */

    if (engraving) {
        engravePortfolioLid(
            geometry,
            {
                xLimit,

                xSegments,
                angleSegments,

                startAngle,
                endAngle,

                shellColor:
                    engraving.shellColor,

                inlayColor:
                    engraving.inlayColor,

                surfacePoint,
            },
        );
    }


    return geometry;
}

/* =========================================================
   PRECISION SURFACE INLAYS
   ========================================================= */

function SurfaceInlay({
    angle,
    start = -4.65,
    end = 4.65,
    radius = 0.018,
    inset = -0.005,
    material,
}: {
    angle: number;
    start?: number;
    end?: number;
    radius?: number;
    inset?: number;
    material: THREE.Material;
}) {
    const geometry = useMemo(() => {
        const points =
            Array.from(
                { length: 120 },
                (_, i) => {
                    const t = i / 119;

                    return surfacePoint(
                        THREE.MathUtils.lerp(
                            start,
                            end,
                            t,
                        ),
                        angle,
                        inset,
                    );
                },
            );

        const curve =
            new THREE.CatmullRomCurve3(points);

        return new THREE.TubeGeometry(
            curve,
            144,
            radius,
            10,
            false,
        );
    }, [
        angle,
        start,
        end,
        radius,
        inset,
    ]);

    useEffect(() => {
        return () => geometry.dispose();
    }, [geometry]);

    return (
        <mesh
            geometry={geometry}
            material={material}
            dispose={null}
        />
    );
}

/* =========================================================
   ARTICULATED HOLLOW SHELL
   ========================================================= */

function CocoonShell({
    startAngle,
    endAngle,
    materials,
    side = 0,
    lift = 0,
    opening = 0,
}: {
    startAngle: number;
    endAngle: number;
    materials: Materials;
    side?: -1 | 0 | 1;
    lift?: number;
    opening?: number;
}) {
    /* =====================================================
       FRONT ARTICULATED SHELL

       Its engraving belongs permanently to this geometry.
       Lower and rear panels remain completely unchanged.
       ===================================================== */

    const geometry = useMemo(
        () => createShellGeometry(
            startAngle,
            endAngle,

            0.115,

            side === 1

                ? {
                    shellColor:
                        materials.shell.color,

                    inlayColor:
                        materials.copper.color
                            .clone()
                            .lerp(
                                materials.polished.color,
                                0.17,
                            ),
                }

                : undefined,
        ),

        [
            startAngle,
            endAngle,
            side,
            materials,
        ],
    );


    /* =====================================================
       PRESERVE THE ORIGINAL METALLIC MATERIAL SYSTEM
       ===================================================== */

    const shellMaterials = useMemo(() => {
        const outer = materials.shell.clone();

        const inner = materials.interior.clone();

        const edge = materials.polished.clone();


        outer.side = THREE.DoubleSide;

        inner.side = THREE.DoubleSide;

        edge.side = THREE.DoubleSide;


        /*
         * The original shell colour and the recessed
         * metallic inlay are encoded into the surface.
         */

        if (geometry.hasAttribute('color')) {
            outer.color.set(0xffffff);

            outer.vertexColors = true;
        }


        return [
            outer,
            inner,
            edge,
        ];

    }, [
        materials,
        geometry,
    ]);

    useEffect(() => {
        return () => geometry.dispose();
    }, [geometry]);

    useEffect(() => {
        return () => {
            shellMaterials.forEach(
                (material) => material.dispose(),
            );
        };
    }, [shellMaterials]);

const pivotZ = side * 1.49;

const angle =
    side * opening * 2.02;

    return (
        <group
            position={[
                0,
                AXIS_Y + lift * 0.035,
                pivotZ,
            ]}
            rotation={[angle, 0, 0]}
        >
            <group position={[0, 0, -pivotZ]}>
                <mesh
                    geometry={geometry}
                    material={shellMaterials}
                    castShadow
                    receiveShadow
                    dispose={null}
                />

                <SurfaceInlay
                    angle={startAngle + 0.035}
                    radius={0.021}
                    material={materials.polished}
                />

                <SurfaceInlay
                    angle={endAngle - 0.035}
                    radius={0.021}
                    material={materials.polished}
                />

                <SurfaceInlay
                    angle={
                        startAngle +
                        (endAngle - startAngle) * 0.24
                    }
                    start={-4.3}
                    end={4.3}
                    radius={0.014}
                    material={materials.copper}
                />
            </group>
        </group>
    );
}

/* =========================================================
   MACHINED AXIAL COMPONENTS
   ========================================================= */

function TurnedMetal({
    profile,
    position = [0, 0, 0],
    rotation = [0, 0, 0],
    material,
}: {
    profile: [number, number][];
    position?: Vec3;
    rotation?: Vec3;
    material: THREE.Material;
}) {
    const geometry = useMemo(() => {
        const points = profile.map(
            ([radius, height]) =>
                new THREE.Vector2(
                    radius,
                    height,
                ),
        );

        return new THREE.LatheGeometry(
            points,
            96,
        );
    }, [profile]);

    useEffect(() => {
        return () => geometry.dispose();
    }, [geometry]);

    return (
        <mesh
            geometry={geometry}
            material={material}
            position={position}
            rotation={rotation}
            castShadow
            receiveShadow
            dispose={null}
        />
    );
}

const HINGE_PROFILE: [number, number][] = [
    [0, -0.44],
    [0.19, -0.44],
    [0.235, -0.40],
    [0.25, -0.35],
    [0.25, -0.27],
    [0.21, -0.24],
    [0.21, 0.24],
    [0.25, 0.27],
    [0.25, 0.35],
    [0.235, 0.40],
    [0.19, 0.44],
    [0, 0.44],
];

const BUTTON_PROFILE: [number, number][] = [
    [0, -0.11],
    [0.28, -0.11],
    [0.32, -0.075],
    [0.34, -0.025],
    [0.34, 0.065],
    [0.31, 0.11],
    [0.26, 0.135],
    [0.08, 0.15],
    [0, 0.15],
];

const BEZEL_PROFILE: [number, number][] = [
    [0.34, -0.08],
    [0.47, -0.08],
    [0.50, -0.035],
    [0.50, 0.025],
    [0.46, 0.075],
    [0.39, 0.075],
    [0.35, 0.04],
    [0.34, -0.08],
];

/* =========================================================
   MECHANICAL HINGE ASSEMBLIES
   ========================================================= */

function HingeAssemblies({
    materials,
    opening,
}: {
    materials: Materials;
    opening: number;
}) {
    return (
        <group>
            {([-1, 1] as const).flatMap(
                (side) =>
                    [-3.15, 3.15].map((x) => (
                        <group
                            key={`${side}-${x}`}
                            position={[
                                x,
                                AXIS_Y - 0.045,
                                side * 1.43,
                            ]}
                        >
                            <TurnedMetal
                                profile={HINGE_PROFILE}
                                rotation={[
                                    0,
                                    0,
                                    Math.PI / 2,
                                ]}
                                material={materials.dark}
                            />

                            <mesh
                                rotation={[
                                    0,
                                    0,
                                    Math.PI / 2,
                                ]}
                                material={
                                    materials.polished
                                }
                            >
                                <cylinderGeometry
                                    args={[
                                        0.115,
                                        0.115,
                                        1.02,
                                        48,
                                    ]}
                                />
                            </mesh>

                            {[-0.32, 0.32].map(
                                (offset) => (
                                    <mesh
                                        key={offset}
                                        position={[
                                            offset,
                                            0,
                                            0,
                                        ]}
                                        rotation={[
                                            0,
                                            Math.PI / 2,
                                            0,
                                        ]}
                                        material={
                                            materials.copper
                                        }
                                    >
                                        <torusGeometry
                                            args={[
                                                0.23,
                                                0.026,
                                                12,
                                                64,
                                            ]}
                                        />
                                    </mesh>
                                ),
                            )}

                            <group
                                rotation={[
                                    side * opening * 2.02,
                                    0,
                                    0,
                                ]}
                            >
                                <mesh
                                    position={[
                                        0,
                                        0.18,
                                        -side * 0.10,
                                    ]}
                                    material={
                                        materials.polished
                                    }
                                >
                                    <capsuleGeometry
                                        args={[
                                            0.13,
                                            0.30,
                                            8,
                                            24,
                                        ]}
                                    />
                                </mesh>
                            </group>
                        </group>
                    )),
            )}
        </group>
    );
}

/* =========================================================
   CONCENTRIC PRECISION ACTUATOR
   ========================================================= */

function CocoonActuator({
    materials,
    press,
    power,
}: {
    materials: Materials;
    press: number;
    power: number;
}) {
    return (
        <group
            position={[0, 1.39, 1.56]}
            rotation={[Math.PI / 2, 0, 0]}
        >

            {/* Structural mounting collar */}

            <mesh material={materials.dark}>
                <cylinderGeometry
                    args={[
                        0.49,
                        0.53,
                        0.18,
                        96,
                    ]}
                />
            </mesh>

            {/* Polished outer bezel */}

            <TurnedMetal
                profile={BEZEL_PROFILE}
                position={[0, 0.085, 0]}
                material={materials.polished}
            />

            {/* Fine copper perimeter */}

            <mesh
                position={[0, 0.145, 0]}
                rotation={[
                    Math.PI / 2,
                    0,
                    0,
                ]}
                material={materials.copper}
            >
                <torusGeometry
                    args={[
                        0.455,
                        0.018,
                        16,
                        96,
                    ]}
                />
            </mesh>

            {/* Recessed actuator chamber */}

            <mesh
                position={[0, 0.095, 0]}
                material={materials.dark}
            >
                <cylinderGeometry
                    args={[
                        0.375,
                        0.375,
                        0.07,
                        96,
                    ]}
                />
            </mesh>

            {/* Illuminated activation ring */}

            <mesh
                position={[0, 0.151, 0]}
                rotation={[
                    Math.PI / 2,
                    0,
                    0,
                ]}
            >
                <torusGeometry
                    args={[
                        0.363,
                        0.013,
                        12,
                        96,
                    ]}
                />

                <meshStandardMaterial
                    color="#B18B71"
                    emissive="#FFC58D"
                    emissiveIntensity={
                        power * 2.1
                    }
                    roughness={0.28}
                    metalness={0.35}
                />
            </mesh>

            {/* Moving copper button */}

            <group
                position={[
                    0,
                    0.085 - press * 0.09,
                    0,
                ]}
            >
                <TurnedMetal
                    profile={BUTTON_PROFILE}
                    material={materials.copper}
                />

                {/* Fine circular machined detail */}

                <mesh
                    position={[0, 0.145, 0]}
                    rotation={[
                        Math.PI / 2,
                        0,
                        0,
                    ]}
                    material={materials.polished}
                >
                    <torusGeometry
                        args={[
                            0.165,
                            0.009,
                            10,
                            64,
                        ]}
                    />
                </mesh>

                {/* Central recessed surface */}

                <mesh
                    position={[0, 0.151, 0]}
                    material={materials.dark}
                >
                    <cylinderGeometry
                        args={[
                            0.075,
                            0.075,
                            0.006,
                            48,
                        ]}
                    />
                </mesh>
            </group>
        </group>
    );
}

/* =========================================================
   CONTROLLED SEAM ACTIVATION
   ========================================================= */

function CocoonActivationSeam({
    progress,
}: {
    progress: number;
}) {
    const geometry = useMemo(() => {
        const points =
            Array.from(
                { length: 160 },
                (_, index) => {
                    const x =
                        -4.85 +
                        index / 159 * 9.7;

                    const point =
                        surfacePoint(
                            x,
                            -0.022,
                            -0.008,
                        );

                    point.y += AXIS_Y;

                    return point;
                },
            );

        return new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3(
                points,
            ),
            160,
            0.012,
            8,
            false,
        );
    }, []);

    const material = useMemo(
        () =>
            new THREE.ShaderMaterial({
                uniforms: {
                    uProgress: {
                        value: 0,
                    },
                },

                vertexShader: `
                    varying vec3 vPosition;

                    void main() {
                        vPosition = position;

                        gl_Position =
                            projectionMatrix *
                            modelViewMatrix *
                            vec4(position, 1.0);
                    }
                `,

                fragmentShader: `
                    uniform float uProgress;

                    varying vec3 vPosition;

                    void main() {
                        float distanceFromCenter =
                            abs(vPosition.x) / 4.85;

                        float front =
                            smoothstep(
                                0.0,
                                1.0,
                                (uProgress - 0.10) /
                                0.22
                            );

                        float reveal =
                            1.0 -
                            smoothstep(
                                front - 0.05,
                                front + 0.05,
                                distanceFromCenter
                            );

                        float activation =
                            smoothstep(
                                0.09,
                                0.15,
                                uProgress
                            );

                        float fade =
                            1.0 -
                            smoothstep(
                                0.34,
                                0.68,
                                uProgress
                            );

                        float pulse =
                            exp(
                                -pow(
                                    (
                                        distanceFromCenter -
                                        front
                                    ) * 15.0,
                                    2.0
                                )
                            );

                        vec3 copper =
                            vec3(
                                0.92,
                                0.48,
                                0.24
                            );

                        vec3 champagne =
                            vec3(
                                1.0,
                                0.78,
                                0.52
                            );

                        vec3 color =
                            mix(
                                copper,
                                champagne,
                                pulse
                            );

                        float alpha =
                            activation *
                            fade *
                            reveal *
                            (0.35 + pulse * 0.65);

                        gl_FragColor =
                            vec4(
                                color,
                                alpha
                            );
                    }
                `,

                transparent: true,
                depthWrite: false,
                toneMapped: false,
            }),
        [],
    );

    useEffect(() => {
        material.uniforms.uProgress.value =
            progress;
    }, [material, progress]);

    useEffect(() => {
        return () => {
            geometry.dispose();
            material.dispose();
        };
    }, [geometry, material]);

    return (
        <mesh
            geometry={geometry}
            material={material}
            dispose={null}
        />
    );
}

/* =========================================================
   CENTRAL INTERNAL SPINE
   ========================================================= */

function createSpineGeometry() {
    const shape = new THREE.Shape();

    shape.moveTo(-4.78, 0);

    shape.bezierCurveTo(
        -4.78, 0.44,
        -4.10, 0.64,
        -3.55, 0.64,
    );

    shape.lineTo(3.55, 0.64);

    shape.bezierCurveTo(
        4.10, 0.64,
        4.78, 0.44,
        4.78, 0,
    );

    shape.bezierCurveTo(
        4.78, -0.44,
        4.10, -0.64,
        3.55, -0.64,
    );

    shape.lineTo(-3.55, -0.64);

    shape.bezierCurveTo(
        -4.10, -0.64,
        -4.78, -0.44,
        -4.78, 0,
    );

    shape.closePath();

    const geometry =
        new THREE.ExtrudeGeometry(
            shape,
            {
                depth: 0.15,
                bevelEnabled: true,
                bevelSize: 0.075,
                bevelThickness: 0.045,
                bevelSegments: 8,
                curveSegments: 32,
                steps: 1,
            },
        );

    geometry.translate(0, 0, -0.075);

    geometry.rotateX(-Math.PI / 2);

    geometry.computeVertexNormals();

    return geometry;
}

/* =========================================================
   TELESCOPIC PRECISION LIFT MECHANISM
   ========================================================= */

const PISTON_HOUSING_PROFILE:
    [number, number][] = [
        [0, -0.22],
        [0.19, -0.22],
        [0.23, -0.18],
        [0.23, -0.12],
        [0.19, -0.09],
        [0.19, 0.12],
        [0.22, 0.15],
        [0.22, 0.20],
        [0.15, 0.23],
        [0.11, 0.23],
        [0.11, -0.17],
        [0, -0.17],
    ];

function PrecisionLiftPiston({
    position,
    lift,
    materials,
}: {
    position: Vec3;
    lift: number;
    materials: Materials;
}) {
    const extension =
        lift * 0.62;

    return (
        <group position={position}>

            {/* Machined lower piston housing */}

            <TurnedMetal
                profile={
                    PISTON_HOUSING_PROFILE
                }
                material={materials.dark}
            />

            {/* Copper sealing rings */}

            {[-0.12, 0.15].map((y) => (
                <mesh
                    key={y}
                    position={[0, y, 0]}
                    rotation={[
                        Math.PI / 2,
                        0,
                        0,
                    ]}
                    material={materials.copper}
                >
                    <torusGeometry
                        args={[
                            0.205,
                            0.019,
                            12,
                            64,
                        ]}
                    />
                </mesh>
            ))}

            {/* Telescopic polished shaft */}

            <mesh
                position={[
                    0,
                    0.16 + extension / 2,
                    0,
                ]}
                material={materials.polished}
            >
                <cylinderGeometry
                    args={[
                        0.09,
                        0.09,
                        0.30 + extension,
                        64,
                    ]}
                />
            </mesh>

            {/* Upper load-bearing joint */}

            <mesh
                position={[
                    0,
                    0.30 + extension,
                    0,
                ]}
                material={materials.polished}
            >
                <sphereGeometry
                    args={[
                        0.13,
                        32,
                        24,
                    ]}
                />
            </mesh>
        </group>
    );
}

function InternalSpine({
    materials,
    lift,
}: {
    materials: Materials;
    lift: number;
}) {
    const geometry = useMemo(
        createSpineGeometry,
        [],
    );

    useEffect(() => {
        return () => geometry.dispose();
    }, [geometry]);

    return (
        <group>

            {/* Fixed lower structural spine */}

            <mesh
                geometry={geometry}
                position={[0, 0.80, 0]}
                scale={[0.91, 1, 0.84]}
                material={materials.dark}
                dispose={null}
            />

            {/* Telescopic lifting mechanisms */}

            {[-3.25, 3.25].map((x) => (
                <PrecisionLiftPiston
                    key={x}
                    position={[x, 0.94, 0]}
                    lift={lift}
                    materials={materials}
                />
            ))}

            {/* Moving artifact cradle */}

            <group
                position={[
                    0,
                    1.20 + lift * 0.62,
                    0,
                ]}
            >
                <mesh
                    geometry={geometry}
                    material={materials.polished}
                    dispose={null}
                />

                <mesh
                    geometry={geometry}
                    material={materials.interior}
                    position={[0, 0.105, 0]}
                    scale={[0.965, 0.3, 0.88]}
                    dispose={null}
                />

                {/* Longitudinal machined rails */}

                {[-1, 1].map((side) => (
                    <group key={side}>
                        <mesh
                            position={[
                                0,
                                0.17,
                                side * 0.47,
                            ]}
                            rotation={[
                                0,
                                0,
                                Math.PI / 2,
                            ]}
                            material={
                                materials.dark
                            }
                        >
                            <capsuleGeometry
                                args={[
                                    0.052,
                                    7.1,
                                    8,
                                    24,
                                ]}
                            />
                        </mesh>

                        <mesh
                            position={[
                                0,
                                0.20,
                                side * 0.47,
                            ]}
                            rotation={[
                                0,
                                0,
                                Math.PI / 2,
                            ]}
                            material={
                                materials.copper
                            }
                        >
                            <capsuleGeometry
                                args={[
                                    0.018,
                                    6.8,
                                    8,
                                    16,
                                ]}
                            />
                        </mesh>
                    </group>
                ))}

                {/* Existing forged pen saddles */}

                {[-2.65, 2.65].map((x) => (
                    <CradleSaddle
                        key={x}
                        position={[
                            x,
                            0.53,
                            0,
                        ]}
                        materials={materials}
                    />
                ))}

                {/* Recessed precision fasteners */}

                {[-3.65, -1.65, 1.65, 3.65]
                    .flatMap(
                        (x) =>
                            [-1, 1].map(
                                (side) => (
                                    <group
                                        key={
                                            `${x}-${side}`
                                        }
                                        position={[
                                            x,
                                            0.16,
                                            side * 0.36,
                                        ]}
                                    >
                                        <mesh
                                            material={
                                                materials.polished
                                            }
                                        >
                                            <cylinderGeometry
                                                args={[
                                                    0.065,
                                                    0.065,
                                                    0.025,
                                                    32,
                                                ]}
                                            />
                                        </mesh>

                                        <mesh
                                            position={[
                                                0,
                                                0.014,
                                                0,
                                            ]}
                                            material={
                                                materials.dark
                                            }
                                        >
                                            <boxGeometry
                                                args={[
                                                    0.065,
                                                    0.004,
                                                    0.012,
                                                ]}
                                            />
                                        </mesh>
                                    </group>
                                ),
                            ),
                    )}
            </group>
        </group>
    );
}

/* =========================================================
   FORGED PEN SUPPORTS
   ========================================================= */

function CradleSaddle({
    position,
    materials,
}: {
    position: Vec3;
    materials: Materials;
}) {
    const geometry = useMemo(() => {
        const shape = new THREE.Shape();

        const outer = 0.47;
        const inner = 0.335;

        shape.absarc(
            0, 0,
            outer,
            Math.PI,
            TAU,
            false,
        );

        shape.lineTo(inner, 0);

        shape.absarc(
            0, 0,
            inner,
            TAU,
            Math.PI,
            true,
        );

        shape.closePath();

        const geometry =
            new THREE.ExtrudeGeometry(
                shape,
                {
                    depth: 0.24,
                    bevelEnabled: true,
                    bevelSize: 0.025,
                    bevelThickness: 0.025,
                    bevelSegments: 6,
                    curveSegments: 48,
                    steps: 1,
                },
            );

        geometry.translate(
            0, 0, -0.12,
        );

        geometry.rotateY(Math.PI / 2);

        return geometry;
    }, []);

    useEffect(() => {
        return () => geometry.dispose();
    }, [geometry]);

    return (
        <group position={position}>
            <mesh
                geometry={geometry}
                material={materials.polished}
                dispose={null}
            />

            <mesh
                geometry={geometry}
                material={materials.gasket}
                scale={[0.75, 0.92, 0.92]}
                position={[0, 0.025, 0]}
                dispose={null}
            />
        </group>
    );
}

/* =========================================================
   LOWER SUPPORT STRUCTURE

   Sculptural feet instead of a rectangular foundation.
   ========================================================= */

/* =========================================================
   FORGED SCULPTURAL SUPPORTS
   ========================================================= */

function createForgedSupportGeometry(
    side: number,
) {
    const shape = new THREE.Shape();

    shape.moveTo(-0.92, 0.66);

    shape.bezierCurveTo(
        -0.82, 0.48,
        -0.54, 0.30,
        -0.26, 0.20,
    );

    shape.bezierCurveTo(
        -0.08, 0.13,
         0.16, 0.10,
         0.42, 0.10,
    );

    shape.bezierCurveTo(
         0.59, 0.10,
         0.65, 0.04,
         0.60, -0.015,
    );

    shape.bezierCurveTo(
         0.53, -0.09,
         0.33, -0.10,
         0.14, -0.09,
    );

    shape.bezierCurveTo(
        -0.18, -0.08,
        -0.48, 0.02,
        -0.72, 0.18,
    );

    shape.bezierCurveTo(
        -0.96, 0.34,
        -1.05, 0.53,
        -0.92, 0.66,
    );

    shape.closePath();

    const geometry =
        new THREE.ExtrudeGeometry(
            shape,
            {
                depth: 0.29,

                bevelEnabled: true,

                bevelSize: 0.065,
                bevelThickness: 0.055,

                bevelSegments: 10,
                curveSegments: 40,

                steps: 1,
            },
        );

    geometry.translate(
        0, 0, -0.145,
    );

    geometry.rotateY(
        side * -Math.PI / 2,
    );

    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();

    return geometry;
}

/* =========================================================
   PRECISION MACHINED TERMINAL CAPS
   ========================================================= */

const TERMINAL_CAP_PROFILE: [number, number][] = [
    [0, -0.075],
    [0.24, -0.075],
    [0.29, -0.045],
    [0.30, 0],
    [0.28, 0.035],
    [0.23, 0.065],
    [0.15, 0.085],
    [0.06, 0.095],
    [0, 0.095],
];

function CocoonTerminalCaps({
    materials,
}: {
    materials: Materials;
}) {
    return (
        <group>
            {([-1, 1] as const).map((side) => (
                <group
                    key={side}
                    position={[
                        side * (HALF_LENGTH - 0.045),
                        AXIS_Y,
                        0,
                    ]}
                    rotation={[
                        0,
                        0,
                        -side * Math.PI / 2,
                    ]}
                    scale={[1.30, 1, 1.75]}
                >
                    {/* Machined terminal housing */}

                    <TurnedMetal
                        profile={TERMINAL_CAP_PROFILE}
                        material={materials.polished}
                    />

                    {/* Smoked titanium inset */}

                    <TurnedMetal
                        profile={TERMINAL_CAP_PROFILE}
                        position={[0, 0.035, 0]}
                        material={materials.shell}
                    />

                    {/* Fine copper perimeter */}

                    <mesh
                        position={[0, 0.072, 0]}
                        rotation={[
                            Math.PI / 2,
                            0,
                            0,
                        ]}
                        material={materials.copper}
                    >
                        <torusGeometry
                            args={[
                                0.225,
                                0.009,
                                12,
                                96,
                            ]}
                        />
                    </mesh>

                    {/* Polished central insert */}

                    <mesh
                        position={[0, 0.13, 0]}
                        scale={[1, 0.22, 1]}
                        material={materials.dark}
                    >
                        <sphereGeometry
                            args={[
                                0.13,
                                48,
                                32,
                            ]}
                        />
                    </mesh>
                </group>
            ))}
        </group>
    );
}

function CocoonSupports({
    materials,
}: {
    materials: Materials;
}) {
    const geometries = useMemo(
        () => [
            createForgedSupportGeometry(-1),
            createForgedSupportGeometry(1),
        ],
        [],
    );

    useEffect(() => {
        return () => {
            geometries.forEach(
                (geometry) =>
                    geometry.dispose(),
            );
        };
    }, [geometries]);

    return (
        <group>
            {[-3.15, 3.15].map((x) => (
                <group key={x}>

                    {/* Continuous transverse saddle */}

                    <mesh
                        position={[x, 0.55, 0]}
                        rotation={[
                            Math.PI / 2,
                            0,
                            0,
                        ]}
                        material={materials.dark}
                    >
                        <capsuleGeometry
                            args={[
                                0.17,
                                1.25,
                                12,
                                40,
                            ]}
                        />
                    </mesh>

                    {/* Forged outward supports */}

                    {([-1, 1] as const).map(
                        (side, index) => (
                            <group
                                key={side}
                                position={[
                                    x,
                                    0.14,
                                    side * 0.92,
                                ]}
                            >
                                <mesh
                                    geometry={
                                        geometries[index]
                                    }
                                    material={
                                        materials.polished
                                    }
                                    castShadow
                                    receiveShadow
                                    dispose={null}
                                />

                                {/* Recessed contact pad */}

                                <mesh
                                    position={[
                                        0,
                                        -0.065,
                                        side * 0.30,
                                    ]}
                                    scale={[
                                        1,
                                        0.20,
                                        1.45,
                                    ]}
                                    material={
                                        materials.gasket
                                    }
                                >
                                    <sphereGeometry
                                        args={[
                                            0.18,
                                            32,
                                            20,
                                        ]}
                                    />
                                </mesh>
                            </group>
                        ),
                    )}
                </group>
            ))}
        </group>
    );
}

/* =========================================================
   PUBLIC REUSABLE SCULPTURE
   ========================================================= */

export function AlloyVault({
    progress = 0,
    shellColor = DEFAULT_SHELL,
    metalColor = DEFAULT_METAL,
    accentColor = DEFAULT_ACCENT,
    interiorColor = DEFAULT_INTERIOR,
    roughness = 0.24,
    showPen = true,
}: AlloyVaultProps) {
    const materials = useCocoonMaterials(
        shellColor,
        metalColor,
        accentColor,
        interiorColor,
        roughness,
    );

    const pose = getVaultPose(progress);

    const seam = 0.018;

    return (
        <group>

            <CocoonTerminalCaps
    materials={materials}
/>

            <CocoonSupports
                materials={materials}
            />

            {/* Continuous lower alloy shell */}

            <CocoonShell
                startAngle={Math.PI + seam}
                endAngle={TAU - seam}
                materials={materials}
            />

            {/* Rear articulated upper shell */}

            <CocoonShell
                startAngle={
                    Math.PI / 2 + seam
                }
                endAngle={Math.PI - seam}
                side={-1}
                lift={pose.panelLift}
                opening={pose.panelSlide}
                materials={materials}
            />

            {/* Front articulated upper shell */}

            <CocoonShell
                startAngle={seam}
                endAngle={
                    Math.PI / 2 - seam
                }
                side={1}
                lift={pose.panelLift}
                opening={pose.panelSlide}
                materials={materials}
            />

            <HingeAssemblies
                materials={materials}
                opening={pose.panelSlide}
            />

            <CocoonActuator
                materials={materials}
                press={pose.press}
                power={pose.power}
            />

            <CocoonActivationSeam
    progress={progress}
/>

            <InternalSpine
                materials={materials}
                lift={pose.cradleLift}
            />

            {/* Burgundy Atelier — cinematic emergence */}

{showPen && (
    <group
        position={[
            0,

            1.73 +
            pose.cradleLift * 0.62 +
            pose.penLift * 2.85,

            0,
        ]}
        rotation={[
            pose.penTilt * 0.10,

            pose.penTilt * -0.18,

            -Math.PI / 2 +
            pose.penTilt * 0.28,
        ]}
    >
        {/* Rotation around the pen's own axis */}

        <group
            rotation={[
                0,
                pose.penRotation * TAU,
                0,
            ]}
        >
            <group
                position={[0, -3.825, 0]}
            >
                <AlloyPen
                    state="capped"
                    progress={0}
                />
            </group>
        </group>
    </group>
)}
        </group>
    );
}

/* =========================================================
   PHOTOGRAPHIC INSPECTION STUDIO
   ========================================================= */

function CocoonScene({
    interactive = true,
    rotation = [0, 0, 0],
    ...props
}: PreviewProps) {
    return (
        <>
            <CocoonEnvironment />

            <ambientLight intensity={0.22} />

            <directionalLight
                position={[4, 8, 6]}
                intensity={1.45}
                color="#F5E6D6"
            />

            <directionalLight
                position={[-6, 4, -3]}
                intensity={0.85}
                color="#D8E0EC"
            />

            <directionalLight
                position={[0, 6, -7]}
                intensity={1.15}
                color="#D6B9A3"
            />

            <group rotation={rotation}>
                <AlloyVault {...props} />
            </group>

            <ContactShadows
                position={[0, -0.11, 0]}
                opacity={0.62}
                scale={20}
                blur={2.7}
                far={7}
                resolution={512}
            />

            {interactive && (
                <OrbitControls
                    makeDefault
                    target={[0, 2.1, 0]}
                    enableDamping
                    dampingFactor={0.12}
                    enablePan={false}
                    minDistance={8}
                    maxDistance={32}
                    maxPolarAngle={
                        Math.PI / 2 - 0.025
                    }
                />
            )}
        </>
    );
}

export default function AlloyVaultPreview({
    resetKey = 0,
    ...props
}: PreviewProps) {
    return (
        <Canvas
            key={resetKey}
            frameloop="demand"
            dpr={[1, 1.75]}
camera={{
    position: [8.8, 9.4, 16.5],
    fov: 36,
    near: 0.1,
    far: 100,
}}
            gl={{
                alpha: true,
                antialias: true,
                powerPreference: 'high-performance',
                toneMapping:
                    THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1,
            }}
        >
            <CocoonScene {...props} />
        </Canvas>
    );
}