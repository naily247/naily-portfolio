'use client';

import {
    Component,
    useEffect,
    useMemo,
    useRef,
} from 'react';

import type { ReactNode } from 'react';

import {
    Canvas,
    useFrame,
    useThree,
} from '@react-three/fiber';

import type { MotionValue } from 'motion/react';

import * as THREE from 'three';

/* ============================================================
   ALLOY SCULPTURE — SYMBOLIC FORMATIONS
   ============================================================ */

type Props = {
    progress: MotionValue<number>;
};

type Point = [number, number, number];

type Fragment = {
    points: Point[];
    radius?: number;
};

const PIECES = 12;

const SEGMENTS = 48;
const RADIAL_SEGMENTS = 12;

const TAU = Math.PI * 2;

const clamp = (value: number) =>
    THREE.MathUtils.clamp(value, 0, 1);

const smooth = (value: number) => {
    const t = clamp(value);

    return t * t * (3 - 2 * t);
};

const lerp = THREE.MathUtils.lerp;

/* ============================================================
   POLISHED METAL PALETTE
   ============================================================ */

const MATERIALS = [
    '#C38A60',
    '#E7D2B2',
    '#C38A60',
    '#A7ADB5',
    '#E7D2B2',
    '#AC6944',
    '#C38A60',
    '#A7ADB5',
    '#E7D2B2',
    '#C38A60',
    '#AC6944',
    '#A7ADB5',
];

function fragment(
    points: Point[],
    radius = 0.125,
): Fragment {
    return {
        points,
        radius,
    };
}

/* ============================================================
   01 — INTERFACE

   Sculptural browser frame with a pointer.
   ============================================================ */

const INTERFACE: Fragment[] = [
    // Upper-left frame
    fragment([
        [0, 1.48, 0],
        [-1.38, 1.48, 0],
        [-1.65, 1.31, 0],
        [-1.65, 0, 0],
    ]),

    // Upper-right frame
    fragment([
        [0, 1.48, 0],
        [1.38, 1.48, 0],
        [1.65, 1.31, 0],
        [1.65, 0, 0],
    ]),

    // Lower-left frame
    fragment([
        [-1.65, 0, 0],
        [-1.65, -1.12, 0],
        [-1.38, -1.32, 0],
        [0, -1.32, 0],
    ]),

    // Lower-right frame
    fragment([
        [0, -1.32, 0],
        [1.38, -1.32, 0],
        [1.65, -1.12, 0],
        [1.65, 0, 0],
    ]),

    // Browser toolbar
    fragment([
        [-1.57, 0.78, 0.02],
        [1.57, 0.78, 0.02],
    ], 0.085),

    // Browser indicators
    fragment([
        [-1.18, 1.11, 0.03],
        [-1.06, 1.11, 0.03],
    ], 0.085),

    fragment([
        [-0.88, 1.11, 0.03],
        [-0.76, 1.11, 0.03],
    ], 0.085),

    // Content lines
    fragment([
        [-1.10, 0.27, 0.03],
        [0.05, 0.27, 0.03],
    ], 0.095),

    fragment([
        [-1.10, -0.15, 0.03],
        [-0.18, -0.15, 0.03],
    ], 0.095),

    // Sculptural cursor
    fragment([
        [0.35, 0.17, 0.32],
        [1.19, -0.55, 0.32],
    ], 0.105),

    fragment([
        [1.19, -0.55, 0.32],
        [0.72, -0.62, 0.32],
        [0.53, -1.05, 0.32],
    ], 0.105),

    fragment([
        [0.53, -1.05, 0.32],
        [0.35, 0.17, 0.32],
    ], 0.105),
];

/* ============================================================
   02 — APPLICATION

   CODE NUCLEUS

   Nine fragments form the dimensional architecture.
   Three fragments form the internal code symbol.

   Total: twelve fragments.
   ============================================================ */

const CUBE_VERTICES: Point[] = [
  [-1.30, -1.30, -1.30],
  [ 1.30, -1.30, -1.30],
  [ 1.30,  1.30, -1.30],
  [-1.30,  1.30, -1.30],

  [-1.30, -1.30,  1.30],
  [ 1.30, -1.30,  1.30],
  [ 1.30,  1.30,  1.30],
  [-1.30,  1.30,  1.30],
];

/*
 * Combine adjacent architectural edges
 * into a continuous metallic fragment.
 *
 * Additional points preserve the cube's
 * structure while allowing rounded corners.
 */

function cubeCorner(
  from: Point,
  corner: Point,
  to: Point,
): Point[] {
  return [
    from,

    [
      lerp(from[0], corner[0], 0.88),
      lerp(from[1], corner[1], 0.88),
      lerp(from[2], corner[2], 0.88),
    ],

    corner,

    [
      lerp(corner[0], to[0], 0.12),
      lerp(corner[1], to[1], 0.12),
      lerp(corner[2], to[2], 0.12),
    ],

    to,
  ];
}

const APPLICATION: Fragment[] = [

  /* ==========================================
     REAR ARCHITECTURAL FRAME
     ========================================== */

  fragment(
    cubeCorner(
      CUBE_VERTICES[0],
      CUBE_VERTICES[1],
      CUBE_VERTICES[2],
    ),
    0.135,
  ),

  fragment([
    CUBE_VERTICES[2],
    CUBE_VERTICES[3],
  ], 0.135),

  fragment([
    CUBE_VERTICES[3],
    CUBE_VERTICES[0],
  ], 0.135),

  /* ==========================================
     FRONT ARCHITECTURAL FRAME
     ========================================== */

  fragment(
    cubeCorner(
      CUBE_VERTICES[4],
      CUBE_VERTICES[5],
      CUBE_VERTICES[6],
    ),
    0.15,
  ),

  fragment(
    cubeCorner(
      CUBE_VERTICES[6],
      CUBE_VERTICES[7],
      CUBE_VERTICES[4],
    ),
    0.15,
  ),

  /* ==========================================
     DIMENSIONAL CONNECTIONS
     ========================================== */

  fragment([
    CUBE_VERTICES[0],
    CUBE_VERTICES[4],
  ], 0.145),

  fragment([
    CUBE_VERTICES[1],
    CUBE_VERTICES[5],
  ], 0.145),

  fragment([
    CUBE_VERTICES[2],
    CUBE_VERTICES[6],
  ], 0.145),

  fragment([
    CUBE_VERTICES[3],
    CUBE_VERTICES[7],
  ], 0.145),

  /* ==========================================
     THE CODE NUCLEUS

     Positioned just inside the front face
     for visibility without obstructing
     the dimensional cube.
     ========================================== */

  // Opening bracket <
  fragment(
    cubeCorner(
      [-0.30,  0.48, 1.06],
      [-0.87,  0.00, 1.06],
      [-0.30, -0.48, 1.06],
    ),
    0.12,
  ),

  // Forward slash /
  fragment([
    [ 0.23,  0.64, 1.06],
    [-0.23, -0.64, 1.06],
  ], 0.115),

  // Closing bracket >
  fragment(
    cubeCorner(
      [0.30,  0.48, 1.06],
      [0.87,  0.00, 1.06],
      [0.30, -0.48, 1.06],
    ),
    0.12,
  ),
];

/* ============================================================
   CIRCULAR ARC HELPERS
   ============================================================ */

function horizontalArc(
    radius: number,
    height: number,
    start: number,
    end: number,
): Point[] {
    return Array.from(
        { length: 19 },
        (_, index) => {
            const angle = lerp(
                start,
                end,
                index / 18,
            );

            return [
                Math.cos(angle) * radius,
                height,
                Math.sin(angle) * radius,
            ];
        },
    );
}

function verticalArc(
    center: Point,
    radius: number,
    start: number,
    end: number,
): Point[] {
    return Array.from(
        { length: 19 },
        (_, index) => {
            const angle = lerp(
                start,
                end,
                index / 18,
            );

            return [
                center[0] + Math.cos(angle) * radius,
                center[1] + Math.sin(angle) * radius,
                center[2],
            ];
        },
    );
}

/* ============================================================
   03 — DATA & SERVICES

   Metallic database rings, each assembled
   from three curved fragments.
   ============================================================ */

const DATA_SERVICES: Fragment[] = [
    ...Array.from(
        { length: 9 },
        (_, index) => {
            const level = Math.floor(index / 3);

            const part = index % 3;

            const start = (part / 3) * TAU;

            const end = ((part + 1) / 3) * TAU;

            return fragment(
                horizontalArc(
                    1.35,
                    1.32 - level * 1.20,
                    start,
                    end,
                ),
                0.145,
            );
        },
    ),

    // Vertical connectors
    ...Array.from(
        { length: 3 },
        (_, index) => {
            const angle =
                (index / 3) * TAU + 0.3;

            return fragment([
                [
                    Math.cos(angle) * 1.35,
                    1.32,
                    Math.sin(angle) * 1.35,
                ],
                [
                    Math.cos(angle) * 1.35,
                    -1.08,
                    Math.sin(angle) * 1.35,
                ],
            ], 0.115);
        },
    ),
];

/* ============================================================
   04 — TOOLS & WORKFLOW

   Connected process nodes with check marks.
   ============================================================ */

const WORKFLOW_NODES: Point[] = [
    [0, 1.10, 0],
    [-1.28, -0.91, 0],
    [1.28, -0.91, 0],
];

function connectNodes(
    from: Point,
    to: Point,
    nodeRadius: number,
): Fragment {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);

    const direction = b.clone()
        .sub(a)
        .normalize();

    a.addScaledVector(
        direction,
        nodeRadius,
    );

    b.addScaledVector(
        direction,
        -nodeRadius,
    );

    return fragment([
        [a.x, a.y, a.z],
        [b.x, b.y, b.z],
    ], 0.115);
}

const WORKFLOW: Fragment[] = [
    // Six fragments form three circular nodes.
    ...WORKFLOW_NODES.flatMap((node) => [
        fragment(
            verticalArc(node, 0.52, 0, Math.PI),
            0.135,
        ),

        fragment(
            verticalArc(
                node,
                0.52,
                Math.PI,
                TAU,
            ),
            0.135,
        ),
    ]),

    // Three interconnected process paths.
    connectNodes(
        WORKFLOW_NODES[0],
        WORKFLOW_NODES[1],
        0.52,
    ),

    connectNodes(
        WORKFLOW_NODES[0],
        WORKFLOW_NODES[2],
        0.52,
    ),

    connectNodes(
        WORKFLOW_NODES[1],
        WORKFLOW_NODES[2],
        0.52,
    ),

    // Three illuminated metallic check marks.
    ...WORKFLOW_NODES.map(([x, y, z]) =>
        fragment([
            [x - 0.22, y + 0.01, z + 0.16],
            [x - 0.05, y - 0.15, z + 0.16],
            [x + 0.24, y + 0.21, z + 0.16],
        ], 0.085),
    ),
];

/* ============================================================
   FALLING / DEPARTING METAL
   ============================================================ */

function looseFragment(
    index: number,
    departing = false,
): Fragment {

    /* INITIAL SCATTERED COMPOSITION */

    if (!departing) {
        const positions: Point[] = [
            [-1.55, 1.80, 0.15],
            [-0.35, 2.05, -0.35],
            [1.05, 1.75, 0.30],
            [1.85, 0.85, -0.45],

            [-1.95, 0.55, -0.25],
            [-0.65, 0.72, 0.55],
            [0.70, 0.45, -0.40],

            [-1.45, -0.85, 0.40],
            [-0.10, -0.65, -0.25],
            [1.55, -0.75, 0.20],

            [-0.85, -1.95, -0.30],
            [0.80, -1.85, 0.45],
        ];

        const rotations = [
            -0.75,
            1.20,
            0.35,
            -0.90,
            0.60,
            -0.45,
            1.45,
            -1.10,
            0.85,
            0.25,
            -0.55,
            1.05,
        ];

        const [x, y, z] = positions[index];

        const rotation = rotations[index];

        const length =
            0.47 + (index % 4) * 0.11;

        const points: Point[] = [
            [-0.32, -length, 0.12],
            [-0.25, -length * 0.4, 0.32],
            [0.20, length * 0.3, -0.12],
            [0.32, length, 0],
        ];

        return fragment(
            points.map(([px, py, pz]) => [
                x +
                px * Math.cos(rotation) -
                py * Math.sin(rotation),

                y +
                px * Math.sin(rotation) +
                py * Math.cos(rotation),

                z + pz,
            ]),
            0.16,
        );
    }

    /* ORIGINAL DEPARTURE — UNCHANGED */

    const x =
        Math.sin(index * 2.4) * 2.7;

    const y =
        -4.8 - (index % 5) * 1.15;

    const z =
        Math.cos(index * 1.8) * 1.6;

    const rotation = index * 0.73;

    const length =
        0.72 + (index % 3) * 0.22;

    const points: Point[] = [
        [-0.50, -length, 0.12],
        [-0.25, -length * 0.4, 0.32],
        [0.20, length * 0.3, -0.12],
        [0.44, length, 0],
    ];

    return fragment(
        points.map(([px, py, pz]) => [
            x +
            px * Math.cos(rotation) -
            py * Math.sin(rotation),

            y +
            px * Math.sin(rotation) +
            py * Math.cos(rotation),

            z + pz,
        ]),
        0.16,
    );
}

const FALLING = Array.from(
    { length: PIECES },
    (_, index) => looseFragment(index),
);

const DEPARTURE = Array.from(
    { length: PIECES },
    (_, index) => looseFragment(index, true),
);

const FORMATIONS = [
    INTERFACE,
    APPLICATION,
    DATA_SERVICES,
    WORKFLOW,
    DEPARTURE,
];

/* ============================================================
   GEOMETRY GENERATION

   Every piece has the same vertex topology.

   This allows actual geometry morphing instead
   of switching between unrelated models.
   ============================================================ */

function createTube(
    piece: Fragment,
): THREE.TubeGeometry {
    const points = piece.points.map(
        (point) => new THREE.Vector3(...point),
    );

    const curve: THREE.Curve<THREE.Vector3> =
        points.length === 2
            ? new THREE.LineCurve3(
                points[0],
                points[1],
            )
            : new THREE.CatmullRomCurve3(
                points,
                false,
                'centripetal',
            );

    const geometry = new THREE.TubeGeometry(
        curve,
        SEGMENTS,
        piece.radius ?? 0.125,
        RADIAL_SEGMENTS,
        false,
    );

    const positions =
        geometry.getAttribute('position');

    const radialCount = RADIAL_SEGMENTS + 1;

    const curveLength = curve.getLength();

    const capLength = Math.min(
        0.2,
        (piece.radius ?? 0.125) /
        Math.max(curveLength, 0.001),
    );

    /*
     * Rounded ends and slightly flattened
     * cross sections produce polished metal
     * rather than thin wire-frame shapes.
     */

    for (
        let segment = 0;
        segment <= SEGMENTS;
        segment++
    ) {
        const t = segment / SEGMENTS;

        const center = curve.getPointAt(t);

        const normal = geometry.normals[segment];

        const binormal =
            geometry.binormals[segment];

        const distanceFromEnd =
            Math.min(t, 1 - t);

        const capT = clamp(
            distanceFromEnd / capLength,
        );

        const cap = Math.max(
            0.001,
            Math.sqrt(
                1 - Math.pow(1 - capT, 2),
            ),
        );

        for (
            let side = 0;
            side <= RADIAL_SEGMENTS;
            side++
        ) {
            const vertex =
                segment * radialCount + side;

            const angle =
                (side / RADIAL_SEGMENTS) * TAU;

            const radius =
                (piece.radius ?? 0.125) * cap;

            const a =
                -Math.cos(angle) * radius;

            const b =
                Math.sin(angle) * radius * 0.83;

            positions.setXYZ(
                vertex,

                center.x +
                normal.x * a +
                binormal.x * b,

                center.y +
                normal.y * a +
                binormal.y * b,

                center.z +
                normal.z * a +
                binormal.z * b,
            );
        }
    }

    positions.needsUpdate = true;

    geometry.computeVertexNormals();

    return geometry;
}

function createFragmentGeometry(
    index: number,
) {
    const base = createTube(FALLING[index]);

    const morphPositions: THREE.BufferAttribute[] =
        [];

    const morphNormals: THREE.BufferAttribute[] =
        [];

    FORMATIONS.forEach((formation) => {
        const target = createTube(
            formation[index],
        );

        morphPositions.push(
            target.attributes.position.clone(),
        );

        morphNormals.push(
            target.attributes.normal.clone(),
        );

        target.dispose();
    });

    base.morphAttributes.position =
        morphPositions;

    base.morphAttributes.normal =
        morphNormals;

    base.morphTargetsRelative = false;

    return base;
}

/* ============================================================
   METALLIC STUDIO REFLECTIONS
   ============================================================ */

function AlloyEnvironment() {
    const {
        scene,
        invalidate,
    } = useThree();

    useEffect(() => {
        const canvas =
            document.createElement('canvas');

        canvas.width = 1024;
        canvas.height = 512;

        const ctx = canvas.getContext('2d');

        if (!ctx) return;

        const background =
            ctx.createLinearGradient(
                0, 0, 1024, 512,
            );

        background.addColorStop(0, '#1A1514');
        background.addColorStop(0.3, '#49342B');
        background.addColorStop(0.65, '#332B2B');
        background.addColorStop(1, '#151313');

        ctx.fillStyle = background;

        ctx.fillRect(0, 0, 1024, 512);

        const strip = (
            x: number,
            width: number,
            color: string,
        ) => {
            const gradient =
                ctx.createLinearGradient(
                    x - width,
                    0,
                    x + width,
                    0,
                );

            gradient.addColorStop(
                0,
                'transparent',
            );

            gradient.addColorStop(
                0.36,
                color,
            );

            gradient.addColorStop(
                0.64,
                color,
            );

            gradient.addColorStop(
                1,
                'transparent',
            );

            ctx.fillStyle = gradient;

            ctx.fillRect(
                x - width,
                0,
                width * 2,
                512,
            );
        };

        // Broad warm studio key light.
        strip(130, 82, '#FFF3DC');

        // Copper reflection.
        strip(415, 65, '#E2A381');

        // Narrow crisp specular highlight.
        strip(610, 24, '#FFFFFF');

        // Cool titanium fill.
        strip(820, 70, '#C7CED9');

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
            scene.environment = previous;

            texture.dispose();
        };
    }, [scene, invalidate]);

    return null;
}

/* ============================================================
   SCENE ORIENTATION

   Keep recognizable symbols facing the viewer.

   Allow more rotation for genuinely
   dimensional formations.
   ============================================================ */

const ORIENTATIONS: Point[] = [
    // Interface
    [0.06, -0.20, 0],

    // Application
    [0.20, 0.28, 0],

    // Data & Services
    [0.34, -0.28, 0],

    // Tools & Workflow
    [0.08, -0.15, 0],
];

/* ============================================================
   SCROLL CHOREOGRAPHY
   ============================================================ */

function AlloyScene({ progress }: Props) {
    const groupRef =
        useRef<THREE.Group>(null);

    const meshes = useRef<
        Array<THREE.Mesh | null>
    >([]);

    const geometries = useMemo(
        () =>
            Array.from(
                { length: PIECES },
                (_, index) =>
                    createFragmentGeometry(index),
            ),
        [],
    );

    const invalidate = useThree(
        (state) => state.invalidate,
    );

    useEffect(() => {
        invalidate();

        return progress.on(
            'change',
            () => invalidate(),
        );
    }, [progress, invalidate]);

    useEffect(() => {
        return () => {
            geometries.forEach(
                (geometry) => geometry.dispose(),
            );
        };
    }, [geometries]);

    useFrame(({ size }) => {
        const p = clamp(progress.get());

        const group = groupRef.current;

        if (!group) return;

        /*
         * Fit the initial scattered composition
         * inside the available WebGL viewport.
         *
         * Allow sufficient breathing room on both
         * sides, as well as the top and bottom.
         */

        const aspect =
            size.width / Math.max(size.height, 1);

        const introFit = Math.min(
            0.94,
            aspect * 1.05,
        );

        const formationProgress = smooth(
            (p - 0.075) / 0.115,
        );

        group.scale.setScalar(
            lerp(
                introFit,
                1,
                formationProgress,
            ),
        );

        let orientationFrom = 0;
        let orientationTo = 0;
        let orientationAmount = 0;

        if (p >= 0.30 && p < 0.40) {
            orientationFrom = 0;
            orientationTo = 1;

            orientationAmount = smooth(
                (p - 0.30) / 0.10,
            );
        } else if (p >= 0.40 && p < 0.48) {
            orientationFrom = 1;
            orientationTo = 1;
        } else if (p >= 0.48 && p < 0.58) {
            orientationFrom = 1;
            orientationTo = 2;

            orientationAmount = smooth(
                (p - 0.48) / 0.10,
            );
        } else if (p >= 0.58 && p < 0.66) {
            orientationFrom = 2;
            orientationTo = 2;
        } else if (p >= 0.66 && p < 0.76) {
            orientationFrom = 2;
            orientationTo = 3;

            orientationAmount = smooth(
                (p - 0.66) / 0.10,
            );
        } else if (p >= 0.76) {
            orientationFrom = 3;
            orientationTo = 3;
        }

        const a =
            ORIENTATIONS[orientationFrom];

        const b =
            ORIENTATIONS[orientationTo];

        group.rotation.set(
            lerp(a[0], b[0], orientationAmount),

            lerp(a[1], b[1], orientationAmount) +
            Math.sin(p * TAU * 2) * 0.065,

            lerp(a[2], b[2], orientationAmount),
        );

        meshes.current.forEach(
            (mesh, index) => {
                if (!mesh) return;

                const weights =
                    mesh.morphTargetInfluences;

                if (!weights) return;

                weights.fill(0);

                /*
                 * Retain the existing scroll timing.
                 *
                 * -1 = falling geometry
                 *  0 = interface
                 *  1 = application
                 *  2 = data & services
                 *  3 = tools & workflow
                 *  4 = departure
                 */

                let from = -1;
                let to = 0;
                let amount = 0;

                if (p < 0.19) {
                    const start = 0.075;

                    const delay =
                        (index % 6) * 0.005;

                    from = -1;
                    to = 0;

                    amount = smooth(
                        (p - start - delay) /
                        (0.19 - start - delay),
                    );
                } else if (p < 0.40) {
                    from = 0;
                    to = 1;

                    amount = smooth(
                        (p - 0.30) / 0.10,
                    );
                } else if (p < 0.58) {
                    from = 1;
                    to = 2;

                    amount = smooth(
                        (p - 0.48) / 0.10,
                    );
                } else if (p < 0.76) {
                    from = 2;
                    to = 3;

                    amount = smooth(
                        (p - 0.66) / 0.10,
                    );
                } else {
                    from = 3;
                    to = 4;

                    const delay =
                        (index % 4) * 0.008;

                    amount = smooth(
                        (p - 0.86 - delay) /
                        (0.14 - delay),
                    );
                }

                if (from >= 0) {
                    weights[from] = 1 - amount;
                }

                weights[to] = amount;

                /*
                 * Brief spatial separation during
                 * reformation creates breathing room.
                 */

                const separation =
                    from >= 0 && to < 4
                        ? Math.sin(amount * Math.PI) * 0.24
                        : 0;

                const angle =
                    (index / PIECES) * TAU;

                mesh.position.set(
                    Math.cos(angle) * separation,
                    Math.sin(angle) * separation,
                    separation * Math.sin(angle * 2),
                );
            },
        );
    });

    return (
        <>
            <AlloyEnvironment />

            <ambientLight intensity={0.75} />

            <directionalLight
                position={[4, 5, 5]}
                intensity={3.5}
                color="#FFF1DC"
            />

            <directionalLight
                position={[-5, 2, 4]}
                intensity={2.4}
                color="#D1D7E2"
            />

            <pointLight
                position={[2, -3, 4]}
                intensity={10}
                color="#D99A76"
            />

            <group ref={groupRef}>
                {geometries.map(
                    (geometry, index) => (
                        <mesh
                            key={index}
                            args={[geometry]}
                            frustumCulled={false}
                            ref={(mesh) => {
                                meshes.current[index] = mesh;

                                if (mesh) {
                                    const expected =
                                        geometry.morphAttributes.position?.length ?? 0;

                                    if (
                                        !mesh.morphTargetInfluences ||
                                        mesh.morphTargetInfluences.length !== expected
                                    ) {
                                        mesh.updateMorphTargets();
                                    }
                                }
                            }}
                        >
                            <meshPhysicalMaterial
                                color={
                                    MATERIALS[
                                    index % MATERIALS.length
                                    ]
                                }
                                metalness={0.96}
                                roughness={
                                    index % 3 === 0
                                        ? 0.21
                                        : 0.26
                                }
                                envMapIntensity={2.1}
                                clearcoat={0.38}
                                clearcoatRoughness={0.18}
                            />
                        </mesh>
                    ),
                )}
            </group>
        </>
    );
}

/* ============================================================
   WEBGL FALLBACK
   ============================================================ */

function AlloyFallback() {
    return (
        <div
            aria-hidden="true"
            className="
        relative flex h-full w-full
        items-center justify-center
      "
        >
            {Array.from(
                { length: 8 },
                (_, index) => (
                    <div
                        key={index}
                        className="
              absolute
              h-[36%] w-[9%]
              rounded-[42%]
            "
                        style={{
                            transform: `
                rotate(${index * 45}deg)
                translateY(-66%)
              `,
                            background: `
                linear-gradient(
                  112deg,
                  #342521,
                  #AC6944 22%,
                  #E7D2B2 38%,
                  #726562 54%,
                  #C38A60 74%,
                  #392825
                )
              `,
                            boxShadow: `
                inset 1px 0 1px
                #F6E4CF55
              `,
                        }}
                    />
                ),
            )}
        </div>
    );
}

class AlloyBoundary extends Component<
    { children: ReactNode },
    { failed: boolean }
> {
    state = {
        failed: false,
    };

    static getDerivedStateFromError() {
        return {
            failed: true,
        };
    }

    render() {
        if (this.state.failed) {
            return <AlloyFallback />;
        }

        return this.props.children;
    }
}

/* ============================================================
   EXPORTED SCULPTURE
   ============================================================ */

export default function AlloySculpture({
    progress,
}: Props) {
    return (
        <div
            aria-hidden="true"
            className="h-full w-full"
        >
            <AlloyBoundary>
                <Canvas
                    frameloop="demand"
                    dpr={[1, 1.5]}
                    camera={{
                        position: [0, 0, 9.5],
                        fov: 42,
                        near: 0.1,
                        far: 50,
                    }}
                    gl={{
                        alpha: true,
                        antialias: true,
                        powerPreference: 'high-performance',
                    }}
                    fallback={<AlloyFallback />}
                >
                    <AlloyScene progress={progress} />
                </Canvas>
            </AlloyBoundary>
        </div>
    );
}