'use client';

import Image from 'next/image';
import { useRef } from 'react';

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { AboutGlassReveal } from '@/components/sections/about/about-glass-reveal';
// ============================================================
// ABOUT — CONCISE DEVELOPER INTRO
// ============================================================

const FOCUS_CARDS = [
  {
    number: '01',
    eyebrow: 'THE JOURNEY',
    title: 'Full-Stack',
    description: 'End-to-end applications',
  },
  {
    number: '02',
    eyebrow: 'CORE BUILD',
    title: 'Backend',
    description: 'APIs, logic & databases',
  },
  {
    number: '03',
    eyebrow: 'USER LAYER',
    title: 'UI Development',
    description: 'Interfaces & interactions',
  },
] as const;

// NOTE:
// If you already changed the portrait image in your project,
// keep your current image path here instead of mine.
const ABOUT_PORTRAIT_SRC = '/images/naily-about-approved-2026.png';

// ============================================================
// STATIC / MOBILE CARD
// ============================================================

function StaticFocusCard({
  number,
  eyebrow,
  title,
  description,
}: {
  number: string;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (

<article
  className="
    group relative
    overflow-hidden
    rounded-[26px]

    border border-[#873454]/35

    bg-[linear-gradient(155deg,rgba(255,250,252,0.80)_0%,rgba(250,229,237,0.56)_53%,rgba(188,85,111,0.16)_100%)]

    p-5

    shadow-[0_8px_28px_rgba(109,18,63,0.10),0_0_18px_rgba(150,47,83,0.12),inset_0_1px_0_rgba(255,255,255,0.72)]

    backdrop-blur-[6px]

    transition-[border-color,box-shadow]
    duration-500

    hover:border-[#A74467]/65

    hover:shadow-[0_15px_38px_rgba(109,18,63,0.18),0_0_28px_rgba(166,76,97,0.22),inset_0_1px_0_rgba(255,255,255,0.85)]

    motion-reduce:transition-none
  "
>

      <div
        aria-hidden="true"
        className="
          absolute inset-x-0 top-0 h-[2px]
          bg-gradient-to-r from-transparent via-[#BC556F]/70 to-transparent
        "
      />

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute -right-3 -top-3
          h-16 w-16 rounded-full border border-[#BC556F]/12
        "
      />
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute -right-6 -top-6
          h-24 w-24 rounded-full border border-[#6D123F]/7
        "
      />

      <div className="flex items-start justify-between gap-4">
        <span
          className="
            font-pogonia text-[10px] uppercase tracking-[0.18em]
            text-[#BC556F]
          "
        >
          / {number}
        </span>

        <span
          className="
            rounded-full border border-[#BC556F]/20
            bg-white/35 px-2.5 py-1
            font-pogonia text-[9px] uppercase tracking-[0.16em]
            text-[#6D123F]/75
          "
        >
          {eyebrow}
        </span>
      </div>

      <div className="mt-7">
        <h4
          className="
            font-belyga text-[clamp(1.35rem,1.8vw,1.85rem)]
            leading-[1.05] tracking-[-0.03em] text-[#2F2930]
          "
        >
          {title}
        </h4>

        <p
          className="
            mt-2 font-pogonia text-[13px] leading-[1.55]
            text-[#2F2930]/68
          "
        >
          {description}
        </p>
      </div>

      <div className="mt-6 flex items-center gap-2">
        <span className="h-px w-8 bg-[#BC556F]/50" />
        <span className="h-[5px] w-[5px] rounded-full bg-[#BC556F]/75" />
        <span className="h-px flex-1 bg-[#6D123F]/10" />
      </div>
    </article>
  );
}

// ============================================================
// ABOUT CONTENT
// ============================================================

function AboutCopy() {
  return (
    <>
      <div className="flex items-center gap-3">
        <span
          className="
            font-pogonia text-[11px] font-medium uppercase tracking-[0.16em]
            text-[#6D123F] sm:text-[12px]
          "
        >
          The developer behind the screen
        </span>

        <span
          aria-hidden="true"
          className="h-px w-10 bg-[#BC556F]/60"
        />
      </div>


<h3
  className="
    relative mt-5
    font-belyga
    text-[clamp(2.7rem,4.6vw,4.95rem)]
    leading-[1.04]
    tracking-[-0.045em]
    text-[#2F2930]
  "
>
  <span
    className="block"
    style={{
      textShadow: `
        0 2px 14px rgba(109,18,63,0.10),
        0 0 32px rgba(109,18,63,0.08)
      `,
    }}
  >
    I build the logic.
  </span>

  <span
    className="block text-[#BC556F]"
    style={{
      textShadow: `
        0 2px 12px rgba(109,18,63,0.16),
        0 0 28px rgba(188,85,111,0.19),
        0 0 52px rgba(109,18,63,0.10)
      `,
    }}
  >
    And the experience.
  </span>
</h3>


      <p
        className="
          mt-6 max-w-[600px]
          font-pogonia text-[clamp(15px,1.28vw,18px)]
          leading-[1.7] text-[#2F2930]/90
        "
      >
        I&apos;m a software engineering undergraduate who enjoys
        turning ideas into complete, working applications,
        from the interface people interact with to the systems
        running behind it.
      </p>

      <p
        className="
          mt-3 max-w-[600px]
          font-pogonia text-[clamp(14px,1.08vw,16px)]
          leading-[1.7] text-[#2F2930]/72
        "
      >
        I care about clean functionality, thoughtful design,
        and building products where the experience and the
        engineering work together.
      </p>
    </>
  );
}

// ============================================================
// MAIN ABOUT
// ============================================================

export function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

/* ============================================================
   RESPONSIVE SCROLL PROGRESS

   Preserve cinematic interpolation without excessive
   delay behind the global smooth-scroll controller.
   ============================================================ */

const progress = useSpring(scrollYProgress, {
  stiffness: 240,
  damping: 26,
  mass: 0.3,
  restDelta: 0.0001,
  restSpeed: 0.001,
});
/* ============================================================
   ROSE NOCTURNE — ABOUT OPENING

   Dark background holds while ABOUT ME appears.
   Light blooms back before the title separates.

   This is the REAL About scene — no duplicate heading.
   ============================================================ */

const darkIntroOpacity = useTransform(
  progress,
  [0, 0.12, 0.19, 0.36, 1],
  [1, 1, 1, 0, 0],
);

const lightBloomOpacity = useTransform(
  progress,
  [0, 0.16, 0.25, 0.37, 0.44, 1],
  [0, 0, 0.18, 0.82, 0, 0],
);

const lightBloomScale = useTransform(
  progress,
  [0, 0.16, 0.36, 1],
  [0.4, 0.4, 2.8, 2.8],
);

const aboutTitleColor = useTransform(
  progress,
  [0, 0.19, 0.36, 1],
  [
    '#F1DDE0',
    '#F1DDE0',
    '#2F2930',
    '#2F2930',
  ],
);

const meTitleColor = useTransform(
  progress,
  [0, 0.19, 0.36, 1],
  [
    '#E6A5BD',
    '#E6A5BD',
    '#BC556F',
    '#BC556F',
  ],
);


/* ============================================================
   ABOUT ME — FIVE-STAGE TITLE CHOREOGRAPHY

   0.00–0.10  Title appears on dark burgundy
   0.10–0.19  Title remains fully visible
   0.19–0.36  Light bloom returns
   0.36–0.43  Title holds on light background
   0.43–0.57  ABOUT and ME split apart
   ============================================================ */

const aboutX = useTransform(
  progress,
  [0, 0.43, 0.57, 1],
  ['0vw', '0vw', '-46vw', '-46vw'],
);

const meX = useTransform(
  progress,
  [0, 0.43, 0.57, 1],
  ['0vw', '0vw', '46vw', '46vw'],
);

const titleOpacity = useTransform(
  progress,
  [0, 0.03, 0.10, 0.43, 0.53, 0.58, 1],
  [0, 0, 1, 1, 0.85, 0, 0],
);




/* ============================================================
   PORTRAIT — BEGINS AFTER THE ABOUT TITLE SPLITS

   0.00–0.58  Hidden
   0.58–0.72  Reveals at starting position
   0.72–0.78  Holds
   0.78–0.90  Moves right and settles
   0.90–1.00  Remains in final position
   ============================================================ */

const portraitOpacity = useTransform(
  progress,
  [0, 0.58, 0.70, 0.72, 1],
  [0, 0, 1, 1, 1],
);

const portraitY = useTransform(
  progress,
  [0, 0.58, 0.72, 0.78, 0.90, 1],
  [65, 65, 65, 65, 0, 0],
);

const portraitX = useTransform(
  progress,
  [0, 0.58, 0.72, 0.78, 0.90, 1],
  [
    '-20vw',
    '-20vw',
    '-20vw',
    '-20vw',
    '0vw',
    '0vw',
  ],
);

const portraitScale = useTransform(
  progress,
  [0, 0.58, 0.72, 0.78, 0.90, 1],
  [0.92, 0.92, 0.92, 0.92, 1, 1],
);

const portraitMask = useTransform(
  progress,
  [0, 0.58, 0.72, 1],
  [
    'inset(100% 0% 0% 0%)',
    'inset(100% 0% 0% 0%)',
    'inset(0% 0% 0% 0%)',
    'inset(0% 0% 0% 0%)',
  ],
);

  // ==========================================================
  // CONTENT REVEAL
  // ==========================================================


const contentOpacity = useTransform(
  progress,
  [0, 0.70, 0.82, 1],
  [0, 0, 1, 1],
);

const contentY = useTransform(
  progress,
  [0, 0.70, 0.82, 1],
  [36, 36, 0, 0],
);


const contentClip = useTransform(
  progress,
  [0, 0.70, 0.82, 1],
  [
    'inset(0 0 100% 0)',
    'inset(0 0 100% 0)',
    'inset(0 0 0% 0)',
    'inset(0 0 0% 0)',
  ],
);


  // ==========================================================
  // CARD REVEALS — STAGGERED / TAROT FEEL
  // ==========================================================


/* Card 01 — Full-Stack */

const card1Opacity = useTransform(
  progress,
  [0, 0.80, 0.86, 1],
  [0, 0, 1, 1],
);

const card1Y = useTransform(
  progress,
  [0, 0.80, 0.86, 1],
  [24, 24, 0, 0],
);

const card1Rotate = useTransform(
  progress,
  [0, 0.80, 0.86, 1],
  [-3, -3, 0, 0],
);

const card1Scale = useTransform(
  progress,
  [0, 0.80, 0.86, 1],
  [0.96, 0.96, 1, 1],
);

/* Card 02 — Backend */

const card2Opacity = useTransform(
  progress,
  [0, 0.84, 0.90, 1],
  [0, 0, 1, 1],
);

const card2Y = useTransform(
  progress,
  [0, 0.84, 0.90, 1],
  [26, 26, 0, 0],
);

const card2Rotate = useTransform(
  progress,
  [0, 0.84, 0.90, 1],
  [3, 3, 0, 0],
);

const card2Scale = useTransform(
  progress,
  [0, 0.84, 0.90, 1],
  [0.96, 0.96, 1, 1],
);

/* Card 03 — UI Development */

const card3Opacity = useTransform(
  progress,
  [0, 0.88, 0.94, 1],
  [0, 0, 1, 1],
);

const card3Y = useTransform(
  progress,
  [0, 0.88, 0.94, 1],
  [28, 28, 0, 0],
);

const card3Rotate = useTransform(
  progress,
  [0, 0.88, 0.94, 1],
  [-2, -2, 0, 0],
);

const card3Scale = useTransform(
  progress,
  [0, 0.88, 0.94, 1],
  [0.96, 0.96, 1, 1],
);


  const desktopCardStyles = [
    reduceMotion
      ? undefined
      : {
          opacity: card1Opacity,
          y: card1Y,
          rotateZ: card1Rotate,
          scale: card1Scale,
          transformOrigin: 'bottom center',
        },
    reduceMotion
      ? undefined
      : {
          opacity: card2Opacity,
          y: card2Y,
          rotateZ: card2Rotate,
          scale: card2Scale,
          transformOrigin: 'bottom center',
        },
    reduceMotion
      ? undefined
      : {
          opacity: card3Opacity,
          y: card3Y,
          rotateZ: card3Rotate,
          scale: card3Scale,
          transformOrigin: 'bottom center',
        },
  ];

  return (


<section
  ref={sectionRef}
  id="about"
  aria-labelledby="about-heading"
  className="
    portfolio-rose-canvas
    relative isolate w-full
    text-[#2F2930]
    md:h-[420svh]
  "
>


      <div
        className="
          relative w-full overflow-hidden
          md:sticky md:top-0 md:h-svh
        "
      >

{/* ============================================================ */}
{/* BACKGROUND — SHARED ABOUT / FEATURED WORK CANVAS              */}
{/* ============================================================ */}

<div
  aria-hidden="true"
  className="
    portfolio-rose-canvas
    pointer-events-none
    absolute inset-0 z-0
  "
/>


{/* ============================================================ */}
{/* ABOUT OPENING — DARK BURGUNDY HOLD                            */}
{/* ============================================================ */}

<motion.div
  aria-hidden="true"
  className="
    pointer-events-none
    absolute inset-0 z-[1]
    hidden md:block
  "
  style={{
    opacity: reduceMotion ? 0 : darkIntroOpacity,
    background: `
      radial-gradient(
        ellipse 88% 90% at 51% 78%,
        #722F46 0%,
        #6D123F 32%,
        #48233F 62%,
        #32203F 100%
      )
    `,
  }}
/>

{/* ============================================================ */}
{/* ABOUT OPENING — RETURNING LIGHT BLOOM                         */}
{/* ============================================================ */}

<motion.div
  aria-hidden="true"
  className="
    pointer-events-none
    absolute inset-0 z-[2]
    hidden overflow-hidden md:block
  "
  style={{
    opacity: reduceMotion ? 0 : lightBloomOpacity,
  }}
>
  <motion.div
    className="
      absolute
      bottom-[-35%] left-[-15%]
      h-[130%] w-[130%]
      rounded-[50%]
    "
    style={{
      scale: lightBloomScale,
      transformOrigin: 'center bottom',

      background: `
        radial-gradient(
          ellipse at 50% 65%,
          rgba(225,194,206,0.98) 0%,
          rgba(213,182,201,0.94) 34%,
          rgba(194,168,201,0.68) 60%,
          transparent 82%
        )
      `,

      filter: 'blur(36px)',
    }}
  />
</motion.div>


        {/* MOBILE */}
        <div className="relative z-10 px-6 pb-14 pt-28 md:hidden">
          <h2
            id="about-heading"
            className="
              font-belyga text-[clamp(2.9rem,11vw,4.6rem)]
              uppercase leading-none tracking-[-0.035em] text-[#2F2930]
            "
          >
            About{' '}
            <span className="text-[#BC556F]">
              Me.
            </span>
          </h2>

          <div
            className="
              relative mx-auto mt-6 h-[360px] w-full max-w-[380px]
            "
          >
            <Image
              src={ABOUT_PORTRAIT_SRC}
              alt="Portrait of Naily Ashvitha"
              fill
              sizes="(max-width: 768px) 90vw, 380px"
              className="object-contain object-bottom"
            />
          </div>

          <div className="mt-8">
            <AboutCopy />
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4">
            {FOCUS_CARDS.map((card) => (
              <StaticFocusCard
                key={card.number}
                number={card.number}
                eyebrow={card.eyebrow}
                title={card.title}
                description={card.description}
              />
            ))}
          </div>
        </div>

        {/* DESKTOP */}
        <div className="hidden md:block">
          {/* top labels */}
          <div
            className="
              pointer-events-none absolute left-[7%] right-[7%] top-[12%] z-40
              flex items-center justify-between gap-6
            "
          >
            <span
              className="
                font-pogonia text-[12px] uppercase tracking-[0.11em]
                text-[#6D123F]
              "
            >
              01 / Beyond the screen
            </span>

            <span
              className="
                font-pogonia text-[12px] uppercase tracking-[0.09em]
                text-[#6D123F]/80
              "
            >
              The person behind the code
            </span>
          </div>

          {/* ACT 01 — ABOUT ME OPENING */}
          <motion.div
            aria-hidden="true"
            className="
              pointer-events-none absolute inset-0 z-10
              flex items-center justify-center
            "
            style={{
              opacity: reduceMotion ? 0 : titleOpacity,
            }}
          >
            <div
              className="
                flex items-center justify-center
                gap-x-[clamp(0.8rem,2vw,2rem)] whitespace-nowrap
              "
            >
              <motion.span
                className="
                  block font-belyga text-[clamp(4rem,10vw,10rem)]
                  uppercase leading-[1.05] tracking-[-0.035em]
                "

style={{
  x: reduceMotion ? 0 : aboutX,
  color: reduceMotion ? '#2F2930' : aboutTitleColor,
}}

              >
                About
              </motion.span>

              <motion.span
                className="
                  block font-belyga text-[clamp(4rem,10vw,10rem)]
                  uppercase leading-[1.05] tracking-[-0.035em]
                "

style={{
  x: reduceMotion ? 0 : meX,
  color: reduceMotion ? '#BC556F' : meTitleColor,
}}

              >
                Me.
              </motion.span>
            </div>
          </motion.div>


{/* ============================================================ */}
{/* ACT 02 — INTERACTIVE DIGITAL GLASS PORTRAIT                   */}
{/* ============================================================ */}

<motion.div
className="
  absolute right-[3%] bottom-[6%] z-20
  h-[78%] w-[40%]
  lg:right-[4%] lg:bottom-[8%]
  lg:h-[80%] lg:w-[39%]
"
  style={{
    opacity: reduceMotion ? 1 : portraitOpacity,
    x: reduceMotion ? '0vw' : portraitX,
    y: reduceMotion ? 0 : portraitY,
    scale: reduceMotion ? 1 : portraitScale,
    clipPath: reduceMotion
      ? 'inset(0 0 0 0)'
      : portraitMask,
    transformOrigin: 'bottom center',
  }}
>
  <AboutGlassReveal progress={progress} />
</motion.div>


          {/* ACT 03 — COPY + CARDS */}
          <motion.div
            className="
              absolute left-[7%] top-[22%] z-30 w-[54%] max-w-[760px]
            "
            style={{
              opacity: reduceMotion ? 1 : contentOpacity,
              y: reduceMotion ? 0 : contentY,
              clipPath: reduceMotion ? 'inset(0 0 0 0)' : contentClip,
            }}
          >
            <div className="max-w-[640px]">
              <AboutCopy />
            </div>

            <div
              className="
                mt-9 grid grid-cols-3 gap-5
                max-w-[760px]
              "
            >
              {FOCUS_CARDS.map((card, index) => (

<motion.article
  key={card.number}
  style={desktopCardStyles[index]}
  className="
    group relative
    overflow-hidden
    rounded-[28px]

    border border-[#873454]/35

    bg-[linear-gradient(155deg,rgba(255,250,252,0.80)_0%,rgba(250,229,237,0.56)_53%,rgba(188,85,111,0.16)_100%)]

    p-5

    shadow-[0_8px_28px_rgba(109,18,63,0.10),0_0_18px_rgba(150,47,83,0.12),inset_0_1px_0_rgba(255,255,255,0.72)]

    backdrop-blur-[8px]

    transition-[border-color,box-shadow,background-color]
    duration-500
    ease-out

    hover:border-[#A74467]/65

    hover:shadow-[0_15px_38px_rgba(109,18,63,0.18),0_0_28px_rgba(166,76,97,0.22),inset_0_1px_0_rgba(255,255,255,0.85)]

    motion-reduce:transition-none
  "
>

                  <div
                    aria-hidden="true"
                    className="
                      absolute inset-x-0 top-0 h-[2px]
                      bg-gradient-to-r
from-transparent
via-[#A74467]/90
to-transparent
shadow-[0_2px_12px_rgba(166,76,97,0.28)]
                    "
                  />

                  <div
                    aria-hidden="true"
                    className="
                      pointer-events-none absolute -right-4 -top-4
                      h-16 w-16 rounded-full border border-[#BC556F]/12
                    "
                  />
                  <div
                    aria-hidden="true"
                    className="
                      pointer-events-none absolute -right-8 -top-8
                      h-24 w-24 rounded-full border border-[#6D123F]/7
                    "
                  />

                  <div className="flex items-start justify-between gap-4">
                    <span
                      className="
                        font-pogonia text-[10px] uppercase tracking-[0.18em]
                        text-[#BC556F]
                      "
                    >
                      / {card.number}
                    </span>

                    <span
                      className="
                        rounded-full border border-[#BC556F]/20
                        bg-white/38 px-2.5 py-1
                        font-pogonia text-[9px] uppercase tracking-[0.16em]
                        text-[#6D123F]/75
                      "
                    >
                      {card.eyebrow}
                    </span>
                  </div>

                  <div className="mt-8">
                    <h4
                      className="
                        font-belyga text-[clamp(1.35rem,1.6vw,1.75rem)]
                        leading-[1.06] tracking-[-0.03em] text-[#2F2930]
                      "
                    >
                      {card.title}
                    </h4>

                    <p
                      className="
                        mt-2 font-pogonia text-[13px] leading-[1.58]
                        text-[#2F2930]/68
                      "
                    >
                      {card.description}
                    </p>
                  </div>

                  <div className="mt-7 flex items-center gap-2">
                    <span className="h-px w-8 bg-[#BC556F]/50" />
                    <span className="h-[5px] w-[5px] rounded-full bg-[#BC556F]/75" />
                    <span className="h-px flex-1 bg-[#6D123F]/10" />
                  </div>
                </motion.article>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}