
'use client';

import { useState } from 'react';

import dynamic from 'next/dynamic';

const HeroAlloySignature = dynamic(
    () =>
        import(
            '@/components/sections/hero/HeroAlloySignature'
        ),
    {
        ssr: false,

        loading: () => (
            <div className="flex h-full items-center justify-center text-sm opacity-60">
                Preparing the autograph...
            </div>
        ),
    },
);

type Orientation =
    | 'front'
    | 'perspective'
    | 'edge';

type Finish =
    | 'black'
    | 'titanium'
    | 'copper';

const FINISHES = {
    black: '#353237',
    titanium: '#A7ADB5',
    copper: '#AC6944',
};

const ORIENTATIONS: Record<
    Orientation,
    [number, number, number]
> = {
    front: [0, 0, 0],

    perspective: [
        -0.16,
        0.32,
        0,
    ],

    edge: [
        0.18,
        1.25,
        0,
    ],
};

export default function SignaturePreviewPage() {
    const [
        orientation,
        setOrientation,
    ] = useState<Orientation>(
        'front',
    );

    const [
        finish,
        setFinish,
    ] = useState<Finish>(
        'black',
    );

    const [
        depth,
        setDepth,
    ] = useState(0.032);

    const [
        bevel,
        setBevel,
    ] = useState(0.0006);

    const [
        dark,
        setDark,
    ] = useState(false);

    const [
        showOriginal,
        setShowOriginal,
    ] = useState(false);

    const [
        resetKey,
        setResetKey,
    ] = useState(0);

    const buttonClass = (
        active: boolean,
    ) =>
        [
            'rounded-full border',
            'px-4 py-2.5',
            'text-xs sm:text-sm',
            'transition-colors duration-200',
            active
                ? dark
                    ? 'border-[#C4A58C] bg-[#C4A58C] text-[#211A18]'
                    : 'border-[#40342E] bg-[#40342E] text-[#F2E9DE]'
                : 'border-current/20 hover:bg-current/5',
        ].join(' ');

    function reset() {
        setOrientation('front');

        setFinish('black');

        setDepth(0.032);

        setBevel(0.006);

        setDark(false);

        setShowOriginal(false);

        setResetKey(
            (previous) => previous + 1,
        );
    }

    return (
        <main
            className={[
                'min-h-screen w-full',
                'px-6 pb-12 pt-32',
                'lg:px-16 lg:pt-36',
                'transition-colors duration-300',
                dark
                    ? 'bg-[#211A18] text-[#EAE1D6]'
                    : 'bg-[#EAE3D9] text-[#302724]',
            ].join(' ')}
        >
            <div className="mx-auto max-w-[1280px]">

                <header className="mb-8">
                    <p className="mb-4 text-[10px] uppercase tracking-[0.35em] opacity-55">
                        Aether & Alloy / Material Study 02
                    </p>

                    <h1 className="text-4xl font-medium tracking-[-0.055em] sm:text-6xl">
                        The Metallic Autograph.
                    </h1>

                    <p className="mt-4 text-sm opacity-65">
                        Original handwriting,
                        reconstructed as physical alloy.
                    </p>
                </header>

                <section className="relative h-[58vh] min-h-[380px] overflow-hidden rounded-2xl border border-current/15">

                    <div className="pointer-events-none absolute left-5 top-5 z-10 text-[9px] uppercase tracking-[0.22em] opacity-50">
                        {showOriginal
                            ? 'Original handwriting'
                            : 'Procedural Three.js geometry'}
                    </div>

                    {showOriginal ? (
                        <div className="flex h-full w-full items-center justify-center px-[11%]">
                            <img
                                src="/images/naily-signature-ink-v2.png"
                                alt="Original handwritten Naily Ashvitha signature"
                                className={[
                                    'max-h-full w-full object-contain',
                                    dark
                                        ? 'invert'
                                        : '',
                                ].join(' ')}
                            />
                        </div>
                    ) : (
                        <HeroAlloySignature
                            resetKey={resetKey}
                            rotation={
                                ORIENTATIONS[
                                    orientation
                                ]
                            }
                            depth={depth}
                            bevel={bevel}
                            materialColor={
                                FINISHES[finish]
                            }
                        />
                    )}

                    <div className="pointer-events-none absolute bottom-5 right-5 text-[11px] opacity-45">
                        {showOriginal
                            ? 'Source image reference'
                            : 'Drag to inspect · Scroll to zoom'}
                    </div>
                </section>

                {/* Orientation and background */}

                <div className="mt-5 flex flex-wrap gap-2">

                    <button
                        className={buttonClass(
                            orientation === 'front',
                        )}
                        onClick={() => {
                            setOrientation('front');
                            setShowOriginal(false);
                            setResetKey(
                                (key) => key + 1,
                            );
                        }}
                    >
                        Front orientation
                    </button>

                    <button
                        className={buttonClass(
                            orientation ===
                                'perspective',
                        )}
                        onClick={() => {
                            setOrientation(
                                'perspective',
                            );
                            setShowOriginal(false);
                            setResetKey(
                                (key) => key + 1,
                            );
                        }}
                    >
                        Three-quarter view
                    </button>

                    <button
                        className={buttonClass(
                            orientation === 'edge',
                        )}
                        onClick={() => {
                            setOrientation('edge');
                            setShowOriginal(false);
                            setResetKey(
                                (key) => key + 1,
                            );
                        }}
                    >
                        Inspect thickness
                    </button>

                    <button
                        className={buttonClass(dark)}
                        onClick={() =>
                            setDark(
                                (value) => !value,
                            )
                        }
                    >
                        {dark
                            ? 'Ivory background'
                            : 'Espresso background'}
                    </button>

                    <button
                        className={buttonClass(
                            showOriginal,
                        )}
                        onClick={() =>
                            setShowOriginal(
                                (value) => !value,
                            )
                        }
                    >
                        {showOriginal
                            ? 'Show 3D model'
                            : 'Compare original'}
                    </button>

                    <button
                        className={buttonClass(false)}
                        onClick={reset}
                    >
                        Reset
                    </button>
                </div>

                {/* Material inspection controls */}

                <div className="mt-10 grid gap-8 border-t border-current/15 pt-7 lg:grid-cols-3">

                    <section>
                        <p className="mb-3 text-xs opacity-55">
                            01 / Metallic finish
                        </p>

                        <div className="flex flex-wrap gap-2">
                            {(
                                [
                                    'black',
                                    'titanium',
                                    'copper',
                                ] as Finish[]
                            ).map((item) => (
                                <button
                                    key={item}
                                    className={
                                        buttonClass(
                                            finish ===
                                                item,
                                        )
                                    }
                                    onClick={() => {
                                        setFinish(item);
                                        setShowOriginal(
                                            false,
                                        );
                                    }}
                                >
                                    {item === 'black'
                                        ? 'Black alloy'
                                        : item ===
                                            'titanium'
                                          ? 'Titanium'
                                          : 'Copper'}
                                </button>
                            ))}
                        </div>
                    </section>

                    <section>
                        <div className="mb-4 flex justify-between text-xs opacity-65">
                            <label htmlFor="signature-depth">
                                02 / Physical depth
                            </label>

                            <span>
                                {depth.toFixed(3)}
                            </span>
                        </div>

                        <input
                            id="signature-depth"
                            type="range"
                            min={0.005}
                            max={0.09}
                            step={0.001}
                            value={depth}
                            onChange={(event) =>
                                setDepth(
                                    Number(
                                        event.target.value,
                                    ),
                                )
                            }
                            className="w-full accent-[#A7795C]"
                        />
                    </section>

                    <section>
                        <div className="mb-4 flex justify-between text-xs opacity-65">
                            <label htmlFor="signature-bevel">
                                03 / Edge bevel
                            </label>

                            <span>
                                {bevel.toFixed(4)}
                            </span>
                        </div>

                        <input
                            id="signature-bevel"
                            type="range"
                            min={0}
                            max={0.008}
                            step={0.0005}
                            value={bevel}
                            onChange={(event) =>
                                setBevel(
                                    Number(
                                        event.target.value,
                                    ),
                                )
                            }
                            className="w-full accent-[#A7795C]"
                        />
                    </section>
                </div>

                <div className="mt-10 border-t border-current/15 pt-5 text-xs leading-relaxed opacity-50">
                    Geometry derived from the original
                    handwritten signature. Material,
                    thickness and edge construction
                    remain adjustable during inspection.
                </div>
            </div>
        </main>
    );
}
