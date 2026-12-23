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

import { AboutContent } from '@/components/sections/about/about-content';

import { AboutGlassReveal } from '@/components/sections/about/about-glass-reveal';
import { useAlloySurface } from '@/components/sections/about/use-alloy-surface';

import {
  AboutAlloyExtraction,
} from '@/components/sections/about/AboutAlloyExtraction';

const ABOUT_PORTRAIT_SRC =
  '/images/naily-about-approved-2026.png';

export function About() {
  const sectionRef = useRef<HTMLElement>(null);

  const aboutWordRef =
    useRef<HTMLSpanElement>(null);

  const meWordRef =
    useRef<HTMLSpanElement>(null);

  const reduceMotion =
    Boolean(useReducedMotion());

  /* ==========================================================
     ORIGINAL SCROLL TIMELINE
     ========================================================== */

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const progress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 26,
    mass: 0.3,
    restDelta: 0.0001,
    restSpeed: 0.001,
  });

  /* ==========================================================
     ORIGINAL DARK INTRO → LIGHT BLOOM
     ========================================================== */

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
      '#F6F0E7',
      '#F6F0E7',
      '#292321',
      '#292321',
    ],
  );

  const meTitleColor = useTransform(
    progress,
    [0, 0.19, 0.36, 1],
    [
      '#DFC1A7',
      '#DFC1A7',
      '#87472E',
      '#87472E',
    ],
  );

  /* ============================================================
   ABOUT ENTRY — DARK ALLOY REFLECTION STRENGTH

   Strong metallic reflections during the dark phase.
   Gradually disappears as the light surface returns.
   ============================================================ */

const darkMetalStrength = useTransform(
  progress,
  [0, 0.19, 0.36, 1],
  [1, 1, 0, 0],
);

  /* ==========================================================
     ORIGINAL ABOUT ME TITLE CHOREOGRAPHY
     ========================================================== */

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
    [0, 0.03, 0.1, 0.43, 0.53, 0.58, 1],
    [0, 0, 1, 1, 0.85, 0, 0],
  );

  /* ==========================================================
     ORIGINAL PORTRAIT MOVEMENT

     Position, scale and activation timing remain unchanged.
     ========================================================== */

  const portraitOpacity = useTransform(
    progress,
    [0, 0.58, 0.7, 0.72, 1],
    [0, 0, 1, 1, 1],
  );

  const portraitY = useTransform(
    progress,
    [0, 0.58, 0.72, 0.78, 0.9, 1],
    [65, 65, 65, 65, 0, 0],
  );

  const portraitX = useTransform(
    progress,
    [0, 0.58, 0.72, 0.78, 0.9, 1],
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
    [0, 0.58, 0.72, 0.78, 0.9, 1],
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

  /* ==========================================================
     EDITORIAL CONTENT REVEAL
     ========================================================== */

  const contentOpacity = useTransform(
    progress,
    [0, 0.7, 0.82, 1],
    [0, 0, 1, 1],
  );

  const contentY = useTransform(
    progress,
    [0, 0.7, 0.82, 1],
    [36, 36, 0, 0],
  );

  const contentClip = useTransform(
    progress,
    [0, 0.7, 0.82, 1],
    [
      'inset(-12px -18px 100% -18px)',
      'inset(-12px -18px 100% -18px)',
      'inset(-12px -18px -18px -18px)',
      'inset(-12px -18px -18px -18px)',
    ],
  );

  /* ==========================================================
     SECTION
     ========================================================== */

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
      className="
        portfolio-rose-canvas
        relative isolate w-full
        text-[#292321]
        md:h-[420svh]
      "
    >
      <h2
        id="about-heading"
        className="sr-only"
      >
        About me
      </h2>

      <div
        className="
          relative w-full overflow-hidden
          md:sticky md:top-0 md:h-svh
        "
      >

        {/* ====================================================
            SHARED LIGHT METALLIC CANVAS
            ==================================================== */}

        <div
          aria-hidden="true"
          className="
            portfolio-rose-canvas
            pointer-events-none
            absolute inset-0 z-0
          "
        />

        {/* ====================================================
            ORIGINAL DARK OPENING
            ==================================================== */}

        <motion.div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0 z-[1]
            hidden md:block
          "
          style={{
            opacity: reduceMotion ? 0 : darkIntroOpacity,
            background: 'var(--alloy-dark-canvas)',
          }}
        />

        {/* ====================================================
            ORIGINAL RETURNING LIGHT BLOOM
            ==================================================== */}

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
                  rgba(246,240,231,0.98) 0%,
                  rgba(235,225,211,0.94) 34%,
                  rgba(205,193,180,0.68) 60%,
                  transparent 82%
                )
              `,

              filter: 'blur(36px)',
            }}
          />
        </motion.div>

        {/* ====================================================
            MOBILE — NATURAL DOCUMENT FLOW
            ==================================================== */}

        <div
          className="
            relative z-10
            px-6 pb-16 pt-28
            sm:px-10
            md:hidden
          "
        >
          <div
            className="
              relative mx-auto
              h-[360px] w-full max-w-[380px]
              aether-portrait-integration
            "
          >
            <Image
              src={ABOUT_PORTRAIT_SRC}
              alt="Portrait of Naily Ashvitha"
              fill
              sizes="(max-width: 767px) 90vw, 380px"
              className="
                pointer-events-none
                select-none
                object-contain object-bottom
              "
            />
          </div>

          <div className="mt-8">
            <AboutContent
              progress={progress}
              animated={false}
            />
          </div>
        </div>

        {/* ====================================================
            DESKTOP — ORIGINAL CINEMATIC SEQUENCE
            ==================================================== */}

        <div className="hidden md:block">

{/* ============================================================
    ACT 01 — THE ALLOY EXTRACTION

    Original title typography acts as the responsive
    positioning reference and WebGL fallback.

    Physical lettering and telescopic extraction
    remain synchronized with the original timeline.
    ============================================================ */}

<motion.div
  aria-hidden="true"
  className="
    pointer-events-none
    absolute inset-0 z-10
    flex items-center justify-center
  "
  style={{
    opacity:
      reduceMotion ? 0 : titleOpacity,

    ...{
      '--aether-dark-metal':
        reduceMotion
          ? 0
          : darkMetalStrength,
    },
  }}
>
  <div
    className="
      flex items-center justify-center
      gap-x-[clamp(0.8rem,2vw,2rem)]
      whitespace-nowrap
    "
  >
    {/* ORIGINAL ABOUT POSITIONING */}

    <motion.span
      ref={aboutWordRef}
      className="
        aether-about-entry-title
        aether-about-entry-espresso

        block
        font-belyga
        text-[clamp(4rem,10vw,10rem)]
        uppercase
        leading-[1.05]
        tracking-[-0.035em]
      "
      style={{
        x: reduceMotion ? 0 : aboutX,

        color: reduceMotion
          ? '#292321'
          : aboutTitleColor,
      }}
    >
      About
    </motion.span>

    {/* ORIGINAL ME POSITIONING */}

    <motion.span
      ref={meWordRef}
      className="
        aether-about-entry-title
        aether-about-entry-copper

        block
        font-belyga
        text-[clamp(4rem,10vw,10rem)]
        uppercase
        leading-[1.05]
        tracking-[-0.035em]
      "
      style={{
        x: reduceMotion ? 0 : meX,

        color: reduceMotion
          ? '#87472E'
          : meTitleColor,
      }}
    >
      Me.
    </motion.span>
  </div>

  {/* PHYSICAL METALLIC TYPOGRAPHY + ACTUATORS */}

  <AboutAlloyExtraction
    progress={progress}
    aboutRef={aboutWordRef}
    meRef={meWordRef}
    enabled={!reduceMotion}
  />
</motion.div>

          {/* ==================================================
              ACT 02 — ORIGINAL DIGITAL PORTRAIT
              ================================================== */}

          <motion.div
            className="
              absolute right-[3%] bottom-[6%] z-20
              h-[78%] w-[40%]
              lg:right-[4%] lg:bottom-[8%]
              lg:h-[80%] lg:w-[39%]
            "
            style={{
              opacity: reduceMotion
                ? 1
                : portraitOpacity,

              x: reduceMotion
                ? '0vw'
                : portraitX,

              y: reduceMotion
                ? 0
                : portraitY,

              scale: reduceMotion
                ? 1
                : portraitScale,

              clipPath: reduceMotion
                ? 'inset(0 0 0 0)'
                : portraitMask,

              transformOrigin: 'bottom center',
            }}
          >


            <AboutGlassReveal progress={progress} />
          </motion.div>

          {/* ==================================================
              ACT 03 — NEW EDITORIAL PRESENTATION
              ================================================== */}

          <motion.div
            className="
              aether-about-editorial
              absolute left-[7%] z-30
              w-[54%] max-w-[820px]
            "
            style={{
              opacity: reduceMotion
                ? 1
                : contentOpacity,

              y: reduceMotion
                ? 0
                : contentY,

              clipPath: reduceMotion
                ? 'none'
                : contentClip,
            }}
          >
            <AboutContent
              progress={progress}
              animated={!reduceMotion}
            />
          </motion.div>

        </div>
      </div>
    </section>
  );
}