'use client';

import { useId } from 'react';

export const CHAMPAGNE = {
    start: 0.275,
    end: 0.365,
};

export const SHEET_X = [0, 0, -1.2, -2.5];
export const SHEET_Y = [0, 1.5, 78, 112];
export const SHEET_ROTATE = [0, 0, -0.65, -1.2];

export function getSheetTimeline(start: number, end: number) {
    const duration = end - start;

    return [
        start,
        start + duration * 0.2,
        start + duration * 0.74,
        end,
    ];
}

export const PEN_DOCK = {
    x: 0.80,
    y: 0.51,
    angle: 12,
    height: 0.42,
    viewWidth: 1.4,
    viewHeight: 8.89,
    centerY: 3.705,
};

function sample(
    value: number,
    times: number[],
    values: number[],
) {
    if (value <= times[0]) return values[0];

    for (let i = 1; i < times.length; i++) {
        if (value <= times[i]) {
            const t = (value - times[i - 1])
                / (times[i] - times[i - 1]);

            return values[i - 1]
                + (values[i] - values[i - 1]) * t;
        }
    }

    return values[values.length - 1];
}

export function getChampagneDock(
    width: number,
    height: number,
    story: number,
) {
    const times = getSheetTimeline(
        CHAMPAGNE.start,
        CHAMPAGNE.end,
    );

    const dx = sample(story, times, SHEET_X);
    const dy = sample(story, times, SHEET_Y);
    const angle = sample(story, times, SHEET_ROTATE);

    const radians = angle * Math.PI / 180;

    const ox = width * 0.78;
    const oy = height * 0.72;

    const x = width * PEN_DOCK.x - ox;
    const y = height * PEN_DOCK.y - oy;

    return {
        x: ox + x * Math.cos(radians)
            - y * Math.sin(radians) + width * dx / 100,

        y: oy + x * Math.sin(radians)
            + y * Math.cos(radians) + height * dy / 100,

        radians:
            (PEN_DOCK.angle + angle) * Math.PI / 180,

        descent: Math.max(0, Math.min(1, dy / 112)),

        pixelsPerUnit:
            height * PEN_DOCK.height / PEN_DOCK.viewHeight,
    };
}

// Original capped pen silhouette, expressed in model units.

export const ENVELOPE: [number, number][] = [
    [0, -0.24], [0.078, -0.23], [0.147, -0.19],
    [0.200, -0.11], [0.239, 0.01], [0.264, 0.18],
    [0.282, 0.40], [0.294, 0.68], [0.302, 0.98],
    [0.308, 1.28], [0.312, 1.58], [0.315, 1.88],
    [0.316, 2.18], [0.316, 2.38], [0.320, 2.42],
    [0.320, 2.46], [0.307, 2.48],

    [0.281, 2.49], [0.294, 2.53], [0.302, 2.62],
    [0.307, 2.85], [0.311, 3.15], [0.313, 3.55],
    [0.314, 4.0], [0.312, 4.55], [0.307, 5.05],
    [0.300, 5.55], [0.291, 6.0], [0.279, 6.4],
    [0.266, 6.75], [0.251, 7.0], [0.232, 7.22],
    [0.207, 7.40], [0.173, 7.52], [0.126, 7.60],
    [0.066, 7.64], [0, 7.65],
];

const OUTLINE = [
    ...ENVELOPE.map(
        ([r, y], i) =>
            (i === 0 ? 'M' : 'L') + r + ' ' + y,
    ),
    ...[...ENVELOPE].reverse().map(
        ([r, y]) => 'L' + (-r) + ' ' + y,
    ),
    'Z',
].join(' ');

export function HeroPenDock() {
    const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');

    const rim = id + '-rim';
    const wall = id + '-wall';
    const bed = id + '-bed';

    return (
        <div
            aria-hidden="true"
            data-pen-dock-recess
            style={{
                position: 'absolute',
                left: (PEN_DOCK.x * 100) + '%',
                top: (PEN_DOCK.y * 100) + '%',
                height: (PEN_DOCK.height * 100) + '%',
                aspectRatio:
                    PEN_DOCK.viewWidth + ' / ' + PEN_DOCK.viewHeight,
                transform:
                    'translate(-50%, -50%) rotate('
                    + PEN_DOCK.angle + 'deg)',
                transformOrigin: 'center',
                zIndex: 2,
                pointerEvents: 'none',
            }}
        >
            <svg
                viewBox="-0.7 -0.74 1.4 8.89"
                width="100%"
                height="100%"
                style={{ display: 'block', overflow: 'visible' }}
            >
                <defs>
                    <linearGradient
                        id={rim}
                        x1="0%" y1="10%" x2="100%" y2="80%"
                    >
                        <stop offset="0%" stopColor="#8C7160" />
                        <stop offset="36%" stopColor="#BEA38B" />
                        <stop offset="70%" stopColor="#F2E1CA" />
                        <stop offset="100%" stopColor="#FFF4E1" />
                    </linearGradient>

                    <linearGradient
                        id={wall}
                        x1="0%" y1="0%" x2="100%" y2="45%"
                    >
                        <stop offset="0%" stopColor="#46352A" />
                        <stop offset="44%" stopColor="#71594B" />
                        <stop offset="100%" stopColor="#B49A83" />
                    </linearGradient>

                    <linearGradient
                        id={bed}
                        x1="0%" y1="0%" x2="100%" y2="0%"
                    >
                        <stop offset="0%" stopColor="#493931" />
                        <stop offset="35%" stopColor="#766153" />
                        <stop offset="62%" stopColor="#8C7665" />
                        <stop offset="100%" stopColor="#554239" />
                    </linearGradient>
                </defs>

                <g strokeLinejoin="round" strokeLinecap="round">
                    <path
                        d={OUTLINE}
                        fill="none"
                        stroke="#715644"
                        strokeWidth={0.225}
                        opacity={0.22}
                    />
                    <path
                        d={OUTLINE}
                        fill="none"
                        stroke={'url(#' + rim + ')'}
                        strokeWidth={0.19}
                    />
                    <path
                        d={OUTLINE}
                        fill="none"
                        stroke={'url(#' + wall + ')'}
                        strokeWidth={0.115}
                    />
                    <path
                        d={OUTLINE}
                        fill={'url(#' + bed + ')'}
                        stroke="#59463B"
                        strokeWidth={0.042}
                    />
                </g>
            </svg>
        </div>
    );
}
