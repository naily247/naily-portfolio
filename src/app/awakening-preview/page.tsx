'use client';

import {
    useEffect,
    useRef,
    useState,
    type CSSProperties,
} from 'react';

import dynamic from 'next/dynamic';

import {
    AWAKENING_DURATION,
    AWAKENING_PHASES,
    DEFAULT_CALIBRATION,
    getAwakeningPose,
    getAwakeningLabel,
    getVaultProgress,
    clamp,
    phase,
    type AwakeningCalibration,
} from '@/components/sections/intro/awakening-choreography';

/* =========================================================
   EXISTING APPROVED ARTIFACTS
   ========================================================= */

const ChoreographedRobot = dynamic(
    () => import(
        '@/components/sections/intro/ChoreographedRobot'
    ),
    { ssr: false },
);

const AlloyVault = dynamic(
    () => import(
        '@/components/sections/intro/AlloyVault'
    ),
    { ssr: false },
);

/* =========================================================
   STUDIO CONFIGURATION
   ========================================================= */

type Studio = 'espresso' | 'oat';

const MATERIALS = {
    shellColor: '#625C61',
    metalColor: '#A39A98',
    accentColor: '#B17B5D',
    interiorColor: '#35232E',
    roughness: 0.24,
};

const BUTTON_CLASS = `
    rounded-md
    border border-white/10
    bg-white/[0.045]
    px-3 py-2.5
    text-xs text-[#E6DCD1]
    transition-colors
    hover:border-[#B17B5D]/60
    hover:bg-[#B17B5D]/10
`;

type CalibrationControl = {
    key: keyof AwakeningCalibration;
    label: string;
    min: number;
    max: number;
    step: number;
};

const COMPOSITION_CONTROLS:
    CalibrationControl[] = [
        {
            key: 'robotScale',
            label: 'Robot scale',
            min: 30,
            max: 100,
            step: 1,
        },
        {
            key: 'robotX',
            label: 'Robot horizontal position',
            min: -40,
            max: 40,
            step: 0.5,
        },
        {
            key: 'robotY',
            label: 'Robot vertical position',
            min: -25,
            max: 25,
            step: 0.5,
        },
        {
            key: 'vaultX',
            label: 'Cocoon horizontal position',
            min: -30,
            max: 30,
            step: 0.5,
        },
        {
            key: 'vaultY',
            label: 'Cocoon vertical position',
            min: -25,
            max: 25,
            step: 0.5,
        },
        {
            key: 'vaultScale',
            label: 'Cocoon scale',
            min: 0.45,
            max: 1.3,
            step: 0.01,
        },
    ];

const PERFORMANCE_CONTROLS:
    CalibrationControl[] = [
        {
            key: 'approachStart',
            label: 'Entrance position',
            min: -22,
            max: 22,
            step: 0.1,
        },
        {
            key: 'approachEnd',
            label: 'Final approach position',
            min: -10,
            max: 10,
            step: 0.05,
        },
        {
            key: 'bodyYaw',
            label: 'Body orientation',
            min: -1.6,
            max: 1.6,
            step: 0.01,
        },
        {
            key: 'reachAngle',
            label: 'Left arm reach angle',
            min: 0,
            max: 2.2,
            step: 0.01,
        },
        {
            key: 'reachExtension',
            label: 'Left arm extension',
            min: 0,
            max: 1,
            step: 0.01,
        },
        {
            key: 'reachSwing',
            label: 'Left arm swing',
            min: -1.5,
            max: 1.5,
            step: 0.01,
        },
    ];

/* =========================================================
   CALIBRATION CONTROL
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
            <span className="
                flex items-center
                justify-between gap-3
                text-xs text-[#CFC2B7]
            ">
                <span>{label}</span>

                <span className="
                    font-mono tabular-nums
                    text-[#A99A8F]
                ">
                    {Number(value.toFixed(2))}
                </span>
            </span>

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
                    block w-full
                    accent-[#B17B5D]
                "
            />
        </label>
    );
}

/* =========================================================
   SHARED CINEMATIC STAGE
   ========================================================= */

function AwakeningStage({
    progress,
    calibration,
    studio,
    showRobot,
    showVault,
    showGuides,
}: {
    progress: number;
    calibration: AwakeningCalibration;
    studio: Studio;
    showRobot: boolean;
    showVault: boolean;
    showGuides: boolean;
}) {
    const pose = getAwakeningPose(
        progress,
        calibration,
    );

    const vaultProgress =
        getVaultProgress(progress);

    const isOat = studio === 'oat';

    const robotVisibility =
        phase(progress, 0.06, 0.11);

const entranceProgress = phase(
    progress,
    0.08,
    0.28,
);

const entranceOffset =
    -65 * (1 - entranceProgress);

const robotLayerStyle: CSSProperties = {
    transform: `
        translate(
            ${calibration.robotX + entranceOffset}%,
            ${calibration.robotY}%
        )
    `,
    opacity: robotVisibility,
};

    const vaultLayerStyle:
        CSSProperties = {
            transform: `
                translate(
                    ${calibration.vaultX}%,
                    ${calibration.vaultY}%
                )
                scale(${calibration.vaultScale})
            `,
        };

    /*
     * Initial projected contact shadow.
     * Its position is adjustable indirectly
     * through the robot calibration.
     */


    return (
        <div
            className="
                relative isolate
                h-[460px] lg:h-[640px]
                w-full overflow-hidden
                rounded-xl
                border border-white/10
            "
            style={{
                background: isOat
                    ? `
                        radial-gradient(
                            ellipse at 50% 40%,
                            #F0E5D4 0%,
                            #D8C9B4 58%,
                            #A99B8C 100%
                        )
                    `
                    : `
                        radial-gradient(
                            ellipse at 53% 38%,
                            #4A3832 0%,
                            #2A211E 48%,
                            #161211 100%
                        )
                    `,
            }}
        >

            {/* Ground atmosphere */}

            <div
                aria-hidden="true"
                className="
                    pointer-events-none
                    absolute inset-x-0 bottom-0
                    h-[35%]
                "
                style={{
                    background: isOat
                        ? `
                            linear-gradient(
                                transparent,
                                rgba(87,67,52,.09)
                            )
                        `
                        : `
                            linear-gradient(
                                transparent,
                                rgba(0,0,0,.18)
                            )
                        `,
                }}
            />

            {/* Shader-rendered robot */}

            {showRobot && (
                <div
                    className="
                        pointer-events-none
                         absolute inset-0 z-[25]
                    "
                    style={robotLayerStyle}
                >
                    <ChoreographedRobot
                        choreography={pose}
                        scale={calibration.robotScale}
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
            )}

            {/* Three.js alloy sculpture */}

            {showVault && (
                <div
                    className="
                        pointer-events-none
                        absolute inset-0 z-20
                    "
                    style={vaultLayerStyle}
                >
                    <AlloyVault
                        {...MATERIALS}
                        progress={vaultProgress}
                        interactive={false}
                        showPen
                    />
                </div>
            )}

            {/* Optional alignment guides */}

            {showGuides && (
                <div className="
                    pointer-events-none
                    absolute inset-0 z-30
                ">
                    <div
                        className="
                            absolute inset-0
                            opacity-20
                        "
                        style={{
                            backgroundImage: `
                                linear-gradient(
                                    to right,
                                    #B17B5D 1px,
                                    transparent 1px
                                ),
                                linear-gradient(
                                    to bottom,
                                    #B17B5D 1px,
                                    transparent 1px
                                )
                            `,
                            backgroundSize:
                                '10% 10%',
                        }}
                    />

                    <div className="
                        absolute left-1/2
                        top-0 bottom-0
                        border-l
                        border-dashed
                        border-[#B17B5D]/70
                    "/>

                    <div className="
                        absolute top-[80%]
                        left-0 right-0
                        border-t
                        border-dashed
                        border-[#B17B5D]/70
                    "/>

                    <span className="
                        absolute right-4
                        top-[80%]
                        mt-2 text-[10px]
                        text-[#B17B5D]
                    ">
                        Ground reference
                    </span>
                </div>
            )}

            {/* Minimal stage metadata */}

            <div
                className="
                    pointer-events-none
                    absolute left-5 top-5
                    z-40 space-y-2
                "
                style={{
                    color: isOat
                        ? '#473A31'
                        : '#E5D7C9',
                }}
            >
                <p className="
                    text-[9px]
                    uppercase tracking-[0.28em]
                    opacity-60
                ">
                    Sequence 001
                </p>

                <p className="text-sm">
                    {getAwakeningLabel(progress)}
                </p>
            </div>

            <div
                className="
                    pointer-events-none
                    absolute bottom-5 left-5
                    z-40
                    text-[9px] uppercase
                    tracking-[0.20em]
                "
                style={{
                    color: isOat
                        ? '#69574A'
                        : '#B8A89B',
                }}
            >
                Robot × Aether Cocoon
            </div>

            <div
                className="
                    pointer-events-none
                    absolute bottom-5 right-5
                    z-40 font-mono text-xs
                "
                style={{
                    color: isOat
                        ? '#473A31'
                        : '#E5D7C9',
                }}
            >
                {(progress * 100).toFixed(1)}%
            </div>
        </div>
    );
}

/* =========================================================
   AWAKENING LABORATORY
   ========================================================= */

export default function AwakeningPreviewPage() {
    const [progress, setProgress] =
        useState(0);

    const [playing, setPlaying] =
        useState(false);

    const [direction, setDirection] =
        useState<1 | -1>(1);

    const [speed, setSpeed] =
        useState(1);

    const [duration, setDuration] =
        useState(AWAKENING_DURATION);

    const [studio, setStudio] =
        useState<Studio>('espresso');

    const [showRobot, setShowRobot] =
        useState(true);

    const [showVault, setShowVault] =
        useState(true);

    const [showGuides, setShowGuides] =
        useState(false);

    const [calibration, setCalibration] =
        useState<AwakeningCalibration>({
            ...DEFAULT_CALIBRATION,
        });

    const [copyStatus, setCopyStatus] =
        useState('');

    const progressRef = useRef(0);

    const updateProgress = (
        value: number,
    ) => {
        const next = clamp(value);

        progressRef.current = next;
        setProgress(next);
    };

    /* Master playback clock */

    useEffect(() => {
        if (!playing) return;

        let frame = 0;
        let previousTime: number | null = null;

        const tick = (time: number) => {
            if (previousTime === null) {
                previousTime = time;
            }

            const delta = Math.min(
                (time - previousTime) / 1000,
                0.05,
            );

            previousTime = time;

            const next = clamp(
                progressRef.current +
                direction *
                delta *
                speed /
                duration,
            );

            progressRef.current = next;
            setProgress(next);

            const finished =
                direction === 1
                    ? next >= 1
                    : next <= 0;

            if (finished) {
                setPlaying(false);
                return;
            }

            frame =
                requestAnimationFrame(tick);
        };

        frame =
            requestAnimationFrame(tick);

        return () => {
            cancelAnimationFrame(frame);
        };
    }, [
        playing,
        direction,
        speed,
        duration,
    ]);

    const play = (nextDirection: 1 | -1) => {
        if (
            nextDirection === 1 &&
            progressRef.current >= 1
        ) {
            updateProgress(0);
        }

        if (
            nextDirection === -1 &&
            progressRef.current <= 0
        ) {
            updateProgress(1);
        }

        setDirection(nextDirection);
        setPlaying(true);
    };

    const seek = (value: number) => {
        setPlaying(false);
        updateProgress(value);
    };

    const updateCalibration = (
        key: keyof AwakeningCalibration,
        value: number,
    ) => {
        setCalibration((current) => ({
            ...current,
            [key]: value,
        }));

        setCopyStatus('');
    };

    const copyCalibration = async () => {
        try {
            await navigator.clipboard.writeText(
                JSON.stringify(
                    {
                        calibration,
                        duration,
                        progress,
                        vaultProgress:
                            getVaultProgress(progress),
                        robotPose:
                            getAwakeningPose(
                                progress,
                                calibration,
                            ),
                    },
                    null,
                    2,
                ),
            );

            setCopyStatus('Configuration copied');
        } catch {
            setCopyStatus('Clipboard unavailable');
        }
    };

    return (
        <main className="
            min-h-screen
            bg-[#171412]
            px-5 pb-16 pt-32
            text-[#E6DCD1]
            lg:px-10
        ">
            <div className="
                mx-auto max-w-[1700px]
            ">

                {/* Laboratory heading */}

                <header className="mb-8">
                    <p className="
                        mb-3 text-[10px]
                        uppercase tracking-[0.35em]
                        text-[#B17B5D]
                    ">
                        Aether & Alloy /
                        Cinematic Laboratory 001
                    </p>

                    <h1 className="
                        text-4xl font-medium
                        tracking-tight
                        lg:text-6xl
                    ">
                        The Awakening
                    </h1>

                    <p className="
                        mt-4 max-w-2xl
                        text-sm leading-relaxed
                        text-[#A89B90]
                    ">
                        A synchronized performance
                        between our robotic companion
                        and the Aether Cocoon.
                        One continuous sequence,
                        from arrival to artifact emergence.
                    </p>
                </header>

                <div className="
                    grid items-start gap-5
                    xl:grid-cols-[minmax(0,1fr)_320px]
                ">

                    {/* Main stage and timeline */}

                    <section className="
                        min-w-0 space-y-4
                    ">
                        <AwakeningStage
                            progress={progress}
                            calibration={calibration}
                            studio={studio}
                            showRobot={showRobot}
                            showVault={showVault}
                            showGuides={showGuides}
                        />

                        <div className="
                            space-y-5 rounded-xl
                            border border-white/10
                            bg-white/[0.025] p-5
                        ">

                            <div className="
                                flex flex-wrap
                                items-center gap-2
                            ">
                                <button
                                    className={BUTTON_CLASS}
                                    onClick={() => play(1)}
                                >
                                    Play sequence
                                </button>

                                <button
                                    className={BUTTON_CLASS}
                                    onClick={() => play(-1)}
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
                                    text-xs text-[#A99A8F]
                                ">
                                    {(
                                        progress * duration
                                    ).toFixed(2)}
                                    s / {duration}s
                                </span>
                            </div>

                            <input
                                aria-label="Master timeline"
                                type="range"
                                min={0}
                                max={1}
                                step={0.001}
                                value={progress}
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
                                {AWAKENING_PHASES.map(
                                    (cue) => (
                                        <button
                                            key={cue.progress}
                                            onClick={() =>
                                                seek(cue.progress)
                                            }
                                            className={`
                                                ${BUTTON_CLASS}
                                                ${
                                                    Math.abs(
                                                        progress -
                                                        cue.progress
                                                    ) < 0.005
                                                        ? '!border-[#B17B5D] !bg-[#B17B5D]/15'
                                                        : ''
                                                }
                                            `}
                                        >
                                            {cue.label}
                                        </button>
                                    ),
                                )}
                            </div>

                            <div className="
                                flex flex-wrap gap-6
                                border-t border-white/10
                                pt-4
                                text-xs
                                text-[#A99A8F]
                            ">
                                <span>
                                    Master:{' '}
                                    {(progress * 100)
                                        .toFixed(1)}%
                                </span>

                                <span>
                                    Cocoon:{' '}
                                    {(
                                        getVaultProgress(progress)
                                        * 100
                                    ).toFixed(1)}%
                                </span>

                                <span>
                                    {playing
                                        ? 'Playing'
                                        : 'Paused'}
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* Calibration laboratory */}

                    <aside className="
                        space-y-6 rounded-xl
                        border border-white/10
                        bg-white/[0.025] p-5
                    ">
                        <div>
                            <h2 className="
                                text-sm font-medium
                            ">
                                Choreography laboratory
                            </h2>

                            <p className="
                                mt-2 text-xs
                                leading-relaxed
                                text-[#998D83]
                            ">
                                Calibrate proportions,
                                ground alignment and
                                physical interaction.
                            </p>
                        </div>

{/* Studio */}

<div className="space-y-3">
    <p className="
        text-[10px] uppercase
        tracking-[0.20em]
        text-[#B17B5D]
    ">
        Studio
    </p>

    <div className="flex gap-2">
        {(['espresso', 'oat'] as const).map((item) => (
            <button
                key={item}
                onClick={() => setStudio(item)}
                className={`
                    ${BUTTON_CLASS}
                    capitalize
                    ${
                        studio === item
                            ? '!border-[#B17B5D]'
                            : ''
                    }
                `}
            >
                {item}
            </button>
        ))}
    </div>
</div>

                        {/* Playback */}

                        <div className="
                            space-y-4
                            border-t border-white/10 pt-5
                        ">
                            <RangeControl
                                label="Sequence duration"
                                min={8}
                                max={24}
                                step={0.5}
                                value={duration}
                                onChange={setDuration}
                            />

                            <div className="
                                flex flex-wrap gap-2
                            ">
                                {[
                                    0.25,
                                    0.5,
                                    1,
                                    1.5,
                                ].map((item) => (
                                    <button
                                        key={item}
                                        onClick={() =>
                                            setSpeed(item)
                                        }
                                        className={`
                                            ${BUTTON_CLASS}
                                            ${
                                                speed === item
                                                    ? '!border-[#B17B5D]'
                                                    : ''
                                            }
                                        `}
                                    >
                                        {item}×
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Visibility controls */}

                        <div className="
                            space-y-3
                            border-t border-white/10 pt-5
                        ">
                            {[
                                {
                                    label: 'Show robot',
                                    value: showRobot,
                                    change: setShowRobot,
                                },
                                {
                                    label: 'Show Cocoon',
                                    value: showVault,
                                    change: setShowVault,
                                },
                                {
                                    label: 'Alignment guides',
                                    value: showGuides,
                                    change: setShowGuides,
                                },
                            ].map((item) => (
                                <label
                                    key={item.label}
                                    className="
                                        flex items-center
                                        gap-3 text-xs
                                    "
                                >
                                    <input
                                        type="checkbox"
                                        checked={item.value}
                                        onChange={(event) =>
                                            item.change(
                                                event.target.checked,
                                            )
                                        }
                                        className="
                                            accent-[#B17B5D]
                                        "
                                    />

                                    {item.label}
                                </label>
                            ))}
                        </div>

{/* Composition controls */}

<div className="
    space-y-4
    border-t border-white/10 pt-5
">
    <h3 className="
        text-[10px] uppercase
        tracking-[0.20em]
        text-[#B17B5D]
    ">
        Spatial composition
    </h3>

    {COMPOSITION_CONTROLS.map((control) => (
        <RangeControl
            key={control.key}
            label={control.label}
            min={control.min}
            max={control.max}
            step={control.step}
            value={calibration[control.key]}
            onChange={(value) =>
                updateCalibration(
                    control.key,
                    value,
                )
            }
        />
    ))}
</div>

{/* Robot performance */}

<div className="
    space-y-4
    border-t border-white/10 pt-5
">
    <h3 className="
        text-[10px] uppercase
        tracking-[0.20em]
        text-[#B17B5D]
    ">
        Robot performance
    </h3>

    {PERFORMANCE_CONTROLS.map((control) => (
        <RangeControl
            key={control.key}
            label={control.label}
            min={control.min}
            max={control.max}
            step={control.step}
            value={calibration[control.key]}
            onChange={(value) =>
                updateCalibration(
                    control.key,
                    value,
                )
            }
        />
    ))}
</div>

                        {/* Configuration management */}

                        <div className="
                            space-y-3
                            border-t border-white/10 pt-5
                        ">
                            <button
                                className={`
                                    ${BUTTON_CLASS} w-full
                                `}
                                onClick={() => {
                                    setCalibration({
                                        ...DEFAULT_CALIBRATION,
                                    });

                                    setCopyStatus('');
                                }}
                            >
                                Reset calibration
                            </button>

                            <button
                                className={`
                                    ${BUTTON_CLASS} w-full
                                `}
                                onClick={copyCalibration}
                            >
                                Copy configuration
                            </button>

                            {copyStatus && (
                                <p className="
                                    text-center text-xs
                                    text-[#B17B5D]
                                ">
                                    {copyStatus}
                                </p>
                            )}
                        </div>
                    </aside>
                </div>
            </div>
        </main>
    );
}