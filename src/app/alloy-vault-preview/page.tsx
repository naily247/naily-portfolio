'use client';

import {
    useEffect,
    useState,
} from 'react';

import dynamic from 'next/dynamic';

const AlloyVaultPreview = dynamic(
    () => import(
        '@/components/sections/intro/AlloyVault'
    ),
    {
        ssr: false,
        loading: () => (
            <div
                className="flex h-full items-center
                           justify-center text-sm
                           opacity-50"
            >
                Preparing artifact studio...
            </div>
        ),
    },
);

/* ========================================================
   ALLOY VAULT — INSPECTION LABORATORY
   ======================================================== */

const PHASES = [
    { value: 0, label: 'Dormant' },
    { value: 0.12, label: 'Actuator pressed' },
    { value: 0.24, label: 'Activated' },
    { value: 0.32, label: 'Unlocked' },
    { value: 0.4, label: 'Armour lifted' },
    { value: 0.65, label: 'Armour retracted' },
    { value: 0.78, label: 'Cradle elevated' },
    { value: 0.94, label: 'Pen released' },
    { value: 1, label: 'Complete' },
];

const DEFAULTS = {
    shell: '#625C61',
    metal: '#A39A98',
    accent: '#B17B5D',
    interior: '#35232E',
    roughness: 0.24,
};

export default function AlloyVaultLab() {
    const [progress, setProgress] = useState(0);

    const [playing, setPlaying] =
        useState(false);

    const [direction, setDirection] =
        useState<1 | -1>(1);

    const [duration, setDuration] =
        useState(8);

    const [resetKey, setResetKey] =
        useState(0);

    const [background, setBackground] =
        useState<'espresso' | 'oat'>(
            'espresso',
        );

    const [showPen, setShowPen] =
        useState(true);

    const [shell, setShell] =
        useState(DEFAULTS.shell);

    const [metal, setMetal] =
        useState(DEFAULTS.metal);

    const [accent, setAccent] =
        useState(DEFAULTS.accent);

    const [interior, setInterior] =
        useState(DEFAULTS.interior);

    const [roughness, setRoughness] =
        useState(DEFAULTS.roughness);

    const [copied, setCopied] =
        useState(false);

    useEffect(() => {
        if (!playing) return;

        let frame = 0;
        let previous = 0;

        function tick(now: number) {
            const dt = previous
                ? Math.min(
                    (now - previous) / 1000,
                    0.05,
                )
                : 0;

            previous = now;

            setProgress((current) =>
                Math.max(
                    0,
                    Math.min(
                        1,
                        current +
                        (dt / duration) * direction,
                    ),
                ),
            );

            frame =
                requestAnimationFrame(tick);
        }

        frame = requestAnimationFrame(tick);

        return () =>
            cancelAnimationFrame(frame);
    }, [playing, direction, duration]);

    useEffect(() => {
        if (
            playing &&
            (
                (direction === 1 &&
                    progress >= 1) ||
                (direction === -1 &&
                    progress <= 0)
            )
        ) {
            setPlaying(false);
        }
    }, [progress, direction, playing]);

    function play(nextDirection: 1 | -1) {
        if (
            nextDirection === 1 &&
            progress >= 1
        ) {
            setProgress(0);
        }

        if (
            nextDirection === -1 &&
            progress <= 0
        ) {
            setProgress(1);
        }

        setDirection(nextDirection);
        setPlaying(true);
    }

    function resetMaterials() {
        setShell(DEFAULTS.shell);
        setMetal(DEFAULTS.metal);
        setAccent(DEFAULTS.accent);
        setInterior(DEFAULTS.interior);
        setRoughness(DEFAULTS.roughness);
    }

    async function copyConfiguration() {
        try {
            await navigator.clipboard.writeText(
                JSON.stringify(
                    {
                        shellColor: shell,
                        metalColor: metal,
                        accentColor: accent,
                        interiorColor: interior,
                        roughness,
                        duration,
                    },
                    null,
                    2,
                ),
            );

            setCopied(true);

            window.setTimeout(
                () => setCopied(false),
                1400,
            );
        } catch {
            setCopied(false);
        }
    }

    const currentPhase =
        [...PHASES]
            .reverse()
            .find(
                (phase) =>
                    progress >= phase.value,
            )?.label ?? 'Dormant';

    const buttonClass =
        'rounded-md border border-white/15 ' +
        'bg-white/[0.04] px-4 py-2.5 ' +
        'text-xs transition hover:bg-white/10';

    return (
        <main
            className="min-h-screen
                       bg-[#171311]
                       text-[#E7D9CA]"
        >
            <div
                className="mx-auto max-w-[1800px]
                           px-5 pb-12 pt-28
                           lg:px-10"
            >
                <header className="mb-7">
                    <p
                        className="mb-3 text-[10px]
                                   uppercase
                                   tracking-[0.35em]
                                   text-[#B17B5D]"
                    >
                        Aether & Alloy / Artifact 001
                    </p>

                    <h1
                        className="text-4xl font-light
                                   tracking-tight
                                   md:text-6xl"
                    >
                        Aether Cocoon
                    </h1>

                    <p
                        className="mt-3 max-w-2xl
                                   text-sm leading-relaxed
                                   text-white/45"
                    >
                        Precision-machined enclosure.
                        Articulated armour, mechanical
                        activation and controlled
                        artifact emergence.
                    </p>
                </header>

                <div
                    className="grid gap-5
                               xl:grid-cols-[1fr_320px]"
                >
                    <section className="min-w-0">
                        {/* Inspection stage */}

                        <div
                            className="relative isolate
                                       h-[460px]
                                       overflow-hidden
                                       rounded-xl border
                                       border-white/10
                                       md:h-[620px]"
                            style={{
                                background:
                                    background === 'espresso'
                                        ? 'radial-gradient(ellipse at 50% 38%, #50403A 0%, #28211F 45%, #171311 100%)'
                                        : 'radial-gradient(ellipse at 50% 38%, #F3E8D8 0%, #D5C5B2 55%, #B8A795 100%)',
                            }}
                        >
                            <AlloyVaultPreview
                                progress={progress}
                                resetKey={resetKey}
                                shellColor={shell}
                                metalColor={metal}
                                accentColor={accent}
                                interiorColor={interior}
                                roughness={roughness}
                                showPen={showPen}
                            />

                            <div
                                className="pointer-events-none
                                           absolute left-5
                                           top-5"
                                style={{
                                    color:
                                        background === 'oat'
                                            ? '#44362D'
                                            : '#E7D9CA',
                                }}
                            >
                                <p
                                    className="text-[9px]
                                               uppercase
                                               tracking-[0.25em]
                                               opacity-50"
                                >
                                    Mechanical state
                                </p>

                                <p className="mt-2 text-sm">
                                    {currentPhase}
                                </p>
                            </div>

                            <div
                                className="pointer-events-none
                                           absolute bottom-5
                                           left-5 text-[10px]
                                           uppercase
                                           tracking-widest"
                                style={{
                                    color:
                                        background === 'oat'
                                            ? '#655347'
                                            : '#AFA095',
                                }}
                            >
                                Drag to orbit · Scroll to zoom
                            </div>

                            <div
                                className="absolute bottom-5
                                           right-5 text-sm
                                           tabular-nums"
                                style={{
                                    color:
                                        background === 'oat'
                                            ? '#44362D'
                                            : '#E7D9CA',
                                }}
                            >
                                {Math.round(progress * 100)}%
                            </div>
                        </div>

                        {/* Playback and timeline */}

                        <div
                            className="mt-4 rounded-xl
                                       border border-white/10
                                       bg-white/[0.025] p-5"
                        >
                            <div
                                className="mb-5 flex
                                           flex-wrap gap-2"
                            >
                                <button
                                    className={buttonClass}
                                    onClick={() => play(1)}
                                >
                                    Open vault
                                </button>

                                <button
                                    className={buttonClass}
                                    onClick={() => play(-1)}
                                >
                                    Close vault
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
                                        setProgress(0);
                                    }}
                                >
                                    Reset
                                </button>

                                <button
                                    className={buttonClass}
                                    onClick={() =>
                                        setResetKey(
                                            (key) => key + 1,
                                        )
                                    }
                                >
                                    Reset camera
                                </button>
                            </div>

                            <input
                                type="range"
                                aria-label="Opening progress"
                                min={0}
                                max={1}
                                step={0.001}
                                value={progress}
                                className="w-full
                                           accent-[#B17B5D]"
                                onChange={(event) => {
                                    setPlaying(false);

                                    setProgress(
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
                                {PHASES.map((phase) => (
                                    <button
                                        key={phase.value}
                                        className="rounded
                                                   border
                                                   border-white/10
                                                   px-3 py-2
                                                   text-[10px]
                                                   text-white/50
                                                   hover:text-white"
                                        onClick={() => {
                                            setPlaying(false);
                                            setProgress(
                                                phase.value,
                                            );
                                        }}
                                    >
                                        {phase.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Configuration panel */}

                    <aside
                        className="rounded-xl
                                   border border-white/10
                                   bg-white/[0.025] p-5"
                    >
                        <h2 className="text-sm font-medium">
                            Material Laboratory
                        </h2>

                        <p
                            className="mt-2 text-xs
                                       leading-relaxed
                                       text-white/40"
                        >
                            Inspect the enclosure under
                            contrasting studio environments.
                        </p>

                        <div className="my-5 flex gap-2">
                            {(
                                ['espresso', 'oat'] as const
                            ).map((item) => (
                                <button
                                    key={item}
                                    onClick={() =>
                                        setBackground(item)
                                    }
                                    className={
                                        buttonClass +
                                        (
                                            background === item
                                                ? ' border-[#B17B5D]'
                                                : ''
                                        )
                                    }
                                >
                                    {item === 'espresso'
                                        ? 'Espresso'
                                        : 'Oat'}
                                </button>
                            ))}
                        </div>

                        <div className="space-y-5">
                            {[
                                {
                                    label: 'Smoked titanium',
                                    value: shell,
                                    setter: setShell,
                                },
                                {
                                    label: 'Machined edges',
                                    value: metal,
                                    setter: setMetal,
                                },
                                {
                                    label: 'Copper detailing',
                                    value: accent,
                                    setter: setAccent,
                                },
                                {
                                    label: 'Interior lining',
                                    value: interior,
                                    setter: setInterior,
                                },
                            ].map((control) => (
                                <label
                                    key={control.label}
                                    className="flex
                                               items-center
                                               justify-between
                                               gap-3"
                                >
                                    <div>
                                        <p
                                            className="text-xs
                                                       text-white/70"
                                        >
                                            {control.label}
                                        </p>

                                        <p
                                            className="mt-1
                                                       font-mono
                                                       text-[10px]
                                                       text-white/35"
                                        >
                                            {control.value}
                                        </p>
                                    </div>

                                    <input
                                        type="color"
                                        value={control.value}
                                        onChange={(event) =>
                                            control.setter(
                                                event.target.value,
                                            )
                                        }
                                        className="h-9 w-12
                                                   cursor-pointer
                                                   rounded
                                                   border-0
                                                   bg-transparent"
                                    />
                                </label>
                            ))}

                            <label className="block">
                                <div
                                    className="mb-2 flex
                                               justify-between
                                               text-xs
                                               text-white/60"
                                >
                                    <span>Shell roughness</span>

                                    <span>
                                        {roughness.toFixed(2)}
                                    </span>
                                </div>

                                <input
                                    type="range"
                                    min={0.08}
                                    max={0.65}
                                    step={0.01}
                                    value={roughness}
                                    className="w-full
                                               accent-[#B17B5D]"
                                    onChange={(event) =>
                                        setRoughness(
                                            Number(
                                                event.target.value,
                                            ),
                                        )
                                    }
                                />
                            </label>

                            <label className="block">
                                <div
                                    className="mb-2 flex
                                               justify-between
                                               text-xs
                                               text-white/60"
                                >
                                    <span>Sequence duration</span>
                                    <span>{duration}s</span>
                                </div>

                                <input
                                    type="range"
                                    min={3}
                                    max={15}
                                    step={0.5}
                                    value={duration}
                                    className="w-full
                                               accent-[#B17B5D]"
                                    onChange={(event) =>
                                        setDuration(
                                            Number(
                                                event.target.value,
                                            ),
                                        )
                                    }
                                />
                            </label>

                            <label
                                className="flex
                                           items-center
                                           gap-3 text-xs"
                            >
                                <input
                                    type="checkbox"
                                    checked={showPen}
                                    onChange={(event) =>
                                        setShowPen(
                                            event.target.checked,
                                        )
                                    }
                                    className="accent-[#B17B5D]"
                                />

                                Show Burgundy Atelier pen
                            </label>
                        </div>

                        <div
                            className="mt-6 flex flex-col
                                       gap-2 border-t
                                       border-white/10 pt-5"
                        >
                            <button
                                className={buttonClass}
                                onClick={resetMaterials}
                            >
                                Reset materials
                            </button>

                            <button
                                className={buttonClass}
                                onClick={copyConfiguration}
                            >
                                {copied
                                    ? 'Configuration copied'
                                    : 'Copy configuration'}
                            </button>
                        </div>

                        <div
                            className="mt-6 border-t
                                       border-white/10 pt-5"
                        >
                            <p
                                className="text-[10px]
                                           uppercase
                                           tracking-widest
                                           text-[#B17B5D]"
                            >
                                Mechanical specification
                            </p>

                            <div
                                className="mt-4 space-y-3
                                           text-xs
                                           text-white/45"
                            >
                                <p>01 / Recessed actuator</p>
                                <p>02 / Retractable locking bolts</p>
                                <p>03 / Split titanium armour</p>
                                <p>04 / Telescopic guide rails</p>
                                <p>05 / Elevated artifact cradle</p>
                                <p>06 / Controlled pen release</p>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </main>
    );
}