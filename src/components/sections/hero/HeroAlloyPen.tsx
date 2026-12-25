
'use client';

import {
    useEffect,
    useMemo,
    useRef,
} from 'react';

import {
    Canvas,
    useFrame,
    useThree,
} from '@react-three/fiber';

import {
    OrbitControls,
} from '@react-three/drei';

import * as THREE from 'three';

/* ========================================================
   THE BURGUNDY ATELIER
   AETHER & ALLOY — PERSONAL ARTIFACT 03

   Coordinate convention:
   Nib tip: [0, 0, 0]
   Barrel extends along positive Y.
   ======================================================== */

export type PenState =
    | 'capped'
    | 'uncapped'
    | 'posted';

type Vector3Tuple = [
    number,
    number,
    number,
];

type PenProps = {
    state?: PenState;
    progress?: number;
    scrubbed?: boolean;
    rotation?: Vector3Tuple;
    position?: Vector3Tuple;
    scale?: number;
    barrelColor?: string;
    metalColor?: string;
    roughness?: number;
    engraving?: boolean;
};

type PreviewProps = PenProps & {
    interactive?: boolean;
    resetKey?: number;
    playing?: boolean;
    duration?: number;
};

const BARREL_END = 7.65;

const CAP_LENGTH = 2.72;

const CAP_OPEN_Y = 2.48;

const CAP_RADIUS = 0.315;

const DEFAULT_BARREL = '#4B2938';

const DEFAULT_METAL = '#B17B5D';

const clamp = (value: number) =>
    THREE.MathUtils.clamp(value, 0, 1);

const smooth = (value: number) => {
    const t = clamp(value);

    return t * t * (3 - 2 * t);
};

const mix = THREE.MathUtils.lerp;

/* ========================================================
   MATERIALS
   ======================================================== */

function usePenMaterials(
    barrelColor: string,
    metalColor: string,
    roughness: number,
) {
    const materials = useMemo(() => ({
        barrel: new THREE.MeshPhysicalMaterial({
            color: barrelColor,
            metalness: 0.94,
            roughness,
            clearcoat: 0.9,
            clearcoatRoughness: 0.12,
            envMapIntensity: 2.5,
        }),

        champagne: new THREE.MeshPhysicalMaterial({
            color: metalColor,
            metalness: 1,
            roughness: 0.19,
            clearcoat: 0.5,
            clearcoatRoughness: 0.13,
            envMapIntensity: 2.8,
        }),

        copper: new THREE.MeshPhysicalMaterial({
            color: '#94634E',
            metalness: 0.98,
            roughness: 0.27,
            envMapIntensity: 2.3,
        }),

        grip: new THREE.MeshPhysicalMaterial({
            color: '#241A20',
            metalness: 0.83,
            roughness: 0.24,
            clearcoat: 0.7,
            envMapIntensity: 2.2,
        }),

        recess: new THREE.MeshStandardMaterial({
            color: '#171116',
            metalness: 0.35,
            roughness: 0.58,
        }),

        tipping: new THREE.MeshPhysicalMaterial({
            color: '#C8C4BE',
            metalness: 1,
            roughness: 0.15,
            envMapIntensity: 3,
        }),

        engraving: new THREE.MeshStandardMaterial({
            color: '#755B50',
            metalness: 0.85,
            roughness: 0.38,
        }),
    }), [
        barrelColor,
        metalColor,
        roughness,
    ]);

    useEffect(() => {
        return () => {
            Object.values(materials).forEach(
                material => material.dispose(),
            );
        };
    }, [materials]);

    return materials;
}

type PenMaterials =
    ReturnType<typeof usePenMaterials>;

/* ========================================================
   LATHE CONSTRUCTION
   ======================================================== */

type ProfilePoint = [
    number,
    number,
];

function LathedPart({
    profile,
    material,
    segments = 96,
}: {
    profile: ProfilePoint[];
    material: THREE.Material;
    segments?: number;
}) {
    const geometry = useMemo(() => {
        const points = profile.map(
            ([radius, height]) =>
                new THREE.Vector2(radius, height),
        );

        const result = new THREE.LatheGeometry(
            points,
            segments,
        );

        result.computeVertexNormals();

        return result;
    }, [profile, segments]);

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

/* ========================================================
   CONTINUOUS SCULPTURAL BARREL

   No abrupt cylindrical termination.
   The rear gradually tapers to a rounded end.
   ======================================================== */

const BARREL_PROFILE: ProfilePoint[] = [
    [0, 2.48],
    [0.255, 2.48],
    [0.281, 2.49],
    [0.294, 2.53],
    [0.302, 2.62],
    [0.307, 2.85],
    [0.311, 3.15],
    [0.313, 3.55],
    [0.314, 4.0],
    [0.312, 4.55],
    [0.307, 5.05],
    [0.300, 5.55],
    [0.291, 6.0],
    [0.279, 6.4],
    [0.266, 6.75],
    [0.251, 7.0],
    [0.232, 7.22],
    [0.207, 7.40],
    [0.173, 7.52],
    [0.126, 7.60],
    [0.066, 7.64],
    [0, BARREL_END],
];

const GRIP_PROFILE: ProfilePoint[] = [
    [0, 0.045],
    [0.026, 0.045],
    [0.045, 0.10],
    [0.077, 0.22],
    [0.107, 0.38],
    [0.137, 0.56],
    [0.166, 0.78],
    [0.189, 1.02],
    [0.209, 1.28],
    [0.225, 1.54],
    [0.238, 1.78],
    [0.250, 2.02],
    [0.262, 2.25],
    [0.275, 2.40],
    [0.282, 2.48],
    [0, 2.48],
];

const COLLAR_PROFILE: ProfilePoint[] = [
    [0.271, 2.43],
    [0.282, 2.43],
    [0.296, 2.45],
    [0.302, 2.48],
    [0.302, 2.51],
    [0.294, 2.53],
    [0.281, 2.53],
    [0.271, 2.51],
    [0.271, 2.43],
];

const REAR_TRIM_PROFILE: ProfilePoint[] = [
    [0.241, 7.06],
    [0.248, 7.06],
    [0.244, 7.11],
    [0.234, 7.15],
    [0.227, 7.15],
    [0.241, 7.06],
];

/* ========================================================
   HOLLOW CAP

   Local Y = 0 is the opening.
   Negative Y extends towards the closed end.

   Outer and inner surfaces form one continuous shell.
   ======================================================== */

const CAP_PROFILE: ProfilePoint[] = [
    [0.292, 0],
    [0.307, 0],
    [CAP_RADIUS, -0.025],
    [0.316, -0.10],
    [0.316, -0.30],
    [0.315, -0.60],
    [0.312, -0.90],
    [0.308, -1.20],
    [0.302, -1.50],
    [0.294, -1.80],
    [0.282, -2.08],
    [0.264, -2.30],
    [0.239, -2.47],
    [0.200, -2.59],
    [0.147, -2.67],
    [0.078, -2.71],
    [0, -CAP_LENGTH],

    // Interior ceiling.
    [0, -2.62],
    [0.065, -2.61],
    [0.126, -2.57],
    [0.172, -2.49],
    [0.208, -2.37],
    [0.235, -2.20],
    [0.251, -2.00],
    [0.264, -1.70],
    [0.273, -1.40],
    [0.280, -1.10],
    [0.285, -0.80],
    [0.289, -0.50],
    [0.292, -0.20],
    [0.292, 0],
].reverse() as ProfilePoint[];

const CAP_RING_PROFILE: ProfilePoint[] = [
    [0.293, -0.075],
    [0.316, -0.075],
    [0.320, -0.062],
    [0.320, -0.018],
    [0.315, -0.005],
    [0.293, -0.005],
    [0.293, -0.075],
];

/* ========================================================
   INLAID NIB

   The gold surface follows the curvature of the grip.
   This is not a flat triangular blade.
   ======================================================== */

const NIB_SECTIONS = [
    { y: 0.018, width: 0.013, z: 0.018 },
    { y: 0.10, width: 0.035, z: 0.052 },
    { y: 0.24, width: 0.068, z: 0.088 },
    { y: 0.43, width: 0.106, z: 0.125 },
    { y: 0.65, width: 0.139, z: 0.161 },
    { y: 0.88, width: 0.164, z: 0.190 },
    { y: 1.10, width: 0.178, z: 0.211 },
    { y: 1.30, width: 0.175, z: 0.228 },
    { y: 1.48, width: 0.153, z: 0.241 },
    { y: 1.62, width: 0.112, z: 0.248 },
    { y: 1.71, width: 0.057, z: 0.253 },
    { y: 1.75, width: 0.006, z: 0.255 },
];

function createNibGeometry() {
    const positions: number[] = [];
    const indices: number[] = [];

    const columns = 24;

    NIB_SECTIONS.forEach(section => {
        for (
            let column = 0;
            column <= columns;
            column++
        ) {
            const u =
                column / columns * 2 - 1;

            const x = section.width * u;

            const curvature =
                section.width * 0.34 * u * u;

            positions.push(
                x,
                section.y,
                section.z - curvature,
            );
        }
    });

    const stride = columns + 1;

    for (
        let row = 0;
        row < NIB_SECTIONS.length - 1;
        row++
    ) {
        for (
            let column = 0;
            column < columns;
            column++
        ) {
            const a = row * stride + column;
            const b = a + 1;
            const c = a + stride;
            const d = c + 1;

            indices.push(
                a, b, c,
                b, d, c,
            );
        }
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
            positions,
            3,
        ),
    );

    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    return geometry;
}

/* ========================================================
   PRECISION CURVED DETAIL
   ======================================================== */

function CurvedDetail({
    points,
    radius,
    material,
    segments = 48,
}: {
    points: Vector3Tuple[];
    radius: number;
    material: THREE.Material;
    segments?: number;
}) {
    const geometry = useMemo(() => {
        const curve =
            new THREE.CatmullRomCurve3(
                points.map(point =>
                    new THREE.Vector3(...point),
                ),
            );

        return new THREE.TubeGeometry(
            curve,
            segments,
            radius,
            8,
            false,
        );
    }, [points, radius, segments]);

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

const NIB_SLIT: Vector3Tuple[] = [
    [0, 0.035, 0.029],
    [0, 0.12, 0.064],
    [0, 0.25, 0.099],
    [0, 0.43, 0.137],
    [0, 0.65, 0.173],
    [0, 0.88, 0.202],
    [0, 1.04, 0.217],
];

const LEFT_NIB_DETAIL: Vector3Tuple[] = [
    [-0.10, 1.47, 0.235],
    [-0.118, 1.35, 0.229],
    [-0.105, 1.20, 0.218],
    [-0.071, 1.10, 0.215],
    [-0.035, 1.05, 0.218],
];

const RIGHT_NIB_DETAIL: Vector3Tuple[] =
    LEFT_NIB_DETAIL.map(
        ([x, y, z]) => [-x, y, z],
    );

function InlaidNib({
    materials,
}: {
    materials: PenMaterials;
}) {
    const geometry = useMemo(
        createNibGeometry,
        [],
    );

    useEffect(() => {
        return () => geometry.dispose();
    }, [geometry]);

    return (
        <group>
            <mesh
                geometry={geometry}
                material={materials.champagne}
                dispose={null}
            />

            <CurvedDetail
                points={NIB_SLIT}
                radius={0.005}
                material={materials.recess}
            />

            {/* Breather-hole visual recess */}
            <mesh
                position={[0, 1.04, 0.218]}
                material={materials.recess}
                scale={[1, 1.2, 0.28]}
            >
                <sphereGeometry
                    args={[0.024, 24, 16]}
                />
            </mesh>

            <CurvedDetail
                points={LEFT_NIB_DETAIL}
                radius={0.004}
                material={materials.copper}
            />

            <CurvedDetail
                points={RIGHT_NIB_DETAIL}
                radius={0.004}
                material={materials.copper}
            />

            {/* Polished writing contact */}
            <mesh
                position={[0, 0.016, 0.014]}
                material={materials.tipping}
                scale={[0.85, 1.15, 0.85]}
            >
                <sphereGeometry
                    args={[0.024, 24, 16]}
                />
            </mesh>
        </group>
    );
}

/* ========================================================
   SCULPTED CHAMPAGNE CLIP

   A slender curved metal strip following the cap.
   ======================================================== */

const CLIP_SECTIONS = [
    { y: -2.40, z: 0.219, width: 0.055 },
    { y: -2.34, z: 0.288, width: 0.064 },
    { y: -2.24, z: 0.351, width: 0.066 },
    { y: -2.08, z: 0.365, width: 0.061 },
    { y: -1.85, z: 0.363, width: 0.055 },
    { y: -1.58, z: 0.356, width: 0.049 },
    { y: -1.30, z: 0.349, width: 0.044 },
    { y: -1.02, z: 0.344, width: 0.040 },
    { y: -0.78, z: 0.340, width: 0.037 },
    { y: -0.62, z: 0.332, width: 0.033 },
    { y: -0.53, z: 0.321, width: 0.024 },
    { y: -0.49, z: 0.317, width: 0.009 },
];

function createClipGeometry() {
    const positions: number[] = [];
    const indices: number[] = [];

    const sides = 12;

    CLIP_SECTIONS.forEach(section => {
        for (let i = 0; i < sides; i++) {
            const angle =
                i / sides * Math.PI * 2;

            positions.push(
                Math.cos(angle) * section.width,
                section.y,
                section.z +
                    Math.sin(angle) * 0.017,
            );
        }
    });

    for (
        let row = 0;
        row < CLIP_SECTIONS.length - 1;
        row++
    ) {
        for (let i = 0; i < sides; i++) {
            const next = (i + 1) % sides;

            const a = row * sides + i;
            const b = row * sides + next;
            const c = a + sides;
            const d = b + sides;

            indices.push(
                a, c, b,
                b, c, d,
            );
        }
    }

    // Close both ends.
    const firstCenter = positions.length / 3;

    positions.push(
        0,
        CLIP_SECTIONS[0].y,
        CLIP_SECTIONS[0].z,
    );

    const last =
        CLIP_SECTIONS[CLIP_SECTIONS.length - 1];

    const lastCenter = positions.length / 3;

    positions.push(0, last.y, last.z);

    const finalRow =
        (CLIP_SECTIONS.length - 1) * sides;

    for (let i = 0; i < sides; i++) {
        const next = (i + 1) % sides;

        indices.push(
            firstCenter, i, next,
            lastCenter,
            finalRow + next,
            finalRow + i,
        );
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
            positions,
            3,
        ),
    );

    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    return geometry;
}

function PenClip({
    material,
}: {
    material: THREE.Material;
}) {
    const geometry = useMemo(
        createClipGeometry,
        [],
    );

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

/* ========================================================
   SUBTLE PERSONAL ENGRAVING

   Procedural canvas texture.
   No external image assets.
   ======================================================== */

function BarrelEngraving() {
    const texture = useMemo(() => {
        if (typeof document === 'undefined') {
            return null;
        }

        const canvas =
            document.createElement('canvas');

        canvas.width = 1024;
        canvas.height = 160;

        const context = canvas.getContext('2d');

        if (!context) return null;

        context.clearRect(
            0, 0,
            canvas.width,
            canvas.height,
        );

        context.font =
            '400 58px Georgia, serif';

        context.textAlign = 'center';
        context.textBaseline = 'middle';

        context.fillStyle =
            'rgba(20, 10, 15, 0.65)';

        context.fillText(
            'N A I L Y',
            512,
            81,
        );

        context.fillStyle =
            'rgba(213, 180, 146, 0.88)';

        context.fillText(
            'N A I L Y',
            512,
            78,
        );

        const result =
            new THREE.CanvasTexture(canvas);

        result.colorSpace =
            THREE.SRGBColorSpace;

        return result;
    }, []);

    useEffect(() => {
        return () => texture?.dispose();
    }, [texture]);

    if (!texture) return null;

    return (
<mesh
    position={[0, 4.95, 0.315]}
    rotation={[0, 0, -Math.PI / 2]}
>
            <planeGeometry
                args={[1.55, 0.242]}
            />

            <meshBasicMaterial
                map={texture}
                transparent
                depthWrite={false}
                polygonOffset
                polygonOffsetFactor={-1}
                toneMapped={false}
            />
        </mesh>
    );
}

/* ========================================================
   CAP KINEMATICS

   0.00 = fully capped
   0.35 = removed
   1.00 = posted

   Axial removal happens before rotation.
   Rotation happens away from the barrel.
   ======================================================== */

type CapPose = {
    position: Vector3Tuple;
    rotation: Vector3Tuple;
};

export function getPenCapPose(
    progress: number,
): CapPose {
    const p = clamp(progress);

    if (p <= 0.35) {
        const t = smooth(p / 0.35);

        return {
            position: [
                0,
                mix(CAP_OPEN_Y, -0.65, t),
                0,
            ],
            rotation: [0, 0, 0],
        };
    }

    if (p <= 0.75) {
        const t = smooth(
            (p - 0.35) / 0.40,
        );

        return {
            position: [
                Math.sin(t * Math.PI) * 3.0,
                mix(-0.65, 8.15, t),
                Math.sin(t * Math.PI) * 0.6,
            ],
            rotation: [
                0,
                0,
                -Math.PI * t,
            ],
        };
    }

    const t = smooth(
        (p - 0.75) / 0.25,
    );

    return {
        position: [
            0,
            mix(8.15, 6.82, t),
            0,
        ],
        rotation: [0, 0, -Math.PI],
    };
}

function getStateProgress(
    state: PenState,
) {
    switch (state) {
        case 'capped':
            return 0;

        case 'uncapped':
            return 0.35;

        case 'posted':
            return 1;
    }
}

/* ========================================================
   REUSABLE PEN ARTIFACT

   Can later be mounted in the shared Hero scene.
   ======================================================== */

export function AlloyPen({
    state = 'capped',
    progress,
    scrubbed = false,
    rotation = [0, 0, 0],
    position = [0, 0, 0],
    scale = 1,
    barrelColor = DEFAULT_BARREL,
    metalColor = DEFAULT_METAL,
    roughness = 0.41,
    engraving = true,
}: PenProps) {
    const materials = usePenMaterials(
        barrelColor,
        metalColor,
        roughness,
    );

    const capRef = useRef<THREE.Group>(null);

    const { invalidate } = useThree();

    const target =
        progress ?? getStateProgress(state);

    const current = useRef(target);

    useEffect(() => {
        invalidate();
    }, [target, invalidate]);

    useFrame((_, delta) => {
        const cap = capRef.current;

        if (!cap) return;

        const difference =
            target - current.current;

        if (scrubbed || Math.abs(difference) < 0.0005) {
            current.current = target;
        } else {
            current.current =
                THREE.MathUtils.damp(
                    current.current,
                    target,
                    7,
                    Math.min(delta, 0.05),
                );

            invalidate();
        }

        const pose = getPenCapPose(
            current.current,
        );

        cap.position.set(...pose.position);
        cap.rotation.set(...pose.rotation);
    });

    const initialPose =
        getPenCapPose(current.current);

    return (
        <group
            position={position}
            rotation={rotation}
            scale={scale}
        >
            {/* Main pen body */}
            <group>
                <LathedPart
                    profile={BARREL_PROFILE}
                    material={materials.barrel}
                />

                <LathedPart
                    profile={GRIP_PROFILE}
                    material={materials.grip}
                />

                <LathedPart
                    profile={COLLAR_PROFILE}
                    material={materials.champagne}
                />

                <LathedPart
                    profile={REAR_TRIM_PROFILE}
                    material={materials.champagne}
                />

                <InlaidNib materials={materials} />

                {engraving && <BarrelEngraving />}
            </group>

            {/* Independently movable cap */}
            <group
                ref={capRef}
                position={initialPose.position}
                rotation={initialPose.rotation}
            >
                <LathedPart
                    profile={CAP_PROFILE}
                    material={materials.barrel}
                />

                <LathedPart
                    profile={CAP_RING_PROFILE}
                    material={materials.champagne}
                />

                <PenClip
                    material={materials.champagne}
                />
            </group>
        </group>
    );
}

/* ========================================================
   PROCEDURAL REFLECTION STUDIO

   Matches the warm/cool metallic lighting language
   of the signature and spectacles.
   ======================================================== */

function PenEnvironment() {
    const { scene, invalidate } = useThree();

    useEffect(() => {
        const canvas =
            document.createElement('canvas');

        canvas.width = 2048;
        canvas.height = 1024;

        const context =
            canvas.getContext('2d');

        if (!context) return;

        const base =
            context.createLinearGradient(
                0, 0, 0, 1024,
            );

        base.addColorStop(0, '#D8CEC6');
        base.addColorStop(0.22, '#A89A96');
        base.addColorStop(0.48, '#51434A');
        base.addColorStop(0.70, '#34292E');
        base.addColorStop(1, '#A89489');

        context.fillStyle = base;

        context.fillRect(
            0, 0, 2048, 1024,
        );

        function softbox(
            x: number,
            y: number,
            rx: number,
            ry: number,
            color: string,
        ) {
            if (!context) return;

            context.save();
            context.translate(x, y);
            context.scale(rx, ry);

            const gradient =
                context.createRadialGradient(
                    0, 0, 0,
                    0, 0, 1,
                );

            gradient.addColorStop(0, color);
            gradient.addColorStop(0.35, color);
            gradient.addColorStop(
                1,
                'transparent',
            );

            context.fillStyle = gradient;

            context.fillRect(-1, -1, 2, 2);

            context.restore();
        }

        softbox(
            300, 260,
            250, 490,
            '#FFF1DC',
        );

        softbox(
            1300, 360,
            320, 480,
            '#E5EAF5',
        );

        softbox(
            900, 800,
            250, 230,
            '#C88F76',
        );

        function strip(
            x: number,
            width: number,
            color: string,
        ) {
            if (!context) return;

            const gradient =
                context.createLinearGradient(
                    x - width, 0,
                    x + width, 0,
                );

            gradient.addColorStop(
                0,
                'transparent',
            );

            gradient.addColorStop(0.4, color);
            gradient.addColorStop(0.6, color);

            gradient.addColorStop(
                1,
                'transparent',
            );

            context.fillStyle = gradient;

            context.fillRect(
                x - width,
                0,
                width * 2,
                1024,
            );
        }

        strip(550, 35, '#FFFFFF');
        strip(1100, 24, '#FFF0DD');
        strip(1760, 48, '#FFFFFF');

        const texture =
            new THREE.CanvasTexture(canvas);

        texture.mapping =
            THREE.EquirectangularReflectionMapping;

        texture.colorSpace =
            THREE.SRGBColorSpace;

        const previous = scene.environment;

        scene.environment = texture;

        invalidate();

        return () => {
            if (scene.environment === texture) {
                scene.environment = previous;
            }

            texture.dispose();
        };
    }, [scene, invalidate]);

    return null;
}

/* ========================================================
   AUTOMATIC PREVIEW ANIMATION
   ======================================================== */


function AnimatedPreviewPen({
    ...props
}: PreviewProps) {
    return <AlloyPen {...props} />;
}


/* ========================================================
   RESPONSIVE PREVIEW CAMERA
   ======================================================== */

function PenCameraFit() {
    const {
        camera,
        size,
        invalidate,
    } = useThree();

    useEffect(() => {
        if (
            !(camera instanceof
                THREE.PerspectiveCamera)
        ) {
            return;
        }

        const aspect =
            size.width /
            Math.max(1, size.height);

        const verticalFov =
            THREE.MathUtils.degToRad(
                camera.fov,
            );

        const horizontalFov =
            2 * Math.atan(
                Math.tan(verticalFov / 2) *
                aspect,
            );

        const horizontalDistance =
            12.5 /
            (2 * Math.tan(horizontalFov / 2));

        const verticalDistance =
            6.5 /
            (2 * Math.tan(verticalFov / 2));

        const distance =
            Math.max(
                horizontalDistance,
                verticalDistance,
            ) * 1.12;

        camera.position.set(0, 0, distance);
        camera.lookAt(0, 0, 0);
        camera.updateProjectionMatrix();

        invalidate();
    }, [
        camera,
        size.width,
        size.height,
        invalidate,
    ]);

    return null;
}

/* ========================================================
   PUBLIC PREVIEW CANVAS
   ======================================================== */

export default function HeroAlloyPen({
    interactive = true,
    resetKey = 0,
    rotation = [0, 0, 0],
    ...props
}: PreviewProps) {
    return (
        <Canvas
            key={resetKey}
            frameloop="demand"
            dpr={[1, 1.75]}
            camera={{
                position: [0, 0, 18],
                fov: 35,
                near: 0.1,
                far: 100,
            }}
            gl={{
                alpha: true,
                antialias: true,
                powerPreference: 'high-performance',
            }}
            fallback={
                <div className="flex h-full items-center justify-center text-sm">
                    WebGL is required for the 3D pen preview.
                </div>
            }
        >
            <PenCameraFit />

            <PenEnvironment />

            <ambientLight intensity={0.65} />

            <directionalLight
                position={[4, 5, 6]}
                intensity={3.1}
                color="#FFF1DC"
            />

            <directionalLight
                position={[-5, 2, 4]}
                intensity={2.2}
                color="#D1D7E2"
            />

            <pointLight
                position={[2, -3, 4]}
                intensity={7}
                color="#D99A76"
            />

            {/* Horizontal product presentation */}
            <group rotation={rotation}>
                <group rotation={[0, 0, Math.PI / 2]}>
                    <AnimatedPreviewPen
                        {...props}
                        position={[0, -4.5, 0]}
                    />
                </group>
            </group>

            {interactive && (
                <OrbitControls
                    makeDefault
                    enablePan={false}
                    enableZoom
                    enableDamping
                    dampingFactor={0.12}
                    minDistance={5}
                    maxDistance={45}
                />
            )}
        </Canvas>
    );
}
