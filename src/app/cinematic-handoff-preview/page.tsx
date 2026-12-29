'use client';

import {
    useEffect,
    useRef,
    useState,
} from 'react';

import dynamic from 'next/dynamic';

import {
    useMotionValue,
} from 'motion/react';

import {
    DEFAULT_CALIBRATION,
    AWAKENING_DURATION,
    getAwakeningPose,
    clamp,
    phase,
} from '@/components/sections/intro/awakening-choreography';

import {
    AetherHeroEnvironment,
} from '@/components/sections/hero/aether-hero-environment';

import CinematicIllumination from
    '@/components/sections/intro/CinematicIllumination';

/* =========================================================
   EXISTING APPROVED ARTIFACTS
   ========================================================= */

const ChoreographedRobot = dynamic(
    () => import(
        '@/components/sections/intro/ChoreographedRobot'
    ),
    { ssr: false },
);

const CinematicHandoffScene = dynamic(
    () => import(
        '@/components/sections/intro/CinematicHandoffScene'
    ),
    { ssr: false },
);

/* =========================================================
   LABORATORY CONFIGURATION
   ========================================================= */

const HANDOFF_DURATION = 8;

const TOTAL_DURATION =
    AWAKENING_DURATION + HANDOFF_DURATION;

const CALIBRATION = DEFAULT_CALIBRATION;

const BUTTON_CLASS = `
    rounded-md border border-white/10
    bg-white/[0.045]
    px-3 py-2.5
    text-xs text-[#E6DCD1]
    transition-colors
    hover:border-[#B17B5D]/60
    hover:bg-[#B17B5D]/10
`;

const CUES = [
    { time: 0, label: 'Dormant' },

    { time: 3.36, label: 'Approach' },

    { time: 5.52, label: 'Contact' },

    { time: 9.12, label: 'Opening' },

    { time: 11.52, label: 'Reveal' },

    { time: 12, label: 'Rotation begins' },

    { time: 14, label: 'Illumination' },

    { time: 15.8, label: 'Peak exposure' },

    { time: 17.5, label: 'Hero emergence' },

    { time: 18.8, label: 'Pen migration' },

    { time: 20, label: 'Writing pose' },
];

/* =========================================================
   CONTROL COMPONENT
   ========================================================= */

function RangeControl({
    label,
    value,
    min,
    max,
    step,
    onChange,
}: {
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    onChange: (value: number) => void;
}) {
    return (
        <label className="block space-y-2">
            <div className="
                flex items-center justify-between
                gap-4 text-xs
            ">
                <span className="text-[#C8BDB1]">
                    {label}
                </span>

                <span className="
                    font-mono text-[#D2B49C]
                ">
                    {Number(value.toFixed(2))}
                </span>
            </div>

            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(event) =>
                    onChange(
                        Number(event.target.value),
                    )
                }
                className="
                    w-full accent-[#B17B5D]
                "
            />
        </label>
    );
}

/* =========================================================
   CONTINUOUS CINEMATIC STAGE
   ========================================================= */

function CinematicStage({
    time,
    targetX,
    targetY,
    targetScale,
    targetAngle,
    showGuides,
}: {
    time: number;

    targetX: number;
    targetY: number;
    targetScale: number;
    targetAngle: number;

    showGuides: boolean;
}) {
    const awakeningProgress = clamp(
        time / AWAKENING_DURATION,
    );

    const handoffProgress = clamp(
        (time - AWAKENING_DURATION) /
        HANDOFF_DURATION,
    );

    const pose = getAwakeningPose(
        awakeningProgress,
        CALIBRATION,
    );

    const heroProgress = useMotionValue(0);

const heroVisibility = phase(
    handoffProgress,
    0.44,
    0.60,
);

const robotVisibility =
    phase(
        awakeningProgress,
        0.06,
        0.11,
    ) *
    (
        1 -
        phase(
            handoffProgress,
            0.26,
            0.48,
        )
    );

    const entranceOffset =
        -65 *
        (
            1 -
            phase(
                awakeningProgress,
                0.08,
                0.28,
            )
        );

const sceneTravel = phase(
    handoffProgress,
    0.78,
    1.00,
);

    /*
     * Preserve the exact approved Cocoon composition
     * until the enclosure has begun dissolving.
     */

    const sceneX =
        CALIBRATION.vaultX *
        (1 - sceneTravel);

    const sceneY =
        CALIBRATION.vaultY *
        (1 - sceneTravel);

    const sceneScale =
        CALIBRATION.vaultScale +
        (1 - CALIBRATION.vaultScale) *
        sceneTravel;

    const stageLabel =
        time < AWAKENING_DURATION
            ? 'The Awakening'
            : handoffProgress < 0.38
                ? 'Environment dissolution'
                : handoffProgress < 0.94
                    ? 'Artifact migration'
                    : 'Autograph preparation';

    return (
        <div
            className="
                relative isolate
                h-[460px] lg:h-[640px]
                w-full overflow-hidden
                rounded-xl border border-white/10
            "
            style={{
                background: `
                    radial-gradient(
                        ellipse at 53% 38%,
                        #4A3832 0%,
                        #2A211E 48%,
                        #161211 100%
                    )
                `,
            }}
        >

            {/* Actual Hero atmospheric environment */}

            <div
                aria-hidden="true"
                className="
                    pointer-events-none
                    absolute inset-0 z-0
                    bg-nocturne-ivory
                    hero-alloy-environment--desktop
                "
                style={{
                    opacity: heroVisibility,
                }}
            >
                <AetherHeroEnvironment
                    progress={heroProgress}
                    pointer={{
                        x: 50,
                        y: 50,
                        active: false,
                    }}
                    cinematic={true}
                    reducedMotion={true}
                />
            </div>

            {/* Hero composition placeholders */}

            <div
                aria-hidden="true"
                className="
                    pointer-events-none
                    absolute inset-0 z-[5]
                "
                style={{
                    opacity: heroVisibility,
                }}
            >
                <div
                    className="
                        absolute right-[5%]
                        top-[9%] bottom-[9%]
                        w-[36%]
                    "
                    style={{
                        transform: 'skewY(7deg)',

                        background: `
                            linear-gradient(
                                135deg,
                                #A39A98 0%,
                                #625C61 25%,
                                #393438 58%,
                                #211D21 100%
                            )
                        `,

                        border:
                            '1px solid #A39A98',

                        boxShadow: `
                            inset 3px 3px 0
                            rgba(255,255,255,.16),
                            15px 20px 35px
                            rgba(30,20,15,.15)
                        `,
                    }}
                />

                <div
                    className="
                        absolute left-[9%]
                        top-[61%]
                        space-y-3
                        text-[#49382F]
                    "
                >
                    <p className="
                        text-[10px] uppercase
                        tracking-[0.3em]
                    ">
                        Oh hello
                    </p>

                    <p className="
                        text-xl lg:text-3xl
                        font-light
                    ">
                        வணக்கம்
                        <span className="mx-3">
                            /
                        </span>
                        ආයුබෝවන්
                    </p>
                </div>
            </div>

            {/* Persistent Three.js scene */}

            <div
                className="
                    pointer-events-none
                    absolute inset-0 z-20
                "
                style={{
                    transform: `
                        translate(
                            ${sceneX}%,
                            ${sceneY}%
                        )
                        scale(${sceneScale})
                    `,
                }}
            >
                <CinematicHandoffScene
                    awakeningProgress={
                        awakeningProgress
                    }
                    handoffProgress={
                        handoffProgress
                    }
                    targetX={targetX}
                    targetY={targetY}
                    targetScale={targetScale}
                    targetAngle={targetAngle}
                />
            </div>

            {/* Original approved robot performance */}

            <div
                className="
                    pointer-events-none
                    absolute inset-0 z-[25]
                "
                style={{
                    opacity: robotVisibility,

                    visibility:
                        robotVisibility > 0.001
                            ? 'visible'
                            : 'hidden',

                    transform: `
                        translate(
                            ${
                                CALIBRATION.robotX +
                                entranceOffset
                            }%,
                            ${CALIBRATION.robotY}%
                        )
                    `,
                }}
            >
                <ChoreographedRobot
                    choreography={pose}
                    scale={CALIBRATION.robotScale}
                    animate={false}
                    walk={false}
                    wave={false}
                    blink={false}
                    glance={0}
                    style={{
                        width: '100%',
                        height: '100%',
                        background: 'transparent',
                    }}
                />
            </div>

            {/* ==========================================
    ARTIFACT-DRIVEN OPTICAL TRANSITION
    ========================================== */}

<div
    className="
        pointer-events-none
        absolute inset-0 z-[28]
    "
>
    <CinematicIllumination
        progress={handoffProgress}
        originX={58}
        originY={24}
    />
</div>

            {/* Optional writing destination guide */}

            {showGuides && (
                <div className="
                    pointer-events-none
                    absolute inset-0 z-30
                ">
                    <div
                        className="
                            absolute
                            h-8 w-8
                            -translate-x-1/2
                            -translate-y-1/2
                            rounded-full
                            border border-[#B17B5D]
                        "
                        style={{
                            left: `${targetX * 100}%`,
                            top: `${targetY * 100}%`,
                        }}
                    >
                        <div className="
                            absolute left-1/2
                            top-0 bottom-0
                            border-l border-[#B17B5D]
                        "/>

                        <div className="
                            absolute top-1/2
                            left-0 right-0
                            border-t border-[#B17B5D]
                        "/>
                    </div>

                    <span
                        className="
                            absolute
                            text-[9px] uppercase
                            tracking-widest
                            text-[#B17B5D]
                        "
                        style={{
                            left: `${targetX * 100 + 3}%`,
                            top: `${targetY * 100}%`,
                        }}
                    >
                        Pen destination
                    </span>
                </div>
            )}

            {/* Laboratory metadata */}

            <div
                className="
                    absolute left-5 top-5
                    z-40 space-y-2
                "
                style={{
                    color:
                        heroVisibility > 0.6
                            ? '#49382F'
                            : '#E5D7C9',
                }}
            >
                <p className="
                    text-[9px] uppercase
                    tracking-[0.28em]
                    opacity-60
                ">
                    Sequence 002
                </p>

                <p className="text-sm">
                    {stageLabel}
                </p>
            </div>

            <div
                className="
                    absolute right-5 bottom-5
                    z-40 font-mono text-xs
                "
                style={{
                    color:
                        heroVisibility > 0.6
                            ? '#49382F'
                            : '#E5D7C9',
                }}
            >
                {time.toFixed(2)}s
            </div>
        </div>
    );
}

/* =========================================================
   MASTER TIMELINE LABORATORY
   ========================================================= */

export default function CinematicHandoffPreviewPage() {
    const [time, setTime] = useState(0);

    const [playing, setPlaying] =
        useState(false);

    const [direction, setDirection] =
        useState<1 | -1>(1);

    const [speed, setSpeed] =
        useState(1);

    const [targetX, setTargetX] =
        useState(0.28);

    const [targetY, setTargetY] =
        useState(0.38);

    const [targetScale, setTargetScale] =
        useState(0.78);

    const [targetAngle, setTargetAngle] =
        useState(38);

    const [showGuides, setShowGuides] =
        useState(false);

    const timeRef = useRef(time);

    useEffect(() => {
        timeRef.current = time;
    }, [time]);

    useEffect(() => {
        if (!playing) return;

        let frame = 0;

        let previous = 0;

        const tick = (now: number) => {
            if (previous === 0) {
                previous = now;
            }

            const delta = Math.min(
                (now - previous) / 1000,
                0.05,
            );

            previous = now;

            const next = Math.max(
                0,
                Math.min(
                    TOTAL_DURATION,

                    timeRef.current +
                    delta * speed * direction,
                ),
            );

            timeRef.current = next;

            setTime(next);

            const finished =
                direction === 1
                    ? next >= TOTAL_DURATION
                    : next <= 0;

            if (finished) {
                setPlaying(false);
                return;
            }

            frame = requestAnimationFrame(tick);
        };

        frame = requestAnimationFrame(tick);

        return () => {
            cancelAnimationFrame(frame);
        };

    }, [playing, speed, direction]);

    const seek = (next: number) => {
        setPlaying(false);

        timeRef.current = next;

        setTime(next);
    };

    const playForward = () => {
        if (timeRef.current >= TOTAL_DURATION) {
            timeRef.current = 0;
            setTime(0);
        }

        setDirection(1);
        setPlaying(true);
    };

    const playReverse = () => {
        if (timeRef.current <= 0) {
            timeRef.current = TOTAL_DURATION;
            setTime(TOTAL_DURATION);
        }

        setDirection(-1);
        setPlaying(true);
    };

    const resetFlight = () => {
        setTargetX(0.28);
        setTargetY(0.38);
        setTargetScale(0.78);
        setTargetAngle(38);
    };

    const awakeningProgress = clamp(
        time / AWAKENING_DURATION,
    );

    const handoffProgress = clamp(
        (time - AWAKENING_DURATION) /
        HANDOFF_DURATION,
    );

    return (
        <main className="
            min-h-screen bg-[#171513]
            px-5 pb-12 pt-32
            text-[#E6DCD1]
            lg:px-10
        ">
            <div className="
                mx-auto max-w-[1800px]
                space-y-6
            ">
                <header className="space-y-3">
                    <p className="
                        text-[10px] uppercase
                        tracking-[0.3em]
                        text-[#B17B5D]
                    ">
                        Aether & Alloy
                        — Cinematic laboratory
                    </p>

                    <h1 className="
                        text-3xl font-light
                        lg:text-5xl
                    ">
                        The Cinematic Handoff
                    </h1>

                    <p className="
                        max-w-2xl
                        text-sm leading-relaxed
                        text-[#AFA298]
                    ">
                        A continuous transition from
                        the Aether Cocoon to the
                        autograph preparation pose.
                        One persistent pen, one
                        uninterrupted timeline.
                    </p>
                </header>

                <div className="
                    grid items-start gap-5
                    xl:grid-cols-[minmax(0,1fr)_320px]
                ">

                    {/* Main stage */}

                    <div className="space-y-4">
                        <CinematicStage
                            time={time}
                            targetX={targetX}
                            targetY={targetY}
                            targetScale={targetScale}
                            targetAngle={targetAngle}
                            showGuides={showGuides}
                        />

                        {/* Timeline */}

                        <section className="
                            space-y-5 rounded-xl
                            border border-white/10
                            bg-white/[0.025]
                            p-5
                        ">
                            <div className="
                                flex flex-wrap
                                items-center gap-2
                            ">
                                <button
                                    className={BUTTON_CLASS}
                                    onClick={playForward}
                                >
                                    Play sequence
                                </button>

                                <button
                                    className={BUTTON_CLASS}
                                    onClick={playReverse}
                                >
                                    Reverse
                                </button>

                                <button
                                    className={BUTTON_CLASS}
                                    onClick={() =>
                                        setPlaying(false)
                                    }
                                >
                                    Pause
                                </button>

                                <button
                                    className={BUTTON_CLASS}
                                    onClick={() => seek(0)}
                                >
                                    Reset
                                </button>

                                <span className="
                                    ml-auto font-mono
                                    text-xs text-[#AFA298]
                                ">
                                    {time.toFixed(2)}s
                                    {' / '}
                                    {TOTAL_DURATION}s
                                </span>
                            </div>

                            <input
                                type="range"
                                min={0}
                                max={TOTAL_DURATION}
                                step={0.01}
                                value={time}
                                onChange={(event) =>
                                    seek(
                                        Number(
                                            event.target.value,
                                        ),
                                    )
                                }
                                className="
                                    w-full
                                    accent-[#B17B5D]
                                "
                            />

                            <div className="
                                flex flex-wrap gap-2
                            ">
                                {CUES.map((cue) => (
                                    <button
                                        key={cue.time}
                                        onClick={() =>
                                            seek(cue.time)
                                        }
                                        className={`
                                            ${BUTTON_CLASS}

                                            ${
                                                Math.abs(
                                                    time -
                                                    cue.time,
                                                ) < 0.05

                                                ? '!border-[#B17B5D]'

                                                : ''
                                            }
                                        `}
                                    >
                                        {cue.label}
                                    </button>
                                ))}
                            </div>

                            <div className="
                                flex flex-wrap gap-5
                                border-t
                                border-white/10
                                pt-4 text-xs
                                text-[#AFA298]
                            ">
                                <span>
                                    Awakening:{' '}
                                    {
                                        (
                                            awakeningProgress *
                                            100
                                        ).toFixed(1)
                                    }%
                                </span>

                                <span>
                                    Handoff:{' '}
                                    {
                                        (
                                            handoffProgress *
                                            100
                                        ).toFixed(1)
                                    }%
                                </span>

                                <span>
                                    {
                                        playing
                                            ? 'Playing'
                                            : 'Paused'
                                    }
                                </span>
                            </div>
                        </section>
                    </div>

                    {/* Flight calibration */}

                    <aside className="
                        space-y-6 rounded-xl
                        border border-white/10
                        bg-white/[0.025]
                        p-5
                    ">
                        <div className="space-y-2">
                            <h2 className="text-sm">
                                Flight calibration
                            </h2>

                            <p className="
                                text-xs leading-relaxed
                                text-[#AFA298]
                            ">
                                The approved robot and
                                Cocoon calibration
                                remains locked.
                            </p>
                        </div>

                        <div className="space-y-3">
                            <p className="
                                text-[10px] uppercase
                                tracking-widest
                                text-[#B17B5D]
                            ">
                                Playback speed
                            </p>

                            <div className="
                                flex flex-wrap gap-2
                            ">
                                {
                                    [0.25, 0.5, 1, 1.5]
                                    .map((value) => (
                                        <button
                                            key={value}
                                            onClick={() =>
                                                setSpeed(value)
                                            }
                                            className={`
                                                ${BUTTON_CLASS}

                                                ${
                                                    speed === value
                                                        ? '!border-[#B17B5D]'
                                                        : ''
                                                }
                                            `}
                                        >
                                            {value}×
                                        </button>
                                    ))
                                }
                            </div>
                        </div>

                        <div className="
                            space-y-5 border-t
                            border-white/10 pt-5
                        ">
                            <p className="
                                text-[10px] uppercase
                                tracking-widest
                                text-[#B17B5D]
                            ">
                                Pen destination
                            </p>

                            <RangeControl
                                label="Horizontal position"
                                value={targetX}
                                min={0.10}
                                max={0.90}
                                step={0.01}
                                onChange={setTargetX}
                            />

                            <RangeControl
                                label="Vertical position"
                                value={targetY}
                                min={0.10}
                                max={0.85}
                                step={0.01}
                                onChange={setTargetY}
                            />

                            <RangeControl
                                label="Final pen scale"
                                value={targetScale}
                                min={0.30}
                                max={1.40}
                                step={0.01}
                                onChange={setTargetScale}
                            />

                            <RangeControl
                                label="Writing pose angle"
                                value={targetAngle}
                                min={-90}
                                max={90}
                                step={1}
                                onChange={setTargetAngle}
                            />

                            <label className="
                                flex items-center
                                gap-2 text-xs
                                text-[#C8BDB1]
                            ">
                                <input
                                    type="checkbox"
                                    checked={showGuides}
                                    onChange={(event) =>
                                        setShowGuides(
                                            event.target.checked,
                                        )
                                    }
                                    className="
                                        accent-[#B17B5D]
                                    "
                                />

                                Show destination guide
                            </label>

                            <button
                                className={`
                                    ${BUTTON_CLASS}
                                    w-full
                                `}
                                onClick={resetFlight}
                            >
                                Reset flight calibration
                            </button>
                        </div>

                        <div className="
                            space-y-3 border-t
                            border-white/10 pt-5
                        ">
                            <p className="
                                text-[10px] uppercase
                                tracking-widest
                                text-[#B17B5D]
                            ">
                                Locked artifacts
                            </p>

                            {
                                [
                                    'Choreographed robot',
                                    'Aether Cocoon',
                                    'Burgundy Atelier',
                                    'Spatial calibration',
                                    'Original release pose',
                                ].map((item) => (
                                    <div
                                        key={item}
                                        className="
                                            flex items-center
                                            gap-2 text-xs
                                            text-[#C8BDB1]
                                        "
                                    >
                                        <span className="
                                            h-1.5 w-1.5
                                            rounded-full
                                            bg-[#9CB29C]
                                        "/>

                                        {item}
                                    </div>
                                ))
                            }
                        </div>

                        <button
                            className={`
                                ${BUTTON_CLASS}
                                w-full
                            `}
                            onClick={() => {
                                navigator.clipboard.writeText(
                                    JSON.stringify(
                                        {
                                            targetX,
                                            targetY,
                                            targetScale,
                                            targetAngle,
                                        },
                                        null,
                                        2,
                                    ),
                                ).catch(console.error);
                            }}
                        >
                            Copy flight calibration
                        </button>
                    </aside>
                </div>
            </div>
        </main>
    );
}