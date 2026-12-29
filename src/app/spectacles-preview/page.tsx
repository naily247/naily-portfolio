
'use client';

import { useState } from 'react';

import HeroAlloySpectacles from
    '@/components/sections/hero/HeroAlloySpectacles';

export default function SpectaclesPreviewPage() {
    const [dark, setDark] = useState(false);

    const [hanging, setHanging] =
        useState(false);

    const [revision, setRevision] =
        useState(0);

    return (
        <main
            className="
min-h-screen w-full
px-6 pb-12 pt-32
transition-colors duration-300
lg:px-16 lg:pt-36
            "
            style={{
                background: dark
                    ? '#171416'
                    : '#EAE3D9',

                color: dark
                    ? '#EAE3D9'
                    : '#302724',
            }}
        >
            <div className="mx-auto max-w-7xl">

                <header className="mb-8">
                    <p
                        className="
                            mb-4 text-xs
                            uppercase tracking-[0.35em]
                            opacity-60
                        "
                    >
                        Aether & Alloy / Material Study 01
                    </p>

                    <h1
                        className="
                            text-4xl font-light
                            tracking-tight md:text-6xl
                        "
                    >
                        The Personal Artifact.
                    </h1>

                    <p className="mt-4 text-sm opacity-65">
                        Precision spectacles — optical
                        geometry and metallic material study.
                    </p>
                </header>

                <div
                    className="
relative h-[60vh]
min-h-[380px]
                        overflow-hidden
                        rounded-2xl border
                        border-current/15
                    "
                >
                    <HeroAlloySpectacles
                        key={`${hanging}-${revision}`}
                        hanging={hanging}
                        interactive
                    />

                    <span
                        className="
                            pointer-events-none
                            absolute left-5 top-5
                            text-[10px]
                            uppercase tracking-[0.2em]
                            opacity-50
                        "
                    >
                        Procedural Three.js geometry
                    </span>

                    <span
                        className="
                            pointer-events-none
                            absolute bottom-5 right-5
                            text-xs opacity-50
                        "
                    >
                        Drag to inspect · Scroll to zoom
                    </span>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">

                    <button
                        onClick={() => setHanging(false)}
                        className="
                            rounded-full border
                            border-current/25
                            px-5 py-3 text-sm
                        "
                        style={{
                            opacity: hanging ? 0.5 : 1,
                        }}
                    >
                        Front orientation
                    </button>

                    <button
                        onClick={() => setHanging(true)}
                        className="
                            rounded-full border
                            border-current/25
                            px-5 py-3 text-sm
                        "
                        style={{
                            opacity: hanging ? 1 : 0.5,
                        }}
                    >
                        Hanging orientation
                    </button>

                    <button
                        onClick={() => setDark(!dark)}
                        className="
                            rounded-full border
                            border-current/25
                            px-5 py-3 text-sm
                        "
                    >
                        {dark
                            ? 'Ivory background'
                            : 'Espresso background'}
                    </button>

                    <button
                        onClick={() =>
                            setRevision((value) => value + 1)
                        }
                        className="
                            rounded-full border
                            border-current/25
                            px-5 py-3 text-sm
                        "
                    >
                        Reset camera
                    </button>

                </div>

                <div
                    className="
                        mt-10 grid gap-5
                        border-t border-current/15
                        pt-6 text-sm
                        md:grid-cols-3
                    "
                >
                    <div>
                        <p className="mb-2 opacity-50">
                            01 / Geometry
                        </p>
                        <p>
                            Rounded octagonal optical frames
                        </p>
                    </div>

                    <div>
                        <p className="mb-2 opacity-50">
                            02 / Material
                        </p>
                        <p>
                            Polished dark gunmetal alloy
                        </p>
                    </div>

                    <div>
                        <p className="mb-2 opacity-50">
                            03 / Optical assembly
                        </p>
                        <p>
                            Clear lenses and translucent nose pads
                        </p>
                    </div>
                </div>
            </div>
        </main>
    );
}
