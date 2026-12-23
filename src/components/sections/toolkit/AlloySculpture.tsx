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

/* ============================================================
   01 — INTERFACE

   RESPONSIVE ALLOY ARCHITECTURE

   A precision-engineered desktop interface
   alongside a fully realized mobile interface.

   Both devices communicate the same UI composition
   adapted to different screen sizes.

   Twelve primary morphing fragments:
   04 — Desktop frame
   02 — Desktop stand
   04 — Smartphone frame
   02 — Responsive content modules
   ============================================================ */

type ResponsivePoint = [number, number];

function responsiveFragment(
    points: ResponsivePoint[],
    radius = 0.10,
    cornerRadius = 0.14,
    depth = 0,
): Fragment {

    /*
     * Smartphone sits partially in front of
     * the desktop rather than independently
     * beside it.
     */

    const isMobile = depth >= 0.5;

    const offsetX = isMobile
        ? -0.58
        : 0;

    const offsetZ = isMobile
        ? 0.24
        : 0;

    return fragment(
        laptopRoundedPath(
            points,
            cornerRadius,
        ).map(
            ([x, y]): Point => [
                x + offsetX,
                y,
                depth + offsetZ,
            ],
        ),
        radius,
    );
}

/* ============================================================
   PRIMARY RESPONSIVE FORMATION
   ============================================================ */

const INTERFACE: Fragment[] = [
    /* ========================================================
       01–04 — DESKTOP DISPLAY

       Landscape proportions and softly rounded
       precision-machined corners.
       ======================================================== */

    // Desktop — upper-left frame
    responsiveFragment([
        [-0.73, 1.65],
        [-2.45, 1.65],
        [-2.45, 0.54],
    ], 0.115, 0.21),

    // Desktop — upper-right frame
    responsiveFragment([
        [-0.61, 1.65],
        [1.15, 1.65],
        [1.15, 0.54],
    ], 0.115, 0.21),

    // Desktop — lower-left frame
    responsiveFragment([
        [-2.45, 0.41],
        [-2.45, -0.65],
        [-0.73, -0.65],
    ], 0.115, 0.21),

    // Desktop — lower-right frame
    responsiveFragment([
        [1.15, 0.41],
        [1.15, -0.65],
        [-0.61, -0.65],
    ], 0.115, 0.21),

    /* ========================================================
       05–06 — ENGINEERED MONITOR STAND
       ======================================================== */

    // Structural support
    fragment([
        [-0.65, -0.65, 0],
        [-0.65, -0.88, 0.03],
        [-0.65, -1.12, 0.12],
        [-0.65, -1.43, 0.30],
    ], 0.115),

    // Rounded desktop support base
    fragment(
        laptopRoundedPath([
            [-1.47, -0.13],
            [-1.47, 0.70],
            [0.17, 0.70],
            [0.17, -0.13],
            [-1.35, -0.13],
        ], 0.20).map(
            ([x, z]): Point => [
                x,
                -1.43,
                z,
            ],
        ),
        0.095,
    ),

    /* ========================================================
       07–10 — SMARTPHONE

       Portrait proportions.
       Slightly forward and partially overlapping
       the desktop's right-hand edge.
       ======================================================== */

    // Smartphone — upper-left
    responsiveFragment([
        [1.62, 1.13],
        [0.96, 1.13],
        [0.96, -0.16],
    ], 0.088, 0.19, 0.63),

    // Smartphone — upper-right
    responsiveFragment([
        [1.73, 1.13],
        [2.38, 1.13],
        [2.38, -0.16],
    ], 0.088, 0.19, 0.63),

    // Smartphone — lower-left
    responsiveFragment([
        [0.96, -0.27],
        [0.96, -1.48],
        [1.62, -1.48],
    ], 0.088, 0.19, 0.63),

    // Smartphone — lower-right
    responsiveFragment([
        [2.38, -0.27],
        [2.38, -1.48],
        [1.73, -1.48],
    ], 0.088, 0.19, 0.63),

    /* ========================================================
       11 — DESKTOP FEATURE COMPONENT

       Content arranged horizontally beside its
       associated information.
       ======================================================== */

    responsiveFragment([
        [-0.70, 0.63],
        [-2.06, 0.63],
        [-2.06, -0.29],
        [-0.49, -0.29],
        [-0.49, 0.63],
        [-0.61, 0.63],
    ], 0.063, 0.13, 0.06),

    /* ========================================================
       12 — MOBILE FEATURE COMPONENT

       Same conceptual component, vertically
       stacked within the mobile interface.
       ======================================================== */

    responsiveFragment([
        [1.56, 0.53],
        [1.17, 0.53],
        [1.17, -0.14],
        [2.16, -0.14],
        [2.16, 0.53],
        [1.70, 0.53],
    ], 0.052, 0.11, 0.69),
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
    [1.30, -1.30, -1.30],
    [1.30, 1.30, -1.30],
    [-1.30, 1.30, -1.30],

    [-1.30, -1.30, 1.30],
    [1.30, -1.30, 1.30],
    [1.30, 1.30, 1.30],
    [-1.30, 1.30, 1.30],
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
            [-0.30, 0.48, 1.06],
            [-0.87, 0.00, 1.06],
            [-0.30, -0.48, 1.06],
        ),
        0.12,
    ),

    // Forward slash /
    fragment([
        [0.23, 0.64, 1.06],
        [-0.23, -0.64, 1.06],
    ], 0.115),

    // Closing bracket >
    fragment(
        cubeCorner(
            [0.30, 0.48, 1.06],
            [0.87, 0.00, 1.06],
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

   A metallic database connected to an integrated
   external service architecture.

   Original 12 morphing fragments retained.
   ============================================================ */

const DATA_CORE_SCALE = 0.78;
const DATA_CORE_X = -0.79;

function dataCorePoint(
    [x, y, z]: Point,
): Point {
    return [
        x * DATA_CORE_SCALE + DATA_CORE_X,
        y * DATA_CORE_SCALE,
        z * DATA_CORE_SCALE,
    ];
}

function dataCoreFragment(
    points: Point[],
    radius: number,
): Fragment {
    return fragment(
        points.map(dataCorePoint),
        radius * DATA_CORE_SCALE,
    );
}

const DATA_SERVICES: Fragment[] = [
    /* THREE DATABASE LEVELS */

    ...Array.from(
        { length: 9 },
        (_, index) => {
            const level = Math.floor(index / 3);
            const part = index % 3;

            const start = (part / 3) * TAU;
            const end = ((part + 1) / 3) * TAU;

            return dataCoreFragment(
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

    /* VERTICAL STRUCTURAL SUPPORTS */

    ...Array.from(
        { length: 3 },
        (_, index) => {
            const angle =
                (index / 3) * TAU + 0.3;

            return dataCoreFragment(
                [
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
                ],
                0.115,
            );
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

/* ============================================================
   AETHER & ALLOY — DEVELOPMENT WORKFLOW

   Version Control → Validation → Deployment
                   → Continuous Improvement

   Original 12 morphing fragments retained.
   ============================================================ */

function workflowNodePoint(
    node: number,
    [x, y, z]: Point,
): Point {
    const center = WORKFLOW_NODES[node];

    return [
        center[0] + x,
        center[1] + y,
        center[2] + z + 0.16,
    ];
}

/* ============================================================
   ROCKET LOCAL COORDINATES

   Rotate a vertical rocket into a diagonal
   upward launch direction.
   ============================================================ */

function rotateWorkflowRocket(
    [x, y, z]: Point,
): Point {
    const angle = -Math.PI / 4;

    return [
        x * Math.cos(angle) -
        y * Math.sin(angle),

        x * Math.sin(angle) +
        y * Math.cos(angle),

        z,
    ];
}

const WORKFLOW_ROCKET_BODY: Point[] = [
    [-0.085, -0.105, 0],

    [-0.135, -0.015, 0],
    [-0.138, 0.075, 0],
    [-0.092, 0.185, 0],

    [0, 0.285, 0],

    [0.092, 0.185, 0],
    [0.138, 0.075, 0],
    [0.135, -0.015, 0],

    [0.085, -0.105, 0],
    [-0.060, -0.105, 0],
];

/* ============================================================
   PRIMARY WORKFLOW SCULPTURE
   ============================================================ */

const WORKFLOW: Fragment[] = [

    /* --------------------------------------------------------
       SIX FRAGMENTS — THREE METALLIC RINGS
       -------------------------------------------------------- */

    ...WORKFLOW_NODES.flatMap(
        (node) => [
            fragment(
                verticalArc(
                    node,
                    0.52,
                    0,
                    Math.PI,
                ),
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
        ],
    ),

    /* --------------------------------------------------------
       THREE FRAGMENTS — WORKFLOW CONNECTIONS
       -------------------------------------------------------- */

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

    /* --------------------------------------------------------
       PRIMARY FRAGMENT 10 — VALIDATION CHECKMARK
       -------------------------------------------------------- */

    fragment(
        [
            [-0.22, 0.01, 0],
            [-0.05, -0.15, 0],
            [0.24, 0.21, 0],
        ].map(
            (point) =>
                workflowNodePoint(
                    0,
                    point as Point,
                ),
        ),
        0.085,
    ),

    /* --------------------------------------------------------
       PRIMARY FRAGMENT 11 — GIT BRANCH TRUNK
       -------------------------------------------------------- */

    fragment(
        [
            [-0.13, -0.23, 0],
            [-0.13, -0.12, 0],
            [-0.13, 0.03, 0],
            [-0.13, 0.15, 0],
            [-0.13, 0.23, 0],
        ].map(
            (point) =>
                workflowNodePoint(
                    1,
                    point as Point,
                ),
        ),
        0.040,
    ),

    /* --------------------------------------------------------
       PRIMARY FRAGMENT 12 — DEPLOYMENT ROCKET
       -------------------------------------------------------- */

    fragment(
        WORKFLOW_ROCKET_BODY.map(
            (point) =>
                workflowNodePoint(
                    2,
                    rotateWorkflowRocket(point),
                ),
        ),
        0.033,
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

/* ============================================================
   NAILY — ENGINEERED ALLOY TOOLKIT

   Opening sculpture assembled from the same twelve
   morphable metallic fragments.

   All geometry is procedural.

   Screen:
   - Precision-rounded rectangular frame
   - Realistic backward screen inclination
   - Central metallic toolbox

   Base:
   - Full-width keyboard deck
   - Left-facing three-quarter perspective

   The existing category and departure formations
   remain completely independent.
   ============================================================ */

type LaptopPoint = [number, number];

/* ============================================================
   PRECISION-ROUNDED POLYLINE

   Straight engineered edges with controlled corner
   radii instead of irregular, organic bends.
   ============================================================ */

function laptopRoundedPath(
    points: LaptopPoint[],
    radius = 0.12,
): LaptopPoint[] {
    if (points.length <= 2) {
        return points;
    }

    const result: LaptopPoint[] = [
        points[0],
    ];

    for (
        let index = 1;
        index < points.length - 1;
        index++
    ) {
        const previous = points[index - 1];
        const current = points[index];
        const next = points[index + 1];

        const ax = previous[0] - current[0];
        const ay = previous[1] - current[1];

        const bx = next[0] - current[0];
        const by = next[1] - current[1];

        const lengthA = Math.hypot(ax, ay);
        const lengthB = Math.hypot(bx, by);

        if (
            lengthA < 0.0001 ||
            lengthB < 0.0001
        ) {
            result.push(current);
            continue;
        }

        const cut = Math.min(
            radius,
            lengthA * 0.45,
            lengthB * 0.45,
        );

        const entry: LaptopPoint = [
            current[0] + (ax / lengthA) * cut,
            current[1] + (ay / lengthA) * cut,
        ];

        const exit: LaptopPoint = [
            current[0] + (bx / lengthB) * cut,
            current[1] + (by / lengthB) * cut,
        ];

        result.push(entry);

        for (
            let step = 1;
            step <= 7;
            step++
        ) {
            const t = step / 7;

            const inverse = 1 - t;

            result.push([
                inverse * inverse * entry[0] +
                2 * inverse * t * current[0] +
                t * t * exit[0],

                inverse * inverse * entry[1] +
                2 * inverse * t * current[1] +
                t * t * exit[1],
            ]);
        }
    }

    result.push(
        points[points.length - 1],
    );

    return result;
}

/* ============================================================
   LAPTOP COORDINATE SYSTEM
   ============================================================ */

const LAPTOP_HINGE_Y = -0.68;

const LAPTOP_HALF_WIDTH = 2.12;

const LAPTOP_SCREEN_TOP = 2.02;

const LAPTOP_DECK_DEPTH = 2.45;

const LAPTOP_SCREEN_TILT = 0.18;

/*
 * Screen coordinates include physical backward tilt.
 * Positive depth offsets place details in front
 * of the screen frame.
 */

function laptopScreenPoint(
    x: number,
    y: number,
    depth = 0,
): Point {
    return [
        x,
        y,
        -(y - LAPTOP_HINGE_Y) *
        LAPTOP_SCREEN_TILT +
        depth,
    ];
}

/*
 * Horizontal keyboard deck extends towards the viewer.
 */

function laptopDeckPoint(
    x: number,
    depth: number,
    height = 0,
): Point {
    return [
        x,
        LAPTOP_HINGE_Y + height,
        depth,
    ];
}

function laptopScreenFragment(
    points: LaptopPoint[],
    thickness = 0.105,
    cornerRadius = 0.15,
    depth = 0,
): Fragment {
    return fragment(
        laptopRoundedPath(
            points,
            cornerRadius,
        ).map(([x, y]) =>
            laptopScreenPoint(
                x,
                y,
                depth,
            ),
        ),
        thickness,
    );
}

function laptopDeckFragment(
    points: LaptopPoint[],
    thickness = 0.105,
    cornerRadius = 0.15,
    height = 0,
): Fragment {
    return fragment(
        laptopRoundedPath(
            points,
            cornerRadius,
        ).map(([x, depth]) =>
            laptopDeckPoint(
                x,
                depth,
                height,
            ),
        ),
        thickness,
    );
}

/* ============================================================
   TWELVE PRIMARY MORPHING PIECES

   4 — Screen frame
   2 — Keyboard deck frame
   6 — Metallic toolbox

   The existing twelve-piece architecture is preserved.
   ============================================================ */

const LAPTOP_FORMATION: Fragment[] = [
    /* ========================================================
       01–04 — PRECISION-CUT SCREEN FRAME
       ======================================================== */

    // Upper-left frame
    laptopScreenFragment([
        [-0.07, LAPTOP_SCREEN_TOP],
        [-LAPTOP_HALF_WIDTH, LAPTOP_SCREEN_TOP],
        [-LAPTOP_HALF_WIDTH, 0.75],
    ], 0.115, 0.20),

    // Upper-right frame
    laptopScreenFragment([
        [0.07, LAPTOP_SCREEN_TOP],
        [LAPTOP_HALF_WIDTH, LAPTOP_SCREEN_TOP],
        [LAPTOP_HALF_WIDTH, 0.75],
    ], 0.115, 0.20),

    // Lower-left frame
    laptopScreenFragment([
        [-LAPTOP_HALF_WIDTH, 0.62],
        [-LAPTOP_HALF_WIDTH, LAPTOP_HINGE_Y],
        [-0.07, LAPTOP_HINGE_Y],
    ], 0.115, 0.17),

    // Lower-right frame
    laptopScreenFragment([
        [LAPTOP_HALF_WIDTH, 0.62],
        [LAPTOP_HALF_WIDTH, LAPTOP_HINGE_Y],
        [0.07, LAPTOP_HINGE_Y],
    ], 0.115, 0.17),

    /* ========================================================
       05–06 — FULL-DEPTH KEYBOARD DECK
       ======================================================== */

    // Left deck frame
    laptopDeckFragment([
        [-LAPTOP_HALF_WIDTH, 0.08],
        [-LAPTOP_HALF_WIDTH, LAPTOP_DECK_DEPTH],
        [-0.07, LAPTOP_DECK_DEPTH],
    ], 0.115, 0.19),

    // Right deck frame
    laptopDeckFragment([
        [LAPTOP_HALF_WIDTH, 0.08],
        [LAPTOP_HALF_WIDTH, LAPTOP_DECK_DEPTH],
        [0.07, LAPTOP_DECK_DEPTH],
    ], 0.115, 0.19),

    /* ========================================================
       07 — TOOLBOX HANDLE
       ======================================================== */

    laptopScreenFragment([
        [-0.42, 1.13],
        [-0.42, 1.45],
        [0.42, 1.45],
        [0.42, 1.13],
    ], 0.075, 0.15, 0.10),

    /* ========================================================
       08 — TOOLBOX LID
       ======================================================== */

    laptopScreenFragment([
        [-0.12, 0.79],
        [-0.98, 0.79],
        [-0.98, 1.11],
        [0.98, 1.11],
        [0.98, 0.79],
        [0.12, 0.79],
    ], 0.085, 0.14, 0.10),

    /* ========================================================
       09–10 — TOOLBOX BODY
       ======================================================== */

    // Left lower body
    laptopScreenFragment([
        [-0.98, 0.67],
        [-0.98, -0.15],
        [-0.06, -0.15],
    ], 0.085, 0.17, 0.10),

    // Right lower body
    laptopScreenFragment([
        [0.98, 0.67],
        [0.98, -0.15],
        [0.06, -0.15],
    ], 0.085, 0.17, 0.10),

    /* ========================================================
       11 — FORGED SPANNER
       ======================================================== */

    laptopScreenFragment([
        [0.33, 0.44],
        [0.52, 0.55],
        [0.55, 0.38],
        [0.42, 0.27],
        [0.23, 0.29],
        [-0.43, -0.01],
    ], 0.067, 0.075, 0.18),

    /* ========================================================
       12 — SCREWDRIVER
       ======================================================== */

    laptopScreenFragment([
        [-0.49, 0.45],
        [-0.28, 0.35],
        [0.46, -0.04],
    ], 0.061, 0.07, 0.33),
];

/*
 * Retain the existing variable name because the
 * geometry morph engine already uses FALLING
 * as its initial geometry.
 */

const FALLING = LAPTOP_FORMATION;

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

/* ============================================================
LAPTOP DETAIL GEOMETRY

Additional miniature components belonging only
to the opening laptop composition.

No images or HTML typography.
Every visible detail is actual tubular geometry.
============================================================ */

type LaptopDetail = {
    piece: Fragment;
    color: string;
};

const LAPTOP_GOLD = '#D7BE91';

const LAPTOP_COPPER = '#B96739';

const LAPTOP_SILVER = '#AEBAC9';

function createLaptopDetails(): LaptopDetail[] {
    const details: LaptopDetail[] = [];

    const add = (
        piece: Fragment,
        color: string,
    ) => {
        details.push({
            piece,
            color,
        });
    };

    /* ========================================================
       PRECISION HINGES
       ======================================================== */

    add(
        fragment([
            laptopDeckPoint(-1.73, 0.055, 0.025),
            laptopDeckPoint(-1.33, 0.055, 0.025),
        ], 0.10),
        LAPTOP_GOLD,
    );

    add(
        fragment([
            laptopDeckPoint(1.33, 0.055, 0.025),
            laptopDeckPoint(1.73, 0.055, 0.025),
        ], 0.10),
        LAPTOP_GOLD,
    );

    /* ========================================================
       REAR KEYBOARD DECK EDGE
       ======================================================== */

    add(
        laptopDeckFragment([
            [-1.99, 0.13],
            [1.99, 0.13],
        ], 0.055),
        LAPTOP_GOLD,
    );

    /* ========================================================
       METALLIC KEYBOARD RAILS

       Reduced thickness relative to the structural
       laptop frame.
       ======================================================== */

    const railColors = [
        LAPTOP_GOLD,
        LAPTOP_COPPER,
        LAPTOP_SILVER,
    ];

    [0.49, 0.82, 1.15].forEach(
        (depth, index) => {
            add(
                laptopDeckFragment([
                    [-1.70, depth],
                    [1.70, depth],
                ], 0.041),
                railColors[index],
            );
        },
    );

    /* ========================================================
       TRACKPAD
       ======================================================== */

    add(
        laptopDeckFragment([
            [-0.63, 1.52],
            [-0.63, 2.10],
            [0.63, 2.10],
            [0.63, 1.52],
            [-0.55, 1.52],
        ], 0.041, 0.10),
        LAPTOP_GOLD,
    );

    /* ========================================================
       TOOLBOX LATCH
       ======================================================== */

    add(
        laptopScreenFragment([
            [-0.11, 0.93],
            [-0.11, 0.59],
            [0.11, 0.59],
            [0.11, 0.93],
        ], 0.042, 0.07, 0.22),
        LAPTOP_GOLD,
    );

    /* ========================================================
       NAILY — MINIATURE FORGED ALLOY LETTERING

       Individual strokes form the five letters.
       Each stroke uses the same tube geometry
       and physically reflective metal material.
       ======================================================== */

    const glyphs: LaptopPoint[][][] = [
        // N
        [
            [
                [0, 0],
                [0, 1],
                [0.65, 0],
                [0.65, 1],
            ],
        ],

        // A
        [
            [
                [0, 0],
                [0.34, 1],
                [0.68, 0],
            ],
            [
                [0.15, 0.42],
                [0.53, 0.42],
            ],
        ],

        // I
        [
            [
                [0.30, 0],
                [0.30, 1],
            ],
        ],

        // L
        [
            [
                [0, 1],
                [0, 0],
                [0.61, 0],
            ],
        ],

        // Y
        [
            [
                [0, 1],
                [0.34, 0.50],
                [0.68, 1],
            ],
            [
                [0.34, 0.50],
                [0.34, 0],
            ],
        ],
    ];

    const letterHeight = 0.22;

    const letterAdvance = 0.185;

    const originX = -1.80;

    const originY = 1.62;

    glyphs.forEach(
        (letter, letterIndex) => {
            letter.forEach((stroke) => {
                add(
                    laptopScreenFragment(
                        stroke.map(
                            ([x, y]) => [
                                originX +
                                letterIndex *
                                letterAdvance +
                                x * letterHeight,

                                originY +
                                y * letterHeight,
                            ],
                        ),
                        0.022,
                        0.016,
                        0.12,
                    ),
                    letterIndex === 2
                        ? LAPTOP_SILVER
                        : letterIndex === 1 ||
                            letterIndex === 4
                            ? LAPTOP_COPPER
                            : LAPTOP_GOLD,
                );
            });
        },
    );

    return details;
}

const LAPTOP_DETAILS = createLaptopDetails();

/* ============================================================
   INTRO DETAIL COMPONENT

   The main twelve pieces continue to use the
   existing morph targets.

   Small laptop-specific details retract during
   the original first transformation interval.

   Entirely scroll-driven and reversible.
   ============================================================ */

function AlloyLaptopDetails({
    progress,
}: Props) {
    const detailMeshes = useRef<
        Array<THREE.Mesh | null>
    >([]);

    const detailGeometries = useMemo(
        () =>
            LAPTOP_DETAILS.map(
                ({ piece, color }) => {
                    const geometry =
                        createTube(piece);

                    geometry.computeBoundingBox();

                    const center =
                        new THREE.Vector3();

                    geometry.boundingBox?.getCenter(
                        center,
                    );

                    geometry.translate(
                        -center.x,
                        -center.y,
                        -center.z,
                    );

                    return {
                        geometry,
                        center,
                        color,
                    };
                },
            ),
        [],
    );

    useEffect(() => {
        return () => {
            detailGeometries.forEach(
                ({ geometry }) => {
                    geometry.dispose();
                },
            );
        };
    }, [detailGeometries]);

    useFrame(() => {
        const p = clamp(
            progress.get(),
        );

        detailMeshes.current.forEach(
            (mesh, index) => {
                if (!mesh) return;

                const { center } =
                    detailGeometries[index];

                const delay =
                    (index % 5) * 0.004;

                const amount = smooth(
                    (
                        p -
                        0.075 -
                        delay
                    ) /
                    (
                        0.115 -
                        delay
                    ),
                );

                const remaining =
                    1 - amount;

                mesh.visible =
                    remaining > 0.005;

                mesh.scale.setScalar(
                    Math.max(
                        remaining,
                        0.001,
                    ),
                );

                /*
                 * Retract towards the primary
                 * metallic assembly instead of
                 * abruptly switching visibility.
                 */

                mesh.position.copy(center);

                mesh.position.multiplyScalar(
                    1 - amount * 0.65,
                );
            },
        );
    });

    return (
        <group>
            {detailGeometries.map(
                (
                    {
                        geometry,
                        center,
                        color,
                    },
                    index,
                ) => (
                    <mesh
                        key={index}
                        geometry={geometry}
                        position={center}
                        frustumCulled={false}
                        ref={(mesh) => {
                            detailMeshes.current[
                                index
                            ] = mesh;
                        }}
                    >
                        <meshPhysicalMaterial
                            color={color}
                            metalness={0.96}
                            roughness={0.21}
                            envMapIntensity={2.1}
                            clearcoat={0.38}
                            clearcoatRoughness={0.18}
                        />
                    </mesh>
                ),
            )}
        </group>
    );
}

/* ============================================================
   RESPONSIVE INTERFACE — DETAIL GEOMETRY

   Desktop and mobile deliberately share
   the same component language:

   - Header
   - Feature module
   - Content lines
   - Primary action

   Additional smartphone hardware details reinforce
   its identity without adding unnecessary decoration.
   ============================================================ */

type ResponsiveDetail = {
    piece: Fragment;
    color: string;
};

function createResponsiveDetails(): ResponsiveDetail[] {
    const details: ResponsiveDetail[] = [];

    const gold = '#D7BE91';
    const copper = '#B96739';
    const silver = '#AEBAC9';

    const add = (
        piece: Fragment,
        color: string,
    ) => {
        details.push({
            piece,
            color,
        });
    };

    /* ========================================================
       DESKTOP — RESPONSIVE UI
       ======================================================== */

    // Header
    add(
        responsiveFragment([
            [-2.06, 1.15],
            [0.79, 1.15],
        ], 0.065, 0, 0.08),
        gold,
    );

    // Content heading
    add(
        responsiveFragment([
            [-0.18, 0.59],
            [0.72, 0.59],
        ], 0.049, 0, 0.08),
        silver,
    );

    // Supporting content
    add(
        responsiveFragment([
            [-0.18, 0.34],
            [0.65, 0.34],
        ], 0.040, 0, 0.08),
        silver,
    );

    // Primary action button
    add(
        responsiveFragment([
            [0.10, 0.03],
            [-0.18, 0.03],
            [-0.18, -0.27],
            [0.67, -0.27],
            [0.67, 0.03],
            [0.19, 0.03],
        ], 0.052, 0.14, 0.09),
        copper,
    );

    /* ========================================================
       MOBILE — ADAPTED UI
       ======================================================== */

    // Mobile header
    add(
        responsiveFragment([
            [1.18, 0.79],
            [2.16, 0.79],
        ], 0.045, 0, 0.71),
        gold,
    );

    // Stacked content heading
    add(
        responsiveFragment([
            [1.20, -0.36],
            [2.13, -0.36],
        ], 0.037, 0, 0.71),
        silver,
    );

    // Stacked supporting content
    add(
        responsiveFragment([
            [1.20, -0.53],
            [1.98, -0.53],
        ], 0.033, 0, 0.71),
        silver,
    );

    // Mobile primary action
    add(
        responsiveFragment([
            [1.56, -0.76],
            [1.28, -0.76],
            [1.28, -1.04],
            [2.06, -1.04],
            [2.06, -0.76],
            [1.68, -0.76],
        ], 0.043, 0.12, 0.71),
        copper,
    );

    /* ========================================================
       SMARTPHONE HARDWARE
       ======================================================== */

    // Earpiece / camera bar
    add(
        responsiveFragment([
            [1.50, 0.99],
            [1.84, 0.99],
        ], 0.027, 0, 0.71),
        silver,
    );

    // Bottom navigation gesture indicator
    add(
        responsiveFragment([
            [1.43, -1.30],
            [1.91, -1.30],
        ], 0.024, 0, 0.71),
        gold,
    );

    // Upper physical side control
    add(
        fragment([
            [0.30, 0.68, 0.87],
            [0.30, 0.41, 0.87],
        ], 0.035),
        copper,
    );

    // Lower physical side control
    add(
        fragment([
            [0.30, 0.29, 0.87],
            [0.30, 0.06, 0.87],
        ], 0.035),
        gold,
    );

    return details;
}

const RESPONSIVE_DETAILS =
    createResponsiveDetails();

/* ============================================================
   RESPONSIVE INTERFACE DETAIL CHOREOGRAPHY

   Reveal the additional UI components as the
   primary Interface sculpture assembles.

   Hold throughout the Interface chapter.

   Retract them as the primary fragments
   transition into Application.

   No timers. Fully reversible.
   ============================================================ */

function AlloyInterfaceDetails({
    progress,
}: Props) {
    const detailMeshes = useRef<
        Array<THREE.Mesh | null>
    >([]);
    const phoneOcclusionRef =
        useRef<THREE.Mesh>(null);

    const detailGeometries = useMemo(
        () =>
            RESPONSIVE_DETAILS.map(
                ({ piece, color }) => {
                    const geometry =
                        createTube(piece);

                    geometry.computeBoundingBox();

                    const center =
                        new THREE.Vector3();

                    geometry.boundingBox?.getCenter(
                        center,
                    );

                    geometry.translate(
                        -center.x,
                        -center.y,
                        -center.z,
                    );

                    return {
                        geometry,
                        center,
                        color,
                    };
                },
            ),
        [],
    );

    useEffect(() => {
        return () => {
            detailGeometries.forEach(
                ({ geometry }) => {
                    geometry.dispose();
                },
            );
        };
    }, [detailGeometries]);

    useFrame(() => {
        const p = clamp(
            progress.get(),
        );

        /*
         * Invisible smartphone depth mask.
         *
         * Prevents the monitor behind the phone
         * from interfering with its foreground UI.
         *
         * Writes depth only, never visible color.
         */

        const occlusionArrival = smooth(
            (p - 0.155) / 0.035,
        );

        const occlusionDeparture = smooth(
            (p - 0.30) / 0.035,
        );

        const occlusionPresence =
            occlusionArrival *
            (1 - occlusionDeparture);

        if (phoneOcclusionRef.current) {
            phoneOcclusionRef.current.visible =
                occlusionPresence > 0.005;

            phoneOcclusionRef.current.scale.setScalar(
                Math.max(
                    occlusionPresence,
                    0.001,
                ),
            );
        }

        detailMeshes.current.forEach(
            (mesh, index) => {
                if (!mesh) return;

                const { center } =
                    detailGeometries[index];

                /*
                 * Details assemble towards the end
                 * of the original laptop-to-interface
                 * transformation.
                 */

                const delay =
                    (index % 4) * 0.004;

                const arrival = smooth(
                    (p - 0.125 - delay) /
                    (0.065 - delay),
                );

                /*
                 * Preserve the original Interface
                 * reading interval.
                 */

                const departure = smooth(
                    (p - 0.30 - delay) /
                    (0.10 - delay),
                );

                const presence =
                    arrival * (1 - departure);

                mesh.visible =
                    presence > 0.005;

                mesh.scale.setScalar(
                    Math.max(
                        presence,
                        0.001,
                    ),
                );

                /*
                 * Components resolve into their
                 * exact physical positions.
                 */

                mesh.position.copy(center);

                mesh.position.multiplyScalar(
                    0.65 + presence * 0.35,
                );
            },
        );
    });

    return (
        <group>

            {/* Invisible foreground occlusion surface */}

            <mesh
                ref={phoneOcclusionRef}
                position={[1.09, -0.175, 0.84]}
                renderOrder={-20}
                visible={false}
                frustumCulled={false}
            >
                <planeGeometry
                    args={[1.30, 2.49]}
                />

                <meshBasicMaterial
                    colorWrite={false}
                    depthWrite={true}
                    depthTest={true}
                    side={THREE.DoubleSide}
                />
            </mesh>

            {detailGeometries.map(
                (
                    {
                        geometry,
                        center,
                        color,
                    },
                    index,
                ) => (
                    <mesh
                        key={index}
                        geometry={geometry}
                        position={center}
                        frustumCulled={false}
                        ref={(mesh) => {
                            detailMeshes.current[
                                index
                            ] = mesh;
                        }}
                    >
                        <meshPhysicalMaterial
                            color={color}
                            metalness={0.96}
                            roughness={0.21}
                            envMapIntensity={2.1}
                            clearcoat={0.38}
                            clearcoatRoughness={0.18}
                        />
                    </mesh>
                ),
            )}
        </group>
    );
}

/* ============================================================
   APPLICATION — ALLOY EXECUTION ENGINE

   REQ → APPLICATION LOGIC → RES

   The existing twelve primary morphing pieces
   remain completely unchanged.

   Additional procedural geometry communicates:

   - Incoming API requests
   - Application execution
   - Service connection endpoints
   - Outgoing responses

   No images.
   No HTML text.
   All details are physical metallic geometry.
   ============================================================ */

type ExecutionDetail = {
    piece: Fragment;
    color: string;
};

type ExecutionPoint2D = [number, number];

const EXECUTION_GOLD = '#D7BE91';

const EXECUTION_COPPER = '#B96739';

const EXECUTION_SILVER = '#AEBAC9';

/* ============================================================
   METALLIC EXECUTION GLYPHS

   Each letter is constructed independently
   using physically reflective tubular strokes.
   ============================================================ */

const EXECUTION_GLYPHS: Record<
    string,
    ExecutionPoint2D[][]
> = {
    R: [
        [
            [0, 0],
            [0, 1],
            [0.45, 1],
            [0.65, 0.88],
            [0.65, 0.65],
            [0.45, 0.50],
            [0, 0.50],
        ],
        [
            [0.31, 0.50],
            [0.68, 0],
        ],
    ],

    E: [
        [
            [0.65, 1],
            [0, 1],
            [0, 0],
            [0.65, 0],
        ],
        [
            [0, 0.50],
            [0.53, 0.50],
        ],
    ],

    Q: [
        [
            [0.30, 1],
            [0.10, 0.93],
            [0, 0.76],
            [0, 0.24],
            [0.10, 0.07],
            [0.30, 0],
            [0.44, 0],
            [0.61, 0.07],
            [0.70, 0.24],
            [0.70, 0.76],
            [0.61, 0.93],
            [0.44, 1],
            [0.36, 1],
        ],
        [
            [0.43, 0.30],
            [0.76, -0.06],
        ],
    ],

    S: [
        [
            [0.65, 1],
            [0.16, 1],
            [0, 0.84],
            [0, 0.65],
            [0.15, 0.51],
            [0.50, 0.46],
            [0.65, 0.31],
            [0.65, 0.15],
            [0.50, 0],
            [0, 0],
        ],
    ],
};

/* ============================================================
   APPLICATION DETAIL CONSTRUCTION
   ============================================================ */

function createExecutionDetails(): ExecutionDetail[] {
    const details: ExecutionDetail[] = [];

    const add = (
        piece: Fragment,
        color: string,
    ) => {
        details.push({
            piece,
            color,
        });
    };

    /* ========================================================
       MEASURE THE EXISTING APPLICATION CUBE

       Derive all new attachment positions directly
       from the approved Application geometry.

       No hardcoded replacement cube.
       ======================================================== */

    const bounds = new THREE.Box3();

    APPLICATION.forEach((piece) => {
        piece.points.forEach((point) => {
            bounds.expandByPoint(
                new THREE.Vector3(...point),
            );
        });
    });

    const center = bounds.getCenter(
        new THREE.Vector3(),
    );

    const size = bounds.getSize(
        new THREE.Vector3(),
    );

    const unit = Math.max(
        Math.min(size.x, size.y),
        0.001,
    );

    const portRadius = unit * 0.105;

    const portThickness = unit * 0.022;

    const arrowThickness = unit * 0.025;

    const arrowLength = size.x * 0.275;

    /* ========================================================
       REQUEST AND RESPONSE CONNECTION POINTS

       Request attaches to the left-rear edge.

       Response attaches to the right-front edge.
       The offset reinforces the cube's spatial depth.
       ======================================================== */

    const requestPort: Point = [
        bounds.min.x - unit * 0.035,
        center.y,
        bounds.min.z,
    ];

    const responsePort: Point = [
        bounds.max.x + unit * 0.035,
        center.y,
        bounds.max.z,
    ];

    /*
     * Ports and arrows share one directional axis.
     * A slight depth inclination makes the circular
     * attachment rings more readable from the camera.
     */

    const axis = new THREE.Vector3(
        1,
        0,
        0.30,
    ).normalize();

    function offsetPoint(
        origin: Point,
        distance: number,
        height = 0,
    ): Point {
        return [
            origin[0] + axis.x * distance,
            origin[1] + height,
            origin[2] + axis.z * distance,
        ];
    }

    /* ========================================================
       FORGED METALLIC CONNECTION SOCKETS
       ======================================================== */

    function addSocket(
        origin: Point,
        direction: -1 | 1,
        outerColor: string,
    ) {
        const socketLayers = [
            {
                distance: 0,
                radius: portRadius,
                thickness: portThickness,
                color: outerColor,
            },
            {
                distance:
                    direction * unit * 0.034,
                radius: portRadius * 0.71,
                thickness:
                    portThickness * 0.75,
                color: EXECUTION_COPPER,
            },
        ];

        socketLayers.forEach((layer) => {
            const socketCenter = offsetPoint(
                origin,
                layer.distance,
            );

            const ring: Point[] = Array.from(
                { length: 37 },
                (_, index) => {
                    const angle =
                        0.025 +
                        (index / 36) *
                        (Math.PI * 2 - 0.05);

                    const vertical =
                        Math.cos(angle) *
                        layer.radius;

                    const transverse =
                        Math.sin(angle) *
                        layer.radius;

                    return [
                        socketCenter[0] -
                        axis.z * transverse,

                        socketCenter[1] +
                        vertical,

                        socketCenter[2] +
                        axis.x * transverse,
                    ];
                },
            );

            add(
                fragment(
                    ring,
                    layer.thickness,
                ),
                layer.color,
            );
        });
    }

    addSocket(
        requestPort,
        -1,
        EXECUTION_GOLD,
    );

    addSocket(
        responsePort,
        1,
        EXECUTION_SILVER,
    );

    /* ========================================================
       INCOMING REQUEST ARROW

       Arrow travels towards the application.
       ======================================================== */

    const requestStart = offsetPoint(
        requestPort,
        -arrowLength,
    );

    const requestTip = offsetPoint(
        requestPort,
        -unit * 0.095,
    );

    add(
        fragment([
            requestStart,
            requestTip,
        ], arrowThickness),
        EXECUTION_GOLD,
    );

    const requestHeadBase = offsetPoint(
        requestTip,
        -unit * 0.095,
    );

    add(
        fragment([
            [
                requestHeadBase[0],
                requestHeadBase[1] +
                unit * 0.068,
                requestHeadBase[2],
            ],
            requestTip,
            [
                requestHeadBase[0],
                requestHeadBase[1] -
                unit * 0.068,
                requestHeadBase[2],
            ],
        ], arrowThickness),
        EXECUTION_GOLD,
    );

    /* ========================================================
       OUTGOING RESPONSE ARROW

       Arrow travels away from the application.
       ======================================================== */

    const responseStart = offsetPoint(
        responsePort,
        unit * 0.075,
    );

    const responseTip = offsetPoint(
        responsePort,
        arrowLength,
    );

    add(
        fragment([
            responseStart,
            responseTip,
        ], arrowThickness),
        EXECUTION_COPPER,
    );

    const responseHeadBase = offsetPoint(
        responseTip,
        -unit * 0.095,
    );

    add(
        fragment([
            [
                responseHeadBase[0],
                responseHeadBase[1] +
                unit * 0.068,
                responseHeadBase[2],
            ],
            responseTip,
            [
                responseHeadBase[0],
                responseHeadBase[1] -
                unit * 0.068,
                responseHeadBase[2],
            ],
        ], arrowThickness),
        EXECUTION_COPPER,
    );

    /* ========================================================
       INTERNAL EXECUTION PATHWAY

       A restrained metallic route connects the
       two service endpoints behind the primary
       code symbol.
       ======================================================== */

    const pathwayY =
 center.y - size.y * 0.30;

    const innerLeft =
        bounds.min.x + size.x * 0.21;

    const innerRight =
        bounds.max.x - size.x * 0.21;

    const rearDepth =
        bounds.min.z + size.z * 0.18;

    add(
        fragment([
            requestPort,

            [
                innerLeft,
                center.y,
                rearDepth,
            ],

            [
                innerLeft +
                size.x * 0.07,
                center.y -
                size.y * 0.035,
                rearDepth,
            ],

            [
                innerLeft +
                size.x * 0.11,
                pathwayY,
                rearDepth,
            ],

            [
                innerRight -
                size.x * 0.11,
                pathwayY,
                rearDepth,
            ],

            [
                innerRight -
                size.x * 0.07,
                center.y -
                size.y * 0.035,
                center.z,
            ],

            [
                innerRight,
                center.y,
                center.z,
            ],

            responsePort,

        ], unit * 0.019),
        '#BDA47C',
    );

    /* ========================================================
       MINIATURE METALLIC LETTERING

       True geometry, identical in principle
       to our laptop's forged NAILY lettering.
       ======================================================== */

    function addExecutionLabel(
        word: string,
        anchor: Point,
        color: string,
    ) {
       const letterHeight = unit * 0.088;

        const letterAdvance =
            letterHeight * 0.92;

        const labelWidth =
            word.length * letterAdvance;

        const originX =
            anchor[0] - labelWidth / 2;

        const originY =
            anchor[1] + unit * 0.15;

        const originZ =
            anchor[2] + unit * 0.055;

        [...word].forEach(
            (letter, letterIndex) => {
                const glyph =
                    EXECUTION_GLYPHS[letter];

                if (!glyph) return;

                glyph.forEach((stroke) => {
                    const rounded =
                        laptopRoundedPath(
                            stroke,
                            0.07,
                        );

                    const points: Point[] =
                        rounded.map(([x, y]) => [
                            originX +
                            letterIndex *
                            letterAdvance +
                            x * letterHeight,

                            originY +
                            y * letterHeight,

                            originZ,
                        ]);

                    add(
                        fragment(
                            points,
                            unit * 0.011,
                        ),
                        color,
                    );
                });
            },
        );
    }

    /* ========================================================
       REQ — REQUEST

       Positioned above the incoming arrow,
       fully outside the application cube.
       ======================================================== */

    addExecutionLabel(
        'REQ',
        offsetPoint(
            requestPort,
            -arrowLength * 0.78,
        ),
        EXECUTION_GOLD,
    );

    /* ========================================================
       RES — RESPONSE

       Positioned above the outgoing arrow,
       fully outside the application cube.
       ======================================================== */

    addExecutionLabel(
        'RES',
        offsetPoint(
            responsePort,
            arrowLength * 0.78,
        ),
        EXECUTION_COPPER,
    );

    return details;
}

const EXECUTION_DETAILS =
    createExecutionDetails();

/* ============================================================
APPLICATION EXECUTION — DETAIL CHOREOGRAPHY

0.30 → 0.40
Interface reconstructs into Application.

0.40 → 0.48
Completed Application remains visible.

0.48 → 0.58
Application reconstructs into Data & Services.

The original intervals remain unchanged.
============================================================ */

function AlloyApplicationDetails({
    progress,
}: Props) {
    const detailMeshes = useRef<
        Array<THREE.Mesh | null>
    >([]);

    const detailGeometries = useMemo(
        () =>
            EXECUTION_DETAILS.map(
                ({ piece, color }) => {
                    const geometry =
                        createTube(piece);

                    geometry.computeBoundingBox();

                    const center =
                        new THREE.Vector3();

                    geometry.boundingBox?.getCenter(
                        center,
                    );

                    /*
                     * Center each piece independently
                     * for controlled assembly and
                     * retraction.
                     */

                    geometry.translate(
                        -center.x,
                        -center.y,
                        -center.z,
                    );

                    return {
                        geometry,
                        center,
                        color,
                    };
                },
            ),
        [],
    );

    useEffect(() => {
        return () => {
            detailGeometries.forEach(
                ({ geometry }) => {
                    geometry.dispose();
                },
            );
        };
    }, [detailGeometries]);

    useFrame(() => {
        const p = clamp(
            progress.get(),
        );

        detailMeshes.current.forEach(
            (mesh, index) => {
                if (!mesh) return;

                const { center } =
                    detailGeometries[index];

                /*
                 * Small stagger preserves the
                 * sensation of physical assembly.
                 */

                const delay =
                    (index % 5) * 0.003;

                /* ==========================================
                   ARRIVAL
                   ========================================== */

                const arrival = smooth(
                    (
                        p -
                        0.335 -
                        delay
                    ) /
                    (
                        0.065 -
                        delay
                    ),
                );

                /* ==========================================
                   DEPARTURE
                   ========================================== */

                const departure = smooth(
                    (
                        p -
                        0.48 -
                        delay
                    ) /
                    (
                        0.10 -
                        delay
                    ),
                );

                const presence =
                    arrival *
                    (1 - departure);

                mesh.visible =
                    presence > 0.005;

                mesh.scale.setScalar(
                    Math.max(
                        presence,
                        0.001,
                    ),
                );

                /*
                 * Metal pieces emerge from the
                 * application assembly and retract
                 * during the next reconstruction.
                 */

                mesh.position.copy(center);

                mesh.position.multiplyScalar(
                    0.65 +
                    presence * 0.35,
                );
            },
        );
    });

    return (
        <group>
            {detailGeometries.map(
                (
                    {
                        geometry,
                        center,
                        color,
                    },
                    index,
                ) => (
                    <mesh
                        key={index}
                        geometry={geometry}
                        position={center}
                        visible={false}
                        frustumCulled={false}
                        ref={(mesh) => {
                            detailMeshes.current[
                                index
                            ] = mesh;
                        }}
                    >
                        <meshPhysicalMaterial
                            color={color}
                            metalness={0.96}
                            roughness={0.21}
                            envMapIntensity={2.1}
                            clearcoat={0.38}
                            clearcoatRoughness={0.18}
                        />
                    </mesh>
                ),
            )}
        </group>
    );
}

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
    // Interface — product photography perspective
    [0.015, 0.48, 0],

// Application — execution engine perspective
[0.065, 0.30, 0],

    // Data & Services
    [0.34, -0.28, 0],

// Tools & Workflow — subtle three-quarter perspective
[0.12, -0.24, 0],
];

/* ============================================================
   AETHER & ALLOY — INTEGRATED DATA NETWORK

   Database records.
   Physical service pipelines.
   Cloud infrastructure.
   Payment integrations.

   All elements are procedural Three.js geometry.
   ============================================================ */

type DataNetworkPiece = {
    points: Point[];
    radius: number;
    color: string;
    region: 'records' | 'services';
};

const DATA_NETWORK_METALS = {
    champagne: '#D4B88C',
    copper: '#BD7145',
    silver: '#B5C1CE',
};

/* ============================================================
   NETWORK GEOMETRY
   ============================================================ */

const DATA_NETWORK_PIECES: DataNetworkPiece[] = [

    /* --------------------------------------------------------
       DATABASE — STORED RECORDS
       -------------------------------------------------------- */

    {
        points: [
            [-1.32, 0.63, 0.52],
            [-0.62, 0.63, 0.52],
        ],
        radius: 0.048,
        color: DATA_NETWORK_METALS.champagne,
        region: 'records',
    },

    {
        points: [
            [-1.32, 0.43, 0.52],
            [-0.83, 0.43, 0.52],
        ],
        radius: 0.038,
        color: DATA_NETWORK_METALS.silver,
        region: 'records',
    },

    {
        points: [
            [-1.32, -0.28, 0.52],
            [-0.59, -0.28, 0.52],
        ],
        radius: 0.048,
        color: DATA_NETWORK_METALS.copper,
        region: 'records',
    },

    {
        points: [
            [-1.32, -0.48, 0.52],
            [-0.87, -0.48, 0.52],
        ],
        radius: 0.038,
        color: DATA_NETWORK_METALS.silver,
        region: 'records',
    },

    /* --------------------------------------------------------
       PRIMARY DATA PIPELINE
       -------------------------------------------------------- */

    {
        points: [
            [0.24, 0.09, 0.08],
            [0.43, 0.09, 0.08],
            [0.57, 0.09, 0.12],
        ],
        radius: 0.055,
        color: DATA_NETWORK_METALS.champagne,
        region: 'services',
    },

    /* --------------------------------------------------------
       CLOUD SERVICE BRANCH
       -------------------------------------------------------- */

    {
        points: [
            [0.57, 0.09, 0.12],
            [0.68, 0.16, 0.12],
            [0.68, 0.50, 0.12],
            [0.75, 0.64, 0.12],
            [0.84, 0.64, 0.12],
        ],
        radius: 0.043,
        color: DATA_NETWORK_METALS.copper,
        region: 'services',
    },

    /* --------------------------------------------------------
       POLISHED CLOUD SCULPTURE
       -------------------------------------------------------- */

    {
        points: [
            [0.84, 0.64, 0.12],

            [0.72, 0.70, 0.12],
            [0.67, 0.82, 0.12],
            [0.71, 0.96, 0.12],
            [0.82, 1.04, 0.12],
            [0.95, 1.04, 0.12],

            [0.99, 1.22, 0.12],
            [1.11, 1.36, 0.12],
            [1.28, 1.40, 0.12],
            [1.45, 1.34, 0.12],
            [1.56, 1.20, 0.12],
            [1.57, 1.08, 0.12],
        ],
        radius: 0.067,
        color: DATA_NETWORK_METALS.silver,
        region: 'services',
    },

    {
        points: [
            [1.60, 1.06, 0.12],
            [1.73, 1.04, 0.12],
            [1.83, 0.93, 0.12],
            [1.84, 0.79, 0.12],
            [1.75, 0.68, 0.12],
            [1.62, 0.64, 0.12],
            [0.87, 0.64, 0.12],
        ],
        radius: 0.067,
        color: DATA_NETWORK_METALS.champagne,
        region: 'services',
    },

    /* --------------------------------------------------------
       PAYMENT SERVICE BRANCH
       -------------------------------------------------------- */

    {
        points: [
            [0.57, 0.09, 0.12],
            [0.68, -0.02, 0.12],
            [0.68, -0.53, 0.12],
            [0.77, -0.65, 0.12],
            [0.85, -0.65, 0.12],
        ],
        radius: 0.043,
        color: DATA_NETWORK_METALS.silver,
        region: 'services',
    },

    /* --------------------------------------------------------
       PAYMENT CARD — METALLIC UPPER FRAME
       -------------------------------------------------------- */

    {
        points: [
            [0.85, -0.65, 0.12],
            [0.85, -0.42, 0.12],
            [0.89, -0.31, 0.12],
            [1.00, -0.27, 0.12],
            [1.74, -0.27, 0.12],
            [1.85, -0.31, 0.12],
            [1.89, -0.42, 0.12],
            [1.89, -0.65, 0.12],
        ],
        radius: 0.063,
        color: DATA_NETWORK_METALS.copper,
        region: 'services',
    },

    /* PAYMENT CARD — LOWER FRAME */

    {
        points: [
            [1.89, -0.70, 0.12],
            [1.89, -0.94, 0.12],
            [1.85, -1.05, 0.12],
            [1.74, -1.09, 0.12],
            [1.00, -1.09, 0.12],
            [0.89, -1.05, 0.12],
            [0.85, -0.94, 0.12],
            [0.85, -0.70, 0.12],
        ],
        radius: 0.063,
        color: DATA_NETWORK_METALS.champagne,
        region: 'services',
    },

    /* CARD MAGNETIC STRIP */

    {
        points: [
            [0.96, -0.47, 0.15],
            [1.78, -0.47, 0.15],
        ],
        radius: 0.042,
        color: DATA_NETWORK_METALS.silver,
        region: 'services',
    },

    /* METALLIC PAYMENT CHIP */

    {
        points: [
            [1.02, -0.68, 0.16],
            [1.20, -0.68, 0.16],
            [1.23, -0.71, 0.16],
            [1.23, -0.82, 0.16],
            [1.20, -0.85, 0.16],
            [1.02, -0.85, 0.16],
            [0.99, -0.82, 0.16],
            [0.99, -0.71, 0.16],
            [1.02, -0.68, 0.16],
        ],
        radius: 0.028,
        color: DATA_NETWORK_METALS.champagne,
        region: 'services',
    },

    /* CARD DETAIL */

    {
        points: [
            [1.45, -0.83, 0.15],
            [1.75, -0.83, 0.15],
        ],
        radius: 0.029,
        color: DATA_NETWORK_METALS.silver,
        region: 'services',
    },
];

/* ============================================================
   REVERSIBLE SERVICE ASSEMBLY
   ============================================================ */

function DataServicesDetails({
    progress,
}: Props) {
    const recordsRef =
        useRef<THREE.Group>(null);

    const servicesRef =
        useRef<THREE.Group>(null);

    const geometries = useMemo(
        () =>
            DATA_NETWORK_PIECES.map(
                (piece) =>
                    createTube(
                        fragment(
                            piece.points,
                            piece.radius,
                        ),
                    ),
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

    useFrame(() => {
        const p = clamp(progress.get());

        /*
         * Existing Data & Services timeline:
         *
         * 0.48 → 0.58 : database formation
         * 0.58 → 0.66 : completed sculpture
         * 0.66 → 0.76 : workflow transformation
         */

        const recordsArrival = smooth(
            clamp((p - 0.525) / 0.045),
        );

        const servicesArrival = smooth(
            clamp((p - 0.545) / 0.035),
        );

        const departure =
            1 -
            smooth(
                clamp((p - 0.66) / 0.065),
            );

        const recordsAmount =
            recordsArrival * departure;

        const servicesAmount =
            servicesArrival * departure;

        if (recordsRef.current) {
            recordsRef.current.visible =
                recordsAmount > 0.001;

            recordsRef.current.scale.setScalar(
                Math.max(0.001, recordsAmount),
            );
        }

        if (servicesRef.current) {
            servicesRef.current.visible =
                servicesAmount > 0.001;

            servicesRef.current.scale.setScalar(
                Math.max(0.001, servicesAmount),
            );
        }
    });

    const renderPieces = (
        region: DataNetworkPiece['region'],
    ) =>
        DATA_NETWORK_PIECES.map(
            (piece, index) => {
                if (piece.region !== region) {
                    return null;
                }

                return (
                    <mesh
                        key={`${region}-${index}`}
                        geometry={geometries[index]}
                    >
                        <meshPhysicalMaterial
                            color={piece.color}
                            metalness={0.98}
                            roughness={0.21}
                            envMapIntensity={2.25}
                            clearcoat={0.42}
                            clearcoatRoughness={0.15}
                        />
                    </mesh>
                );
            },
        );

    return (
        <>
            {/* RECORDS EMERGE INSIDE THE DATABASE */}

            <group
                ref={recordsRef}
                position={[-0.79, 0, 0]}
                visible={false}
            >
                <group position={[0.79, 0, 0]}>
                    {renderPieces('records')}
                </group>
            </group>

            {/* SERVICES EXTEND FROM THE DATABASE PORT */}

            <group
                ref={servicesRef}
                position={[0.24, 0.09, 0.08]}
                visible={false}
            >
                <group
                    position={[-0.24, -0.09, -0.08]}
                >
                    {renderPieces('services')}
                </group>
            </group>
        </>
    );
}

/* ============================================================
   AETHER & ALLOY — WORKFLOW DETAIL SYSTEM

   Physical Git branch nodes.
   Rocket fins, porthole and exhaust.
   Directional metallic connectors.

   Scroll-driven and fully reversible.
   ============================================================ */

const WORKFLOW_DETAIL_METALS = {
    champagne: '#D4B88C',
    copper: '#BD7145',
    silver: '#B5C1CE',
};

type WorkflowDetailPiece = {
    points: Point[];
    radius: number;
    color: string;
    region: 'git' | 'rocket';
};

/* ============================================================
   SECONDARY GEOMETRY
   ============================================================ */

const WORKFLOW_DETAIL_PIECES: WorkflowDetailPiece[] = [

    /* --------------------------------------------------------
       GIT — CURVED SECONDARY BRANCH
       -------------------------------------------------------- */

    {
        points: [
            [-0.13, -0.13, 0],
            [-0.10, -0.02, 0],
            [-0.03, 0.04, 0],
            [0.07, 0.07, 0],
            [0.15, 0.13, 0],
            [0.17, 0.20, 0],
        ],
        radius: 0.037,
        color: WORKFLOW_DETAIL_METALS.silver,
        region: 'git',
    },

    /* --------------------------------------------------------
       ROCKET — LEFT FIN
       -------------------------------------------------------- */

    {
        points: [
            [-0.125, 0.005, 0],
            [-0.185, -0.025, 0],
            [-0.205, -0.085, 0],
            [-0.205, -0.155, 0],
            [-0.085, -0.105, 0],
        ].map(
            (point) =>
                rotateWorkflowRocket(
                    point as Point,
                ),
        ),
        radius: 0.027,
        color: WORKFLOW_DETAIL_METALS.silver,
        region: 'rocket',
    },

    /* --------------------------------------------------------
       ROCKET — RIGHT FIN
       -------------------------------------------------------- */

    {
        points: [
            [0.125, 0.005, 0],
            [0.185, -0.025, 0],
            [0.205, -0.085, 0],
            [0.205, -0.155, 0],
            [0.085, -0.105, 0],
        ].map(
            (point) =>
                rotateWorkflowRocket(
                    point as Point,
                ),
        ),
        radius: 0.027,
        color: WORKFLOW_DETAIL_METALS.silver,
        region: 'rocket',
    },

    /* --------------------------------------------------------
       ROCKET — POLISHED PORTHOLE
       -------------------------------------------------------- */

    {
        points: Array.from(
            { length: 25 },
            (_, index): Point => {
                const angle =
                    (index / 24) *
                    (TAU - 0.08);

                return rotateWorkflowRocket([
                    Math.cos(angle) * 0.059,
                    0.089 +
                    Math.sin(angle) * 0.059,
                    0.018,
                ]);
            },
        ),
        radius: 0.019,
        color: WORKFLOW_DETAIL_METALS.champagne,
        region: 'rocket',
    },

    /* --------------------------------------------------------
       ROCKET — LEFT EXHAUST TRAIL
       -------------------------------------------------------- */

    {
        points: [
            [-0.057, -0.167, 0],
            [-0.057, -0.255, 0],
        ].map(
            (point) =>
                rotateWorkflowRocket(
                    point as Point,
                ),
        ),
        radius: 0.024,
        color: WORKFLOW_DETAIL_METALS.copper,
        region: 'rocket',
    },

    /* --------------------------------------------------------
       ROCKET — RIGHT EXHAUST TRAIL
       -------------------------------------------------------- */

    {
        points: [
            [0.057, -0.167, 0],
            [0.057, -0.255, 0],
        ].map(
            (point) =>
                rotateWorkflowRocket(
                    point as Point,
                ),
        ),
        radius: 0.024,
        color: WORKFLOW_DETAIL_METALS.copper,
        region: 'rocket',
    },
];

/* ============================================================
   GIT COMMIT NODES
   ============================================================ */

const WORKFLOW_GIT_NODES: Point[] = [
    [-0.13, -0.23, 0],
    [-0.13, 0.23, 0],
    [0.17, 0.20, 0],
];

/* ============================================================
   CLOCKWISE CONTINUOUS DELIVERY CYCLE

   Git → Testing → Deployment → Git
   ============================================================ */

const WORKFLOW_DIRECTIONS = [
    [1, 0],
    [0, 2],
    [2, 1],
] as const;

/* ============================================================
   DETAIL COMPONENT
   ============================================================ */

function WorkflowDetails({
    progress,
}: Props) {
    const gitRef =
        useRef<THREE.Group>(null);

    const rocketRef =
        useRef<THREE.Group>(null);

    const arrowRefs =
        useRef<Array<THREE.Group | null>>([]);

    /* --------------------------------------------------------
       BUILD GEOMETRY ONCE
       -------------------------------------------------------- */

    const geometries = useMemo(
        () =>
            WORKFLOW_DETAIL_PIECES.map(
                (piece) =>
                    createTube(
                        fragment(
                            piece.points,
                            piece.radius,
                        ),
                    ),
            ),
        [],
    );

    /* --------------------------------------------------------
       METALLIC ARROWHEAD POSITIONS
       -------------------------------------------------------- */

    const arrows = useMemo(
        () =>
            WORKFLOW_DIRECTIONS.map(
                ([fromIndex, toIndex]) => {
                    const from =
                        new THREE.Vector3(
                            ...WORKFLOW_NODES[fromIndex],
                        );

                    const to =
                        new THREE.Vector3(
                            ...WORKFLOW_NODES[toIndex],
                        );

                    const direction = to
                        .clone()
                        .sub(from)
                        .normalize();

                    const position = from
                        .clone()
                        .lerp(to, 0.64);

                    const quaternion =
                        new THREE.Quaternion()
                            .setFromUnitVectors(
                                new THREE.Vector3(
                                    0,
                                    1,
                                    0,
                                ),
                                direction,
                            );

                    return {
                        position,
                        quaternion,
                    };
                },
            ),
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

    /* --------------------------------------------------------
       SCROLL-DRIVEN ASSEMBLY
       -------------------------------------------------------- */

    useFrame(() => {
        const p = clamp(progress.get());

        /*
         * Original workflow timing:
         *
         * 0.66 → 0.76 : formation
         * 0.76 → 0.86 : completed sculpture
         * 0.86 → 1.00 : departure
         */

        const gitArrival = smooth(
            clamp(
                (p - 0.72) / 0.04,
            ),
        );

        const rocketArrival = smooth(
            clamp(
                (p - 0.725) / 0.035,
            ),
        );

        const arrowArrival = smooth(
            clamp(
                (p - 0.735) / 0.025,
            ),
        );

        const departure =
            1 -
            smooth(
                clamp(
                    (p - 0.86) / 0.04,
                ),
            );

        const gitAmount =
            gitArrival * departure;

        const rocketAmount =
            rocketArrival * departure;

        const arrowAmount =
            arrowArrival * departure;

        if (gitRef.current) {
            gitRef.current.visible =
                gitAmount > 0.001;

            gitRef.current.scale.setScalar(
                Math.max(0.001, gitAmount),
            );
        }

        if (rocketRef.current) {
            rocketRef.current.visible =
                rocketAmount > 0.001;

            rocketRef.current.scale.setScalar(
                Math.max(0.001, rocketAmount),
            );
        }

        arrowRefs.current.forEach(
            (arrow) => {
                if (!arrow) return;

                arrow.visible =
                    arrowAmount > 0.001;

                arrow.scale.setScalar(
                    Math.max(
                        0.001,
                        arrowAmount,
                    ),
                );
            },
        );
    });

    /* --------------------------------------------------------
       DETAIL MATERIALS
       -------------------------------------------------------- */

    const renderDetail = (
        region: WorkflowDetailPiece['region'],
    ) =>
        WORKFLOW_DETAIL_PIECES.map(
            (piece, index) => {
                if (piece.region !== region) {
                    return null;
                }

                return (
                    <mesh
                        key={`${region}-${index}`}
                        geometry={geometries[index]}
                    >
                        <meshPhysicalMaterial
                            color={piece.color}
                            metalness={0.98}
                            roughness={0.20}
                            envMapIntensity={2.2}
                            clearcoat={0.42}
                            clearcoatRoughness={0.15}
                        />
                    </mesh>
                );
            },
        );

    return (
        <>
            {/* ==============================================
                GIT BRANCH DETAILS
                ============================================== */}

            <group
                ref={gitRef}
                position={workflowNodePoint(
                    1,
                    [0, 0, 0],
                )}
                visible={false}
            >
                {renderDetail('git')}

                {WORKFLOW_GIT_NODES.map(
                    (position, index) => (
                        <mesh
                            key={index}
                            position={position}
                        >
                            <sphereGeometry
                                args={[
                                    0.060,
                                    24,
                                    16,
                                ]}
                            />

                            <meshPhysicalMaterial
                                color={
                                    WORKFLOW_DETAIL_METALS
                                        .champagne
                                }
                                metalness={0.98}
                                roughness={0.19}
                                envMapIntensity={2.2}
                                clearcoat={0.45}
                                clearcoatRoughness={0.15}
                            />
                        </mesh>
                    ),
                )}
            </group>

            {/* ==============================================
                DEPLOYMENT ROCKET DETAILS
                ============================================== */}

            <group
                ref={rocketRef}
                position={workflowNodePoint(
                    2,
                    [0, 0, 0],
                )}
                visible={false}
            >
                {renderDetail('rocket')}
            </group>

            {/* ==============================================
                DIRECTIONAL WORKFLOW ARROWHEADS
                ============================================== */}

            {arrows.map(
                (arrow, index) => (
                    <group
                        key={index}
                        ref={(group) => {
                            arrowRefs.current[index] =
                                group;
                        }}
                        position={arrow.position}
                        quaternion={arrow.quaternion}
                        visible={false}
                    >
                        <mesh scale={[1, 1, 0.65]}>
                            <coneGeometry
                                args={[
                                    0.125,
                                    0.235,
                                    32,
                                ]}
                            />

                            <meshPhysicalMaterial
                                color={
                                    WORKFLOW_DETAIL_METALS
                                        .champagne
                                }
                                metalness={0.98}
                                roughness={0.20}
                                envMapIntensity={2.25}
                                clearcoat={0.45}
                                clearcoatRoughness={0.15}
                            />
                        </mesh>
                    </group>
                ),
            )}
        </>
    );
}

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

        /* ============================================================
   APPLICATION — COMPOSITION BALANCE

   Provide extra breathing room for the incoming
   and outgoing arrows.

   Apply the offset only to the Application chapter.
   ============================================================ */

const applicationCompositionIn = smooth(
    (p - 0.30) / 0.10,
);

const applicationCompositionOut = smooth(
    (p - 0.48) / 0.10,
);

const applicationCompositionWeight =
    applicationCompositionIn *
    (1 - applicationCompositionOut);

group.position.x =
    -0.28 * applicationCompositionWeight;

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

        /* ============================================================
           LAPTOP OPENING ORIENTATION
        
           Positive X reveals the keyboard deck.
           Negative Y turns the laptop towards the
           introductory content on the left.
        
           The original orientation is restored during
           the existing Interface morph.
           ============================================================ */

        const originalX = lerp(
            a[0],
            b[0],
            orientationAmount,
        );

        const originalY = lerp(
            a[1],
            b[1],
            orientationAmount,
        );

        const originalZ = lerp(
            a[2],
            b[2],
            orientationAmount,
        );

        const laptopOrientation: Point = [
            0.32,
            -0.48,
            0,
        ];

        const originalRotationWeight =
            formationProgress;

        group.rotation.set(
            lerp(
                laptopOrientation[0],
                originalX,
                originalRotationWeight,
            ),

            lerp(
                laptopOrientation[1],
                originalY,
                originalRotationWeight,
            ) +
            Math.sin(p * TAU * 2) *
            lerp(
                0.015,
                0.065,
                originalRotationWeight,
            ),

            lerp(
                laptopOrientation[2],
                originalZ,
                originalRotationWeight,
            ),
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

                {/* Opening — NAILY metallic laptop */}

                <AlloyLaptopDetails
                    progress={progress}
                />

                {/* Interface — responsive desktop and mobile */}

                <AlloyInterfaceDetails
                    progress={progress}
                />

                {/* Application — request and response engine */}

                <AlloyApplicationDetails
                    progress={progress}
                />

                {/* Data and Services */}

                <DataServicesDetails 
                    progress={progress} 
                />

                {/* Tools and Workflows */}

                <WorkflowDetails 
                    progress={progress} 
                />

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