'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

import {
    motion,
    useReducedMotion,
    useScroll,
    useTransform,
} from 'motion/react';

import {
    featuredProjects,
    type Project,
} from '@/data/projects';

import {
    ProjectArtwork,
    ProjectDetails,
} from './ProjectPresentation';

import { ProjectCompanion } from './ProjectCompanion';
import { getProjectAccent } from './project-alloy.data';
import { MoreProjects } from '../more-projects';

import styles from './ProjectAlloy.module.css';

const MobileWorkBorder = dynamic(
    () => import('./MobileWorkBorder'),
    { ssr: false },
);

const FRAME_COLORS = [
    '#AC6944',
    '#A7ADB5',
    '#873C48',
];

const FRAME_STYLE = {
    zIndex: 5,
    pointerEvents: 'none',
} as const;

function MobileProjectCard({
    project,
    index,
    count,
    animated,
}: {
    project: Project;
    index: number;
    count: number;
    animated: boolean;
}) {
    const ref = useRef<HTMLElement>(null);

    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ['start end', 'start 30%'],
    });

    const scale = useTransform(
        scrollYProgress,
        [0, 1],
        [0.90, 1],
    );

    const rotateY = useTransform(
        scrollYProgress,
        [0, 1],
        [16, 0],
    );

    const y = useTransform(
        scrollYProgress,
        [0, 1],
        [14, 0],
    );

    return (
        <article
            ref={ref}
            data-mobile-project={index}
            className="
                relative min-w-0
                rounded-[24px]
                border border-[#D4C4B2]/20
                bg-[linear-gradient(135deg,#292421,#1C1917)]
                p-5
            "
            style={{
                gridColumn: 1,
                gridRow: index + 1,
            }}
        >
            <div
                className="
                    flex items-center justify-between
                    gap-3 font-pogonia
                    text-[10px] uppercase
                    tracking-[0.12em]
                    text-[#CDC1B4]
                "
            >
                <span className="flex items-center gap-2">
                    <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rotate-45"
                        style={{
                            backgroundColor:
                                getProjectAccent(project),
                        }}
                    />
                    Selected projects
                </span>

                <span className="tabular-nums">
                    {String(index + 1).padStart(2, '0')}
                    {' / '}
                    {String(count).padStart(2, '0')}
                </span>
            </div>

            <div
                className="
                    my-2 h-[min(66vw,270px)]
                    [perspective:850px]
                "
            >
                <motion.div
                    className="h-full w-full"
                    style={
                        animated
                            ? { scale, rotateY, y }
                            : undefined
                    }
                >
                    <ProjectArtwork project={project} />
                </motion.div>
            </div>

            <ProjectDetails project={project} />
        </article>
    );
}

export default function MobileWork() {
    const sectionRef = useRef<HTMLElement>(null);
    const gridRef = useRef<HTMLDivElement>(null);

    const reducedMotion = useReducedMotion();

    const [activeIndex, setActiveIndex] = useState(0);

    const { scrollYProgress: entrance } = useScroll({
        target: gridRef,
        offset: ['start end', 'start start'],
    });

    const { scrollYProgress: departure } = useScroll({
        target: sectionRef,
        offset: ['end end', 'end 15%'],
    });

    const entranceOpacity = useTransform(
        entrance,
        [0, 0.15, 0.40, 0.75, 1],
        [0, 0, 0.25, 0.85, 1],
    );

    const departureOpacity = useTransform(
        departure,
        [0, 0.15, 0.55, 1],
        [1, 1, 0.45, 0],
    );

    const darkness = useTransform(() =>
        Math.min(
            entranceOpacity.get(),
            departureOpacity.get(),
        ),
    );

    const darkVisibility = useTransform(
        darkness,
        (value) =>
            value > 0
                ? 'visible' as const
                : 'hidden' as const,
    );

    const titleColor = useTransform(
        darkness,
        [0, 0.46, 0.54, 1],
        [
            '#292321',
            '#292321',
            '#F6F0E7',
            '#F6F0E7',
        ],
    );

    useEffect(() => {
        const grid = gridRef.current;

        if (!grid || reducedMotion) return;

        const cards = Array.from(
            grid.querySelectorAll<HTMLElement>(
                '[data-mobile-project]',
            ),
        );

        const ratios = new Map<Element, number>();

        // Single persistent shader frame.

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    ratios.set(
                        entry.target,
                        entry.intersectionRatio,
                    );
                });

                let best = -1;
                let ratio = 0;

                cards.forEach((card, index) => {
                    const visible = ratios.get(card) ?? 0;

                    if (visible > ratio) {
                        ratio = visible;
                        best = index;
                    }
                });

                if (best >= 0) {
                    setActiveIndex(best);
                }
            },
            {
                threshold: [
                    0,
                    0.1,
                    0.25,
                    0.4,
                    0.6,
                    0.8,
                    1,
                ],
            },
        );

        cards.forEach((card) => observer.observe(card));

        return () => observer.disconnect();
    }, [reducedMotion]);

    return (
        <section
            ref={sectionRef}
            id="work"
            aria-labelledby="mobile-work-heading"
            className="
                relative z-10 min-w-0
                overflow-x-clip
                portfolio-rose-canvas
            "
        >
            {/* Light-to-dark editorial entrance */}

            <motion.div
                aria-hidden="true"
                className="
                    pointer-events-none
                    fixed inset-0 z-[1]
                "
                style={{
                    opacity: reducedMotion ? 0 : darkness,
                    visibility: reducedMotion
                        ? 'hidden'
                        : darkVisibility,
                    background:
                        'radial-gradient(ellipse at 78% 85%, rgba(88,38,48,0.17), transparent 58%), radial-gradient(ellipse at 8% 15%, rgba(83,84,89,0.12), transparent 55%), linear-gradient(135deg,#171311,#222123 60%,#211817)',
                }}
            />

            <div
                className="
                    relative z-[2] flex min-h-[58svh]
                    items-center justify-center
                    px-6 py-16
                "
                style={{
                    backgroundColor: reducedMotion
                        ? '#201B19'
                        : undefined,
                }}
            >

                <motion.h2
                    id="mobile-work-heading"
                    className="
                        text-center font-belyga
                        text-[clamp(2.5rem,10vw,4.5rem)]
                        leading-[1.08]
                        tracking-[-0.045em]
                    "
                    style={{
                        color: reducedMotion
                            ? '#F6F0E7'
                            : titleColor,
                    }}
                >
                    <span className={styles.entranceTitanium}>
                        A few things I&apos;ve
                    </span>

                    {' '}

                    <span className={styles.entranceEnding}>
                        <span
                            className={
                                styles.entranceCopper + ' italic'
                            }
                        >
                            engineered
                        </span>

                        <ProjectCompanion
                            className={styles.entranceCompanion}
                        />
                    </span>
                </motion.h2>
            </div>

            {/* Mobile project exhibition */}

            <div
                className="
                    relative z-[2]
                    pt-8 pb-8 text-[#F6F0E7]
                "
                style={{
                    backgroundColor: reducedMotion
                        ? '#201B19'
                        : undefined,
                }}
            >
                <div
                    ref={gridRef}
                    className="
                        relative isolate mx-auto
                        grid max-w-[620px]
                        grid-cols-1 gap-y-10 px-5
                    "
                >
                    {featuredProjects.map((project, index) => (
                        <MobileProjectCard
                            key={project.slug}
                            project={project}
                            index={index}
                            count={featuredProjects.length}
                            animated={!reducedMotion}
                        />
                    ))}

                    {!reducedMotion &&
                        featuredProjects.length > 0 && (
                        <div
                            aria-hidden="true"
                            className="
                                pointer-events-none
                                relative z-20 min-h-0
                                rounded-[24px]
                            "
                            style={{
                                gridColumn: 1,
                                gridRow: activeIndex + 1,
                            }}
                        >
                            <MobileWorkBorder
                                colors={FRAME_COLORS}
                                colorBack="rgba(0,0,0,0)"
                                thickness={5}
                                radius={35}
                                softness={75}
                                intensity={50}
                                bloom={60}
                                spread={16}
                                speed={0.7}
                                spotSize={70}
                                style={FRAME_STYLE}
                            />
                        </div>
                    )}
                </div>

                <MoreProjects />
            </div>
        </section>
    );
}
