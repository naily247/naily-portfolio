
'use client';

import Image from 'next/image';


import {
  GraduationCapIcon,
  CodeBlockIcon,
  RocketLaunchIcon,
} from '@phosphor-icons/react';


import {
  motion,
  useSpring,
  useTransform,
} from 'motion/react';

import type { MotionValue } from 'motion/react';

// ============================================================
// TYPES
// ============================================================

type HeroScrollPortraitStoryProps = {
  progress: MotionValue<number>;
};

type GreetingIndex = 0 | 1 | 2;
type CardIndex = 0 | 1 | 2;

// ============================================================
// DESIGN SYSTEM
// ============================================================

const COLORS = {
  midnight: '#0E0B1D',
  orchid: '#5A3B8C',
  rose: '#A64C61',
  lilac: '#C9C2E3',
  ivory: '#F1DDE0',
} as const;

// ============================================================
// APPROVED GREETINGS
// ============================================================

const GREETINGS = [
  {
    title: 'Oh, hello! Fancy finding you here.',
  },
] as const;

// ============================================================
// PERSONAL TAROT CARD CONTENT
// ============================================================

const CARDS = [
  {
    number: '01',
    eyebrow: 'THE JOURNEY',
    title: 'Software Engineering',
    description: 'BSc (Hons) IT · SLIIT',
    Icon: GraduationCapIcon,

    surface:
      'linear-gradient(150deg, #FAF7FF 0%, #EAE1F5 100%)',

    accent: COLORS.orchid,
  },
  {
    number: '02',
    eyebrow: 'RIGHT NOW',
    title: 'SE Intern',
    description: 'Source Code Limited',
    Icon: CodeBlockIcon,

    surface:
      'linear-gradient(150deg, #FFF9FA 0%, #F1DDE6 100%)',

    accent: COLORS.rose,
  },
  {
    number: '03',
    eyebrow: 'NEXT CHAPTER',
    title: 'Class of 2028',
    description: 'Expected graduation',
    Icon: RocketLaunchIcon,

    surface:
      'linear-gradient(150deg, #F9F7FF 0%, #DDD5F0 100%)',

    accent: COLORS.orchid,
  },
] as const;

// ============================================================
// REUSABLE SCROLL TRANSFORM
// ============================================================

function scrollValue(
  progress: MotionValue<number>,
  input: number[],
  output: number[],
): MotionValue<number> {
  return useTransform(progress, input, output);
}



  // ============================================================
  // CHAPTER 01 — REFINED EDITORIAL GREETING TRANSITIONS
  // ============================================================


function ScrollGreeting({
  progress,
}: {
  progress: MotionValue<number>;
}) {
  const greeting = GREETINGS[0];

  // Preserve the existing scroll exit timing.
  const opacity = scrollValue(
    progress,
    [0, 0.26, 0.33, 1],
    [1, 1, 0, 0],
  );

  const y = scrollValue(
    progress,
    [0, 0.26, 0.33, 1],
    [0, 0, -12, -12],
  );

  const greetingClass = `
    font-belyga
    text-[clamp(1.85rem,2.55vw,2.65rem)]
    font-normal
    leading-[1.15]
    tracking-[-0.045em]
    text-[#5A3B8C]
  `;

  return (
    <motion.div
      aria-hidden="true"
      className="
        pointer-events-none
        absolute
        inset-x-0
        top-0
        mt-[58px]
      "
      style={{ opacity, y }}
    >
      <h2
        className={`${greetingClass} whitespace-nowrap`}
      >
        {greeting.title}
      </h2>
    </motion.div>
  );
}


 // ============================================================
 // FOUR-STATE LEFT-SIDE INTRODUCTION
 // ============================================================

  // ============================================================
  // HERO INTRO STORY — GREETING TO TAROT HANDOFF
  // ============================================================

export function HeroScrollIntroStory({
  progress,
}: {
  progress: MotionValue<number>;
}) {
  const smoothProgress = useSpring(progress, {
    stiffness: 180,
    damping: 36,
    mass: 0.3,
  });

  // ============================================================
  // FINAL INVITATION — EDITORIAL SCROLL SEQUENCE
  // ============================================================

  // 01 — "Still here?" arrives with the open-palms portrait.

  const titleOpacity = scrollValue(
    smoothProgress,
    [0, 0.635, 0.70, 1],
    [0, 0, 1, 1],
  );

  const titleY = scrollValue(
    smoothProgress,
    [0, 0.635, 0.70, 1],
    [26, 26, 0, 0],
  );

  const titleClip = useTransform(
    smoothProgress,
    [0, 0.635, 0.71, 1],
    [
      'inset(0 100% 0 0)',
      'inset(0 100% 0 0)',
      'inset(0 0% 0 0)',
      'inset(0 0% 0 0)',
    ],
  );

  // 02 — The invitation follows.

  const invitationOpacity = scrollValue(
    smoothProgress,
    [0, 0.69, 0.755, 1],
    [0, 0, 1, 1],
  );

  const invitationY = scrollValue(
    smoothProgress,
    [0, 0.69, 0.755, 1],
    [22, 22, 0, 0],
  );

  // 03 — Main statement reveals in two connected parts.

  const statementOpacity = scrollValue(
    smoothProgress,
    [0, 0.735, 0.795, 1],
    [0, 0, 1, 1],
  );

  const statementY = scrollValue(
    smoothProgress,
    [0, 0.735, 0.795, 1],
    [25, 25, 0, 0],
  );

  const statementClip = useTransform(
    smoothProgress,
    [0, 0.735, 0.83, 1],
    [
      'inset(0 100% 0 0)',
      'inset(0 100% 0 0)',
      'inset(0 0% 0 0)',
      'inset(0 0% 0 0)',
    ],
  );

  const emphasisOpacity = scrollValue(
    smoothProgress,
    [0, 0.79, 0.855, 1],
    [0, 0, 1, 1],
  );

  const emphasisY = scrollValue(
    smoothProgress,
    [0, 0.79, 0.855, 1],
    [14, 14, 0, 0],
  );

  // 04 — Final accent draws beneath the statement.

  const accentScale = scrollValue(
    smoothProgress,
    [0, 0.825, 0.90, 1],
    [0, 0, 1, 1],
  );

  return (
    <div
      className="
        pointer-events-none
        relative
        w-full
        max-w-[42rem]
        min-h-[245px]
        sm:min-h-[265px]
      "
      aria-label="Scroll-driven introduction"
    >
      {/* ====================================================== */}
      {/* OPENING GREETING — PRESERVED                            */}
      {/* ====================================================== */}

      <div
        className="
          pointer-events-none
          absolute
          inset-x-0
          top-0
          h-[165px]
          sm:h-[180px]
        "
      >
        <ScrollGreeting progress={smoothProgress} />
      </div>

      {/* ====================================================== */}
      {/* FINAL INVITATION — NO ARROW OR EXTRA HEADING             */}
      {/* ====================================================== */}

      <div
        className="
          pointer-events-none
          absolute
          inset-x-0
          top-0
          w-full
          max-w-[650px]
          lg:-translate-y-[130px]
        "
      >
        {/* 01 — OPENING QUESTION */}

        <motion.div
          className="relative w-fit"
          style={{
            opacity: titleOpacity,
            y: titleY,
            clipPath: titleClip,
          }}
        >
          <h2
            className="
              whitespace-nowrap
              font-belyga
              text-[clamp(3.4rem,4.8vw,5.1rem)]
              font-normal
              leading-[1]
              tracking-[-0.055em]
              text-[#2F2930]
            "
          >
            Still here?
          </h2>
        </motion.div>

        {/* 02 — SCROLL INVITATION */}

        <motion.div
          className="mt-5"
          style={{
            opacity: invitationOpacity,
            y: invitationY,
          }}
        >
          <p
            className="
              font-pogonia
              text-[clamp(16px,1.35vw,20px)]
              font-medium
              tracking-[-0.015em]
              text-[#763228]
            "
          >
            Go on, scroll a little.
          </p>
        </motion.div>

        {/* 03 — THE MAIN STATEMENT */}

        <div className="relative mt-3">
          <motion.div
            style={{
              opacity: statementOpacity,
              y: statementY,
              clipPath: statementClip,
            }}
          >
            <p
              className="
                font-belyga
                text-[clamp(2rem,2.9vw,3.15rem)]
                font-normal
                leading-[1.14]
                tracking-[-0.045em]
                text-[#2F2930]
              "
            >
              I didn&apos;t build all this
            </p>
          </motion.div>

          <motion.div
            className="mt-1"
            style={{
              opacity: emphasisOpacity,
              y: emphasisY,
            }}
          >
            <p
              className="
                font-belyga
                text-[clamp(2rem,2.9vw,3.15rem)]
                font-normal
                leading-[1.14]
                tracking-[-0.045em]
                text-[#BC556F]
              "
            >
              for you to stop at hello.
            </p>
          </motion.div>

          {/* DRAWN ACCENT — FOLLOWS THE WORD REVEAL */}

          <motion.div
            aria-hidden="true"
            className="
              mt-4
              h-[2px]
              w-[220px]
              origin-left
              rounded-full
            "
            style={{
              scaleX: accentScale,
              background:
                'linear-gradient(90deg, #BC556F 0%, #6D123F 65%, transparent 100%)',
            }}
          />
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PORTRAIT LAYER — SHARED COORDINATES
// ============================================================

function PortraitLayer({
  src,
  alt,
  opacity,
  x,
  y,
  scale,
  rotate,
  mask,
  priority = false,
}: {
  src: string;
  alt: string;
  opacity: MotionValue<number>;
  x?: MotionValue<number>;
  y: MotionValue<number>;
  scale: MotionValue<number>;
  rotate?: MotionValue<number>;
  mask?: MotionValue<string>;
  priority?: boolean;
}) {
  return (
    <motion.div
      className="
        pointer-events-none
        absolute
        inset-0
        origin-bottom
        will-change-transform
        [backface-visibility:hidden]
      "
      style={{
        opacity,
        x,
        y,
        scale,
        rotate,
        maskImage: mask,
        WebkitMaskImage: mask,
      }}
    >
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes="(max-width: 1024px) 80vw, 620px"
        className="
          object-contain
          object-bottom
          drop-shadow-[0_16px_30px_rgba(48,30,85,0.07)]
        "
      />
    </motion.div>
  );
}


// ============================================================
// TAROT CARD CHOREOGRAPHY
// ============================================================

// Each card has an individual entrance and spotlight.
// The final positions are chosen to protect the face.
//
// Coordinates are relative to the center of the
// right-hand portrait stage.

const CARD_MOTION = [
  {
    enter: 0.59,
    focus: 0.635,
    hold: 0.695,
    settle: 0.755,

    finalX: -315,
    finalY: -170,
    finalRotate: -8,
  },
  {
    enter: 0.705,
    focus: 0.75,
    hold: 0.805,
    settle: 0.865,

    finalX: -310,
    finalY: 145,
    finalRotate: 7,
  },
  {
    enter: 0.82,
    focus: 0.865,
    hold: 0.915,
    settle: 0.965,

    finalX: 225,
    finalY: 175,
    finalRotate: -7,
  },
] as const;

// The spotlight stays on the left side of the
// portrait to avoid covering the eyes or expression.

const FOCUS_X = -280;
const FOCUS_Y = -5;

// ============================================================
// TAROT CARD COMPONENT
// ============================================================

function ScrollTarotCard({
  progress,
  index,
}: {
  progress: MotionValue<number>;
  index: CardIndex;
}) {
  const card = CARDS[index];
  const timing = CARD_MOTION[index];

  const {
    enter,
    focus,
    hold,
    settle,
    finalX,
    finalY,
    finalRotate,
  } = timing;

  const range: number[] = [
    0,
    enter,
    focus,
    hold,
    settle,
    1,
  ];

  // ==========================================================
  // ENTRANCE / SPOTLIGHT / FINAL ARRANGEMENT
  // ==========================================================

  const opacity = scrollValue(
    progress,
    range,
    [0, 0, 1, 1, 1, 1],
  );

  const x = scrollValue(
    progress,
    range,
    [
      FOCUS_X - 65,
      FOCUS_X - 65,
      FOCUS_X,
      FOCUS_X,
      finalX,
      finalX,
    ],
  );

  const y = scrollValue(
    progress,
    range,
    [
      FOCUS_Y + 65,
      FOCUS_Y + 65,
      FOCUS_Y,
      FOCUS_Y,
      finalY,
      finalY,
    ],
  );

  const scale = scrollValue(
    progress,
    range,
    [0.82, 0.82, 1.08, 1.08, 0.88, 0.88],
  );

  const rotate = scrollValue(
    progress,
    range,
    [
      -13,
      -13,
      -2,
      0,
      finalRotate,
      finalRotate,
    ],
  );

  // Emphasize the active card.
  // As it settles, depth becomes more restrained.

  const spotlightOpacity = scrollValue(
    progress,
    range,
    [0, 0, 0.8, 0.8, 0.15, 0.15],
  );

  const Icon = card.Icon;

  return (
    <motion.div
      aria-hidden="true"
      className="
        pointer-events-none
        absolute
        left-1/2
        top-1/2
        w-[180px]
        sm:w-[190px]
      "
      style={{
        opacity,
        x,
        y,
        scale,
        rotate,
        zIndex: 20 + index,
      }}
    >
      {/* ====================================================== */}
      {/* CENTERING WRAPPER                                       */}
      {/* ====================================================== */}

      <div className="-translate-x-1/2 -translate-y-1/2">
        {/* Active-card ambient depth */}

        <motion.div
          aria-hidden="true"
          className="
            absolute
            -inset-3
            rounded-[24px]
          "
          style={{
            opacity: spotlightOpacity,
            background:
              index === 1
                ? 'rgba(166,76,97,0.15)'
                : 'rgba(90,59,140,0.12)',
            filter: 'blur(22px)',
          }}
        />

        {/* ==================================================== */}
        {/* CARD SURFACE                                         */}
        {/* ==================================================== */}

        <div
          className="
            relative
            overflow-hidden
            rounded-[18px]
            border
            border-[#5A3B8C]/20
            p-[6px]
            shadow-[0_12px_32px_rgba(48,30,85,0.14)]
          "
          style={{
            background: card.surface,
          }}
        >
          {/* Soft interior highlight */}

          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              inset-0
            "
            style={{
              background:
                'radial-gradient(circle at 25% 0%, rgba(255,255,255,0.65), transparent 62%)',
            }}
          />

          {/* Inner card frame */}

          <div
            className="
              relative
              flex
              min-h-[238px]
              flex-col
              items-center
              justify-between
              rounded-[12px]
              border
              border-[#5A3B8C]/20
              px-4
              py-4
              text-center
            "
          >
            {/* Top metadata */}

            <div className="w-full">
              <div
                className="
                  flex
                  items-center
                  justify-between
                  font-pogonia
                  text-[9px]
                  font-semibold
                  tracking-[0.14em]
                  text-[#5A3B8C]/70
                "
              >
                <span>NAILY</span>
                <span>{card.number}</span>
              </div>

              <div
                className="
                  mx-auto
                  mt-4
                  h-px
                  w-12
                  bg-[#A64C61]/45
                "
              />
            </div>

            {/* Icon medallion */}

            <div
              className="
                relative
                my-3
                flex
                h-[58px]
                w-[58px]
                items-center
                justify-center
                rounded-full
                border
                border-[#5A3B8C]/25
                bg-white/35
              "
              style={{
                color: card.accent,
              }}
            >
              <div
                aria-hidden="true"
                className="
                  absolute
                  inset-[5px]
                  rounded-full
                  border
                  border-[#5A3B8C]/10
                "
              />

              <Icon
                size={27}
                strokeWidth={1.4}
              />
            </div>

            {/* Text */}

            <div className="w-full">
              <p
                className="
                  font-pogonia
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-[0.15em]
                "
                style={{
                  color: card.accent,
                }}
              >
                {card.eyebrow}
              </p>

              <h3
                className="
                  mt-2
                  font-belyga
                  text-[22px]
                  leading-[1.06]
                  tracking-[-0.025em]
                  text-[#0E0B1D]
                "
              >
                {card.title}
              </h3>

              <p
                className="
                  mt-2
                  font-pogonia
                  text-[11px]
                  leading-[1.4]
                  text-[#5A3B8C]
                "
              >
                {card.description}
              </p>
            </div>

            {/* Bottom ornament */}

            <div
              aria-hidden="true"
              className="
                mt-4
                flex
                items-center
                gap-2
                text-[#A64C61]/65
              "
            >
              <span className="h-px w-5 bg-current" />
              <span className="text-[11px]">✦</span>
              <span className="h-px w-5 bg-current" />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}


 // ============================================================
 // LEFT-SIDE TAROT SHOWCASE — REPLACES HERO TYPOGRAPHY
 // ============================================================


function EditorialTarotCard({
  progress,
  index,
}: {
  progress: MotionValue<number>;
  index: CardIndex;
}) {
  const card = CARDS[index];
  const Icon = card.Icon;

  // ============================================================
  // ORIGINAL SCROLL CHOREOGRAPHY — PRESERVED
  // ============================================================

  const entryStarts = [0.32, 0.365, 0.41] as const;
  const exitStarts = [0.625, 0.60, 0.575] as const;

  const enter = entryStarts[index];
  const exit = exitStarts[index];

  const range = [
    0,
    enter,
    enter + 0.055,
    exit,
    exit + 0.055,
    1,
  ];

  const opacity = scrollValue(
    progress,
    range,
    [0, 0, 1, 1, 0, 0],
  );

  const y = scrollValue(
    progress,
    range,
    [25, 25, 0, 0, -18, -18],
  );

  const scale = scrollValue(
    progress,
    range,
    [0.95, 0.95, 1, 1, 0.95, 0.95],
  );

  const rotateY = scrollValue(
    progress,
    range,
    [90, 90, 0, 0, -90, -90],
  );

  // ============================================================
  // NOCTURNE ARCHIVE — SHARED CARD DESIGN
  // ============================================================

  return (
    <motion.div
      aria-hidden="true"
      className="
        relative
        min-w-0
        [transform-style:preserve-3d]
      "
      style={{
        opacity,
        y,
        scale,
        rotateY,
        transformPerspective: 1200,
        transformOrigin: 'center center',
      }}
    >
      {/* ======================================================== */}
      {/* OUTER CARD — DARK AUBERGINE SURFACE                       */}
      {/* ======================================================== */}

      <div
        className="
          group
          relative
          h-[252px]
          overflow-hidden
          rounded-[18px]
          border
          border-[#BC556F]/35
          p-[6px]
          shadow-[0_18px_38px_rgba(47,41,48,0.24)]
        "
        style={{
          background: `
            linear-gradient(
              145deg,
              #44343F 0%,
              #2F2930 48%,
              #272128 100%
            )
          `,
        }}
      >
        {/* Dusty rose ambient illumination */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            -right-[35%]
            -top-[45%]
            h-[85%]
            w-[100%]
            rounded-full
          "
          style={{
            background:
              'radial-gradient(circle, rgba(188,85,111,0.22), transparent 72%)',
            filter: 'blur(22px)',
          }}
        />

        {/* Subtle burgundy depth */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            -bottom-[40%]
            -left-[40%]
            h-[90%]
            w-[110%]
            rounded-full
          "
          style={{
            background:
              'radial-gradient(circle, rgba(109,18,63,0.22), transparent 72%)',
            filter: 'blur(20px)',
          }}
        />

        {/* ====================================================== */}
        {/* INNER EDITORIAL FRAME                                  */}
        {/* ====================================================== */}

        <div
          className="
            relative
            flex
            h-full
            flex-col
            items-center
            justify-between
            overflow-hidden
            rounded-[12px]
            border
            border-[#E7BBC5]/25
            px-4
            py-4
            text-center
          "
        >
          {/* Oversized archival number watermark */}

          <span
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              -right-2
              top-2
              font-belyga
              text-[104px]
              leading-none
              tracking-[-0.07em]
              text-[#BC556F]/10
            "
          >
            {card.number}
          </span>

          {/* ==================================================== */}
          {/* CARD HEADER                                          */}
          {/* ==================================================== */}

          <div className="relative z-10 flex w-full items-center justify-between">
            <span
              className="
                font-pogonia
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.19em]
                text-[#E6C0CA]
              "
            >
              NAILY
            </span>

            <span
              className="
                font-pogonia
                text-[10px]
                tracking-[0.12em]
                text-[#D596A8]
              "
            >
              / {card.number}
            </span>
          </div>

          {/* ==================================================== */}
          {/* CENTER — ORNAMENTAL ICON                             */}
          {/* ==================================================== */}

          <div className="relative z-10 mt-2 flex flex-col items-center">
            <div
              className="
                relative
                flex
                h-[65px]
                w-[65px]
                items-center
                justify-center
                rounded-full
                border
                border-[#BC556F]/50
              "
            >
              {/* Inner circular detailing */}

              <div
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute
                  inset-[5px]
                  rounded-full
                  border
                  border-[#E6B5C2]/20
                "
              />

              <Icon
                size={42}
                weight="duotone"
                color="#E5A8B9"
                className="relative z-10"
              />
            </div>

            {/* Fine ornamental divider */}

            <div
              aria-hidden="true"
              className="
                mt-3
                flex
                items-center
                gap-[7px]
                text-[#BC556F]
              "
            >
              <span className="h-px w-7 bg-current opacity-65" />
              <span className="text-[11px] leading-none">✦</span>
              <span className="h-px w-7 bg-current opacity-65" />
            </div>
          </div>

          {/* ==================================================== */}
          {/* EDITORIAL CONTENT                                    */}
          {/* ==================================================== */}

          <div className="relative z-10 mt-2 w-full">
            <p
              className="
                font-pogonia
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.17em]
                text-[#D98FA5]
              "
            >
              {card.eyebrow}
            </p>

            <h3
              className="
                mt-[7px]
                font-belyga
                text-[clamp(20px,1.65vw,26px)]
                font-normal
                leading-[1.05]
                tracking-[-0.025em]
                text-[#F1DDE0]
              "
            >
              {card.title}
            </h3>

            <p
              className="
                mt-[7px]
                font-pogonia
                text-[11px]
                leading-[1.35]
                text-[#E2BCC5]
              "
            >
              {card.description}
            </p>
          </div>

          {/* ==================================================== */}
          {/* BOTTOM ARCHIVE ORNAMENT                              */}
          {/* ==================================================== */}

          <div
            aria-hidden="true"
            className="
              relative
              z-10
              mt-3
              flex
              w-full
              items-center
              justify-center
              gap-2
            "
          >
            <span
              className="
                h-px
                w-8
                bg-gradient-to-r
                from-transparent
                to-[#BC556F]/65
              "
            />

            <span className="h-[4px] w-[4px] rotate-45 bg-[#763228]" />

            <span
              className="
                h-px
                w-8
                bg-gradient-to-l
                from-transparent
                to-[#BC556F]/65
              "
            />
          </div>

          {/* Corner details */}

          <span
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              bottom-[9px]
              left-[9px]
              h-[10px]
              w-[10px]
              border-b
              border-l
              border-[#BC556F]/45
            "
          />

          <span
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              bottom-[9px]
              right-[9px]
              h-[10px]
              w-[10px]
              border-b
              border-r
              border-[#BC556F]/45
            "
          />
        </div>
      </div>
    </motion.div>
  );
}


export function HeroScrollTarotShowcase({
  progress,
}: {
  progress: MotionValue<number>;
}) {
  const smoothProgress = useSpring(progress, {
    stiffness: 180,
    damping: 36,
    mass: 0.3,
  });

  return (
    <div
      aria-label="Education, experience and graduation milestones"
      className="
        pointer-events-none
        absolute
        left-[calc((100vw-100%)/-2+4vw)]
        top-[55%]
        z-[32]
        hidden
        w-[min(850px,59vw)]
        lg:block
      "
    >
      <div className="grid grid-cols-3 items-center gap-4">
        <EditorialTarotCard progress={smoothProgress} index={0} />
        <EditorialTarotCard progress={smoothProgress} index={1} />
        <EditorialTarotCard progress={smoothProgress} index={2} />
      </div>
    </div>
  );
}


 // ============================================================
 // END LEFT-SIDE TAROT SHOWCASE
 // ============================================================

// ============================================================
// MAIN SCROLL STORY
// ============================================================

export function HeroScrollPortraitStory({
  progress,
}: HeroScrollPortraitStoryProps) {
  // ==========================================================
  // SMOOTH SCROLL SCRUB
  // ==========================================================

  // A light spring removes trackpad jitter.
  // It is still driven by the same scroll progress,
  // so scrolling backward reverses the timeline.

  const smoothProgress = useSpring(progress, {
    stiffness: 180,
    damping: 36,
    mass: 0.3,
  });


  // ==========================================================
  // PORTRAIT TRANSITION — CLEAN DIRECTIONAL REVEAL
  // ==========================================================

  // Keep the original portrait visible while the new
  // portrait is being revealed.


  // ==========================================================
  // PORTRAIT TRANSITION — PLAYFUL POSE POP
  // ==========================================================

  // Salute makes a small upward movement and disappears.

  // ==========================================================

  // ============================================================
  // PORTRAIT STORY — SALUTE TO WINK
  // WINK REMAINS VISIBLE DURING TAROT SHOWCASE
  // ============================================================

  // ==========================================================
  // 01 — SALUTE
  // ==========================================================


  // ============================================================
  // THREE-PORTRAIT CINEMATIC SCROLL STORY
  //
  // 01 SALUTE -> WINK: DIAGONAL SILHOUETTE SWEEP
  // 02 WINK -> OPEN PALMS: CENTER-OUT EXPANSION
  //
  // All portrait motion comes directly from scroll progress.
  // No timers, autoplay, independent springs or clicks.
  // ============================================================

  const portraitProgress = progress;

  // ============================================================
  // HELPERS — PURE SCROLL-TO-MASK MAPPING
  // ============================================================

  const clampPercent = (value: number) =>
    Math.max(0, Math.min(100, value));

  const phaseProgress = (
    value: number,
    start: number,
    end: number
  ) =>
    Math.max(
      0,
      Math.min(1, (value - start) / (end - start))
    );

  const solidMask = 'linear-gradient(#000, #000)';
  const emptyMask =
    'linear-gradient(transparent, transparent)';

  // ============================================================
  // TRANSITION 01 — SALUTE TO WINK
  // A diagonal reveal with opposing feathered masks.
  // ============================================================

  const firstTransitionStart = 0.275;
  const firstTransitionEnd = 0.365;

  const diagonalMask = (
    completion: number,
    entering: boolean
  ) => {
    if (completion <= 0) {
      return entering ? emptyMask : solidMask;
    }

    if (completion >= 1) {
      return entering ? solidMask : emptyMask;
    }

    const edge = completion * 120 - 10;
    const before = clampPercent(edge - 8);
    const after = clampPercent(edge + 8);

    if (entering) {
      return `
        linear-gradient(
          115deg,
          black 0%,
          black ${before}%,
          transparent ${after}%,
          transparent 100%
        )
      `;
    }

    return `
      linear-gradient(
        115deg,
        transparent 0%,
        transparent ${before}%,
        black ${after}%,
        black 100%
      )
    `;
  };

// Define radialMask BEFORE any transform uses it.
const radialMask = (
  completion: number,
  entering: boolean
) => {
  if (completion <= 0) {
    return entering ? emptyMask : solidMask;
  }

  if (completion >= 1) {
    return entering ? solidMask : emptyMask;
  }

  const edge = completion * 112 - 6;
  const before = clampPercent(edge - 7);
  const after = clampPercent(edge + 7);

  if (entering) {
    return `
      radial-gradient(
        ellipse farthest-corner at 50% 46%,
        black 0%,
        black ${before}%,
        transparent ${after}%,
        transparent 100%
      )
    `;
  }

  return `
    radial-gradient(
      ellipse farthest-corner at 50% 46%,
      transparent 0%,
      transparent ${before}%,
      black ${after}%,
      black 100%
    )
  `;
};

const saluteMask = useTransform(
  portraitProgress,
  (value) =>
    radialMask(
      phaseProgress(
        value,
        firstTransitionStart,
        firstTransitionEnd
      ),
      false
    )
);

  const saluteOpacity = useTransform(
    portraitProgress,
    [0, 0.275, 0.345, 0.365, 1],
    [1, 1, 1, 0, 0]
  );

const saluteX = useTransform(
  portraitProgress,
  [0, 0.275, 0.365, 1],
  [0, 0, -8, -8]
);

const saluteY = useTransform(
  portraitProgress,
  [0, 0.275, 0.365, 1],
  [0, 0, -8, -8]
);

const saluteScale = useTransform(
  portraitProgress,
  [0, 0.275, 0.365, 1],
  [1, 1, 0.975, 0.975]
);

const saluteRotate = useTransform(
  portraitProgress,
  [0, 0.275, 0.365, 1],
  [0, 0, -0.7, -0.7]
);

  // ============================================================
  // TRANSITION 02 — WINK TO OPEN PALMS
  // An expanding, softly feathered elliptical reveal.
  // ============================================================

  const secondTransitionStart = 0.605;
  const secondTransitionEnd = 0.685;

  // The wink receives the diagonal entrance mask first,
  // then later gets the reverse radial exit mask.
  //
  // Both states meet at a fully visible portrait.
  // This avoids stacking two mask layers with
  // inconsistent browser compositing behavior.

const winkMask = useTransform(
  portraitProgress,
  (value) => {
    if (value <= firstTransitionEnd) {
      return radialMask(
        phaseProgress(
          value,
          firstTransitionStart,
          firstTransitionEnd
        ),
        true
      );
    }

    return radialMask(
      phaseProgress(
        value,
        secondTransitionStart,
        secondTransitionEnd
      ),
      false
    );
  }
);

  const winkOpacity = useTransform(
    portraitProgress,
    [
      0,
      0.275,
      0.30,
      0.365,
      0.605,
      0.665,
      0.685,
      1,
    ],
    [0, 0, 1, 1, 1, 1, 0, 0]
  );

  const winkX = useTransform(
    portraitProgress,
    [
      0,
      0.275,
      0.365,
      0.605,
      0.685,
      1,
    ],
    [18, 18, 0, 0, -9, -9]
  );

  const winkY = useTransform(
    portraitProgress,
    [
      0,
      0.275,
      0.365,
      0.605,
      0.685,
      1,
    ],
    [14, 14, 0, 0, -12, -12]
  );

const winkScale = useTransform(
  portraitProgress,
  [
    0,
    0.275,
    0.365,
    0.605,
    0.685,
    1,
  ],
  [0.885, 0.885, 0.925, 0.925, 0.895, 0.895]
);

  const winkRotate = useTransform(
    portraitProgress,
    [
      0,
      0.275,
      0.365,
      0.605,
      0.685,
      1,
    ],
    [1.5, 1.5, 0, 0, -1.2, -1.2]
  );

  // ============================================================
  // OPEN PALMS — EXPANSIVE FINAL REVEAL
  // ============================================================

  const openPalmsMask = useTransform(
    portraitProgress,
    (value) =>
      radialMask(
        phaseProgress(
          value,
          secondTransitionStart,
          secondTransitionEnd
        ),
        true
      )
  );

  const scrollPoseOpacity = useTransform(
    portraitProgress,
    [0, 0.605, 0.63, 0.685, 1],
    [0, 0, 1, 1, 1]
  );

  const scrollPoseX = useTransform(
    portraitProgress,
    [0, 0.605, 0.685, 1],
    [16, 16, 0, 0]
  );

  const scrollPoseY = useTransform(
    portraitProgress,
    [0, 0.605, 0.685, 1],
    [18, 18, 0, 0]
  );

  const scrollPoseScale = useTransform(
    portraitProgress,
    [0, 0.605, 0.67, 0.685, 1],
    [0.945, 0.945, 1.025, 1, 1]
  );

  const scrollPoseRotate = useTransform(
    portraitProgress,
    [0, 0.605, 0.685, 1],
    [1.4, 1.4, 0, 0]
  );

  // ============================================================
  // END CINEMATIC PORTRAIT TRANSITIONS
  // ============================================================


  // ==========================================================
  // CARD STAGE
  // ==========================================================

  const cardOpacity = scrollValue(
    smoothProgress,
    [0, 0.55, 0.60, 1],
    [0, 0, 1, 1],
  );

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div
      className="
        relative
        h-full
        min-h-[480px]
        w-full
        overflow-visible
        sm:min-h-[540px]
        lg:min-h-0
      "
      aria-label="Naily's scroll-driven introduction"
    >
      {/* ====================================================== */}
      {/* PORTRAIT ATMOSPHERE                                    */}
      {/* ====================================================== */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-0
          z-0
        "
      >
        <div
          className="
            absolute
            left-[8%]
            top-[11%]
            h-[78%]
            w-[86%]
            rounded-full
          "
          style={{
            background:
              'radial-gradient(ellipse, rgba(153,111,194,0.18), rgba(184,143,198,0.08) 42%, transparent 75%)',
            filter: 'blur(43px)',
          }}
        />
      </div>


      {/* ====================================================== */}
      {/* SHARED PORTRAIT FOOTPRINT — REFINED VERTICAL PLACEMENT    */}
      {/* ====================================================== */}


      <div
        className="
          pointer-events-none
          absolute
          z-10
          origin-bottom

          bottom-[8%]
          right-[-7%]
          h-[96%]
          w-[96%]

          sm:bottom-[11%]
          sm:right-[-9%]
          sm:h-[105%]
          sm:w-[100%]

          lg:bottom-[18%]
          lg:right-[-16%]
          lg:h-[112%]
          lg:w-[108%]

          xl:bottom-[19%]
          xl:right-[-16%]
        "
      >


{/* ====================================================
    PORTRAIT 01 — SALUTE
    Diagonal departure on scroll
    ==================================================== */}

<PortraitLayer
  src="/images/naily-signature-salute.png"
  alt="Naily greeting visitors with a two-finger salute"
  opacity={saluteOpacity}
  x={saluteX}
  y={saluteY}
  scale={saluteScale}
  rotate={saluteRotate}
  mask={saluteMask}
  priority
/>

{/* ====================================================
    PORTRAIT 02 — WINK
    Diagonal entrance, then radial departure
    ==================================================== */}

<PortraitLayer
  src="/images/naily-signature-peek.png"
  alt="Naily winking playfully"
  opacity={winkOpacity}
  x={winkX}
  y={winkY}
  scale={winkScale}
  rotate={winkRotate}
  mask={winkMask}
/>

{/* ====================================================
    PORTRAIT 03 — OPEN PALMS
    Expansive center-out reveal
    ==================================================== */}

<PortraitLayer
  src="/images/naily-signature-scroll.png"
  alt="Naily smiling mischievously with both palms open"
  opacity={scrollPoseOpacity}
  x={scrollPoseX}
  y={scrollPoseY}
  scale={scrollPoseScale}
  rotate={scrollPoseRotate}
  mask={openPalmsMask}
/>
      </div>
    </div>
  );
}
