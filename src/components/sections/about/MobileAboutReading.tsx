'use client';

import { useRef } from 'react';

import {
    useMotionValue,
    useScroll,
    useTransform,
} from 'motion/react';

import { AboutContent } from './about-content';
import MobileWork from '../work/MobileWork';
import MobileExperience from '../experience/MobileExperience';
import MobileToolkit from '../toolkit/MobileToolkit';
import MobileContact from '../contact/MobileContact';

import {
    MobileAboutGlassReveal,
} from './MobileAboutGlassReveal';

export default function MobileAboutReading({
    staticPortrait = false,
}: {
    staticPortrait?: boolean;
}) {
    const sectionRef = useRef<HTMLElement>(null);

    const complete = useMotionValue(1);

    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ['start end', 'end end'],
    });

    const progress = useTransform(
        scrollYProgress,
        [0, 1],
        [0.70, 1],
    );

    return (
        <>
        <section
            ref={sectionRef}
            id="mobile-about-content"
            aria-label="About me"
            className={
                'portfolio-rose-canvas relative z-10 px-6 pb-16 sm:px-10 ' +
                (staticPortrait
                    ? 'pt-16'
                    : '-mt-[16svh] pt-4')
            }
        >
            {staticPortrait && (
                <div
                    className="
                        relative mx-auto mb-6
                        h-[min(60svh,480px)]
                        w-full max-w-[390px]
                    "
                >
                    <MobileAboutGlassReveal
                        progress={complete}
                    />
                </div>
            )}

            <div className="mx-auto max-w-[620px]">
                <AboutContent
                    progress={
                        staticPortrait
                            ? complete
                            : progress
                    }
                    animated={!staticPortrait}
                />
            </div>
        </section>
        <MobileWork />
        <MobileExperience />
        <MobileToolkit />
        <MobileContact />
        </>
    );
}
