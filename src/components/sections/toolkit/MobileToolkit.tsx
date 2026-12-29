'use client';

import { useRef, useState } from 'react';
import dynamic from 'next/dynamic';

import {
    motion,
    useInView,
    useMotionValueEvent,
    useReducedMotion,
    useScroll,
    useTransform,
} from 'motion/react';

import {
    toolkitCategories,
    toolkitCategoryInventory,
} from './toolkit.data';

import type {
    ToolkitCategory,
} from './toolkit.types';

import {
    getTechnologyVisual,
} from './toolkit.visuals';

import archiveStyles from '../credentials/CredentialArchive.module.css';

const AlloySculpture = dynamic(
    () => import('./AlloySculpture'),
    { ssr: false },
);

const COLLECTIONS = [
    {
        color: '#E7D2B2',
        glow: 'rgba(231,210,178,0.14)',
        metalClass: 'alloy-text-champagne',
    },
    {
        color: '#C38A60',
        glow: 'rgba(195,138,96,0.17)',
        metalClass: 'alloy-text-copper',
    },
    {
        color: '#A7ADB5',
        glow: 'rgba(167,173,181,0.13)',
        metalClass: 'alloy-text-titanium',
    },
    {
        color: '#DCA6A9',
        glow: 'rgba(135,60,72,0.23)',
        metalClass: 'alloy-text-rose',
    },
] as const;

const totalTechnologies = Object.values(
    toolkitCategoryInventory,
).reduce(
    (total, items) => total + items.length,
    0,
);

// Original metallic technology components.

function Technology({
  name,
}: {
  name: string;
}) {
  const visual = getTechnologyVisual(name);

  const Icon = visual.icon;

  return (
    <div
      title={name}
      className="
        group relative
        flex min-w-0 flex-col
        items-center justify-start
        gap-2
      "
    >
      <div
        className="
          relative isolate
          flex h-[clamp(44px,7vh,68px)]
          w-[clamp(44px,7vh,68px)]
          items-center justify-center
          overflow-hidden rounded-[16px]
          border border-[#E7D2B2]/20

          transition-all duration-500

          group-hover:-translate-y-1
          group-hover:border-[#E7D2B2]/70 group-active:border-[#E7D2B2]/70
        "
        style={{
          background: `
            linear-gradient(
              145deg,
              #514641 0%,
              #302A29 34%,
              #201D1D 72%,
              #38302E 100%
            )
          `,
          boxShadow: `
            inset 0 1px 1px
              rgba(246,240,231,0.18),
            inset 0 -3px 8px
              rgba(0,0,0,0.28),
            0 7px 16px
              rgba(0,0,0,0.20)
          `,
        }}
      >
        {/* Brushed metallic texture */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0 opacity-[0.14]
          "
          style={{
            background: `
              repeating-linear-gradient(
                0deg,
                transparent 0px,
                transparent 2px,
                rgba(255,255,255,0.15) 3px,
                transparent 4px
              )
            `,
          }}
        />

        {/* Reflected light on hover */}

        <div
          aria-hidden="true"
          className="
            absolute inset-0
            opacity-0
            transition-opacity duration-500
            group-hover:opacity-100 group-active:opacity-100
          "
          style={{
            background: `
              radial-gradient(
                ellipse at 25% 10%,
                ${visual.softColor},
                transparent 85%
              )
            `,
            boxShadow: `
              inset 0 0 18px
              ${visual.softColor}
            `,
          }}
        />

        <Icon
          className="
            relative z-10
            h-[clamp(22px,3.8vh,34px)]
            w-[clamp(22px,3.8vh,34px)]
            transition-transform
            duration-500
            group-hover:scale-110 group-active:scale-110
          "
          style={{
            color: visual.color,
          }}
        />
      </div>

      <span
        className="
          max-w-full
          text-center font-pogonia
          text-[11px] leading-[1.3]
          text-[#EBE1D3]
          xl:text-[12px]
        "
      >
        {name}
      </span>
    </div>
  );
}

/* ============================================================
   TECHNOLOGY GRID
   ============================================================ */

function TechnologyGrid({
  category,
}: {
  category: ToolkitCategory;
}) {
  const technologies =
    toolkitCategoryInventory[category.id];

  return (
    <div
      className="
        grid grid-cols-3
        gap-x-3 gap-y-5
        sm:grid-cols-4
        lg:grid-cols-5
        xl:gap-y-[clamp(12px,2vh,23px)]
      "
    >
      {technologies.map((technology) => (
        <Technology
          key={technology}
          name={technology}
        />
      ))}
    </div>
  );
}

export default function MobileToolkit() {
    const sectionRef = useRef<HTMLElement>(null);
    const interfaceRef = useRef<HTMLElement>(null);
    const applicationRef = useRef<HTMLElement>(null);
    const dataRef = useRef<HTMLElement>(null);
    const workflowRef = useRef<HTMLElement>(null);

    const categoryRefs = [
        interfaceRef,
        applicationRef,
        dataRef,
        workflowRef,
    ];

    const reducedMotion = Boolean(useReducedMotion());

    const inView = useInView(sectionRef, {
        margin: '450px 0px',
    });

    const [activeIndex, setActiveIndex] = useState(-1);

    const { scrollYProgress: interfaceEntrance } = useScroll({
        target: interfaceRef,
        offset: ['start 76%', 'start 43%'],
    });

    const { scrollYProgress: applicationEntrance } = useScroll({
        target: applicationRef,
        offset: ['start 76%', 'start 43%'],
    });

    const { scrollYProgress: dataEntrance } = useScroll({
        target: dataRef,
        offset: ['start 76%', 'start 43%'],
    });

    const { scrollYProgress: workflowEntrance } = useScroll({
        target: workflowRef,
        offset: ['start 76%', 'start 43%'],
    });

    const { scrollYProgress: departure } = useScroll({
        target: sectionRef,
        offset: ['end 76%', 'end 39%'],
    });

    // Preserve the original sculpture choreography.
    // Each completed formation remains visible while
    // its corresponding technologies are being read.

    const interfacePhase = useTransform(
        interfaceEntrance,
        [0, 0.22, 1],
        [0, 0.075, 0.19],
    );

    const applicationPhase = useTransform(
        applicationEntrance,
        [0, 0.22, 1],
        [0, 0.11, 0.21],
    );

    const dataPhase = useTransform(
        dataEntrance,
        [0, 0.22, 1],
        [0, 0.08, 0.18],
    );

    const workflowPhase = useTransform(
        workflowEntrance,
        [0, 0.22, 1],
        [0, 0.08, 0.18],
    );

    const departurePhase = useTransform(
        departure,
        [0, 0.20, 1],
        [0, 0.10, 0.24],
    );

    const progress = useTransform(() =>
        Math.min(
            1,
            interfacePhase.get() +
            applicationPhase.get() +
            dataPhase.get() +
            workflowPhase.get() +
            departurePhase.get(),
        ),
    );

    const sculptureOpacity = useTransform(
        departure,
        [0, 0.70, 1],
        [1, 0.85, 0],
    );

    const railProgress = useTransform(
        progress,
        [0, 0.76],
        [0, 1],
    );

    useMotionValueEvent(
        progress,
        'change',
        (value) => {
            const next =
                value < 0.16 ? -1 :
                value < 0.34 ? 0 :
                value < 0.52 ? 1 :
                value < 0.70 ? 2 : 3;

            setActiveIndex((previous) =>
                previous === next
                    ? previous
                    : next,
            );
        },
    );

    return (
        <section
            ref={sectionRef}
            id="toolkit"
            aria-label="Technical Toolkit"
            className="
                relative z-0 grid min-w-0 grid-cols-1
                overflow-x-clip bg-[#171311]
                text-[#F6F0E7]
            "
        >

            {/* Continuous dark alloy atmosphere */}

            <div
                aria-hidden="true"
                className="pointer-events-none relative min-w-0"
                style={{ gridArea: '1 / 1' }}
            >
                <div className="sticky top-0 h-svh overflow-hidden">
                    <div className={archiveStyles.surface} />
                </div>
            </div>

            <div
                className="relative z-10 min-w-0"
                style={{ gridArea: '1 / 1' }}
            >

                {/* Single persistent mobile sculpture */}

                <div
                    className={
                        reducedMotion
                            ? 'relative isolate px-6 pt-6'
                            : 'sticky top-0 z-20 isolate px-6 pb-3 pt-5'
                    }
                    style={{
                        background: 'linear-gradient(120deg,#151312 0%,#292321 38%,#211c1c 70%,#171311 100%)',
                    }}
                >
                    {!reducedMotion && COLLECTIONS.map(
                        (tone, index) => (
                            <div
                                key={tone.color}
                                aria-hidden="true"
                                className="
                                    pointer-events-none
                                    absolute inset-0 -z-10
                                    transition-opacity duration-500
                                "
                                style={{
                                    background:
                                        'radial-gradient(ellipse at 30% 55%, ' +
                                        tone.glow +
                                        ', transparent 75%)',

                                    opacity:
                                        index === Math.max(0, activeIndex)
                                            ? 1
                                            : 0,
                                }}
                            />
                        ),
                    )}

                    <div
                        className="
                            flex flex-wrap items-center gap-3
                            border-b border-[#E7D2B2]/20
                            pb-3 font-pogonia text-[10px]
                        "
                    >
                        <span className="uppercase tracking-[0.17em] text-[#E7D2B2]">
                            The Toolkit
                        </span>

                        <span className="text-[#CDC1B4]">
                            {totalTechnologies} technologies
                        </span>
                    </div>

                    {!reducedMotion && (
                        <>
                            <motion.div
                                className="
                                    pointer-events-none relative
                                    mx-auto
                                    h-[clamp(135px,26svh,250px)]
                                    w-full max-w-[540px]
                                "
                                style={{
                                    opacity: sculptureOpacity,
                                }}
                            >
                                {inView && (
                                    <AlloySculpture
                                        progress={progress}
                                    />
                                )}
                            </motion.div>

                            <div
                                aria-hidden="true"
                                className="relative h-px bg-[#E7D2B2]/20"
                            >
                                <motion.div
                                    className="
                                        absolute inset-0
                                        origin-left bg-gradient-to-r
                                        from-[#AC6944]
                                        via-[#E7D2B2]
                                        to-[#873C48]
                                    "
                                    style={{
                                        scaleX: railProgress,
                                    }}
                                />
                            </div>

                            <div className="mt-3 grid grid-cols-4 gap-2">
                                {toolkitCategories.map(
                                    (category, index) => (
                                        <div
                                            key={category.id}
                                            className="
                                                flex min-w-0
                                                items-center gap-1.5
                                                font-pogonia text-[9px]
                                                leading-tight
                                                transition-colors
                                            "
                                            style={{
                                                color:
                                                    activeIndex === index
                                                        ? COLLECTIONS[index].color
                                                        : '#A99A8D',
                                            }}
                                        >
                                            <span
                                                aria-hidden="true"
                                                className="size-1.5 shrink-0 rounded-full"
                                                style={{
                                                    background: 'currentColor',

                                                    boxShadow:
                                                        activeIndex === index
                                                            ? '0 0 8px currentColor'
                                                            : 'none',
                                                }}
                                            />

                                            {category.shortLabel}
                                        </div>
                                    ),
                                )}
                            </div>
                        </>
                    )}
                </div>

                {/* Original introductory typography */}

                <header
                    className={
                        'mx-auto flex max-w-[620px] flex-col justify-center px-6 ' +
                        (
                            reducedMotion
                                ? 'py-10'
                                : 'min-h-[44svh] py-8'
                        )
                    }
                >
                    <h2
                        className="
                            font-belyga
                            text-[clamp(3rem,12vw,5rem)]
                            leading-[0.98]
                            tracking-[-0.045em]
                        "
                    >
                        <span className="alloy-text-champagne">
                            Tools for
                        </span>

                        <br />

                        <span className="italic alloy-text-copper">
                            what I build.
                        </span>
                    </h2>

                    <div
                        aria-hidden="true"
                        className="
                            mb-4 mt-6 h-px w-[72%]
                            bg-gradient-to-r
                            from-[#E7D2B2]
                            to-transparent
                        "
                    />

                    <p className="font-pogonia text-[14px] leading-relaxed text-[#CDC1B4]">
                        The technologies behind the things I create.
                    </p>
                </header>

                {/* Original technology collections */}

                <div className="mx-auto max-w-[620px] px-6 pb-12">

                    {toolkitCategories.map(
                        (category, index) => {
                            const tone = COLLECTIONS[index];

                            return (
                                <article
                                    key={category.id}
                                    ref={categoryRefs[index]}
                                    className="
                                        min-w-0
                                        border-t border-[#E7D2B2]/20
                                        pb-10 pt-7
                                    "
                                >
                                    <div
                                        className="
                                            flex items-center gap-3
                                            font-pogonia text-[10px]
                                            uppercase tracking-[0.14em]
                                        "
                                        style={{
                                            color: tone.color,
                                        }}
                                    >
                                        {category.number} / {' '}
                                        {toolkitCategoryInventory[category.id].length} technologies
                                    </div>

                                    <h3
                                        className={
                                            'mt-3 font-belyga text-[clamp(2.4rem,10vw,4rem)] leading-none tracking-[-0.035em] ' +
                                            tone.metalClass
                                        }
                                    >
                                        {category.label}
                                    </h3>

                                    <p className="mt-4 font-pogonia text-[13px] leading-relaxed text-[#CDC1B4]">
                                        {category.description}
                                    </p>

                                    <div
                                        aria-hidden="true"
                                        className="mb-7 mt-5 h-px"
                                        style={{
                                            background:
                                                'linear-gradient(90deg,' +
                                                tone.color +
                                                ',transparent 90%)',
                                        }}
                                    />

                                    <TechnologyGrid
                                        category={category}
                                    />
                                </article>
                            );
                        },
                    )}

                </div>
            </div>
        </section>
    );
}
