'use client';

import {
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import dynamic from 'next/dynamic';

import { gsap } from 'gsap';

import { ScrollTrigger } from 'gsap/ScrollTrigger';

import {
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from 'motion/react';

import type { MotionValue } from 'motion/react';

import {
  toolkitCategories,
  toolkitCategoryInventory,
} from './toolkit/toolkit.data';

import type {
  ToolkitCategory,
} from './toolkit/toolkit.types';

import {
  getTechnologyVisual,
} from './toolkit/toolkit.visuals';

gsap.registerPlugin(ScrollTrigger);

const AlloySculpture = dynamic(
  () => import('./toolkit/AlloySculpture'),
  {
    ssr: false,
  },
);

/* ============================================================
   CONFIGURATION
   ============================================================ */

type ToolkitProps = {
  openingProgress?: MotionValue<number>;
};

const CINEMATIC_QUERY =
  '(min-width: 1280px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)';

const COLLECTIONS = [
  {
    start: 0.16,
    end: 0.34,
    color: '#E7D2B2',
    glow: 'rgba(231,210,178,0.14)',
    metalClass: 'alloy-text-champagne',
  },
  {
    start: 0.34,
    end: 0.52,
    color: '#C38A60',
    glow: 'rgba(195,138,96,0.17)',
    metalClass: 'alloy-text-copper',
  },
  {
    start: 0.52,
    end: 0.70,
    color: '#A7ADB5',
    glow: 'rgba(167,173,181,0.13)',
    metalClass: 'alloy-text-titanium',
  },
  {
    start: 0.70,
    end: 0.94,
    color: '#DCA6A9',
    glow: 'rgba(135,60,72,0.23)',
    metalClass: 'alloy-text-rose',
  },
];

const totalTechnologies = Object.values(
  toolkitCategoryInventory,
).reduce(
  (total, items) => total + items.length,
  0,
);

/* ============================================================
   TECHNOLOGY
   ============================================================ */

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
          group-hover:border-[#E7D2B2]/70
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
            group-hover:opacity-100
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
            group-hover:scale-110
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

/* ============================================================
   COLLECTION PANEL
   ============================================================ */

function CollectionPanel({
  category,
  index,
  progress,
  active,
}: {
  category: ToolkitCategory;
  index: number;
  progress: MotionValue<number>;
  active: boolean;
}) {
  const collection = COLLECTIONS[index];

  const { start, end, color } = collection;

  const opacity = useTransform(
    progress,
    [
      start - 0.025,
      start + 0.045,
      end - 0.035,
      end + 0.025,
    ],
    [0, 1, 1, 0],
  );

  const y = useTransform(
    progress,
    [
      start - 0.025,
      start + 0.045,
      end - 0.035,
      end + 0.025,
    ],
    [35, 0, 0, -28],
  );

  const scale = useTransform(
    progress,
    [
      start - 0.025,
      start + 0.045,
      end - 0.035,
      end + 0.025,
    ],
    [0.94, 1, 1, 0.97],
  );

  const count =
    toolkitCategoryInventory[category.id].length;

  return (
    <motion.div
      aria-hidden={!active}
      style={{
        opacity,
        y,
        scale,
        pointerEvents: active ? 'auto' : 'none',
      }}
      className="
        absolute inset-0
        flex flex-col justify-center
        will-change-transform
      "
    >
      <div className="mb-3 flex items-center gap-4">
        <span
          className="
            font-pogonia text-[11px]
            uppercase tracking-[0.20em]
          "
          style={{ color }}
        >
          {category.number} / {count} technologies
        </span>

        <span
          className="
            h-px w-12
            bg-gradient-to-r
            from-[#E7D2B2]/70
            to-transparent
          "
        />
      </div>

<h3
  className="
    font-belyga
    text-[clamp(38px,4.5vw,86px)]
    leading-[0.95]
    tracking-[-0.045em]
    text-[#F6F0E7]
  "
>
  <span className={collection.metalClass}>
    {category.label}
  </span>

</h3>

      <p
        className="
          mt-3 max-w-[590px]
          font-pogonia
          text-[clamp(12px,1vw,17px)]
          leading-[1.55]
          text-[#CDC1B4]
        "
      >
        {category.description}
      </p>

      <div
        className="
          mb-[clamp(16px,3vh,30px)]
          mt-[clamp(14px,2vh,24px)]
          h-px
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              ${color},
              ${color}30 35%,
              transparent
            )
          `,
        }}
      />

      <TechnologyGrid category={category} />
    </motion.div>
  );
}

/* ============================================================
   COLLECTION PROGRESS
   ============================================================ */

function CollectionProgress({
  activeIndex,
  progress,
}: {
  activeIndex: number;
  progress: MotionValue<number>;
}) {
  const scaleX = useTransform(
    progress,
    [0.16, 0.94],
    [0, 1],
  );

  return (
    <div className="relative">
      <div
        className="
          h-px w-full
          bg-[#E7D2B2]/20
        "
      />

      <motion.div
        style={{ scaleX }}
        className="
          absolute left-0 top-0
          h-px w-full origin-left
          bg-gradient-to-r
          from-[#AC6944]
          via-[#E7D2B2]
          to-[#873C48]
        "
      />

      <div
        className="
          mt-4 grid grid-cols-4 gap-5
        "
      >
        {toolkitCategories.map(
          (category, index) => {
            const active =
              activeIndex === index;

            return (
              <div
                key={category.id}
                className="
                  flex items-center gap-3
                  transition-colors
                  duration-500
                "
                style={{
                  color: active
                    ? COLLECTIONS[index].color
                    : '#8F8177',
                }}
              >
                <span
                  className="
                    h-1.5 w-1.5
                    shrink-0 rounded-full
                  "
                  style={{
                    background: 'currentColor',
                    boxShadow: active
                      ? '0 0 11px currentColor'
                      : 'none',
                  }}
                />

                <span
                  className="
                    font-pogonia
                    text-[11px]
                    tracking-[0.06em]
                    xl:text-[13px]
                  "
                >
                  {category.label}
                </span>
              </div>
            );
          },
        )}
      </div>
    </div>
  );
}

/* ============================================================
   MOBILE / REDUCED-MOTION PRESENTATION
   ============================================================ */

function StaticToolkit() {
  return (
    <div
      className="
        relative mx-auto
        max-w-[1440px]
        px-6 py-28
        sm:px-10
        lg:px-16
      "
    >
      <div className="mb-12">
        <span
          className="
            font-pogonia text-xs
            uppercase tracking-[0.2em]
            text-[#C38A60]
          "
        >
          The Toolkit
        </span>

<h2
  className="
    mt-4 font-belyga
    text-[clamp(3.4rem,8vw,7rem)]
    leading-[0.95]
    tracking-[-0.05em]
    text-[#F6F0E7]
  "
>
  <span className="alloy-text-champagne">
    Tools for what
  </span>

  <br />

  <span className="italic alloy-text-copper">
    I build.
  </span>
</h2>

        <p
          className="
            mt-5 font-pogonia
            text-sm text-[#CDC1B4]
          "
        >
          {totalTechnologies} technologies
          across four collections.
        </p>
      </div>

      <div
        className="
          grid gap-8
          lg:grid-cols-2
        "
      >
        {toolkitCategories.map(
          (category, index) => (
            <article
              key={category.id}
              className="
                relative min-w-0
                border-t border-[#E7D2B2]/25
                py-8
              "
            >
              <span
                className="
                  font-pogonia text-xs
                  tracking-[0.18em]
                "
                style={{
                  color: COLLECTIONS[index].color,
                }}
              >
                {category.number}
              </span>

<h3
  className="
    mt-3 font-belyga
    text-[clamp(30px,5vw,48px)]
    leading-none
    text-[#F6F0E7]
  "
>
  <span className={COLLECTIONS[index].metalClass}>
    {category.label}
  </span>
</h3>

              <p
                className="
                  mb-8 mt-4
                  font-pogonia text-sm
                  leading-relaxed
                  text-[#CDC1B4]
                "
              >
                {category.description}
              </p>

              <TechnologyGrid
                category={category}
              />
            </article>
          ),
        )}
      </div>
    </div>
  );
}

/* ============================================================
   MAIN TOOLKIT
   ============================================================ */

export function Toolkit(
  _props: ToolkitProps = {},
) {
  const stageRef = useRef<HTMLDivElement>(null);

  const [cinematic, setCinematic] =
    useState(false);

  const [activeIndex, setActiveIndex] =
    useState(-1);

  const progress = useMotionValue(0);

  const inView = useInView(stageRef, {
    margin: '250px 0px',
  });

  /* Select cinematic or accessible static layout. */

  useLayoutEffect(() => {
    const media = window.matchMedia(
      CINEMATIC_QUERY,
    );

    const update = () => {
      setCinematic(media.matches);
    };

    update();

    media.addEventListener('change', update);

    return () => {
      media.removeEventListener(
        'change',
        update,
      );
    };
  }, []);

  /* One scroll timeline for the entire Toolkit. */

  useLayoutEffect(() => {
    const stage = stageRef.current;

    if (!stage || !cinematic) return;

    const trigger = ScrollTrigger.create({
      trigger: stage,

      start: 'top top',

      end: () =>
        `+=${window.innerHeight * 4.4}`,

      pin: stage,
      pinSpacing: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,

      onUpdate: (self) => {
        progress.set(self.progress);
      },

      onRefresh: (self) => {
        progress.set(self.progress);
      },

      onLeave: () => progress.set(1),

      onLeaveBack: () => progress.set(0),
    });

    progress.set(trigger.progress);

    const refreshFrame =
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });

    return () => {
      cancelAnimationFrame(refreshFrame);
      trigger.kill();
      progress.set(0);
    };
  }, [cinematic, progress]);

  useMotionValueEvent(
    progress,
    'change',
    (value) => {
      const next =
        value < 0.16
          ? -1
          : value < 0.34
            ? 0
            : value < 0.52
              ? 1
              : value < 0.70
                ? 2
                : 3;

      setActiveIndex((previous) =>
        previous === next
          ? previous
          : next,
      );
    },
  );

  /* Intro choreography */

  const introOpacity = useTransform(
    progress,
    [0, 0.095, 0.18],
    [1, 1, 0],
  );

  const introY = useTransform(
    progress,
    [0, 0.12, 0.19],
    [0, 0, -45],
  );

  /* Sculpture moves from the intro composition
     into the anchored collection presentation. */

const sculptureX = useTransform(
  progress,
  [0, 0.10, 0.19],
  ['116%', '116%', '0%'],
);

const sculptureScale = useTransform(
  progress,
  [0, 0.10, 0.19, 0.86, 1],
  [1.04, 1.04, 1, 1, 0.85],
);

const sculptureOpacity = useTransform(
  progress,
  [0, 0.025, 0.86, 1],
  [1, 1, 1, 0],
);

  const bottomOpacity = useTransform(
    progress,
    [0.11, 0.20, 0.90, 1],
    [0, 1, 1, 0],
  );

  const backgroundOpacity = useTransform(
    progress,
    [0, 0.93, 1],
    [1, 1, 0],
  );

  const tone =
    COLLECTIONS[Math.max(0, activeIndex)];

  return (
    <section
      id="toolkit"
      aria-label="Technical Toolkit"
      className="
        relative isolate
        scroll-mt-[94px]
        text-[#F6F0E7]
      "
    >
      <div
        ref={stageRef}
        className={
          cinematic
            ? 'relative h-svh w-full'
            : 'relative w-full bg-[#171311]'
        }
      >
        {!cinematic ? (
          <StaticToolkit />
        ) : (
          <div
            className="
              relative isolate
              h-full w-full
              overflow-hidden
            "
          >
            {/* ============================================
                ALLOY ATMOSPHERE
               ============================================ */}

            <motion.div
              aria-hidden="true"
              style={{
                opacity: backgroundOpacity,
              }}
              className="
                pointer-events-none
                absolute inset-0
              "
            >
              <div
                className="absolute inset-0"
                style={{
                  background: `
                    linear-gradient(
                      120deg,
                      #151312 0%,
                      #292321 38%,
                      #211C1C 70%,
                      #171311 100%
                    )
                  `,
                }}
              />

              <div
                className="
                  absolute inset-0
                  transition-[background]
                  duration-700
                "
                style={{
                  background: `
                    radial-gradient(
                      ellipse at 28% 56%,
                      ${tone.glow},
                      transparent 48%
                    ),
                    radial-gradient(
                      ellipse at 96% 100%,
                      rgba(135,60,72,0.12),
                      transparent 52%
                    )
                  `,
                }}
              />

              {/* Very fine metallic surface grain */}

              <div
                className="
                  absolute inset-0 opacity-[0.13]
                "
                style={{
                  background: `
                    repeating-linear-gradient(
                      105deg,
                      transparent 0px,
                      transparent 4px,
                      rgba(255,255,255,0.055) 5px,
                      transparent 6px
                    )
                  `,
                }}
              />
            </motion.div>

            {/* ============================================
                MAIN STAGE
               ============================================ */}

            <div
              className="
                relative z-10
                mx-auto flex h-full
                max-w-[1840px]
                flex-col
                px-[5.5%]
                pb-[4vh] pt-[112px]
              "
            >
              {/* Top editorial line */}

              <div
                className="
                  flex shrink-0
                  items-center justify-between
                  border-b border-[#E7D2B2]/20
                  pb-4
                "
              >
                <h2
                  className="
                    font-pogonia text-[12px]
                    uppercase tracking-[0.18em]
                    text-[#E7D2B2]
                  "
                >
                  The Toolkit
                </h2>

                <span
                  className="
                    font-pogonia text-[12px]
                    tracking-[0.06em]
                    text-[#CDC1B4]
                  "
                >
                  {totalTechnologies} technologies
                </span>
              </div>

              {/* ==========================================
                  SCULPTURE + COLLECTION
                 ========================================== */}

              <div
                className="
                  relative grid min-h-0 flex-1
                  grid-cols-[44%_56%]
                  gap-4
                "
              >
                {/* Metallic sculpture */}

                <motion.div
                  style={{
                    x: sculptureX,
                    scale: sculptureScale,
                    opacity: sculptureOpacity,
                  }}
                  className="
                    pointer-events-none
                    relative h-full min-w-0
                    will-change-transform
                  "
                >
                  <div
                    aria-hidden="true"
                    className="
                      absolute inset-x-[12%]
                      bottom-[12%]
                      h-[15%]
                    "
                    style={{
                      background: `
                        radial-gradient(
                          ellipse,
                          ${tone.glow},
                          transparent 70%
                        )
                      `,
                      filter: 'blur(14px)',
                    }}
                  />

                  {inView && (
                    <div
                      className="
                        absolute inset-0
                      "
                    >
                      <AlloySculpture
                        progress={progress}
                      />
                    </div>
                  )}
                </motion.div>

                {/* Technology collections */}

                <div
                  className="
                    relative min-h-0 min-w-0
                    pr-[3%]
                  "
                >
                  {toolkitCategories.map(
                    (category, index) => (
                      <CollectionPanel
                        key={category.id}
                        category={category}
                        index={index}
                        progress={progress}
                        active={
                          activeIndex === index
                        }
                      />
                    ),
                  )}
                </div>

                {/* Intro typography */}

                <motion.div
                  aria-hidden="true"
                  style={{
                    opacity: introOpacity,
                    y: introY,
                  }}
                  className="
                    pointer-events-none
                    absolute inset-y-0 left-0
                    z-20
                    flex w-[55%]
                    flex-col justify-center
                  "
                >
                  <h2
  className="
    font-belyga
    text-[clamp(68px,7vw,140px)]
    leading-[0.96]
    tracking-[-0.055em]
    text-[#F6F0E7]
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
                    className="
                      mb-5 mt-8
                      h-px w-[72%]
                      bg-gradient-to-r
                      from-[#E7D2B2]
                      to-transparent
                    "
                  />

                  <p
                    className="
                      max-w-[440px]
                      font-pogonia
                      text-[clamp(15px,1.15vw,19px)]
                      leading-relaxed
                      text-[#CDC1B4]
                    "
                  >
                    The technologies behind
                    the things I create.
                  </p>
                </motion.div>
              </div>

              {/* Collection navigation / scroll progress */}

              <motion.div
                style={{
                  opacity: bottomOpacity,
                }}
                className="shrink-0"
              >
                <CollectionProgress
                  activeIndex={activeIndex}
                  progress={progress}
                />
              </motion.div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}