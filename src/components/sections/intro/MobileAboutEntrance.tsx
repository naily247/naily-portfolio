'use client';

import { useRef } from 'react';

import {
    motion,
    useTransform,
} from 'motion/react';

import type { MotionValue } from 'motion/react';

import {
    HeroChainMechanism,
} from '@/components/sections/hero/hero-chain-mechanism';

import {
    getSurfacePose,
} from '@/components/sections/hero/hero-chain-motion';

import {
    MobileAboutAlloyExtraction,
} from '@/components/sections/about/MobileAboutAlloyExtraction';

type Props = {
    progress: MotionValue<number>;
    titleProgress: MotionValue<number>;
    titleReady: boolean;
};

export default function MobileAboutEntrance({
    progress,
    titleProgress,
    titleReady,
}: Props) {
    const aboutRef = useRef<HTMLSpanElement>(null);
    const meRef = useRef<HTMLSpanElement>(null);

    const surfaceClip = useTransform(progress, (p) => {
        const { left, right } = getSurfacePose(p);

        return 'polygon(0% ' + left + '%, 100% ' + right +
            '%, 100% 100%, 0% 100%)';
    });

    const edgeClip = useTransform(progress, (p) => {
        const { left, right } = getSurfacePose(p);

        return 'polygon(0% ' + (left - 0.12) + '%, 100% ' +
            (right - 0.12) + '%, 100% ' + (right + 0.48) +
            '%, 0% ' + (left + 0.48) + '%)';
    });

    const reflectionClip = useTransform(progress, (p) => {
        const { left, right } = getSurfacePose(p);

        return 'polygon(0% ' + (left + 0.48) + '%, 100% ' +
            (right + 0.48) + '%, 100% ' + (right + 6.2) +
            '%, 0% ' + (left + 6.2) + '%)';
    });

    const undersideClip = useTransform(progress, (p) => {
        const { left, right } = getSurfacePose(p);

        return 'polygon(0% ' + (left + 0.48) + '%, 100% ' +
            (right + 0.48) + '%, 100% ' + (right + 1.1) +
            '%, 0% ' + (left + 1.1) + '%)';
    });

    const edgeOpacity = useTransform(
        progress,
        [0, 0.60, 0.64, 0.78, 0.90, 1],
        [0, 0, 1, 0.85, 0, 0],
    );

    const reflectionOpacity = useTransform(
        progress,
        [0, 0.60, 0.69, 0.79, 0.90, 1],
        [0, 0, 0.45, 0.30, 0, 0],
    );

    const darkMetal = useTransform(
        titleProgress,
        [0, 0.19, 0.36, 0.58],
        [1, 1, 0, 0],
    );

    const lightOpacity = useTransform(
        titleProgress,
        [0, 0.19, 0.36, 0.58],
        [0, 0, 1, 1],
    );

    const aboutColor = useTransform(
        titleProgress,
        [0, 0.19, 0.36],
        ['#F6F0E7', '#F6F0E7', '#292321'],
    );

    const meColor = useTransform(
        titleProgress,
        [0, 0.19, 0.36],
        ['#DFC1A7', '#DFC1A7', '#87472E'],
    );

    const aboutY = useTransform(
        titleProgress,
        [0, 0.43, 0.57, 0.58],
        ['0svh', '0svh', '-65svh', '-65svh'],
    );

    const meY = useTransform(
        titleProgress,
        [0, 0.43, 0.57, 0.58],
        ['0svh', '0svh', '65svh', '65svh'],
    );

    const titleOpacity = useTransform(
        titleProgress,
        [0, 0.03, 0.10, 0.43, 0.53, 0.58], [0, 0, 1, 1, 0.85, 0],
    );

    return (
        <div
            className="
                pointer-events-none
                absolute inset-0 z-[50]
                overflow-hidden
                aether-mechanical-boundary
            "
        >
            <motion.div
                className="aether-transition-material"
                style={{ clipPath: surfaceClip }}
            />

            <motion.div
                className="aether-transition-reflection"
                style={{
                    clipPath: reflectionClip,
                    opacity: reflectionOpacity,
                }}
            />

            <motion.div
                className="aether-transition-underside"
                style={{
                    clipPath: undersideClip,
                    opacity: edgeOpacity,
                }}
            />

            <motion.div
                className="aether-transition-edge"
                style={{
                    clipPath: edgeClip,
                    opacity: edgeOpacity,
                }}
            />

            <HeroChainMechanism progress={progress} />

            <motion.div
                className="portfolio-rose-canvas absolute inset-0"
                style={{ opacity: lightOpacity }}
            />

            <motion.div
                className="
                    absolute inset-0 z-10
                    flex items-center justify-center
                "
                style={{
                    opacity: titleOpacity,
                    ...{
                        '--aether-dark-metal': darkMetal,
                    },
                }}
            >
                <div
                    className="
                        flex items-center justify-center
                        gap-[0.3em] whitespace-nowrap
                        font-belyga
                        text-[clamp(2rem,11.5vw,4.2rem)]
                        leading-[1.05]
                        tracking-[-0.035em]
                    "
                >
                    <motion.span
                        ref={aboutRef}
                        style={{
                            y: aboutY,
                            color: aboutColor,
                        }}
                        className="
                            aether-about-entry-title
                            aether-about-entry-espresso
                            block uppercase text-[#F6F0E7]
                        "
                    >
                        ABOUT
                    </motion.span>

                    <motion.span
                        ref={meRef}
                        style={{
                            y: meY,
                            color: meColor,
                        }}
                        className="
                            aether-about-entry-title
                            aether-about-entry-copper
                            block uppercase text-[#DFC1A7]
                        "
                    >
                        ME.
                    </motion.span>
                </div>

                {titleReady && (
                    <MobileAboutAlloyExtraction
                        progress={titleProgress}
                        aboutRef={aboutRef}
                        meRef={meRef}
                        enabled
                    />
                )}
            </motion.div>
        </div>
    );
}
