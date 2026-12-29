
'use client';

import {
    useEffect,
    useRef,
    useState,
} from 'react';

import dynamic from 'next/dynamic';

const HeroAlloyPen = dynamic(
    () =>
        import(
            '@/components/sections/hero/HeroAlloyPen'
        ),
    {
        ssr: false,
        loading: () => (
            <div className="flex h-full items-center justify-center text-xs uppercase tracking-[0.25em] opacity-50">
                Preparing the atelier
            </div>
        ),
    },
);

type CameraView =
    | 'front'
    | 'three-quarter'
    | 'reverse'
    | 'edge';

const CAMERA_VIEWS: Record<
    CameraView,
    [number, number, number]
> = {
    front: [0, 0, 0],

    'three-quarter': [
        -0.16,
        0.32,
        -0.10,
    ],

    reverse: [
        0,
        Math.PI,
        0,
    ],

    edge: [
        Math.PI / 2,
        0,
        0,
    ],
};

const smooth = (value: number) => {
    const t = Math.max(
        0,
        Math.min(1, value),
    );

    return t * t * (3 - 2 * t);
};

const FINISHES = [
    {
        name: 'Smoked burgundy',
        color: '#4B2938',
    },
    {
        name: 'Blackened espresso',
        color: '#302327',
    },
    {
        name: 'Dark aubergine',
        color: '#3D2C40',
    },
    {
        name: 'Vintage wine',
        color: '#652C3C',
    },
];

const METALS = [
    {
        name: 'Champagne',
        color: '#D4B38E',
    },
    {
        name: 'Burnt copper',
        color: '#B17B5D',
    },
    {
        name: 'Pale titanium',
        color: '#C6C3C1',
    },
];

export default function PenPreviewPage() {
    const [progress, setProgress] =
        useState(0);

    const [playing, setPlaying] =
        useState(false);

    const [duration, setDuration] =
        useState(8);

    const [view, setView] =
        useState<CameraView>('front');

    const [background, setBackground] =
        useState<'oat' | 'espresso'>('oat');

    const [barrelColor, setBarrelColor] =
        useState('#4B2938');

    const [metalColor, setMetalColor] =
        useState('#B17B5D');

    const [roughness, setRoughness] =
        useState(0.41);

    const [engraving, setEngraving] =
        useState(true);

    const [resetKey, setResetKey] =
        useState(0);

    const frameRef = useRef(0);

    useEffect(() => {
        if (!playing) return;

        let start: number | null = null;

        const animate = (time: number) => {
            if (start === null) {
                start = time;
            }

            const elapsed =
                (time - start) / 1000;

            const t =
                (elapsed % duration) /
                duration;

            let next = 0;

            if (t < 0.10) {
                next = 0;
            } else if (t < 0.28) {
                next = 0.35 * smooth(
                    (t - 0.10) / 0.18,
                );
            } else if (t < 0.36) {
                next = 0.35;
            } else if (t < 0.58) {
                next = 0.35 + 0.65 * smooth(
                    (t - 0.36) / 0.22,
                );
            } else if (t < 0.72) {
                next = 1;
            } else if (t < 0.94) {
                next = 1 - smooth(
                    (t - 0.72) / 0.22,
                );
            }

            setProgress(next);

            frameRef.current =
                requestAnimationFrame(animate);
        };

        frameRef.current =
            requestAnimationFrame(animate);

        return () => {
            cancelAnimationFrame(
                frameRef.current,
            );
        };
    }, [playing, duration]);

    const selectProgress = (
        value: number,
    ) => {
        setPlaying(false);
        setProgress(value);
    };

    const reset = () => {
        setPlaying(false);
        setProgress(0);
        setDuration(8);
        setView('front');
        setBackground('oat');
        setBarrelColor('#4B2938');
        setMetalColor('#B17B5D');
        setRoughness(0.41);
        setEngraving(true);
        setResetKey(key => key + 1);
    };

    const dark = background === 'espresso';

    const phase =
        progress <= 0.015
            ? 'Capped'
            : progress < 0.335
                ? 'Axial cap removal'
                : progress <= 0.365
                    ? 'Uncapped'
                    : progress < 0.75
                        ? 'Cap transfer'
                        : progress < 0.985
                            ? 'Rear attachment'
                            : 'Posted';

    const buttonClass = (
        active: boolean,
    ) =>
        [
            'rounded-full border px-4 py-2',
            'text-[11px] font-medium',
            'transition-colors duration-200',
            active
                ? dark
                    ? 'border-[#C7A68D] bg-[#C7A68D] text-[#24191D]'
                    : 'border-[#4B2938] bg-[#4B2938] text-[#F5EDE4]'
                : dark
                    ? 'border-white/15 text-white/65 hover:border-white/40'
                    : 'border-[#4B2938]/20 text-[#4B2938]/75 hover:border-[#4B2938]/60',
        ].join(' ');

    const dividerClass = dark
        ? 'border-white/10'
        : 'border-[#4B2938]/10';

    return (
        <main
            className={[
                'min-h-screen transition-colors duration-500',
                dark
                    ? 'bg-[#21191D] text-[#EEE2D8]'
                    : 'bg-[#EEE7DD] text-[#39262E]',
            ].join(' ')}
        >
            <div className="mx-auto max-w-[1600px] px-6 py-8 lg:px-12">

                {/* Editorial heading */}
                <header className="mb-8 flex flex-wrap items-end justify-between gap-6">
                    <div>
                        <p className="mb-3 text-[10px] uppercase tracking-[0.32em] opacity-55">
                            Aether & Alloy / Personal Artifact 03
                        </p>

                        <h1 className="font-qadone text-[clamp(2.8rem,6vw,6rem)] leading-[0.95] tracking-[-0.045em]">
                            The Burgundy Atelier
                        </h1>

                        <p className="mt-4 max-w-xl text-sm leading-relaxed opacity-65">
                            A sculpted writing instrument.
                            Precision geometry, warm metallic
                            reflections and independent cap
                            articulation.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={reset}
                        className={buttonClass(false)}
                    >
                        Reset inspection
                    </button>
                </header>

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">

                    {/* Main inspection stage */}
                    <section
                        className={[
                            'relative overflow-hidden rounded-[24px] border',
                            dividerClass,
                        ].join(' ')}
                        style={{
                            background: dark
                                ? 'radial-gradient(ellipse at 50% 40%, #49343C 0%, #2B2025 48%, #1B1518 100%)'
                                : 'radial-gradient(ellipse at 50% 40%, #FBF6EE 0%, #E9DFD3 52%, #D9CABC 100%)',
                        }}
                    >
                        <div className="absolute left-6 top-6 z-10">
                            <p className="text-[10px] uppercase tracking-[0.25em] opacity-50">
                                Material inspection
                            </p>

                            <p className="mt-2 text-lg">
                                {phase}
                            </p>
                        </div>

                        <div className="absolute right-6 top-6 z-10 text-right">
                            <p className="text-[10px] uppercase tracking-[0.2em] opacity-50">
                                Cap travel
                            </p>

                            <p className="mt-1 text-2xl tabular-nums">
                                {Math.round(progress * 100)}%
                            </p>
                        </div>

                        <div className="h-[480px] sm:h-[560px] lg:h-[650px]">
                            <HeroAlloyPen
                                progress={progress}
                                rotation={CAMERA_VIEWS[view]}
                                barrelColor={barrelColor}
                                metalColor={metalColor}
                                roughness={roughness}
                                engraving={engraving}
                                resetKey={resetKey}
                            />
                        </div>

                        <div className="absolute bottom-5 left-6 right-6 flex flex-wrap justify-between gap-3 text-[10px] uppercase tracking-[0.17em] opacity-55">
                            <span>
                                Drag to orbit · Scroll to zoom
                            </span>

                            <span>
                                Procedural 3D / Live reflections
                            </span>
                        </div>
                    </section>

                    {/* Inspection controls */}
                    <aside
                        className={[
                            'rounded-[24px] border p-5',
                            dividerClass,
                            dark
                                ? 'bg-white/[0.025]'
                                : 'bg-white/25',
                        ].join(' ')}
                    >
                        <div className="space-y-6">

                            <section>
                                <p className="mb-3 text-[10px] uppercase tracking-[0.22em] opacity-55">
                                    01 / Configuration
                                </p>

                                <div className="flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            selectProgress(0)
                                        }
                                        className={buttonClass(
                                            progress < 0.015,
                                        )}
                                    >
                                        Capped
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            selectProgress(0.35)
                                        }
                                        className={buttonClass(
                                            Math.abs(
                                                progress - 0.35,
                                            ) < 0.015,
                                        )}
                                    >
                                        Uncapped
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            selectProgress(1)
                                        }
                                        className={buttonClass(
                                            progress > 0.985,
                                        )}
                                    >
                                        Posted
                                    </button>
                                </div>

                                <label className="mt-5 block text-xs opacity-70">
                                    Manual cap travel
                                </label>

                                <input
                                    aria-label="Cap travel"
                                    type="range"
                                    min={0}
                                    max={1}
                                    step={0.001}
                                    value={progress}
                                    onChange={event =>
                                        selectProgress(
                                            Number(
                                                event.target.value,
                                            ),
                                        )
                                    }
                                    className="mt-3 w-full accent-[#A67D69]"
                                />
                            </section>

                            <section
                                className={`border-t pt-5 ${dividerClass}`}
                            >
                                <p className="mb-3 text-[10px] uppercase tracking-[0.22em] opacity-55">
                                    02 / Choreography
                                </p>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setPlaying(value => !value)
                                    }
                                    className={[
                                        buttonClass(playing),
                                        'w-full',
                                    ].join(' ')}
                                >
                                    {playing
                                        ? 'Pause mechanism'
                                        : 'Play cap mechanism'}
                                </button>

                                <div className="mt-4 flex justify-between text-xs opacity-70">
                                    <span>Cycle duration</span>
                                    <span>{duration}s</span>
                                </div>

                                <input
                                    aria-label="Cycle duration"
                                    type="range"
                                    min={4}
                                    max={14}
                                    step={1}
                                    value={duration}
                                    onChange={event =>
                                        setDuration(
                                            Number(
                                                event.target.value,
                                            ),
                                        )
                                    }
                                    className="mt-3 w-full accent-[#A67D69]"
                                />
                            </section>

                            <section
                                className={`border-t pt-5 ${dividerClass}`}
                            >
                                <p className="mb-3 text-[10px] uppercase tracking-[0.22em] opacity-55">
                                    03 / Camera
                                </p>

                                <div className="flex flex-wrap gap-2">
                                    {(
                                        Object.keys(
                                            CAMERA_VIEWS,
                                        ) as CameraView[]
                                    ).map(item => (
                                        <button
                                            key={item}
                                            type="button"
                                            onClick={() => {
                                                setView(item);

                                                setResetKey(
                                                    key => key + 1,
                                                );
                                            }}
                                            className={buttonClass(
                                                view === item,
                                            )}
                                        >
                                            {item}
                                        </button>
                                    ))}
                                </div>
                            </section>

                            <section
                                className={`border-t pt-5 ${dividerClass}`}
                            >
                                <p className="mb-3 text-[10px] uppercase tracking-[0.22em] opacity-55">
                                    04 / Barrel alloy
                                </p>

                                <div className="grid grid-cols-2 gap-2">
                                    {FINISHES.map(finish => (
                                        <button
                                            key={finish.color}
                                            type="button"
                                            onClick={() =>
                                                setBarrelColor(
                                                    finish.color,
                                                )
                                            }
                                            className={[
                                                'rounded-xl border p-2 text-left transition-colors',
                                                barrelColor === finish.color
                                                    ? 'border-[#B68C72]'
                                                    : dividerClass,
                                            ].join(' ')}
                                        >
                                            <span
                                                className="block h-7 rounded-md"
                                                style={{
                                                    background:
                                                        `linear-gradient(145deg, ${finish.color}, #AC8B95, ${finish.color})`,
                                                }}
                                            />

                                            <span className="mt-2 block text-[10px] opacity-75">
                                                {finish.name}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </section>

                            <section
                                className={`border-t pt-5 ${dividerClass}`}
                            >
                                <p className="mb-3 text-[10px] uppercase tracking-[0.22em] opacity-55">
                                    05 / Metallic detailing
                                </p>

                                <div className="flex flex-wrap gap-2">
                                    {METALS.map(metal => (
                                        <button
                                            key={metal.color}
                                            type="button"
                                            onClick={() =>
                                                setMetalColor(
                                                    metal.color,
                                                )
                                            }
                                            className={buttonClass(
                                                metalColor === metal.color,
                                            )}
                                        >
                                            {metal.name}
                                        </button>
                                    ))}
                                </div>

                                <div className="mt-5 flex justify-between text-xs opacity-70">
                                    <span>Surface roughness</span>

                                    <span>
                                        {roughness.toFixed(2)}
                                    </span>
                                </div>

                                <input
                                    aria-label="Surface roughness"
                                    type="range"
                                    min={0.08}
                                    max={0.48}
                                    step={0.01}
                                    value={roughness}
                                    onChange={event =>
                                        setRoughness(
                                            Number(
                                                event.target.value,
                                            ),
                                        )
                                    }
                                    className="mt-3 w-full accent-[#A67D69]"
                                />

                                <label className="mt-4 flex items-center gap-3 text-xs">
                                    <input
                                        type="checkbox"
                                        checked={engraving}
                                        onChange={event =>
                                            setEngraving(
                                                event.target.checked,
                                            )
                                        }
                                        className="accent-[#A67D69]"
                                    />

                                    Personal engraving
                                </label>
                            </section>

                            <section
                                className={`border-t pt-5 ${dividerClass}`}
                            >
                                <p className="mb-3 text-[10px] uppercase tracking-[0.22em] opacity-55">
                                    06 / Studio surface
                                </p>

                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setBackground('oat')
                                        }
                                        className={buttonClass(!dark)}
                                    >
                                        Oat
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setBackground('espresso')
                                        }
                                        className={buttonClass(dark)}
                                    >
                                        Espresso
                                    </button>
                                </div>
                            </section>

                        </div>
                    </aside>
                </div>

                <footer className="mt-8 flex flex-wrap justify-between gap-4 text-[10px] uppercase tracking-[0.18em] opacity-45">
                    <span>
                        The Burgundy Atelier / Geometry study
                    </span>

                    <span>
                        Naily Ashvitha — Aether & Alloy
                    </span>
                </footer>
            </div>
        </main>
    );
}
