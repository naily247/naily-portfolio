'use client';

import {
    useEffect,
    useMemo,
    useState,
} from 'react';

import ChoreographedRobot, {
    type RobotChoreographyPose,
} from '@/components/sections/intro/ChoreographedRobot';

/* ========================================================
   AETHER & ALLOY
   ROBOT CHOREOGRAPHY LABORATORY
   ======================================================== */

const DURATION = 9;

const INITIAL_POSE: RobotChoreographyPose = {
    walkX: 0,
    gait: 0,
    walkAmount: 0,

    bodyYaw: 0,
    headYaw: 0,
    headPitch: 0,

    eyeX: 0,
    eyeY: 0,
    eyeOpen: 1,
    joy: 0,

    leftArm: 0.28,
    rightArm: 0.28,

    leftSwing: 0,
    rightSwing: 0,

    leftExtension: 0,
    rightExtension: 0,

    lift: 0,
    squash: 0,
};

const PHASES = [
    { time: 0, label: 'Entrance' },
    { time: 2.8, label: 'Approach complete' },
    { time: 3.6, label: 'Inspect button' },
    { time: 4.8, label: 'Reach' },
    { time: 5.3, label: 'Press' },
    { time: 5.9, label: 'Retract' },
    { time: 6.8, label: 'Look upwards' },
    { time: 7.6, label: 'Reaction' },
    { time: 9, label: 'Complete' },
];

function clamp(value: number) {
    return Math.max(0, Math.min(1, value));
}

function ease(value: number) {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
}

function phase(
    time: number,
    start: number,
    end: number,
) {
    return ease(
        (time - start) /
        Math.max(0.001, end - start),
    );
}

function lerp(
    a: number,
    b: number,
    t: number,
) {
    return a + (b - a) * t;
}

/* ========================================================
   DETERMINISTIC PERFORMANCE

   Every pose is derived from time.
   Scrubbing backwards reconstructs the same pose.
   ======================================================== */

function getPose(
    time: number,
): RobotChoreographyPose {
    const approach = phase(time, 0, 2.8);

    const gaitEnvelope =
        phase(time, 0, 0.35) *
        (1 - phase(time, 2.35, 2.8));

    const inspect =
        phase(time, 2.8, 3.6);

    const reach =
        phase(time, 3.6, 4.8) *
        (1 - phase(time, 5.45, 6.2));

    const press =
        phase(time, 4.8, 5.3) *
        (1 - phase(time, 5.3, 5.55));

    const lookUp =
        phase(time, 6.2, 7.2);

    const delight =
        phase(time, 7.2, 7.6) *
        (1 - phase(time, 8.3, 9));

    const jumpProgress = clamp(
        (time - 7.6) / 0.65,
    );

    const jump =
        time >= 7.6 && time <= 8.25
            ? Math.sin(
                jumpProgress * Math.PI,
            ) * 0.42
            : 0;

    const walkX = lerp(
        -11,
        -2.2,
        approach,
    );

    return {
        ...INITIAL_POSE,

        walkX,

        gait:
            ((walkX + 11) * Math.PI) /
            0.62,

        walkAmount: gaitEnvelope,

        bodyYaw:
            lerp(
                -0.55,
                -0.25,
                inspect,
            ),

        headYaw:
            -0.25 * inspect,

        headPitch:
            -0.25 * inspect +
            0.55 * lookUp,

        eyeY:
            -0.08 * inspect +
            0.16 * lookUp,

        rightArm:
            0.28 +
            reach * 1.12 +
            press * 0.12,

        rightSwing:
            reach * 0.2,

        rightExtension:
            reach * 0.75 +
            press * 0.25,

        leftArm:
            0.28 +
            delight * 0.35,

        joy: delight,

        lift: jump,

        squash:
            press * 0.025,
    };
}

/* ========================================================
   MANUAL POSE CONTROLS
   ======================================================== */

type Control = {
    key: keyof RobotChoreographyPose;
    label: string;
    min: number;
    max: number;
    step: number;
};

const CONTROLS: Control[] = [
    {
        key: 'walkX',
        label: 'Horizontal position',
        min: -12,
        max: 12,
        step: 0.05,
    },
    {
        key: 'walkAmount',
        label: 'Walking intensity',
        min: 0,
        max: 1,
        step: 0.01,
    },
    {
        key: 'gait',
        label: 'Gait phase',
        min: 0,
        max: Math.PI * 2,
        step: 0.01,
    },
    {
        key: 'bodyYaw',
        label: 'Body rotation',
        min: -1.5,
        max: 1.5,
        step: 0.01,
    },
    {
        key: 'headYaw',
        label: 'Head rotation',
        min: -0.85,
        max: 0.85,
        step: 0.01,
    },
    {
        key: 'headPitch',
        label: 'Head pitch',
        min: -0.5,
        max: 0.5,
        step: 0.01,
    },
    {
        key: 'rightArm',
        label: 'Right arm raise',
        min: 0,
        max: 2.5,
        step: 0.01,
    },
    {
        key: 'rightSwing',
        label: 'Right arm swing',
        min: -1.5,
        max: 1.5,
        step: 0.01,
    },
    {
        key: 'rightExtension',
        label: 'Right arm extension',
        min: 0,
        max: 1,
        step: 0.01,
    },
    {
        key: 'leftArm',
        label: 'Left arm raise',
        min: 0,
        max: 2.5,
        step: 0.01,
    },
    {
        key: 'leftSwing',
        label: 'Left arm swing',
        min: -1.5,
        max: 1.5,
        step: 0.01,
    },
    {
        key: 'leftExtension',
        label: 'Left arm extension',
        min: 0,
        max: 1,
        step: 0.01,
    },
    {
        key: 'lift',
        label: 'Vertical lift',
        min: 0,
        max: 2,
        step: 0.01,
    },
    {
        key: 'squash',
        label: 'Squash / stretch',
        min: -0.3,
        max: 0.4,
        step: 0.01,
    },
    {
        key: 'joy',
        label: 'Joy expression',
        min: 0,
        max: 1,
        step: 0.01,
    },
    {
        key: 'eyeOpen',
        label: 'Eye openness',
        min: 0.05,
        max: 1,
        step: 0.01,
    },
    {
        key: 'eyeX',
        label: 'Horizontal gaze',
        min: -0.2,
        max: 0.2,
        step: 0.01,
    },
    {
        key: 'eyeY',
        label: 'Vertical gaze',
        min: -0.2,
        max: 0.2,
        step: 0.01,
    },
];

/* ========================================================
   PREVIEW PAGE
   ======================================================== */

export default function RobotChoreographyPreview() {
    const [time, setTime] = useState(0);

    const [playing, setPlaying] =
        useState(false);

    const [direction, setDirection] =
        useState<1 | -1>(1);

    const [speed, setSpeed] =
        useState(1);

    const [mode, setMode] =
        useState<'timeline' | 'manual'>(
            'timeline',
        );

    const [manualPose, setManualPose] =
        useState<RobotChoreographyPose>({
            ...INITIAL_POSE,
        });

    const [robotScale, setRobotScale] =
        useState(70);

    const [targetX, setTargetX] =
        useState(62);

    const [targetY, setTargetY] =
        useState(65);

    const [showTarget, setShowTarget] =
        useState(true);

    const [showGrid, setShowGrid] =
        useState(false);

    const [copied, setCopied] =
        useState(false);

    useEffect(() => {
        if (!playing) return;

        let frame = 0;
        let previous = 0;

        const tick = (now: number) => {
            const dt = previous
                ? Math.min(
                    (now - previous) / 1000,
                    0.05,
                )
                : 0;

            previous = now;

            setTime((current) =>
                Math.max(
                    0,
                    Math.min(
                        DURATION,
                        current +
                        dt * speed * direction,
                    ),
                ),
            );

            frame =
                requestAnimationFrame(tick);
        };

        frame =
            requestAnimationFrame(tick);

        return () =>
            cancelAnimationFrame(frame);
    }, [playing, direction, speed]);

    useEffect(() => {
        if (
            playing &&
            (
                (direction === 1 &&
                    time >= DURATION) ||
                (direction === -1 &&
                    time <= 0)
            )
        ) {
            setPlaying(false);
        }
    }, [time, playing, direction]);

    const pose = useMemo(
        () =>
            mode === 'manual'
                ? manualPose
                : getPose(time),
        [mode, manualPose, time],
    );

    const currentPhase =
        [...PHASES]
            .reverse()
            .find(
                (phase) =>
                    time >= phase.time,
            )?.label ?? 'Entrance';

    const buttonDepth =
        mode === 'timeline'
            ? phase(time, 4.8, 5.3) *
              (1 - phase(time, 5.3, 5.55))
            : 0;

    function playForward() {
        setMode('timeline');

        if (time >= DURATION) {
            setTime(0);
        }

        setDirection(1);
        setPlaying(true);
    }

    function playReverse() {
        setMode('timeline');

        if (time <= 0) {
            setTime(DURATION);
        }

        setDirection(-1);
        setPlaying(true);
    }

    function enterManualMode() {
        setPlaying(false);
        setManualPose({ ...pose });
        setMode('manual');
    }

    async function copyPose() {
        try {
            await navigator.clipboard.writeText(
                JSON.stringify(pose, null, 2),
            );

            setCopied(true);

            window.setTimeout(
                () => setCopied(false),
                1200,
            );
        } catch {
            setCopied(false);
        }
    }

    const buttonClass =
        'rounded-md border border-white/15 ' +
        'bg-white/[0.04] px-4 py-2 text-xs ' +
        'transition hover:bg-white/10';

    return (
        <main
            className="min-h-screen bg-[#171311]
                       text-[#E7D9CA]"
        >
            <div
                className="mx-auto max-w-[1700px]
                           px-5 pb-12 pt-28 lg:px-10"
            >
                <header className="mb-7">
                    <p
                        className="mb-3 text-[10px]
                                   uppercase
                                   tracking-[0.35em]
                                   text-[#B17B5D]"
                    >
                        Aether & Alloy / Experiment 01
                    </p>

                    <h1
                        className="text-3xl font-light
                                   tracking-tight
                                   md:text-5xl"
                    >
                        Robot Choreography Lab
                    </h1>

                    <p
                        className="mt-3 max-w-2xl
                                   text-sm leading-relaxed
                                   text-white/45"
                    >
                        Deterministic character movement,
                        articulated poses and preliminary
                        interaction calibration.
                    </p>
                </header>

                <div
                    className="grid gap-5
                               xl:grid-cols-[1fr_340px]"
                >
                    {/* Main stage */}

                    <section className="min-w-0">
                        <div
                            className="relative isolate
                                       h-[420px]
                                       overflow-hidden
                                       rounded-xl border
                                       border-white/10
                                       bg-[#211917]
                                       md:h-[580px]"
                        >
                            <div
                                className="absolute inset-0"
                            >
                                <ChoreographedRobot
                                    choreography={pose}
                                    scale={robotScale}
                                    animate={false}
                                    walk={false}
                                    wave={false}
                                    blink={false}
                                    glance={0}
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                    }}
                                />
                            </div>

                            {/* Calibration grid */}

                            {showGrid && (
                                <div
                                    className="pointer-events-none
                                               absolute inset-0"
                                    style={{
                                        backgroundImage:
                                            'linear-gradient(to right, rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.08) 1px, transparent 1px)',
                                        backgroundSize:
                                            '10% 10%',
                                    }}
                                />
                            )}

                            {/* Temporary interaction target */}

                            {showTarget && (
                                <div
                                    className="pointer-events-none
                                               absolute"
                                    style={{
                                        left: `${targetX}%`,
                                        top: `${targetY}%`,
                                        transform:
                                            'translate(-50%, -50%)',
                                    }}
                                >
                                    <div
                                        className="relative
                                                   h-16 w-16
                                                   rounded-xl
                                                   border
                                                   border-[#91857B]"
                                        style={{
                                            background:
                                                'linear-gradient(145deg,#8A827A,#403A38 55%,#242120)',
                                            boxShadow:
                                                '0 12px 24px #0005, inset 0 1px 1px #fff5',
                                        }}
                                    >
                                        <div
                                            className="absolute
                                                       inset-[13px]
                                                       rounded-full
                                                       bg-[#1A1717]"
                                        >
                                            <div
                                                className="absolute
                                                           inset-[4px]
                                                           rounded-full"
                                                style={{
                                                    transform:
                                                        `scale(${1 - buttonDepth * 0.12})`,
                                                    background:
                                                        'radial-gradient(circle at 35% 25%,#D1AA8B,#8A5540 55%,#42271F)',
                                                    boxShadow:
                                                        buttonDepth > 0.5
                                                            ? '0 0 16px #D69C75'
                                                            : '0 3px 5px #0009',
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <p
                                        className="absolute
                                                   left-1/2 top-full
                                                   mt-3 w-40
                                                   -translate-x-1/2
                                                   text-center
                                                   text-[9px]
                                                   uppercase
                                                   tracking-widest
                                                   text-white/40"
                                    >
                                        Calibration target
                                    </p>
                                </div>
                            )}

                            <div
                                className="absolute left-5
                                           top-5 rounded-md
                                           border border-white/10
                                           bg-black/20 px-3 py-2"
                            >
                                <p
                                    className="text-[9px]
                                               uppercase
                                               tracking-widest
                                               text-white/40"
                                >
                                    Current phase
                                </p>

                                <p
                                    className="mt-1
                                               text-xs"
                                >
                                    {mode === 'manual'
                                        ? 'Manual pose'
                                        : currentPhase}
                                </p>
                            </div>

                            <div
                                className="absolute bottom-5
                                           right-5 text-xs
                                           tabular-nums
                                           text-white/50"
                            >
                                {time.toFixed(2)}s
                                {' / '}
                                {DURATION.toFixed(2)}s
                            </div>
                        </div>

                        {/* Timeline */}

                        <div
                            className="mt-4 rounded-xl
                                       border border-white/10
                                       bg-white/[0.025] p-5"
                        >
                            <div
                                className="mb-4 flex
                                           flex-wrap gap-2"
                            >
                                <button
                                    className={buttonClass}
                                    onClick={playForward}
                                >
                                    Play forward
                                </button>

                                <button
                                    className={buttonClass}
                                    onClick={playReverse}
                                >
                                    Play reverse
                                </button>

                                <button
                                    className={buttonClass}
                                    onClick={() =>
                                        setPlaying(false)
                                    }
                                >
                                    Pause
                                </button>

                                <button
                                    className={buttonClass}
                                    onClick={() => {
                                        setPlaying(false);
                                        setTime(0);
                                        setMode('timeline');
                                    }}
                                >
                                    Reset
                                </button>

                                <select
                                    aria-label="Playback speed"
                                    className={buttonClass}
                                    value={speed}
                                    onChange={(event) =>
                                        setSpeed(
                                            Number(
                                                event.target.value,
                                            ),
                                        )
                                    }
                                >
                                    <option value={0.25}>
                                        0.25x
                                    </option>
                                    <option value={0.5}>
                                        0.5x
                                    </option>
                                    <option value={1}>
                                        1x
                                    </option>
                                    <option value={1.5}>
                                        1.5x
                                    </option>
                                </select>
                            </div>

                            <input
                                aria-label="Choreography timeline"
                                type="range"
                                min={0}
                                max={DURATION}
                                step={0.01}
                                value={time}
                                className="w-full
                                           accent-[#B17B5D]"
                                onChange={(event) => {
                                    setPlaying(false);
                                    setMode('timeline');
                                    setTime(
                                        Number(
                                            event.target.value,
                                        ),
                                    );
                                }}
                            />

                            <div
                                className="mt-4 flex
                                           flex-wrap gap-2"
                            >
                                {PHASES.map((item) => (
                                    <button
                                        key={item.time}
                                        onClick={() => {
                                            setPlaying(false);
                                            setMode('timeline');
                                            setTime(item.time);
                                        }}
                                        className="rounded
                                                   border
                                                   border-white/10
                                                   px-2 py-2
                                                   text-[10px]
                                                   text-white/50
                                                   hover:text-white"
                                    >
                                        {item.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Control panel */}

                    <aside
                        className="rounded-xl
                                   border border-white/10
                                   bg-white/[0.025] p-5"
                    >
                        <h2 className="text-sm font-medium">
                            Pose & Stage Controls
                        </h2>

                        <div className="my-4 flex gap-2">
                            <button
                                className={buttonClass}
                                onClick={() => {
                                    setPlaying(false);
                                    setMode('timeline');
                                }}
                            >
                                Timeline
                            </button>

                            <button
                                className={buttonClass}
                                onClick={enterManualMode}
                            >
                                Manual
                            </button>
                        </div>

                        <div
                            className="mb-5 space-y-4
                                       border-b
                                       border-white/10 pb-5"
                        >
                            {[
                                {
                                    label: 'Robot scale',
                                    value: robotScale,
                                    min: 35,
                                    max: 120,
                                    setter: setRobotScale,
                                },
                                {
                                    label: 'Target X',
                                    value: targetX,
                                    min: 0,
                                    max: 100,
                                    setter: setTargetX,
                                },
                                {
                                    label: 'Target Y',
                                    value: targetY,
                                    min: 0,
                                    max: 100,
                                    setter: setTargetY,
                                },
                            ].map((control) => (
                                <label
                                    key={control.label}
                                    className="block"
                                >
                                    <div
                                        className="mb-1 flex
                                                   justify-between
                                                   text-xs
                                                   text-white/60"
                                    >
                                        <span>
                                            {control.label}
                                        </span>
                                        <span>
                                            {control.value}
                                        </span>
                                    </div>

                                    <input
                                        type="range"
                                        min={control.min}
                                        max={control.max}
                                        value={control.value}
                                        className="w-full
                                                   accent-[#B17B5D]"
                                        onChange={(event) =>
                                            control.setter(
                                                Number(
                                                    event.target.value,
                                                ),
                                            )
                                        }
                                    />
                                </label>
                            ))}

                            <label
                                className="flex items-center
                                           gap-2 text-xs"
                            >
                                <input
                                    type="checkbox"
                                    checked={showTarget}
                                    onChange={(event) =>
                                        setShowTarget(
                                            event.target.checked,
                                        )
                                    }
                                />
                                Show calibration target
                            </label>

                            <label
                                className="flex items-center
                                           gap-2 text-xs"
                            >
                                <input
                                    type="checkbox"
                                    checked={showGrid}
                                    onChange={(event) =>
                                        setShowGrid(
                                            event.target.checked,
                                        )
                                    }
                                />
                                Show alignment grid
                            </label>
                        </div>

                        <div
                            className="max-h-[460px]
                                       space-y-4
                                       overflow-y-auto
                                       pr-2"
                        >
                            {CONTROLS.map((control) => (
                                <label
                                    key={control.key}
                                    className="block"
                                >
                                    <div
                                        className="mb-1 flex
                                                   justify-between
                                                   text-xs
                                                   text-white/60"
                                    >
                                        <span>
                                            {control.label}
                                        </span>

                                        <span
                                            className="tabular-nums"
                                        >
                                            {pose[
                                                control.key
                                            ].toFixed(2)}
                                        </span>
                                    </div>

                                    <input
                                        type="range"
                                        min={control.min}
                                        max={control.max}
                                        step={control.step}
                                        value={
                                            pose[control.key]
                                        }
                                        className="w-full
                                                   accent-[#B17B5D]"
                                        onChange={(event) => {
                                            setPlaying(false);
                                            setMode('manual');

                                            setManualPose({
                                                ...pose,
                                                [control.key]:
                                                    Number(
                                                        event.target.value,
                                                    ),
                                            });
                                        }}
                                    />
                                </label>
                            ))}
                        </div>

                        <div
                            className="mt-5 flex
                                       flex-wrap gap-2"
                        >
                            <button
                                className={buttonClass}
                                onClick={() => {
                                    setPlaying(false);
                                    setMode('manual');

                                    setManualPose({
                                        ...INITIAL_POSE,
                                    });
                                }}
                            >
                                Neutral pose
                            </button>

                            <button
                                className={buttonClass}
                                onClick={copyPose}
                            >
                                {copied
                                    ? 'Copied'
                                    : 'Copy pose JSON'}
                            </button>
                        </div>
                    </aside>
                </div>

                <p
                    className="mt-6 text-xs
                               leading-relaxed
                               text-white/35"
                >
                    Experimental stage. The temporary
                    button is a screen-space calibration
                    target, not the final mechanical
                    enclosure. Physical contact and
                    perspective alignment will be
                    refined in the next milestone.
                </p>
            </div>
        </main>
    );
}