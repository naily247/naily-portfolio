
'use client';

import { useEffect, useRef, useState } from 'react';

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from 'motion/react';

import type { MotionValue } from 'motion/react';

import {
  Code2,
  Database,
  MousePointer2,
  Sparkles,
  Workflow,
} from 'lucide-react';

import {
  ArcaneToolkitCard,
  type ArcaneCategory,
} from './ArcaneToolkitCard';

import {
  toolkitCategories,
  toolkitCategoryInventory,
} from './toolkit.data';

import { ToolkitToolGlyph } from './ToolkitToolGlyph';

/* ============================================================ */
/* ARCANE TOOLKIT — STABLE CONSTELLATION GATEWAY                 */
/* ============================================================ */
/*
 * The external scroll architecture is unchanged.
 *
 * Crucial layout rule:
 * A hidden measurement copy of the largest technology
 * collection always participates in normal document flow.
 *
 * This reserves the exact amount of space the tools need
 * BEFORE a card is hovered.
 *
 * Actual collections are layered inside that space.
 * Switching or closing cards never changes its height.
 *
 * This prevents the GSAP-pinned Toolkit shell from
 * expanding or collapsing during card interactions.
 */
/* ============================================================ */

type Props = {
  progress?: MotionValue<number>;
};

const ACCENTS = {
  interface: '#C9C2E3',
  application: '#E6B5C6',
  data: '#D8C7A1',
  workflow: '#C9B0F0',
} as const;

const REVEAL_ICONS = {
  interface: MousePointer2,
  application: Code2,
  data: Database,
  workflow: Workflow,
} as const;

const EASE = [0.22, 1, 0.36, 1] as const;

/*
 * Interface currently has the largest inventory.
 * Determine this from the actual data rather than
 * depending on a hardcoded tool count.
 */
const LARGEST_CATEGORY = (
  Object.keys(toolkitCategoryInventory) as ArcaneCategory[]
).reduce((largest, category) =>
  toolkitCategoryInventory[category].length >
  toolkitCategoryInventory[largest].length
    ? category
    : largest,
  'interface' as ArcaneCategory,
);

/* ============================================================ */
/* 01 — AWAKENED REVERSE FACE                                   */
/* ============================================================ */

function AwakenedFace({
  category,
  title,
  reduceMotion,
}: {
  category: ArcaneCategory;
  title: string;
  reduceMotion: boolean;
}) {
  const Icon = REVEAL_ICONS[category];
  const accent = ACCENTS[category];

  return (
    <div
      className="
        relative isolate flex h-full w-full
        flex-col items-center justify-center
        overflow-hidden rounded-[18px]
        border border-[#D8C7A1]/75
        bg-[#21162F]
        px-4 text-center text-[#F1DDE0]
        shadow-[inset_0_0_42px_rgba(216,199,161,0.14),0_0_35px_rgba(90,59,140,0.3)]
      "
    >
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0
          bg-[radial-gradient(ellipse_at_center,rgba(201,194,227,0.22),transparent_65%),linear-gradient(145deg,#573775,#21162F_75%)]
        "
      />

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-[8px]
          rounded-[12px]
          border border-[#D8C7A1]/45
        "
      />

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-[15px]
          rounded-[9px]
          border border-[#C9C2E3]/20
        "
      />

      <motion.div
        aria-hidden="true"
        animate={
          reduceMotion ? undefined : { rotate: 360 }
        }
        transition={{
          duration: 24,
          repeat: Infinity,
          ease: 'linear',
        }}
        className="
          pointer-events-none absolute
          aspect-square h-[65%]
          rounded-full border border-dashed
          border-[#D8C7A1]/30
        "
      />

      <motion.div
        aria-hidden="true"
        animate={
          reduceMotion
            ? undefined
            : {
                scale: [0.9, 1.12, 0.9],
                opacity: [0.22, 0.45, 0.22],
              }
        }
        transition={{
          duration: 4.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{ backgroundColor: accent }}
        className="
          pointer-events-none absolute
          aspect-square h-[45%]
          rounded-full blur-[36px]
        "
      />

      <div
        className="
          relative z-10
          flex flex-col items-center
        "
      >
        <span
          className="
            font-pogonia text-[10px]
            uppercase tracking-[0.17em]
            text-[#D8C7A1]
          "
        >
          The revealed face
        </span>

        <motion.div
          animate={
            reduceMotion
              ? undefined
              : { scale: [1, 1.07, 1] }
          }
          transition={{
            duration: 3.2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="
            my-6 flex h-[76px] w-[76px]
            items-center justify-center
            rounded-full border
            border-[#D8C7A1]/45
            bg-[#5A3B8C]/45
            shadow-[0_0_35px_rgba(216,199,161,0.15)]
          "
        >
          <Icon
            size={34}
            strokeWidth={1.2}
            style={{ color: accent }}
            aria-hidden="true"
          />
        </motion.div>

        <span
          className="
            font-belyga
            text-[clamp(1.25rem,2vw,2rem)]
            leading-[1.1]
          "
        >
          {title}
        </span>

        <span
          className="
            mt-4 font-pogonia
            text-[9px] uppercase
            tracking-[0.15em]
            text-[#D8C7A1]/75
          "
        >
          The tools awaken
        </span>
      </div>
    </div>
  );
}

/* ============================================================ */
/* 02 — SHARED COLLECTION LAYOUT                                */
/* ============================================================ */
/*
 * Both the invisible measurement copy and the actual
 * collection use this exact layout.
 *
 * This is important: if the measured grid and visible
 * grid use different padding or columns, the panel
 * can still become too short.
 */

function CollectionContent({
  category,
  measuring = false,
  reduceMotion,
}: {
  category: ArcaneCategory;
  measuring?: boolean;
  reduceMotion: boolean;
}) {
  const names = toolkitCategoryInventory[category];

  const selected = toolkitCategories.find(
    (item) => item.id === category,
  );

  return (
    <div
      className="
        relative flex w-full
        flex-col justify-center
        px-4 py-8
        sm:px-7 sm:py-9
        lg:px-10 lg:py-10
      "
    >
      {/* Decorative glow, only in visible collections */}

      {!measuring && (
        <motion.div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            left-1/2 top-1/2
            h-[250px] w-[65%]
            -translate-x-1/2 -translate-y-1/2
            rounded-full
            bg-[#C9C2E3]/30
            blur-[80px]
          "
          animate={
            reduceMotion
              ? undefined
              : {
                  opacity: [0.35, 0.65, 0.35],
                  scale: [0.95, 1.05, 0.95],
                }
          }
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}

      {/* Collection heading */}

      <div
        className="
          relative z-10 mb-7
          flex flex-wrap items-center
          justify-center gap-3 text-center
        "
      >
        <Sparkles
          size={16}
          className="text-[#A64C61]"
          aria-hidden="true"
        />

        <span
          className="
            font-pogonia text-[11px]
            uppercase tracking-[0.15em]
            text-[#5A3B8C]
          "
        >
          {selected?.label} / awakened collection
        </span>

        <span
          className="
            rounded-full
            border border-[#5A3B8C]/20
            px-3 py-1
            font-pogonia text-[10px]
            text-[#5A3B8C]
          "
        >
          {names.length} tools
        </span>
      </div>

      {/* Full collection grid */}

      <div
        className="
          relative z-10 mx-auto
          grid w-full max-w-[1120px]
          grid-cols-3
          items-start justify-items-center
          gap-x-2 gap-y-6
          sm:grid-cols-4
          md:grid-cols-6
          lg:grid-cols-8
          lg:gap-x-5
          lg:gap-y-7
        "
      >
        {names.map((name, index) => (
          <motion.div
            key={`${category}-${name}`}
            className="
              relative flex min-w-0
              items-start justify-center
            "
            initial={
              measuring || reduceMotion
                ? false
                : {
                    opacity: 0,
                    y: -22,
                    scale: 0.7,
                    filter: 'blur(4px)',
                  }
            }
            animate={
              measuring
                ? undefined
                : {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    filter: 'blur(0px)',
                  }
            }
            transition={{
              duration: reduceMotion ? 0 : 0.52,
              delay:
                measuring || reduceMotion
                  ? 0
                  : 0.2 + index * 0.035,
              ease: EASE,
            }}
          >
            {measuring ? (
              <ToolkitToolGlyph
                name={name}
                category={category}
                compact
              />
            ) : (
              <motion.div
                animate={
                  reduceMotion
                    ? undefined
                    : { y: [0, -4, 0] }
                }
                transition={{
                  duration:
                    3.2 + (index % 4) * 0.35,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: 0.7 + index * 0.1,
                }}
              >
                <ToolkitToolGlyph
                  name={name}
                  category={category}
                  compact
                />
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================ */
/* 03 — VISIBLE COLLECTION                                      */
/* ============================================================ */

function MagicalToolField({
  category,
  reduceMotion,
}: {
  category: ArcaneCategory;
  reduceMotion: boolean;
}) {
  return (
    <motion.div
      key={category}
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 9 }
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      exit={
        reduceMotion
          ? undefined
          : {
              opacity: 0,
              y: -7,
            }
      }
      transition={{
        duration: reduceMotion ? 0 : 0.36,
        ease: EASE,
      }}
      className="
        absolute inset-0
        flex flex-col justify-center
      "
    >
      <CollectionContent
        category={category}
        reduceMotion={reduceMotion}
      />
    </motion.div>
  );
}

/* ============================================================ */
/* 04 — DORMANT CONSTELLATION PREVIEW                            */
/* ============================================================ */
/*
 * This occupies the already reserved height.
 * It does not create another section or add scroll space.
 */


/* ============================================================
   04 — TOOLKIT EDITORIAL INTRODUCTION

   The resting state of the technology collection.

   - Uses the existing reserved panel height
   - Introduces the four actual Toolkit categories
   - Responsive, readable editorial composition
   - Subtle cursor-responsive studio lighting
   - No additional scroll space
   - No changes to card or collection interactions
   ============================================================ */


/* ============================================================
   04 — THE QUIET SPACE BETWEEN BUILDS

   Resting state of the Toolkit collection panel.

   DESIGN
   - Centered, expressive typography
   - No repeated categories or technology counts
   - Soft dusty-rose / aubergine studio atmosphere
   - Fine, restrained sparkle interactions
   - Pointer-responsive light field

   CRITICAL
   - Absolute positioning preserves measured height
   - No changes to Toolkit card activation
   - No changes to expanded technology collections
   ============================================================ */

const TOOLKIT_LIGHT_POINTS = [
  { x: '12%', y: '24%', size: 3, delay: 0.2 },
  { x: '23%', y: '77%', size: 2, delay: 1.1 },
  { x: '32%', y: '15%', size: 2, delay: 2.4 },
  { x: '67%', y: '20%', size: 3, delay: 0.9 },
  { x: '79%', y: '73%', size: 2, delay: 1.8 },
  { x: '89%', y: '32%', size: 3, delay: 2.8 },
  { x: '54%', y: '84%', size: 2, delay: 1.5 },
] as const;

function DormantConstellation({
  reduceMotion,
}: {
  reduceMotion: boolean;
}) {
  const resetPointer = (
    element: HTMLDivElement,
  ) => {
    element.style.setProperty(
      '--toolkit-x',
      '50%',
    );

    element.style.setProperty(
      '--toolkit-y',
      '50%',
    );

    element.style.setProperty(
      '--toolkit-drift-x',
      '0px',
    );

    element.style.setProperty(
      '--toolkit-drift-y',
      '0px',
    );
  };

  return (
    <motion.div
      key="dormant"
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: 8,
            }
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      exit={{
        opacity: 0,
        y: -7,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.45,
        ease: EASE,
      }}
      onPointerMove={(event) => {
        if (
          reduceMotion ||
          event.pointerType !== 'mouse'
        ) {
          return;
        }

        const element = event.currentTarget;
        const rect =
          element.getBoundingClientRect();

        if (!rect.width || !rect.height) return;

        const x = Math.max(
          0,
          Math.min(
            1,
            (event.clientX - rect.left) /
              rect.width,
          ),
        );

        const y = Math.max(
          0,
          Math.min(
            1,
            (event.clientY - rect.top) /
              rect.height,
          ),
        );

        element.style.setProperty(
          '--toolkit-x',
          `${x * 100}%`,
        );

        element.style.setProperty(
          '--toolkit-y',
          `${y * 100}%`,
        );

        element.style.setProperty(
          '--toolkit-drift-x',
          `${(x - 0.5) * 13}px`,
        );

        element.style.setProperty(
          '--toolkit-drift-y',
          `${(y - 0.5) * 9}px`,
        );
      }}
      onPointerLeave={(event) => {
        resetPointer(event.currentTarget);
      }}
      className="
        group/toolkit-intro
        absolute inset-0
        isolate
        overflow-hidden
        rounded-[inherit]
      "
    >
      {/* ============================================
          PHYSICAL STUDIO LIGHT

          Translucent overlays only.
          Parent Toolkit gradient remains visible.
          ============================================ */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-0
        "
        style={{
          background: `
            radial-gradient(
              ellipse 46% 75% at 5% 50%,
              rgba(184, 116, 98, 0.10),
              transparent 80%
            ),
            radial-gradient(
              ellipse 52% 78% at 95% 52%,
              rgba(90, 59, 140, 0.10),
              transparent 82%
            )
          `,
        }}
      />

      {/* ============================================
          CURSOR-RESPONSIVE ILLUMINATION
          ============================================ */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-0
        "
        style={{
          background: `
            radial-gradient(
              380px circle
              at var(--toolkit-x, 50%)
                 var(--toolkit-y, 50%),
              rgba(255, 246, 246, 0.28),
              rgba(166, 76, 97, 0.07) 42%,
              transparent 76%
            )
          `,
        }}
      />

      {/* ============================================
          FINE LIGHT FILAMENTS

          Deliberately placed towards the edges.
          ============================================ */}

      <motion.div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute left-[6%] top-[24%]
          h-px w-[17%]
          origin-left
          bg-gradient-to-r
          from-[#A64C61]/35
          to-transparent
        "
        animate={
          reduceMotion
            ? undefined
            : {
                opacity: [0.2, 0.75, 0.2],
                scaleX: [0.75, 1, 0.75],
              }
        }
        transition={{
          duration: 7,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      <motion.div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute right-[6%] bottom-[24%]
          h-px w-[17%]
          origin-right
          bg-gradient-to-l
          from-[#5A3B8C]/35
          to-transparent
        "
        animate={
          reduceMotion
            ? undefined
            : {
                opacity: [0.3, 0.7, 0.3],
                scaleX: [0.8, 1, 0.8],
              }
        }
        transition={{
          duration: 8.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* ============================================
          SMALL LIGHT POINTS

          Decorative only, no pointer interception.
          ============================================ */}

      {TOOLKIT_LIGHT_POINTS.map(
        (point, index) => (
          <motion.span
            key={index}
            aria-hidden="true"
            className="
              pointer-events-none
              absolute block rounded-full
            "
            style={{
              left: point.x,
              top: point.y,
              width: point.size,
              height: point.size,
              backgroundColor:
                index % 3 === 0
                  ? '#A64C61'
                  : index % 3 === 1
                    ? '#5A3B8C'
                    : '#B87462',
              boxShadow:
                '0 0 12px rgba(166,76,97,0.3)',
            }}
            animate={
              reduceMotion
                ? { opacity: 0.35 }
                : {
                    opacity: [0.15, 0.6, 0.15],
                    scale: [0.8, 1.3, 0.8],
                  }
            }
            transition={{
              duration: 4.5 + index * 0.35,
              delay: point.delay,
              repeat: reduceMotion
                ? 0
                : Infinity,
              ease: 'easeInOut',
            }}
          />
        ),
      )}

      {/* ============================================
          CENTERED EDITORIAL COMPOSITION

          No duplicate menu.
          No category counts.
          No fake buttons.
          ============================================ */}

      <div
        className="
          relative z-10
          flex h-full w-full
          items-center justify-center
          overflow-y-auto
          px-6 py-7
          text-center
          [scrollbar-width:thin]
          sm:px-10 sm:py-9
        "
      >
        <div
          className="
            mx-auto flex
            max-w-[960px]
            flex-col items-center
          "
          style={{
            transform:
              reduceMotion
                ? undefined
                : `translate(
                    var(--toolkit-drift-x, 0px),
                    var(--toolkit-drift-y, 0px)
                  )`,
            transition:
              'transform 280ms ease-out',
          }}
        >
          {/* Minimal editorial opening */}

          <div
            className="
              mb-5 flex items-center
              justify-center gap-4
            "
          >
            <span
              aria-hidden="true"
              className="
                h-px w-9
                bg-[#A64C61]/50
              "
            />

            <span
              className="
                font-pogonia
                text-[12px]
                tracking-[0.09em]
                text-[#754B69]
              "
            >
              Beyond the surface
            </span>

            <span
              aria-hidden="true"
              className="
                h-px w-9
                bg-[#A64C61]/50
              "
            />
          </div>

          {/* Main statement */}

          <h4
            className="
              font-belyga
              text-[clamp(2.7rem,4.7vw,5.1rem)]
              leading-[0.99]
              tracking-[-0.048em]
              text-[#2B1828]
            "
          >
            <span className="block">
              The tools are only
            </span>

            <span
              className="
                mt-2 block italic
                text-[#874B67]
              "
            >
              part of the story.
            </span>
          </h4>

          {/* Meaningful supporting sentence */}

          <p
            className="
              mt-5 max-w-[640px]
              font-pogonia
              text-[clamp(15px,1.35vw,19px)]
              leading-[1.65]
              text-[#493344]/90
            "
          >
            It&apos;s how they come together
            that makes something work.
          </p>

          {/* Subtle interaction guidance */}

          <div
            className="
              mt-7 flex flex-wrap
              items-center justify-center
              gap-3
            "
          >
            <span
              aria-hidden="true"
              className="
                h-px w-8
                bg-[#A64C61]/55
              "
            />

            <span
              className="
                font-pogonia
                text-[14px]
                text-[#75536E]
              "
            >
              Explore a card to see what
              goes into the build.
            </span>

            <span
              aria-hidden="true"
              className="
                h-px w-8
                bg-[#A64C61]/55
              "
            />
          </div>
        </div>
      </div>

      {/* ============================================
          END — CENTERED TOOLKIT INTRODUCTION
          ============================================ */}
    </motion.div>
  );
}


/* ============================================================ */
/* 05 — COMPLETE GATEWAY                                        */
/* ============================================================ */

export function ArcaneToolkitGateway({
  progress,
}: Props) {
  const reduceMotion = Boolean(useReducedMotion());

  const [hovered, setHovered] =
    useState<ArcaneCategory | null>(null);

  const [locked, setLocked] =
    useState<ArcaneCategory | null>(null);

  const [enableHandoff, setEnableHandoff] =
    useState(false);

  const [landingComplete, setLandingComplete] =
    useState(false);

  const leaveTimer = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  const activeCategory = hovered ?? locked;

  /*
   * Preserve the original handoff semantics.
   */
  const fallbackProgress = useMotionValue(1);
  const currentProgress = progress ?? fallbackProgress;

  const destinationOpacity = useTransform(
    currentProgress,
    [0, 0.91, 0.97, 1],
    [0, 0, 0, 1],
  );

  useEffect(() => {
    const media = window.matchMedia(
      '(min-width: 1280px) and (prefers-reduced-motion: no-preference)',
    );

    const update = () => {
      const enabled =
        Boolean(progress) && media.matches;

      setEnableHandoff(enabled);

      setLandingComplete(
        !enabled ||
          (progress?.get() ?? 1) >= 0.995,
      );
    };

    update();

    media.addEventListener('change', update);

    return () => {
      media.removeEventListener('change', update);
    };
  }, [progress]);

  useEffect(() => {
    return () => {
      if (leaveTimer.current) {
        clearTimeout(leaveTimer.current);
      }
    };
  }, []);

  useMotionValueEvent(
    currentProgress,
    'change',
    (value) => {
      if (!enableHandoff) return;

      const complete = value >= 0.995;

      setLandingComplete((previous) =>
        previous === complete
          ? previous
          : complete,
      );
    },
  );

  const canInteract =
    !enableHandoff || landingComplete;

  useEffect(() => {
    if (canInteract) return;

    setHovered(null);
    setLocked(null);

    if (leaveTimer.current) {
      clearTimeout(leaveTimer.current);
      leaveTimer.current = null;
    }
  }, [canInteract]);

  const cancelLeave = () => {
    if (leaveTimer.current) {
      clearTimeout(leaveTimer.current);
      leaveTimer.current = null;
    }
  };


const activate = (category: ArcaneCategory) => {
  if (!canInteract) return;

  cancelLeave();

  // Hover previews the category immediately.
  setHovered(category);

  // Remember the most recently explored collection.
  // It remains visible while the visitor scrolls
  // down to inspect the technologies.
  setLocked(category);
};


const deactivate = (category: ArcaneCategory) => {
  cancelLeave();

  leaveTimer.current = setTimeout(() => {
    setHovered((previous) =>
      previous === category ? null : previous,
    );

    // Restore the default editorial panel
    // when the pointer is outside the cards.
    setLocked(null);

    leaveTimer.current = null;
  }, 220);
};


  const toggleLocked = (category: ArcaneCategory) => {
    if (!canInteract) return;

    cancelLeave();

    setLocked((previous) =>
      previous === category ? null : category,
    );

    setHovered(category);
  };

  return (
    <section
      aria-label="Explore the four capability layers"
      className="
        relative mx-auto w-[92%]
        max-w-[1500px]
        pb-6 pt-[110px]
        sm:pb-8
        lg:pt-[clamp(150px,17vh,190px)]
      "
    >
      {/* ============================================== */}
      {/* GATEWAY HEADING                                */}
      {/* ============================================== */}

      <div
        className="
          relative z-10 mb-8
          flex flex-wrap items-end
          justify-between gap-4
        "
      >
        <div>
          <p
            className="
              font-pogonia text-[11px]
              uppercase tracking-[0.16em]
              text-[#5A3B8C]
            "
          >
            The four layers
          </p>

          <h3
            className="
              mt-3 font-belyga
              text-[clamp(2.2rem,4vw,4.2rem)]
              leading-[1.07]
              text-[#0E0B1D]
            "
          >
            Pick a card.
          </h3>
        </div>

        <p
          className="
            max-w-[370px]
            font-pogonia text-[14px]
            leading-[1.7]
            text-[#5A3B8C]/80
          "
        >
          Four disciplines. Four hidden collections.
          Turn a card to discover the tools inside.
        </p>
      </div>

      {/* ============================================== */}
      {/* FOUR ORIGINAL MAGIC CARDS                      */}
      {/* ============================================== */}

      <div
        className="
          relative z-20
          grid grid-cols-2 gap-4
          md:grid-cols-4 lg:gap-7
          [perspective:1400px]
        "
      >
        {toolkitCategories.map((category) => {
          const id = category.id as ArcaneCategory;
          const isActive = activeCategory === id;

          const anotherActive =
            activeCategory !== null && !isActive;

          return (
            <button
              key={id}
              type="button"
              data-arcane-destination={id}
              disabled={!canInteract}
              onMouseEnter={() => activate(id)}
              onMouseLeave={() => deactivate(id)}
              onFocus={() => activate(id)}
              onBlur={() => deactivate(id)}
              onClick={() => toggleLocked(id)}
              aria-pressed={locked === id}
              aria-label={`Reveal ${category.label} technologies`}
              className="
                relative block
                aspect-[0.73] w-full
                cursor-pointer
                rounded-[18px]
                outline-none
                [perspective:1200px]
                focus-visible:ring-2
                focus-visible:ring-[#5A3B8C]
                focus-visible:ring-offset-4
                disabled:cursor-default
              "
            >
              {/* Preserve exact vault landing geometry */}

              <motion.div
                style={{
                  opacity: enableHandoff
                    ? destinationOpacity
                    : 1,
                }}
                className="h-full w-full"
              >
                {/* Dim inactive cards */}

                <motion.div
                  className="h-full w-full"
                  animate={{
                    filter: anotherActive
                      ? 'blur(3.5px) brightness(0.8)'
                      : 'blur(0px) brightness(1)',
                    opacity: anotherActive ? 0.48 : 1,
                    scale: anotherActive ? 0.965 : 1,
                  }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.5,
                    ease: EASE,
                  }}
                >
                  {/* Flip only the active card */}

                  <motion.div
                    animate={{
                      rotateY: isActive ? 180 : 0,
                      y:
                        isActive && !reduceMotion
                          ? -26
                          : 0,
                      scale:
                        isActive && !reduceMotion
                          ? 1.045
                          : 1,
                    }}
                    transition={{
                      rotateY: {
                        duration: reduceMotion ? 0 : 0.7,
                        ease: EASE,
                      },
                      y: {
                        type: 'spring',
                        stiffness: 175,
                        damping: 22,
                      },
                      scale: {
                        duration: reduceMotion ? 0 : 0.48,
                        ease: EASE,
                      },
                    }}
                    style={{
                      transformStyle: 'preserve-3d',
                      transformOrigin: 'center center',
                    }}
                    className="relative h-full w-full"
                  >
                    {/* Front engraved face */}

                    <div
                      className="
                        absolute inset-0
                        [backface-visibility:hidden]
                      "
                    >
                      <ArcaneToolkitCard
                        category={id}
                        number={category.number}
                        title={category.label}
                        compact
                      />
                    </div>

                    {/* Awakened back face */}

                    <div
                      className="
                        absolute inset-0
                        [backface-visibility:hidden]
                        [transform:rotateY(180deg)]
                      "
                    >
                      <AwakenedFace
                        category={id}
                        title={category.label}
                        reduceMotion={reduceMotion}
                      />
                    </div>
                  </motion.div>
                </motion.div>
              </motion.div>

              {/* Active card halo */}

              <AnimatePresence>
                {isActive && canInteract && (
                  <motion.span
                    key="active-halo"
                    aria-hidden="true"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.3,
                    }}
                    className="
                      pointer-events-none
                      absolute -inset-[5px]
                      rounded-[22px]
                      border border-[#D8C7A1]/80
                      shadow-[0_0_48px_rgba(90,59,140,0.3)]
                    "
                  />
                )}
              </AnimatePresence>
            </button>
          );
        })}
      </div>

      {/* ============================================== */}
      {/* STABLE TECHNOLOGY CONSTELLATION               */}
      {/* ============================================== */}


<div
  className="
    relative z-10 mt-5
    w-full overflow-hidden
    rounded-[24px]
    border border-[#6C354D]/20
    shadow-[0_18px_48px_rgba(43,24,40,0.075),inset_0_1px_0_rgba(255,241,241,0.24)]
  "
  style={{
    background: `
      radial-gradient(
        ellipse 45% 95% at 0% 50%,
        rgba(184,116,98,0.13),
        transparent 95%
      ),
      radial-gradient(
        ellipse 50% 85% at 100% 70%,
        rgba(90,59,140,0.10),
        transparent 95%
      ),
      linear-gradient(
        110deg,
        rgba(241,221,224,0.16),
        rgba(188,137,149,0.07) 50%,
        rgba(201,194,227,0.10)
      )
    `,
  }}
>

        {/*
         * INVISIBLE REAL-LAYOUT MEASUREMENT
         *
         * This is the critical fix.
         *
         * The largest collection takes up its
         * natural space and sets panel height.
         *
         * It is invisible, noninteractive and
         * hidden from assistive technology.
         *
         * Hovering different cards cannot
         * change this measured height.
         */}
        <div
          aria-hidden="true"
          className="
            invisible pointer-events-none
          "
        >
          <CollectionContent
            category={LARGEST_CATEGORY}
            measuring
            reduceMotion={true}
          />
        </div>

        {/*
         * Visible layers are absolutely positioned
         * within the already measured space.
         *
         * This is safe because the invisible
         * collection provides actual layout height.
         */}
        <AnimatePresence
          initial={false}
          mode="sync"
        >
          {activeCategory && canInteract ? (
            <MagicalToolField
              key={activeCategory}
              category={activeCategory}
              reduceMotion={reduceMotion}
            />
          ) : (
            <DormantConstellation
              key="dormant"
              reduceMotion={reduceMotion}
            />
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
