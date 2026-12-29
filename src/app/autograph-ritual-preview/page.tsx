'use client';

import {
    useEffect,
    useRef,
    useState,
} from 'react';

import dynamic from 'next/dynamic';

import {
    getAutographFrame,
    AUTOGRAPH_CHECKPOINTS,
} from '@/components/sections/hero/autograph-ritual-timeline';


const AutographRitualScene = dynamic(
    () => import(
        '@/components/sections/hero/AutographRitualScene'
    ),
    {
        ssr: false,
        loading: () => (
            <div className="flex h-full items-center justify-center text-sm text-[#76665D]">
                Preparing autograph...
            </div>
        ),
    },
);

const clamp = (value: number) =>
    Math.min(1, Math.max(0, value));

export default function AutographRitualPreview() {
    const trackRef =
        useRef<HTMLElement>(null);

    const stickyRef =
        useRef<HTMLDivElement>(null);

    const [progress, setProgress] =
        useState(0);

    const frame =
        getAutographFrame(progress);


    /* ====================================================
       SINGLE SCROLL SOURCE OF TRUTH
       ==================================================== */

    useEffect(() => {
        let raf = 0;

        const previousScrollBehavior =
            document.documentElement.style.scrollBehavior;

        document.documentElement.style.scrollBehavior =
            'auto';

        const update = () => {
            const track = trackRef.current;
            const sticky = stickyRef.current;

            if (!track || !sticky) return;

            const rect =
                track.getBoundingClientRect();

            const travel = Math.max(
                1,
                track.offsetHeight
                - sticky.offsetHeight,
            );

            setProgress(
                clamp(-rect.top / travel),
            );
        };

        const scheduleUpdate = () => {
            cancelAnimationFrame(raf);

            raf = requestAnimationFrame(update);
        };

        window.addEventListener(
            'scroll',
            scheduleUpdate,
            { passive: true },
        );

        window.addEventListener(
            'resize',
            scheduleUpdate,
        );

        update();

        return () => {
            cancelAnimationFrame(raf);

            window.removeEventListener(
                'scroll',
                scheduleUpdate,
            );

            window.removeEventListener(
                'resize',
                scheduleUpdate,
            );

            document.documentElement.style.scrollBehavior =
                previousScrollBehavior;
        };

    }, []);


    /* ====================================================
       PRECISION SCRUBBING

       Moving the slider also adjusts the scroll position.
       No second independent animation timeline.
       ==================================================== */

    const scrubTo = (value: number) => {
        const track = trackRef.current;
        const sticky = stickyRef.current;

        if (!track || !sticky) return;

        const p = clamp(value);

        const start =
            window.scrollY
            + track.getBoundingClientRect().top;

        const travel = Math.max(
            0,
            track.offsetHeight
            - sticky.offsetHeight,
        );

        window.scrollTo({
            top: start + p * travel,
            behavior: 'auto',
        });

        setProgress(p);
    };


    return (
        <main
            className="relative text-[#3D302C]"
            style={{
                background: '#DED5CA',
            }}
        >
            <section
                ref={trackRef}
                className="relative"
                style={{
                    height: '580vh',
                }}
            >
                <div
                    ref={stickyRef}
                    className="sticky top-0 flex h-[100svh] flex-col overflow-hidden"
                    style={{
                        background: `
                            radial-gradient(
                                ellipse at 48% 35%,
                                #EEE7DE 0%,
                                #E0D6CA 48%,
                                #C5B6A8 100%
                            )
                        `,
                    }}
                >

                    {/* Preview information */}

                    <header className="flex shrink-0 items-start justify-between gap-4 px-6 pb-2 pt-7 md:px-12">

                        <div>
                            <h1 className="text-xl font-medium tracking-tight md:text-3xl">
                                Autograph Ritual
                            </h1>

                            <p className="mt-1 text-xs text-[#806F64]">
                                Scroll to control the sequence
                            </p>
                        </div>

                        <div className="text-right">

                            <div className="text-sm font-medium tabular-nums">
                                {(progress * 100).toFixed(2)}%
                            </div>

                            <div className="mt-1 text-xs text-[#806F64]">
                                {frame.phase}
                            </div>

                        </div>

                    </header>


                    {/* Actual Three.js scene */}

                    <div className="relative min-h-0 flex-1">

                        <AutographRitualScene
                            progress={progress}
                        />

                    </div>


                    {/* Preview controls */}

                    <footer className="shrink-0 px-6 pb-6 md:px-12 md:pb-9">

                        <div className="mx-auto max-w-5xl">

                            <div className="mb-4 flex items-center justify-between gap-4">

                                <div className="flex items-center gap-2">

                                    <span
                                        className="h-2 w-2 rounded-full"
                                        style={{
                                            background: frame.contact
                                                ? '#9C6851'
                                                : '#A89A8D',
                                        }}
                                    />

                                    <span className="text-xs text-[#76665D]">
                                        {frame.contact
                                            ? 'Nib in contact'
                                            : 'Nib lifted'}
                                    </span>

                                </div>

                                <button
                                    type="button"
                                    onClick={() => scrubTo(0)}
                                    className="rounded-md border border-[#98877A]/40 px-3 py-1.5 text-xs transition-colors hover:bg-white/30"
                                >
                                    Reset
                                </button>

                            </div>


                            <input
                                aria-label="Autograph timeline"
                                type="range"
                                min={0}
                                max={10000}
                                step={1}

                                value={
                                    Math.round(progress * 10000)
                                }

                                onChange={(event) => {
                                    scrubTo(
                                        Number(
                                            event.target.value,
                                        ) / 10000,
                                    );
                                }}

                                className="block w-full cursor-pointer"

                                style={{
                                    accentColor: '#795143',
                                }}
                            />


                            {/* Individual stroke checkpoints */}

                            <div className="mt-4 flex flex-wrap gap-2">

                                {AUTOGRAPH_CHECKPOINTS.map(
                                    (checkpoint) => (
                                        <button
                                            type="button"
                                            key={checkpoint.name}

                                            onClick={() => {
                                                scrubTo(
                                                    checkpoint.progress,
                                                );
                                            }}

                                            className="
                                                rounded-md
                                                border
                                                border-[#98877A]/30
                                                bg-white/10
                                                px-3
                                                py-1.5
                                                text-[11px]
                                                text-[#66554C]
                                                transition-colors
                                                hover:bg-white/40
                                            "
                                        >
                                            {checkpoint.name}
                                        </button>
                                    ),
                                )}

                            </div>

                        </div>

                    </footer>

                </div>
            </section>
        </main>
    );
}