
'use client';

import {
    useEffect,
    useRef,
    useState,
} from 'react';

type Point = {
    x: number;
    y: number;
};

type Stroke = {
    name: string;
    color: string;
    points: Point[];
};

const WIDTH = 1851;
const HEIGHT = 850;

const DEFINITIONS = [
    {
        name: '01 — Naily',
        color: '#B56D49',
    },
    {
        name: '02 — Ashvitha',
        color: '#527F78',
    },
    {
        name: '03 — Naily i dot',
        color: '#956DA5',
    },
    {
        name: '04 — A crossbar',
        color: '#B89B49',
    },
    {
        name: '05 — Ashvitha i dot',
        color: '#527AA5',
    },
    {
        name: '06 — t crossbar',
        color: '#B65369',
    },
];


const STORAGE_KEY =
    'naily-autograph-paths-v2';

/* ========================================================
   HANDWRITING CALIBRATION

   Initial trajectories mapped against the reference
   screenshot and converted into source-image coordinates.
   ======================================================== */

const REFERENCE_FRAME = {
    x: 38,
    y: 272,
    width: 1182,
    height: 543,
};

type Coordinate = [number, number];

function mapReferencePoints(
    coordinates: Coordinate[],
): Point[] {
    return coordinates.map(([x, y]) => ({
        x: Math.round(
            (x - REFERENCE_FRAME.x) /
            REFERENCE_FRAME.width *
            WIDTH * 10,
        ) / 10,

        y: Math.round(
            (y - REFERENCE_FRAME.y) /
            REFERENCE_FRAME.height *
            HEIGHT * 10,
        ) / 10,
    }));
}

/* ========================================================
   STROKE 01 — NAILY
   ======================================================== */

const NAILY_PATH: Coordinate[] = [
    // N — bottom left to upper left

    [141, 551],
    [143, 536],
    [149, 516],
    [160, 491],
    [174, 465],
    [190, 438],
    [207, 410],
    [219, 389],
    [227, 377],
    [231, 376],

    // N — diagonal descent

    [234, 385],
    [236, 407],
    [239, 436],
    [242, 466],
    [246, 495],
    [251, 521],
    [257, 541],
    [261, 550],

    // N — ascent to upper-right tip

    [267, 539],
    [275, 514],
    [285, 482],
    [295, 448],
    [305, 414],
    [315, 382],
    [325, 356],
    [334, 342],
    [342, 337],
    [347, 337],
    [351, 341],

    // Retrace the right stroke of N

    [347, 337],
    [342, 337],
    [334, 342],
    [325, 356],
    [315, 382],
    [305, 414],
    [295, 448],
    [285, 482],
    [275, 514],
    [267, 539],
    [261, 550],

    // Added N–a connection
    // Initial approximation; calibrate against final mesh.

    [274, 542],
    [287, 530],
    [301, 517],
    [316, 504],
    [330, 491],
    [339, 485],

    // a — upper curve and bowl

    [330, 485],
    [319, 491],
    [310, 502],
    [304, 513],
    [303, 522],
    [307, 526],
    [314, 525],
    [324, 519],
    [335, 506],
    [345, 489],

    // a — descending stroke and connection

    [342, 499],
    [338, 511],
    [339, 520],
    [344, 525],
    [354, 525],
    [368, 520],
    [382, 508],
    [400, 487],

    // i — without dot

    [393, 500],
    [388, 513],
    [389, 522],
    [396, 525],
    [406, 523],
    [419, 515],
    [433, 502],

    // l — ascending loop

    [446, 487],
    [461, 468],
    [475, 446],
    [486, 425],
    [494, 405],
    [496, 393],
    [493, 386],
    [488, 388],
    [479, 396],
    [467, 411],
    [454, 432],
    [443, 453],
    [433, 477],
    [426, 500],
    [423, 516],
    [426, 526],
    [434, 531],

    // l–y connection

    [445, 530],
    [458, 522],
    [472, 508],
    [487, 490],

    // y — upper U-shaped portion

    [478, 503],
    [470, 516],
    [468, 525],
    [473, 527],
    [482, 524],
    [494, 515],
    [508, 501],
    [525, 486],

    // y — descending tail

    [519, 505],
    [510, 529],
    [499, 553],
    [486, 575],
    [471, 592],
    [453, 603],
    [432, 608],
    [409, 610],

    // Long sweeping tail, right to left

    [383, 608],
    [354, 603],
    [322, 597],
    [288, 591],
    [255, 586],
    [221, 583],
    [190, 584],
    [161, 587],
    [137, 592],
    [116, 600],
    [99, 610],
    [86, 620],
    [78, 629],
];

/* ========================================================
   STROKE 02 — ASHVITHA
   ======================================================== */

const ASHVITHA_PATH: Coordinate[] = [
    // A — lower-left starting tip

    [581, 558],
    [588, 560],
    [598, 555],
    [612, 542],
    [629, 522],
    [648, 499],
    [667, 474],
    [687, 448],
    [708, 422],
    [729, 398],
    [749, 376],
    [764, 365],
    [771, 362],

    // A — descend to lower-right
    // Do not draw the horizontal crossbar yet.

    [773, 367],
    [770, 381],
    [763, 401],
    [752, 426],
    [739, 454],
    [725, 485],
    [712, 516],
    [701, 545],
    [694, 569],
    [692, 582],

    // Added A–s connection
    // Initial approximation; calibrate against final mesh.

    [704, 563],
    [717, 540],
    [731, 517],
    [746, 494],
    [758, 483],
    [767, 481],
    [774, 485],

    // s — top to lower loop

    [767, 481],
    [758, 483],
    [751, 490],
    [750, 498],
    [756, 506],
    [766, 514],
    [775, 524],
    [775, 533],
    [768, 543],
    [756, 550],
    [743, 553],
    [734, 550],
    [731, 544],
    [735, 536],
    [747, 526],
    [763, 516],
    [781, 506],
    [802, 496],

    // First h — ascent

    [814, 479],
    [827, 456],
    [840, 435],
    [851, 420],
    [859, 412],
    [863, 412],

    // First h — retrace to lower-left

    [859, 412],
    [851, 420],
    [840, 435],
    [827, 456],
    [814, 479],
    [802, 503],
    [794, 524],
    [790, 539],

    // First h — n-shaped portion

    [803, 522],
    [817, 507],
    [828, 497],
    [835, 496],
    [837, 504],
    [834, 516],
    [834, 527],
    [840, 530],
    [851, 525],
    [863, 513],
    [884, 493],

    // v — upper left to bottom to upper right

    [877, 505],
    [871, 518],
    [869, 529],
    [873, 535],
    [880, 530],
    [890, 517],
    [901, 502],
    [911, 490],

    // v–i connection

    [916, 498],
    [923, 499],
    [931, 494],
    [940, 486],

    // i — without dot

    [932, 500],
    [926, 514],
    [926, 524],
    [932, 530],
    [943, 527],
    [956, 518],
    [970, 505],

    // t — ascent to upper tip

    [981, 489],
    [994, 467],
    [1007, 446],
    [1019, 430],
    [1026, 423],
    [1029, 425],

    // t — return to bottom

    [1026, 423],
    [1019, 430],
    [1007, 446],
    [994, 467],
    [981, 489],
    [970, 513],
    [961, 539],
    [956, 555],
    [954, 566],

    // Connection to second h

    [967, 542],
    [981, 522],
    [996, 503],
    [1010, 485],

    // Second h — ascent

    [1026, 463],
    [1041, 441],
    [1056, 423],
    [1068, 411],
    [1078, 405],
    [1082, 406],

    // Second h — retrace

    [1078, 405],
    [1068, 411],
    [1056, 423],
    [1041, 441],
    [1026, 463],
    [1014, 486],
    [1007, 509],
    [1003, 535],

    // Second h — n-shaped portion

    [1017, 519],
    [1031, 505],
    [1043, 496],
    [1050, 496],
    [1053, 504],
    [1050, 518],
    [1051, 527],
    [1058, 531],
    [1070, 524],
    [1084, 510],
    [1102, 493],

    // Final a — bowl

    [1112, 490],
    [1103, 491],
    [1093, 499],
    [1085, 509],
    [1079, 521],
    [1079, 530],
    [1085, 534],
    [1093, 530],
    [1105, 518],
    [1117, 503],
    [1124, 493],

    // Final a — descending stroke and tail

    [1120, 504],
    [1117, 516],
    [1119, 526],
    [1127, 532],
    [1138, 534],
    [1151, 529],
    [1165, 520],
    [1180, 507],
];

/* ========================================================
   FINISHING STROKES — EXACT APPROVED ORDER
   ======================================================== */

const NAILY_I_DOT: Coordinate[] = [
    [404, 466],
    [407, 460],
];

const A_CROSSBAR: Coordinate[] = [
    [598, 501],
    [611, 495],
    [630, 490],
    [652, 486],
    [676, 484],
    [700, 483],
    [724, 483],
    [744, 484],
];

const ASHVITHA_I_DOT: Coordinate[] = [
    [949, 467],
    [953, 460],
];

const T_CROSSBAR: Coordinate[] = [
    [965, 465],
    [981, 462],
    [1000, 459],
    [1018, 457],
    [1037, 456],
    [1054, 456],
    [1068, 457],
];

const CALIBRATED_PATHS: Coordinate[][] = [
    NAILY_PATH,
    ASHVITHA_PATH,
    NAILY_I_DOT,
    A_CROSSBAR,
    ASHVITHA_I_DOT,
    T_CROSSBAR,
];

function createStrokes(): Stroke[] {
    return DEFINITIONS.map((item, index) => ({
        ...item,
        points: mapReferencePoints(
            CALIBRATED_PATHS[index],
        ),
    }));
}


function distance(a: Point, b: Point) {
    return Math.hypot(
        b.x - a.x,
        b.y - a.y,
    );
}

function strokeLength(points: Point[]) {
    let length = 0;

    for (let i = 1; i < points.length; i++) {
        length += distance(
            points[i - 1],
            points[i],
        );
    }

    return length;
}

function toPath(points: Point[]) {
    return points.map((point, index) =>
        `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`,
    ).join(' ');
}

function pointAtDistance(
    points: Point[],
    target: number,
): Point | null {
    if (!points.length) return null;

    if (target <= 0) return points[0];

    let remaining = target;

    for (let i = 1; i < points.length; i++) {
        const a = points[i - 1];
        const b = points[i];

        const length = distance(a, b);

        if (length === 0) continue;

        if (remaining <= length) {
            const t = remaining / length;

            return {
                x: a.x + (b.x - a.x) * t,
                y: a.y + (b.y - a.y) * t,
            };
        }

        remaining -= length;
    }

    return points[points.length - 1];
}

export default function AutographPathPreview() {
    const [strokes, setStrokes] =
        useState<Stroke[]>(createStrokes);

    const [active, setActive] =
        useState(0);

    const [mode, setMode] =
        useState<'trace' | 'preview'>('trace');

    const [progress, setProgress] =
        useState(0);

    const [showReference, setShowReference] =
        useState(true);

    const [showPoints, setShowPoints] =
        useState(true);

    const [opacity, setOpacity] =
        useState(0.65);

    const [cursor, setCursor] =
        useState<Point | null>(null);

    const [ready, setReady] =
        useState(false);

    const [copied, setCopied] =
        useState(false);

    const [storageError, setStorageError] =
        useState(false);

    const svgRef =
        useRef<SVGSVGElement>(null);

    const sectionRef =
        useRef<HTMLElement>(null);

    useEffect(() => {
        try {
            const saved =
                localStorage.getItem(STORAGE_KEY);

            if (saved) {
                const parsed = JSON.parse(saved);

                if (
                    Array.isArray(parsed) &&
                    parsed.length === DEFINITIONS.length &&
                    parsed.every(item =>
                        Array.isArray(item.points) &&
                        item.points.every(
                            (point: Point) =>
                                Number.isFinite(point.x) &&
                                Number.isFinite(point.y),
                        ),
                    )
                ) {
                    setStrokes(
                        DEFINITIONS.map((item, index) => ({
                            ...item,
                            points: parsed[index].points,
                        })),
                    );
                }
            }
        } catch {
            setStorageError(true);
        }

        setReady(true);
    }, []);

    useEffect(() => {
        if (!ready) return;

        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(strokes),
            );
        } catch {
            setStorageError(true);
        }
    }, [strokes, ready]);

    useEffect(() => {
        if (mode !== 'preview') return;

        const update = () => {
            const section = sectionRef.current;

            if (!section) return;

            const rect =
                section.getBoundingClientRect();

            const travel =
                section.offsetHeight -
                window.innerHeight;

            setProgress(
                Math.max(
                    0,
                    Math.min(
                        1,
                        -rect.top /
                        Math.max(1, travel),
                    ),
                ),
            );
        };

        update();

        window.addEventListener(
            'scroll',
            update,
            { passive: true },
        );

        window.addEventListener(
            'resize',
            update,
        );

        return () => {
            window.removeEventListener(
                'scroll',
                update,
            );

            window.removeEventListener(
                'resize',
                update,
            );
        };
    }, [mode]);

    function getPoint(
        event: React.PointerEvent<SVGSVGElement>,
    ): Point | null {
        const svg = svgRef.current;

        if (!svg) return null;

        const matrix = svg.getScreenCTM();

        if (!matrix) return null;

        const point = svg.createSVGPoint();

        point.x = event.clientX;
        point.y = event.clientY;

        const transformed =
            point.matrixTransform(matrix.inverse());

        if (
            transformed.x < 0 ||
            transformed.x > WIDTH ||
            transformed.y < 0 ||
            transformed.y > HEIGHT
        ) {
            return null;
        }

        return {
            x: Math.round(transformed.x * 10) / 10,
            y: Math.round(transformed.y * 10) / 10,
        };
    }

    function addPoint(point: Point) {
        setStrokes(previous =>
            previous.map((stroke, index) =>
                index === active
                    ? {
                        ...stroke,
                        points: [
                            ...stroke.points,
                            point,
                        ],
                    }
                    : stroke,
            ),
        );
    }

    function undo() {
        setStrokes(previous =>
            previous.map((stroke, index) =>
                index === active
                    ? {
                        ...stroke,
                        points: stroke.points.slice(0, -1),
                    }
                    : stroke,
            ),
        );
    }

    function clearStroke() {
        setStrokes(previous =>
            previous.map((stroke, index) =>
                index === active
                    ? { ...stroke, points: [] }
                    : stroke,
            ),
        );
    }

    function clearAll() {
        if (!window.confirm(
            'Clear all six handwriting paths?',
        )) return;

        setStrokes(createStrokes());
        setActive(0);
    }

    useEffect(() => {
        if (mode !== 'trace') return;

        const handleKey = (event: KeyboardEvent) => {
            const target = event.target;

            if (
                target instanceof HTMLInputElement ||
                target instanceof HTMLTextAreaElement
            ) return;

            if (
                (event.metaKey || event.ctrlKey) &&
                event.key.toLowerCase() === 'z'
            ) {
                event.preventDefault();

                setStrokes(previous =>
                    previous.map((stroke, index) =>
                        index === active
                            ? {
                                ...stroke,
                                points: stroke.points.slice(0, -1),
                            }
                            : stroke,
                    ),
                );
            }
        };

        window.addEventListener(
            'keydown',
            handleKey,
        );

        return () =>
            window.removeEventListener(
                'keydown',
                handleKey,
            );
    }, [active, mode]);

    const exportData = {
        version: 1,
        coordinateSpace: 'source-image-pixels',
        width: WIDTH,
        height: HEIGHT,
        strokes: strokes.map(stroke => ({
            name: stroke.name,
            points: stroke.points,
        })),
    };

    async function copyPaths() {
        try {
            await navigator.clipboard.writeText(
                JSON.stringify(exportData, null, 2),
            );

            setCopied(true);
        } catch {
            setCopied(false);
            window.alert(
                'Clipboard unavailable. Use the JSON export field below.',
            );
        }
    }

    // Each pen-contact sequence has a minimum
    // duration, including single-point dots.

    const lengths = strokes.map(stroke =>
        strokeLength(stroke.points),
    );

    const weights = strokes.map((stroke, index) =>
        stroke.points.length
            ? Math.max(30, lengths[index])
            : 0,
    );

    const totalWeight =
        weights.reduce((a, b) => a + b, 0);

    const travel = progress * totalWeight;

    let accumulated = 0;

    const frames = strokes.map((stroke, index) => {
        const weight = weights[index];

        const local = weight > 0
            ? Math.max(
                0,
                Math.min(
                    1,
                    (travel - accumulated) / weight,
                ),
            )
            : 0;

        accumulated += weight;

        return {
            stroke,
            local,
            length: lengths[index],
        };
    });

    const currentFrame =
        frames.find(frame =>
            frame.stroke.points.length > 0 &&
            frame.local > 0 &&
            frame.local < 1,
        );

    const nib = currentFrame
        ? pointAtDistance(
            currentFrame.stroke.points,
            currentFrame.local * currentFrame.length,
        )
        : null;

    const button =
        'rounded-full border border-[#513B40]/20 px-4 py-2 text-xs transition hover:bg-[#513B40]/10';

    const selected =
        'rounded-full bg-[#513B40] px-4 py-2 text-xs text-[#F5EBE1]';

    return (
        <main className="min-h-screen bg-[#EEE6DC] text-[#48343B]">
            <section
                ref={sectionRef}
                style={{
                    minHeight:
                        mode === 'preview'
                            ? '350svh'
                            : '100svh',
                }}
            >
                <div
                    className={[
                        'mx-auto max-w-[1700px] px-5 pb-7 pt-28 lg:px-10',
                        mode === 'preview'
                            ? 'sticky top-0'
                            : '',
                    ].join(' ')}
                >
                    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-[10px] uppercase tracking-[0.3em] opacity-60">
                                Aether & Alloy / Motion laboratory
                            </p>

                            <h1 className="mt-2 text-4xl tracking-tight lg:text-6xl">
                                The Autograph Ritual
                            </h1>

                            <p className="mt-3 text-sm opacity-65">
                                Handwriting path calibration
                            </p>
                        </div>

                        <div className="flex gap-2">
                            <button
                                className={
                                    mode === 'trace'
                                        ? selected
                                        : button
                                }
                                onClick={() => {
                                    setMode('trace');
                                    window.scrollTo(0, 0);
                                }}
                            >
                                Trace paths
                            </button>

                            <button
                                className={
                                    mode === 'preview'
                                        ? selected
                                        : button
                                }
                                onClick={() => {
                                    setMode('preview');
                                    setProgress(0);
                                    window.scrollTo(0, 0);
                                }}
                            >
                                Scroll preview
                            </button>
                        </div>
                    </header>

                    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_270px]">
                        <div className="min-w-0">
                            <div className="overflow-hidden rounded-2xl border border-[#513B40]/15 bg-[#F8F2E9]">
                                <div className="flex justify-between border-b border-[#513B40]/10 px-5 py-3 text-xs">
                                    <span>
                                        {mode === 'trace'
                                            ? strokes[active].name
                                            : 'Scroll-controlled writing'}
                                    </span>

                                    <span className="tabular-nums">
                                        {mode === 'trace'
                                            ? cursor
                                                ? `X ${cursor.x} / Y ${cursor.y}`
                                                : '1851 × 850'
                                            : `${Math.round(progress * 100)}%`}
                                    </span>
                                </div>

                                <svg
                                    ref={svgRef}
                                    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                                    className={[
                                        'block h-auto w-full select-none',
                                        mode === 'trace'
                                            ? 'cursor-crosshair'
                                            : '',
                                    ].join(' ')}
                                    onPointerMove={event => {
                                        setCursor(getPoint(event));
                                    }}
                                    onPointerLeave={() =>
                                        setCursor(null)
                                    }
                                    onPointerDown={event => {
                                        if (mode !== 'trace') return;
                                        if (event.button !== 0) return;

                                        const point = getPoint(event);

                                        if (point) addPoint(point);
                                    }}
                                >
                                    <image
                                        href="/images/naily-signature-ink-v2.png"
                                        width={WIDTH}
                                        height={HEIGHT}
                                        opacity={
                                            showReference
                                                ? opacity
                                                : 0
                                        }
                                        pointerEvents="none"
                                    />

                                    {mode === 'trace' &&
                                        strokes.map((stroke, index) => (
                                            <g
                                                key={stroke.name}
                                                opacity={
                                                    index === active
                                                        ? 1
                                                        : 0.5
                                                }
                                                pointerEvents="none"
                                            >
                                                <path
                                                    d={toPath(stroke.points)}
                                                    fill="none"
                                                    stroke={stroke.color}
                                                    strokeWidth={4}
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />

                                                {showPoints &&
                                                    stroke.points.map((point, i) => (
                                                        <g key={i}>
                                                            <circle
                                                                cx={point.x}
                                                                cy={point.y}
                                                                r={5}
                                                                fill={stroke.color}
                                                                stroke="#FFFFFF"
                                                                strokeWidth={1.5}
                                                            />

                                                            {index === active && (
                                                                <text
                                                                    x={point.x + 8}
                                                                    y={point.y - 9}
                                                                    fontSize={14}
                                                                    fill={stroke.color}
                                                                >
                                                                    {i + 1}
                                                                </text>
                                                            )}
                                                        </g>
                                                    ))}
                                            </g>
                                        ))}

                                    {mode === 'preview' &&
                                        frames.map(frame => {
                                            if (frame.local <= 0) {
                                                return null;
                                            }

                                            if (
                                                frame.stroke.points.length === 1
                                            ) {
                                                const point =
                                                    frame.stroke.points[0];

                                                return (
                                                    <circle
                                                        key={frame.stroke.name}
                                                        cx={point.x}
                                                        cy={point.y}
                                                        r={6 * frame.local}
                                                        fill={frame.stroke.color}
                                                    />
                                                );
                                            }

                                            return (
                                                <path
                                                    key={frame.stroke.name}
                                                    d={toPath(frame.stroke.points)}
                                                    fill="none"
                                                    stroke={frame.stroke.color}
                                                    strokeWidth={5}
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeDasharray={
                                                        `${frame.length} ${frame.length}`
                                                    }
                                                    strokeDashoffset={
                                                        frame.length *
                                                        (1 - frame.local)
                                                    }
                                                />
                                            );
                                        })}

                                    {mode === 'preview' && nib && (
                                        <g pointerEvents="none">
                                            <circle
                                                cx={nib.x}
                                                cy={nib.y}
                                                r={10}
                                                fill="none"
                                                stroke="#B56D49"
                                                strokeWidth={2}
                                            />

                                            <circle
                                                cx={nib.x}
                                                cy={nib.y}
                                                r={3}
                                                fill="#B56D49"
                                            />
                                        </g>
                                    )}
                                </svg>

                                {mode === 'preview' && (
                                    <div className="h-1 bg-[#513B40]/10">
                                        <div
                                            className="h-full bg-[#B56D49]"
                                            style={{
                                                width: `${progress * 100}%`,
                                            }}
                                        />
                                    </div>
                                )}
                            </div>

                            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs">
                                <label className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={showReference}
                                        onChange={event =>
                                            setShowReference(
                                                event.target.checked,
                                            )
                                        }
                                    />
                                    Signature reference
                                </label>

                                <label className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={showPoints}
                                        onChange={event =>
                                            setShowPoints(
                                                event.target.checked,
                                            )
                                        }
                                    />
                                    Point markers
                                </label>

                                <label className="flex items-center gap-2">
                                    Reference opacity
                                    <input
                                        type="range"
                                        min={0.1}
                                        max={1}
                                        step={0.05}
                                        value={opacity}
                                        onChange={event =>
                                            setOpacity(
                                                Number(event.target.value),
                                            )
                                        }
                                    />
                                </label>
                            </div>
                        </div>

                        <aside className="rounded-2xl border border-[#513B40]/15 p-4">
                            <p className="mb-4 text-[10px] uppercase tracking-[0.22em] opacity-60">
                                Ordered pen contacts
                            </p>

                            <div className="space-y-2">
                                {strokes.map((stroke, index) => (
                                    <button
                                        key={stroke.name}
                                        disabled={mode === 'preview'}
                                        onClick={() => setActive(index)}
                                        className={[
                                            'flex w-full items-center gap-3 rounded-xl border p-3 text-left text-xs',
                                            active === index
                                                ? 'border-[#513B40]/50 bg-white/45'
                                                : 'border-[#513B40]/10',
                                        ].join(' ')}
                                    >
                                        <span
                                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                                            style={{
                                                background: stroke.color,
                                            }}
                                        />

                                        <span className="flex-1">
                                            {stroke.name}
                                        </span>

                                        <span className="tabular-nums opacity-50">
                                            {stroke.points.length}
                                        </span>
                                    </button>
                                ))}
                            </div>

                            {mode === 'trace' && (
                                <div className="mt-5 flex flex-wrap gap-2">
                                    <button
                                        className={button}
                                        onClick={undo}
                                    >
                                        Undo point
                                    </button>

                                    <button
                                        className={button}
                                        onClick={clearStroke}
                                    >
                                        Clear stroke
                                    </button>

                                    <button
                                        className={button}
                                        onClick={clearAll}
                                    >
                                        Clear all
                                    </button>
                                </div>
                            )}

                            <div className="mt-5 border-t border-[#513B40]/10 pt-5">
                                <p className="text-xs leading-relaxed opacity-65">
                                    {mode === 'trace'
                                        ? 'Click along the centre of the existing handwriting in its natural writing order. Retraced sections must be recorded again.'
                                        : 'Scroll down to write. Scroll up to reverse. The coloured lines represent nib trajectories, not the final metallic surface.'}
                                </p>
                            </div>

                            {storageError && (
                                <p className="mt-3 text-xs text-red-700">
                                    Local storage unavailable.
                                    Copy your paths before leaving.
                                </p>
                            )}

                            {mode === 'trace' && (
                                <button
                                    className={`${selected} mt-5 w-full`}
                                    onClick={copyPaths}
                                >
                                    {copied
                                        ? 'Copy paths again'
                                        : 'Copy handwriting JSON'}
                                </button>
                            )}
                        </aside>
                    </div>

                    {mode === 'trace' && (
                        <details className="mt-6 rounded-xl border border-[#513B40]/15 p-4">
                            <summary className="cursor-pointer text-xs">
                                Raw handwriting JSON
                            </summary>

                            <textarea
                                readOnly
                                value={JSON.stringify(
                                    exportData,
                                    null,
                                    2,
                                )}
                                className="mt-4 h-56 w-full rounded-lg bg-white/40 p-3 font-mono text-xs"
                            />
                        </details>
                    )}
                </div>
            </section>
        </main>
    );
}
