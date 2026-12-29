'use client';

import {
    motion,
    useTransform,
} from 'motion/react';

import type { MotionValue } from 'motion/react';

import {
    MobileAboutGlassReveal,
} from './MobileAboutGlassReveal';

export default function MobileAboutPortrait({
    progress,
}: {
    progress: MotionValue<number>;
}) {
    const opacity = useTransform(
        progress,
        [0.58, 0.70, 1],
        [0, 1, 1],
    );

    const mask = useTransform(
        progress,
        [0.58, 0.72, 1],
        [
            'inset(100% 0% 0% 0%)',
            'inset(0% 0% 0% 0%)',
            'inset(0% 0% 0% 0%)',
        ],
    );

    const y = useTransform(
        progress,
        [0.58, 0.72, 0.78, 0.90, 1],
        ['12svh', '12svh', '12svh', '0svh', '0svh'],
    );

    const scale = useTransform(
        progress,
        [0.58, 0.72, 0.90, 1],
        [0.92, 0.92, 1, 1],
    );

    const hintOpacity = useTransform(
        progress,
        [0.92, 0.97, 1],
        [0, 1, 1],
    );

    return (
        <motion.div
            className="
                pointer-events-none
                absolute inset-0 z-[60]
            "
            style={{ opacity }}
        >
            <motion.div
                className="
                    absolute inset-x-0 top-[8svh]
                    mx-auto
                    h-[min(65svh,550px)]
                    w-[min(90%,390px)]
                "
                style={{
                    y,
                    scale,
                    clipPath: mask,
                    transformOrigin: 'bottom center',
                }}
            >
                <MobileAboutGlassReveal
                    progress={progress}
                />
            </motion.div>

            <motion.p
                className="
                    absolute inset-x-6 top-[75svh]
                    text-center font-pogonia
                    text-[11px] tracking-[0.04em]
                    text-[#76513E]
                "
                style={{ opacity: hintOpacity }}
            >
                Touch and hold to reveal
            </motion.p>
        </motion.div>
    );
}
