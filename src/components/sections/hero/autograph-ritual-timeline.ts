import * as THREE from 'three';

import trajectoryData from './autograph-trajectories.json';

type Point = [number, number];
type Vector = [number, number, number];

type RawStroke = {
    name: string;
    points: Point[];
};

type Stroke = {
    name: string;
    points: Point[];
    cumulative: number[];
    length: number;
    offset: number;
};

type Segment = {
    kind: 'write' | 'lift';
    strokeIndex: number;
    start: number;
    end: number;
};

export type AutographFrame = {
    position: Vector;
    rotation: Vector;
    capProgress: number;
    inkProgress: number;
    phase: string;
    contact: boolean;
};

const data = trajectoryData as unknown as {
    bounds: {
        width: number;
        height: number;
    };
    strokes: RawStroke[];
};

const MODEL_WIDTH = 10;

const CONTACT_Z = 0.028;

const WRITE_START = 0.19;
const WRITE_END = 0.85;

const PEN_ROTATION: Vector = [
    0.55,
    0,
    -0.43,
];

const OPENING_POSITION: Vector = [
    -2.65,
    -0.2,
    0.95,
];

const CLOSING_POSITION: Vector = [
    2.3,
    -0.25,
    0.95,
];

const clamp = (v: number) =>
    THREE.MathUtils.clamp(v, 0, 1);

const mix = THREE.MathUtils.lerp;

function smooth(v: number) {
    const t = clamp(v);

    return t * t * (3 - 2 * t);
}

function interpolate(
    a: Vector,
    b: Vector,
    t: number,
): Vector {
    return [
        mix(a[0], b[0], t),
        mix(a[1], b[1], t),
        mix(a[2], b[2], t),
    ];
}


/* ========================================================
   PIXEL COORDINATES -> APPROVED SIGNATURE MODEL
   ======================================================== */

function toModel(
    point: Point,
    z = CONTACT_Z,
): Vector {
    const { width, height } = data.bounds;
    const scale = MODEL_WIDTH / width;

    return [
        (point[0] - width / 2) * scale,
        -(point[1] - height / 2) * scale,
        z,
    ];
}

function distance(a: Point, b: Point) {
    return Math.hypot(
        b[0] - a[0],
        b[1] - a[1],
    );
}


/* ========================================================
   ARC-LENGTH PARAMETERIZATION

   Constant drawing speed, regardless of waypoint density.
   ======================================================== */

let runningOffset = 0;

const STROKES: Stroke[] = data.strokes.map(
    (source) => {
        const cumulative = [0];

        for (
            let i = 1;
            i < source.points.length;
            i++
        ) {
            cumulative.push(
                cumulative[i - 1]
                + distance(
                    source.points[i - 1],
                    source.points[i],
                ),
            );
        }

        const length =
            cumulative[cumulative.length - 1];

        const stroke: Stroke = {
            name: source.name,
            points: source.points,
            cumulative,
            length,
            offset: runningOffset,
        };

        runningOffset += length;

        return stroke;
    },
);

const TOTAL_LENGTH = runningOffset;

function sampleStroke(
    stroke: Stroke,
    progress: number,
): Point {
    const target =
        clamp(progress) * stroke.length;

    if (target <= 0) {
        return stroke.points[0];
    }

    if (target >= stroke.length) {
        return stroke.points[
            stroke.points.length - 1
        ];
    }

    let low = 0;
    let high = stroke.cumulative.length - 1;

    while (low + 1 < high) {
        const mid =
            Math.floor((low + high) / 2);

        if (stroke.cumulative[mid] <= target) {
            low = mid;
        } else {
            high = mid;
        }
    }

    const a = stroke.points[low];
    const b = stroke.points[high];

    const span =
        stroke.cumulative[high]
        - stroke.cumulative[low];

    const t = span > 0
        ? (target - stroke.cumulative[low]) / span
        : 0;

    return [
        mix(a[0], b[0], t),
        mix(a[1], b[1], t),
    ];
}


/* ========================================================
   CONTACT AND AIRBORNE TRANSFERS

   Short marks are deliberately given enough time
   to read as individual handwritten gestures.
   ======================================================== */

const weightedSegments: {
    kind: Segment['kind'];
    strokeIndex: number;
    weight: number;
}[] = [];

STROKES.forEach((stroke, index) => {
    weightedSegments.push({
        kind: 'write',
        strokeIndex: index,
        weight: Math.max(stroke.length, 100),
    });

    const next = STROKES[index + 1];

    if (next) {
        const lastPoint =
            stroke.points[stroke.points.length - 1];

        const travel =
            distance(lastPoint, next.points[0]);

        weightedSegments.push({
            kind: 'lift',
            strokeIndex: index,
            weight: Math.max(
                160,
                90 + travel * 0.3,
            ),
        });
    }
});

const totalWeight = weightedSegments.reduce(
    (sum, segment) => sum + segment.weight,
    0,
);

let segmentOffset = 0;

const SEGMENTS: Segment[] =
    weightedSegments.map((segment) => {
        const start =
            segmentOffset / totalWeight;

        segmentOffset += segment.weight;

        return {
            kind: segment.kind,
            strokeIndex: segment.strokeIndex,
            start,
            end: segmentOffset / totalWeight,
        };
    });


/* ========================================================
   WRITING FRAME
   ======================================================== */

function getWritingFrame(
    progress: number,
): AutographFrame {
    const p = clamp(progress);

    const segment =
        SEGMENTS.find(
            (item) => p < item.end,
        )
        ?? SEGMENTS[SEGMENTS.length - 1];

    const stroke =
        STROKES[segment.strokeIndex];

    const local = clamp(
        (p - segment.start)
        / Math.max(
            segment.end - segment.start,
            0.000001,
        ),
    );

    if (segment.kind === 'write') {
        const point =
            sampleStroke(stroke, local);

        return {
            position: toModel(point),
            rotation: PEN_ROTATION,
            capProgress: 1,
inkProgress: clamp(
    (
        stroke.offset
        + stroke.length * local
    )
    / TOTAL_LENGTH
    - 1.5 / 65535,
),
            phase: `Writing ${stroke.name}`,
            contact: true,
        };
    }

    const next =
        STROKES[segment.strokeIndex + 1];

    const from = toModel(
        stroke.points[stroke.points.length - 1],
    );

    const to = toModel(
        next.points[0],
    );

    const t = smooth(local);

    const position = interpolate(
        from,
        to,
        t,
    );

    // Lift away from the signature before moving
    // to the next disconnected writing location.

    position[2] =
        CONTACT_Z
        + Math.sin(Math.PI * local) * 0.7;

    return {
        position,
        rotation: PEN_ROTATION,
        capProgress: 1,
inkProgress: clamp(
    (stroke.offset + stroke.length)
    / TOTAL_LENGTH
    - 1.5 / 65535,
),
        phase: `Repositioning to ${next.name}`,
        contact: false,
    };
}


/* ========================================================
   COMPLETE AUTOGRAPH RITUAL

   00% -> 13% : Remove and post cap
   13% -> 19% : Approach paper
   19% -> 85% : Six ordered writing strokes
   85% -> 90% : Lift and withdraw
   90% -> 100%: Refit cap
   ======================================================== */

export function getAutographFrame(
    progress: number,
): AutographFrame {
    const p = clamp(progress);

    const firstPoint =
        toModel(STROKES[0].points[0]);

    const lastStroke =
        STROKES[STROKES.length - 1];

    const lastPoint = toModel(
        lastStroke.points[
            lastStroke.points.length - 1
        ],
    );

    // Remove and post the existing mechanical cap.

    if (p < 0.13) {
        return {
            position: OPENING_POSITION,
            rotation: PEN_ROTATION,
            capProgress: p / 0.13,
            inkProgress: 0,
            phase: p < 0.13 * 0.35
                ? 'Uncapping'
                : 'Posting cap',
            contact: false,
        };
    }

    // Move to the actual beginning of Naily.

    if (p < WRITE_START) {
        return {
            position: interpolate(
                OPENING_POSITION,
                firstPoint,
                smooth(
                    (p - 0.13)
                    / (WRITE_START - 0.13),
                ),
            ),
            rotation: PEN_ROTATION,
            capProgress: 1,
            inkProgress: 0,
            phase: 'Approaching first stroke',
            contact: false,
        };
    }

    // Draw Naily, Ashvitha and all finishing marks.

    if (p < WRITE_END) {
        return getWritingFrame(
            (p - WRITE_START)
            / (WRITE_END - WRITE_START),
        );
    }

    // Withdraw the nib after completing the t crossbar.

    if (p < 0.90) {
        const t = smooth(
            (p - WRITE_END)
            / (0.90 - WRITE_END),
        );

        return {
            position: interpolate(
                lastPoint,
                CLOSING_POSITION,
                t,
            ),
            rotation: PEN_ROTATION,
            capProgress: 1,
            inkProgress: 1,
            phase: 'Signature completed',
            contact: false,
        };
    }

    // Reverse the approved cap mechanism.

    return {
        position: CLOSING_POSITION,
        rotation: PEN_ROTATION,
        capProgress:
            1 - clamp((p - 0.90) / 0.10),
        inkProgress: 1,
        phase: p >= 1
            ? 'Autograph complete'
            : 'Recapping',
        contact: false,
    };
}


/* ========================================================
   PREVIEW NAVIGATION CHECKPOINTS
   ======================================================== */

export const AUTOGRAPH_CHECKPOINTS = [
    {
        name: 'Uncap',
        progress: 0,
    },

    ...SEGMENTS
        .filter((segment) => segment.kind === 'write')
        .map((segment) => ({
            name: STROKES[segment.strokeIndex].name,

            progress:
                WRITE_START
                + segment.start
                * (WRITE_END - WRITE_START),
        })),

    {
        name: 'Recap',
        progress: 0.90,
    },
];