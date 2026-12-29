'use client';

import {
    useEffect,
    useLayoutEffect,
    useState,
} from 'react';

import type {
    RefObject,
} from 'react';

import dynamic from 'next/dynamic';

import {
    useMotionValue,
    useMotionValueEvent,
} from 'motion/react';

import {
    PhysicalArtifactPortal,
    useHeaderArtifactTargets,
    HEADER_FLIGHT_START,
    HEADER_FLIGHT_END,
} from './PhysicalHeaderArtifacts';

import type {
    MotionValue,
} from 'motion/react';

import CinematicHandoffScene from './CinematicHandoffScene';

import CinematicIllumination from './CinematicIllumination';

import IntroEntryControls from './IntroEntryControls';

import {
    clamp,
    phase,
    getAwakeningPose,
    DEFAULT_CALIBRATION,
} from './awakening-choreography';

import type {
    HeroContinuation,
    InkBounds,
} from './continuous-hero-geometry';

import signatureData from '../hero/signature-contours.json';


const Robot = dynamic(
    () => import('./ChoreographedRobot'),
    { ssr: false },
);

const CALIBRATION =
    DEFAULT_CALIBRATION;

type Props = {
    progress: MotionValue<number>;
    storyProgress: MotionValue<number>;
    rawStoryProgress: MotionValue<number>;

    mechanicalProgress?: MotionValue<number>;

    aboutProgress?: MotionValue<number>;

    stageRef: RefObject<HTMLDivElement | null>;
};

function linearRange(
    value: number,
    start: number,
    end: number,
) {
    return clamp(
        (value - start) / (end - start),
    );
}

function useProgress(
    value: MotionValue<number>,
) {
    const [current, setCurrent] =
        useState(() => value.get());

    useMotionValueEvent(
        value,
        'change',
        setCurrent,
    );

    useEffect(() => {
        setCurrent(value.get());
    }, [value]);

    return current;
}

export default function ContinuousHeroStage({
    progress,
    storyProgress,
    rawStoryProgress,
    mechanicalProgress,
    stageRef,
}: Props) {
    const p =
        useProgress(progress);

    const story =
        useProgress(storyProgress);

    const rawStory =
        useProgress(rawStoryProgress);

    const idleMechanicalProgress =
        useMotionValue(0);

    const mechanical =
        useProgress(
            mechanicalProgress
            ?? idleMechanicalProgress,
        );

    const headerTargets =
        useHeaderArtifactTargets(
            stageRef,

            Boolean(mechanicalProgress)
            && mechanical > 0,
        );

    const headerFlight =
        linearRange(
            mechanical,
            HEADER_FLIGHT_START,
            HEADER_FLIGHT_END,
        );

    const [ink, setInk] =
        useState<InkBounds | null>(null);

    const [aspectCalibration, setAspectCalibration] =
        useState({
            actual: 1.6,
            reference: 1.6,
        });


    /* ====================================================
       CONTINUOUS OPENING TIMELINE
       ==================================================== */

    const awakening =
        linearRange(p, 0, 0.24);

    const handoff =
        linearRange(p, 0.24, 0.40);

    const bridge =
        phase(p, 0.40, 0.43);

    const ritual =
        linearRange(p, 0.43, 0.92);

    const dock =
        phase(p, 0.92, 1);

    const continuation: HeroContinuation = {
        bridge,
        ritual,
        dock,
        story,
        rawStory,
        ink,

        header:
            headerFlight > 0 && headerTargets
                ? {
                    ...headerTargets,
                    progress: headerFlight,
                }
                : null,
    };


    /* ====================================================
       APPROVED CINEMATIC DISSOLUTION
       ==================================================== */

    const heroVisibility =
        phase(handoff, 0.44, 0.60);

    const headerVisibility =
        phase(handoff, 0.60, 0.86);

    const robotVisibility =
        phase(awakening, 0.06, 0.11)
        * (
            1
            - phase(handoff, 0.26, 0.48)
        );

    const entranceOffset =
        -65
        * (
            1
            - phase(awakening, 0.08, 0.28)
        );


    /*
     * Adapt the approved laboratory placement to
     * the actual full-viewport Hero proportions.
     */

    const horizontalCalibration =
        aspectCalibration.reference
        / Math.max(
            0.1,
            aspectCalibration.actual,
        );

    const referenceRobotFit = Math.min(
        1,
        aspectCalibration.reference / (4 / 3),
    );

    const actualRobotFit = Math.min(
        1,
        aspectCalibration.actual / (4 / 3),
    );

    const robotScale =
        CALIBRATION.robotScale
        * referenceRobotFit
        / Math.max(0.1, actualRobotFit);

    const sceneTravel =
        phase(handoff, 0.78, 1);

    const sceneX =
        CALIBRATION.vaultX
        * horizontalCalibration
        * (1 - sceneTravel);

    const sceneY =
        CALIBRATION.vaultY
        * (1 - sceneTravel);

    const sceneScale =
        CALIBRATION.vaultScale
        + (
            1 - CALIBRATION.vaultScale
        ) * sceneTravel;


    /* ====================================================
       MEASURE THE ACTUAL HERO SIGNATURE ANCHOR

       Account for the original transparent image
       padding and object-contain presentation.
       ==================================================== */

    useLayoutEffect(() => {
        const stage = stageRef.current;

        const source =
            stage?.querySelector<HTMLElement>(
                '[data-hero-signature-source]',
            );

        if (!stage || !source) return;

        let disposed = false;
        let raf = 0;

        const measure = () => {
            if (disposed) return;

            const stageRect =
                stage.getBoundingClientRect();

            const rect =
                source.getBoundingClientRect();

            const referenceWidth = Math.max(
                1,

                Math.min(
                    window.innerWidth - 80,
                    1800,
                )
                - (
                    window.innerWidth >= 1280
                        ? 340
                        : 0
                ),
            );

            const referenceAspect =
                referenceWidth / 640;

            const actualAspect =
                stageRect.width
                / Math.max(1, stageRect.height);

            setAspectCalibration((previous) => {
                if (
                    Math.abs(
                        previous.actual - actualAspect,
                    ) < 0.001
                    &&
                    Math.abs(
                        previous.reference - referenceAspect,
                    ) < 0.001
                ) {
                    return previous;
                }

                return {
                    actual: actualAspect,
                    reference: referenceAspect,
                };
            });

            const s = Math.min(
                rect.width
                / signatureData.sourceWidth,

                rect.height
                / signatureData.sourceHeight,
            );

            if (
                !Number.isFinite(s)
                || s <= 0
            ) {
                return;
            }

            const b =
                signatureData.bounds;

            const next: InkBounds = {
                x:
                    rect.left
                    - stageRect.left
                    + b.left * s,

                y:
                    rect.top
                    - stageRect.top
                    + (
                        rect.height
                        - signatureData.sourceHeight * s
                    ) / 2
                    + b.top * s,

                width: b.width * s,

                height: b.height * s,
            };

            setInk((old) => {
                if (
                    old
                    && Math.abs(old.x - next.x) < 0.25
                    && Math.abs(old.y - next.y) < 0.25
                    && Math.abs(old.width - next.width) < 0.25
                    && Math.abs(old.height - next.height) < 0.25
                ) {
                    return old;
                }

                return next;
            });
        };

        const schedule = () => {
            if (disposed) return;

            cancelAnimationFrame(raf);

            raf =
                requestAnimationFrame(measure);
        };

        measure();

        const observer =
            new ResizeObserver(schedule);

        observer.observe(stage);
        observer.observe(source);

        window.addEventListener(
            'resize',
            schedule,
        );

        document.fonts.ready.then(schedule);

        /*
         * Re-measure once after the existing
         * Hero entrance has settled.
         */

        const settleMeasure =
            window.setTimeout(
                schedule,
                1200,
            );

        return () => {
            disposed = true;

            cancelAnimationFrame(raf);

            window.clearTimeout(
                settleMeasure,
            );

            observer.disconnect();

            window.removeEventListener(
                'resize',
                schedule,
            );
        };

    }, [stageRef]);


    /* ====================================================
       HEADER EMERGENCE
       ==================================================== */

    useLayoutEffect(() => {
        const root =
            document.documentElement;

        const stage =
            stageRef.current;

        root.dataset.continuousHeroPreview =
            'true';


        /* =================================================
           CONTINUOUS ARTIFACT OWNERSHIP

           As long as the pinned Hero stage remains on
           screen, its Three.js signature and spectacles
           own their presentation.

           Prevent the previous PNG travelers from
           replacing the physical artifacts.
           ================================================= */

        const setOwnership = (
            visible: boolean,
        ) => {
            root.dataset.continuousIdentityHeld =
                visible ? 'true' : 'false';
        };

        if (stage) {
            const rect =
                stage.getBoundingClientRect();

            setOwnership(
                rect.bottom > 0 &&
                rect.top < window.innerHeight,
            );
        }

        const observer =
            new IntersectionObserver(
                ([entry]) => {
                    setOwnership(
                        entry.isIntersecting
                        && entry.intersectionRatio > 0.005,
                    );
                },
                {
                    threshold: [0, 0.005],
                },
            );

        if (stage) {
            observer.observe(stage);
        }


        return () => {

            observer.disconnect();

            delete root.dataset.continuousHeroPreview;

            delete root.dataset.continuousHeaderHidden;

            delete root.dataset.continuousIdentityHeld;

            root.style.removeProperty(
                '--continuous-header-visibility',
            );

            stage?.style.removeProperty(
                '--legacy-glasses-opacity',
            );
        };

    }, [stageRef]);

    useLayoutEffect(() => {
        const root =
            document.documentElement;

        root.style.setProperty(
            '--continuous-header-visibility',

            String(headerVisibility),
        );

        root.dataset.continuousHeaderHidden =
            headerVisibility <= 0.001
                ? 'true'
                : 'false';

        // The continuous Three.js scene now owns the spectacles.
        // Retain the original image only for non-continuous Hero modes.

        stageRef.current?.style.setProperty(
            '--legacy-glasses-opacity',
            '0',
        );

    }, [
        headerVisibility,
        story,
        stageRef,
    ]);


    return (
        <>
            <div
                aria-hidden="true"
                className="
                absolute inset-0
                z-[40]
                overflow-hidden
            "
                style={{
                    pointerEvents:
                        p < 0.999
                            ? 'auto'
                            : 'none',
                }}
            >

                {/* ============================================
                INTRO ATMOSPHERE

                The real Hero is already mounted
                underneath this dissolving layer.
                ============================================ */}

                <div
                    className="
                    pointer-events-none
                    absolute inset-0
                "
                    style={{
                        opacity:
                            1 - heroVisibility,

                        background: `
                        radial-gradient(
                            ellipse at 53% 38%,
                            #4A3832 0%,
                            #2A211E 48%,
                            #161211 100%
                        )
                    `,
                    }}
                />

                {/* ============================================
                ONE PERSISTENT THREE.JS SCENE

                Cocoon release
                Handwriting
                Pen docking
                Spectacle suspension
                Final copper identity composition
                ============================================ */}

                <div
                    className="
                    continuous-hero-artifact-scene
                    pointer-events-none
                    absolute inset-0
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

                    <PhysicalArtifactPortal
                        elevated={Boolean(continuation.header)}
                    >
                        <CinematicHandoffScene
                            awakeningProgress={awakening}
                            handoffProgress={handoff}

                            targetX={0.28}
                            targetY={0.38}
                            targetScale={0.78}
                            targetAngle={38}

                            continuation={continuation}

                            preludeProgress={progress}
                        />
                    </PhysicalArtifactPortal>

                </div>


                {/* ============================================
                ORIGINAL ROBOT CHOREOGRAPHY

                Release its renderer once fully dissolved.
                ============================================ */}

                {handoff < 0.48 && (
                    <div
                        className="
                        pointer-events-none
                        absolute inset-0
                        z-[2]
                    "
                        style={{
                            opacity: robotVisibility,

                            visibility:
                                robotVisibility > 0.001
                                    ? 'visible'
                                    : 'hidden',

                            transform: `
                            translate(
                                ${CALIBRATION.robotX
                                * horizontalCalibration
                                + entranceOffset
                                }%,

                                ${CALIBRATION.robotY}%
                            )
                        `,
                        }}
                    >
                        <Robot
                            choreography={
                                getAwakeningPose(
                                    awakening,
                                    CALIBRATION,
                                )
                            }

                            scale={robotScale}

                            animate={false}

                            walk={false}

                            wave={false}

                            blink={false}

                            glance={0}

                            style={{
                                width: '100%',
                                height: '100%',

                                background:
                                    'transparent',
                            }}
                        />
                    </div>
                )}


                {/* ORIGINAL CINEMATIC ILLUMINATION */}

                <div
                    className="
                    pointer-events-none
                    absolute inset-0
                    z-[3]
                "
                >
                    <CinematicIllumination
                        progress={handoff}

                        originX={58}

                        originY={24}
                    />
                </div>

            </div>

            <IntroEntryControls
                progress={p}
                heroVisibility={heroVisibility}
                stageRef={stageRef}
            />
        </>
    );
}