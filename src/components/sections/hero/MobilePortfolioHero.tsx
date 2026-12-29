'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';

import {
    motion,
    useScroll,
    useMotionValueEvent,
    useTransform,
    useReducedMotion,
} from 'motion/react';

import {
    DEFAULT_CALIBRATION,
    getAwakeningPose,
    clamp,
    phase,
} from '@/components/sections/intro/awakening-choreography';

import type {
    HeroContinuation,
    InkBounds,
} from '@/components/sections/intro/continuous-hero-geometry';

import { type MobileFrame, getMobileCanvasMetrics } from '@/components/sections/intro/MobileOpticalArtifacts';

import CinematicIllumination from
    '@/components/sections/intro/CinematicIllumination';

import {
    HeroPenDock,
} from '@/components/sections/hero/hero-pen-dock';

const CinematicHandoffScene = dynamic(
    () => import(
        '@/components/sections/intro/MobileCinematicHandoffScene'
    ),
    { ssr: false },
);

const ChoreographedRobot = dynamic(
    () => import(
        '@/components/sections/intro/ChoreographedRobot'
    ),
    { ssr: false },
);

const MobileAboutEntrance = dynamic(
    () => import('@/components/sections/intro/MobileAboutEntrance'),
    { ssr: false },
);

const MobileAboutPortrait = dynamic(
    () => import('@/components/sections/about/MobileAboutPortrait'),
    { ssr: false },
);

const MobileAboutReading = dynamic(
    () => import('@/components/sections/about/MobileAboutReading'),
    { ssr: false },
);

const CALIBRATION = DEFAULT_CALIBRATION;

function MobileAwakening() {
    const trackRef = useRef<HTMLElement>(null);
    const frameRef = useRef<HTMLDivElement>(null);
    const viewportRef = useRef<HTMLDivElement>(null);
    const [frameSize, setFrameSize] = useState<MobileFrame | null>(null);

    const [ink, setInk] = useState<InkBounds | null>(null);
    const [rawProgress, setProgress] = useState(0);
    const [active, setActive] = useState(true);
    const [readingReady, setReadingReady] = useState(false);

    const { scrollYProgress } = useScroll({
        target: trackRef,
        offset: ['start start', 'end end'],
    });

    const preludeProgress = useTransform(
        scrollYProgress,
        [0, 8 / 31],
        [0, 1],
    );

    const identityProgress = clamp(rawProgress * 31 / 20);
    const progress = clamp(identityProgress * 2.5);

    const chainProgress = useTransform(
        scrollYProgress,
        [20 / 31, 23 / 31],
        [0, 1],
    );

    const aboutTitleProgress = useTransform(
        scrollYProgress,
        [23 / 31, 24 / 31, 28 / 31, 1],
        [0, 0.19, 0.58, 1],
    );

    const opticalProgress = clamp((identityProgress - 0.4) * 5);
    const boardProgress = Math.min(2, Math.max(0, (identityProgress - 0.6) * 5));

    useEffect(() => {
        if (rawProgress >= 30.65 / 31) {
            setReadingReady(true);
        }
    }, [rawProgress]);

    const transfer = phase(opticalProgress, 0.79, 0.95);
    const identityReveal = phase(opticalProgress, 0.94, 0.99);

    useMotionValueEvent(
        scrollYProgress,
        'change',
        setProgress,
    );

    useEffect(() => {
        setProgress(scrollYProgress.get());
    }, [scrollYProgress]);

    useEffect(() => {
        const frame = frameRef.current;
        const track = trackRef.current;

        const viewport = viewportRef.current;
        if (!frame || !track || !viewport) return;

        const measure = () => {
            const rect = frame.getBoundingClientRect();

            if (!rect.width || !rect.height || !viewport.clientHeight) return;

            setFrameSize({
                width: rect.width,
                height: rect.height,
                viewportWidth: viewport.clientWidth,
                viewportHeight: viewport.clientHeight,
            });

            const width = Math.min(
                track.clientWidth * 0.72,
                rect.width * 0.48,
            );

            const height = width * 466 / 1733;

            setInk({
                x: (rect.width - width) / 2,
                y: rect.height * 0.30 - height / 2,
                width,
                height,
            });
        };

        measure();

        const observer = new ResizeObserver(measure);

        observer.observe(frame);
        observer.observe(track);
        observer.observe(viewport);

        return () => observer.disconnect();
    }, []);

    // Release the WebGL scene once the visitor
    // moves well beyond the introduction.

    useEffect(() => {
        const track = trackRef.current;
        if (!track) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                setActive(entry.isIntersecting);
            },
            {
                rootMargin: '600px 0px',
            },
        );

        observer.observe(track);

        return () => observer.disconnect();
    }, []);

    /* Previously approved mobile choreography */

    const awakening = clamp(progress / 0.30);

    const handoff = clamp(
        (progress - 0.30) / 0.20,
    );

    const bridge = phase(progress, 0.50, 0.54);

    const ritual = clamp(
        (progress - 0.54) / 0.38,
    );

    const dock = phase(progress, 0.92, 1);

    const continuation: HeroContinuation = {
        bridge,
        ritual,
        dock,
        story: 0,
        rawStory: 0,
        ink,
    };

    const sceneTravel = phase(handoff, 0.78, 1);

    const sceneX =
        CALIBRATION.vaultX * (1 - sceneTravel);

    const sceneY =
        CALIBRATION.vaultY * (1 - sceneTravel);

    const sceneScale =
        CALIBRATION.vaultScale +
        (1 - CALIBRATION.vaultScale) * sceneTravel;

    const robotVisibility =
        phase(awakening, 0.06, 0.11) *
        (1 - phase(handoff, 0.26, 0.48));

    const entranceOffset =
        -65 * (1 - phase(awakening, 0.08, 0.28));

    const heroVisibility = phase(
        handoff,
        0.44,
        0.60,
    );

    const frameShift =
        60 - 10 * sceneTravel + 5 * dock;

    const canvas = frameSize ? getMobileCanvasMetrics(frameSize) : null;

    return (
        <>
        <section
            id="mobile-intro-track"
            ref={trackRef}
            className="relative h-[3200svh]"
            aria-label="Portfolio introduction"
        >
            <div
                ref={viewportRef}
                className="
                    sticky top-0 isolate
                    h-[100svh] w-full overflow-hidden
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
                <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                        opacity: heroVisibility,
                        background: `
                            linear-gradient(
                                125deg,
                                #F5EEE3,
                                #D8C4B3
                            )
                        `,
                    }}
                />

                <div
                    className="absolute inset-0"
                    aria-hidden={identityReveal < 0.99}
                    style={{
                        opacity: identityReveal,
                        pointerEvents: 'none',
                    }}
                >
                    <MobileIdentity showSignature={false} showBoards={false} />
                </div>

                <div
                    ref={frameRef}
                    aria-hidden="true"
                    className="
                        pointer-events-none
                        absolute left-1/2
                    "
                    style={{
                        top: '46%',
                        width: 'min(165vw, 700px)',
                        aspectRatio: '1.6',
                        transform: `
                            translate(
                                -${frameShift}%,
                                -50%
                            )
                        `,
                    }}
                >
                    {active && frameSize && canvas && (
                        <>
                            <div
                                className="absolute inset-0 z-10"
                                style={{
                                    opacity: phase(dock, 0, 0.12),
                                    transform: `translateY(${frameSize.viewportHeight * 1.1 * transfer}px)`,
                                }}
                            >
                                <HeroPenDock />
                            </div>

                            <div
                                className="absolute inset-x-0 z-20"
                                style={{
                                    top: -canvas.logicalTop,
                                    height: canvas.canvasHeight,

                                    transformOrigin:
                                        '50% ' +
                                        (canvas.logicalTop + frameSize.height / 2) +
                                        'px',

                                    clipPath: opticalProgress <= 0
                                        ? 'inset(' +
                                          canvas.logicalTop +
                                          'px 0 ' +
                                          Math.max(
                                              0,
                                              canvas.canvasHeight -
                                              canvas.logicalTop -
                                              frameSize.height
                                          ) +
                                          'px 0)'
                                        : undefined,
                                    transform: `
                                        translate(
                                            ${sceneX}%,
                                            ${sceneY * frameSize.height / 100}px
                                        )
                                        scale(${sceneScale})
                                    `,
                                }}
                            >
                                <CinematicHandoffScene
                                    awakeningProgress={awakening}
                                    handoffProgress={handoff}
                                    targetX={0.50}
                                    targetY={0.45}
                                    targetScale={0.78}
                                    targetAngle={38}
                                    continuation={continuation}
                                    preludeProgress={preludeProgress}
                                    mobileFrame={frameSize}
                                    mobileProgress={opticalProgress}
                                    boardProgress={boardProgress}
                                />
                            </div>

                            {handoff < 0.48 && (
                                <div
                                    className="absolute inset-0 z-[25]"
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
                                        choreography={getAwakeningPose(
                                            awakening,
                                            CALIBRATION,
                                        )}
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
                            )}
                        </>
                    )}
                </div>

                <div
                    className="
                        pointer-events-none
                        absolute inset-0 z-30
                    "
                >
                    <CinematicIllumination
                        progress={handoff}
                        originX={50}
                        originY={42}
                    />
                </div>

                <div
                    className="
                        pointer-events-none
                        absolute inset-x-0 bottom-10 z-40
                        flex flex-col items-center gap-3
                    "
                    style={{
                        opacity: 1 - identityReveal,
                        color: heroVisibility > 0.5
                            ? '#49382F'
                            : '#E6DCD1',
                    }}
                >
                    <span className="font-pogonia text-[10px] uppercase tracking-[0.25em]">
                        {progress < 0.08
                            ? 'Scroll to enter'
                            : 'Continue scrolling'}
                    </span>

                    <span className="text-xl">↓</span>
                </div>

                {active && rawProgress >= 19.5 / 31 && (
                    <MobileAboutEntrance
                        progress={chainProgress}
                        titleProgress={aboutTitleProgress}
                        titleReady={rawProgress >= 22.7 / 31}
                    />
                )}

                {active && rawProgress >= 27.7 / 31 && (
                    <MobileAboutPortrait
                        progress={aboutTitleProgress}
                    />
                )}
            </div>
        </section>

        {readingReady && <MobileAboutReading />}
        </>
    );
}

/* Portrait-native identity composition */

function MobileIdentity({ showSignature = true, showBoards = true }: { showSignature?: boolean; showBoards?: boolean }) {
    const reducedMotion = useReducedMotion();

    const metalText = {
        color: '#383735',
        textShadow:
            '0 1px 0 #F2DFCC, 0 -1px 0 #75513C',
    };

    return (
        <section
            id="mobile-identity"
            className="
                relative isolate
                min-h-[100svh] w-full
                overflow-hidden
                px-6 pb-10 pt-24
            "
            style={{
                background: `
                    linear-gradient(
                        145deg,
                        #F6F0E7 0%,
                        #E9DECF 54%,
                        #D9C5B3 100%
                    )
                `,
            }}
        >
            <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-3"
                style={{
                    background: `
                        linear-gradient(
                            #EBD4BA,
                            #88664E,
                            #C5A78C,
                            #F3E5D3
                        )
                    `,
                }}
            />

            <div className="mx-auto w-full max-w-[460px]">

                <h1 className="sr-only">
                    Naily Ashvitha, Software Engineer
                </h1>

                {/* Original signature and spectacles */}

                <div
                    className="relative mx-auto mb-6 w-full"
                    style={{ aspectRatio: '1851 / 850' }}
                >
                    {showSignature && <>
                    <Image
                        src="/images/naily-signature-ink-v2.png"
                        alt=""
                        fill
                        sizes="(max-width: 540px) 90vw, 460px"
                        className="object-contain"
                        draggable={false}
                    />

                    <motion.div
                        className="absolute inset-0"
                        initial={
                            reducedMotion
                                ? false
                                : {
                                    opacity: 0,
                                    y: -16,
                                    rotate: -5,
                                }
                        }
                        whileInView={{
                            opacity: 1,
                            y: 0,
                            rotate: 0,
                        }}
                        viewport={{ once: true }}
                        transition={{
                            duration: reducedMotion ? 0 : 0.65,
                        }}
                    >
                        <div
                            className="absolute inset-0"
                            style={{
                                transform: 'translate(8%, 23%)',
                            }}
                        >
                            <Image
                                src="/images/naily-signature-glasses-v2.png"
                                alt=""
                                fill
                                sizes="(max-width: 540px) 90vw, 460px"
                                className="object-contain"
                                draggable={false}
                            />
                        </div>
                    </motion.div>
                    </>}
                </div>

                <div className={showBoards ? "contents" : "sr-only"}>
                {/* Copper identity panel */}

                <div
                    aria-hidden="true"
                    className="
                        relative overflow-hidden
                        rounded-[5px] border
                        border-[#987052]
                        px-4 py-6 text-center
                    "
                    style={{
                        background: `
                            repeating-linear-gradient(
                                90deg,
                                transparent 0px,
                                rgba(70,38,20,.025) 1px,
                                transparent 3px
                            ),
                            linear-gradient(
                                115deg,
                                #AB7656,
                                #DFB797 42%,
                                #BA825F 74%,
                                #D8A98A
                            )
                        `,
                        boxShadow: `
                            inset 0 1px 2px #F5DBC4,
                            inset 0 -2px 3px #8B6047,
                            0 5px 12px rgba(88,52,33,.16)
                        `,
                    }}
                >
                    <div
                        className="mx-auto mb-3 h-px w-20 bg-[#74503C]"
                    />

                    <span
                        className="
                            block font-cranes
                            text-[clamp(20px,6.5vw,32px)]
                            leading-none tracking-[0.08em]
                        "
                        style={metalText}
                    >
                        SOFTWARE
                    </span>

                    <span
                        className="
                            mt-2 block font-cranes
                            text-[clamp(30px,10.5vw,52px)]
                            leading-none tracking-[0.025em]
                        "
                        style={metalText}
                    >
                        ENGINEER
                    </span>

                    <div
                        className="mx-auto mt-3 h-px w-28 bg-[#74503C]"
                    />
                </div>

                {/* Original interest content */}

                <div className="mt-7 grid gap-3">

                    <article
                        className="
                            rounded-[5px] border
                            border-[#AC9A80]
                            bg-[#DCD0BB]
                            px-5 py-4 text-[#392D24]
                        "
                        style={{
                            boxShadow:
                                'inset 0 1px 0 #F8EBDD, 0 2px 4px #5B463316',
                        }}
                    >
                        <p className="font-pogonia text-[10px] uppercase tracking-[0.07em]">
                            Engineering interests
                        </p>

                        <h2 className="mt-1 font-belyga text-[25px] leading-tight">
                            Software &amp; Systems
                        </h2>

                        <p className="mt-2 font-pogonia text-[13px] leading-relaxed">
                            Full-stack Development · Software Architecture · AI &amp; ML
                        </p>
                    </article>

                    <article
                        className="
                            rounded-[5px] border
                            border-[#A18B79]
                            bg-[#765949]
                            px-5 py-4 text-[#F4E8D9]
                        "
                        style={{
                            boxShadow:
                                'inset 0 1px 0 #B89B85, 0 2px 4px #5B463316',
                        }}
                    >
                        <p className="font-pogonia text-[10px] uppercase tracking-[0.07em]">
                            Creative interests
                        </p>

                        <h2 className="mt-1 font-belyga text-[25px] leading-tight">
                            Design &amp; Interaction
                        </h2>

                        <p className="mt-2 font-pogonia text-[13px] leading-relaxed">
                            Digital Experiences · Creative Development · Interface Design
                        </p>
                    </article>

                </div>
                </div>
            </div>
        </section>
    );
}

export default function MobilePortfolioHero() {
    const reducedMotion = useReducedMotion();

    return (
        <>
            {reducedMotion ? (
                <>
                    <MobileIdentity />
                    <MobileAboutReading staticPortrait />
                </>
            ) : <MobileAwakening />}
        </>
    );
}
