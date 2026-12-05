
'use client';

import { useLayoutEffect, useRef } from 'react';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';

import type { MotionValue } from 'motion/react';

import { ArcaneToolkitDeck } from '@/components/sections/toolkit/ArcaneToolkitDeck';
import { ToolkitContactTransition } from '@/components/sections/toolkit-contact-transition';

gsap.registerPlugin(ScrollTrigger);

/* ============================================================ */
/* MAGIC SPARKS                                                */
/* ============================================================ */

const SPARKS = Array.from({ length: 22 }, (_, index) => ({
  id: index,
  side: index % 2 === 0 ? -1 : 1,
  top: 14 + ((index * 23) % 70),
  distance: 48 + ((index * 37) % 160),
  rise: -30 - ((index * 17) % 85),
  size: index % 5 === 0 ? 5 : 2 + (index % 3),
  delay: (index % 7) * 0.23,
}));

function MagicSpark({
  spark,
  progress,
}: {
  spark: (typeof SPARKS)[number];
  progress: MotionValue<number>;
}) {
  const x = useTransform(
    progress,
    [0.15, 0.32, 0.7, 0.95],
    [
      0,
      0,
      spark.side * spark.distance,
      spark.side * spark.distance * 1.5,
    ],
  );

  const y = useTransform(
    progress,
    [0.15, 0.32, 0.7, 0.95],
    [0, 0, spark.rise, spark.rise * 1.6],
  );

  const opacity = useTransform(
    progress,
    [0, 0.16, 0.27, 0.49, 0.76, 0.96],
    [0, 0, 0.3, 0.95, 0.65, 0],
  );

  const scale = useTransform(
    progress,
    [0.18, 0.34, 0.6, 0.94],
    [0.25, 0.8, 1.35, 0.15],
  );

  return (
    <motion.div
      style={{
        left: '50%',
        top: `${spark.top}%`,
        x,
        y,
        opacity,
        scale,
      }}
      className="pointer-events-none absolute z-20"
    >
      <motion.span
        animate={{
          y: [0, -11, 4, 0],
          opacity: [0.35, 1, 0.5, 0.35],
          scale: [0.7, 1.3, 0.85, 0.7],
        }}
        transition={{
          duration: 2.1 + spark.delay,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: spark.delay,
        }}
        className="block rounded-full"
        style={{
          width: spark.size,
          height: spark.size,
          background:
            'radial-gradient(circle, #FFF8E7 0%, #D8C7A1 48%, transparent 100%)',
          boxShadow:
            '0 0 8px rgba(241,221,224,0.9), 0 0 20px rgba(216,199,161,0.55)',
        }}
      />
    </motion.div>
  );
}

/* ============================================================ */
/* MAGICAL SEAM + LIGHT                                        */
/* ============================================================ */

function VaultMagic({
  progress,
}: {
  progress: MotionValue<number>;
}) {
  // ORIGINAL SCROLL TIMINGS — UNCHANGED

  const seamOpacity = useTransform(
    progress,
    [0, 0.15, 0.26, 0.39, 0.74, 0.96],
    [0.08, 0.12, 0.55, 1, 0.8, 0],
  );

  const seamScaleY = useTransform(
    progress,
    [0, 0.2, 0.38, 0.6],
    [0.45, 0.72, 1, 1],
  );

  const bloomOpacity = useTransform(
    progress,
    [0, 0.2, 0.34, 0.51, 0.77, 0.96],
    [0, 0.04, 0.2, 0.6, 0.36, 0],
  );

  const bloomScaleX = useTransform(
    progress,
    [0.16, 0.34, 0.7, 0.95],
    [0.3, 0.75, 2.5, 3.6],
  );

  const unlockOpacity = useTransform(
    progress,
    [0.18, 0.29, 0.4, 0.62],
    [0, 0.55, 1, 0],
  );

  return (
    <div
      aria-hidden="true"
      className="
        pointer-events-none
        absolute inset-0 z-[18]
        overflow-hidden
      "
    >
      {/* ==============================================
          SOFT ROSE LIGHT BLOOM
          ============================================== */}

      <motion.div
        style={{
          opacity: bloomOpacity,
          scaleX: bloomScaleX,
        }}
        className="
          absolute inset-y-[8%]
          left-1/2
          w-[min(22vw,280px)]
          -translate-x-1/2
          rounded-full
          bg-[radial-gradient(ellipse_at_center,rgba(255,242,247,0.72)_0%,rgba(229,181,199,0.40)_27%,rgba(166,76,97,0.17)_52%,transparent_76%)]
          blur-[50px]
        "
      />

      {/* ==============================================
          BRIGHT VERTICAL SEAM
          ============================================== */}

      <motion.div
        style={{
          opacity: seamOpacity,
          scaleY: seamScaleY,
        }}
        className="
          absolute inset-y-0 left-1/2
          w-[4px] -translate-x-1/2
          origin-center
          bg-gradient-to-b
          from-transparent
          via-[#FFF4F7]
          to-transparent
          shadow-[0_0_12px_rgba(255,244,247,0.95),0_0_30px_rgba(229,181,199,0.70),0_0_58px_rgba(229,181,199,0.32)]
        "
      >
        <div
          className="
            absolute inset-y-0 left-1/2
            w-px -translate-x-1/2
            bg-gradient-to-b
            from-transparent
            via-white
            to-transparent
          "
        />
      </motion.div>

      {/* ==============================================
          MOVING LIGHT THROUGH THE SEAM
          ============================================== */}

      <motion.div
        style={{ opacity: seamOpacity }}
        className="
          absolute inset-y-0 left-1/2
          w-[16px] -translate-x-1/2
          overflow-hidden
        "
      >
        <motion.div
          animate={{
            y: ['-120%', '480%'],
          }}
          transition={{
            duration: 3.2,
            repeat: Infinity,
            ease: 'easeInOut',
            repeatDelay: 0.6,
          }}
          className="
            absolute top-0 h-[25%] w-full
            rounded-full
            bg-gradient-to-b
            from-transparent
            via-[#FFF4F7]/80
            to-transparent
            blur-[6px]
          "
        />
      </motion.div>

      {/* ORIGINAL 22 SCROLL-CONTROLLED SPARKS */}

      {SPARKS.map((spark) => (
        <MagicSpark
          key={spark.id}
          spark={spark}
          progress={progress}
        />
      ))}

      {/* ==============================================
          CENTRAL UNLOCK EMBLEM

          Keep the elegant circular design.
          Increase contrast and edge illumination.
          ============================================== */}

      <motion.div
        style={{
          opacity: unlockOpacity,
        }}
        className="
          pointer-events-none
          absolute left-1/2 top-1/2
          z-30
          flex h-[76px] w-[76px]
          -translate-x-1/2 -translate-y-1/2
          items-center justify-center
        "
      >
        {/* Diffused ambient halo */}

        <motion.div
          aria-hidden="true"
          animate={{
            scale: [0.95, 1.13, 0.95],
            opacity: [0.45, 0.8, 0.45],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="
            absolute -inset-4
            rounded-full
            bg-[radial-gradient(circle,rgba(255,244,247,0.42),rgba(229,181,199,0.21)_45%,transparent_76%)]
            blur-[14px]
          "
        />

        {/* Crisp pearlescent outer outline */}

        <div
          aria-hidden="true"
          className="
            absolute inset-[3px]
            rounded-full
            border border-[#FFF1F5]/70
            shadow-[0_0_14px_rgba(255,244,247,0.78),0_0_32px_rgba(229,181,199,0.42)]
          "
        />

        {/* Dark aubergine body */}

        <div
          className="
            relative flex h-[55px] w-[55px]
            items-center justify-center
            rounded-full
            border border-[#F9E1E9]/80
            bg-[linear-gradient(145deg,#77516E_0%,#51304A_52%,#291725_100%)]
            shadow-[0_10px_28px_rgba(28,10,26,0.4),inset_0_1px_0_rgba(255,244,247,0.28),0_0_17px_rgba(255,226,235,0.24)]
          "
        >
          {/* Inner engraved circle */}

          <span
            aria-hidden="true"
            className="
              absolute inset-[5px]
              rounded-full
              border border-[#F4DEE5]/30
            "
          />

          {/* Original symbol — brighter and clearer */}

          <motion.span
            animate={{
              rotate: 360,
            }}
            transition={{
              duration: 16,
              repeat: Infinity,
              ease: 'linear',
            }}
            className="
              relative font-belyga
              text-[33px] leading-none
              text-[#FFF4F7]
              [text-shadow:0_0_8px_rgba(255,255,255,0.85),0_0_18px_rgba(229,181,199,0.65)]
            "
          >
            ✧
          </motion.span>
        </div>
      </motion.div>
    </div>
  );
}

/* ============================================================ */
/* EXPERIENCE → TOOLKIT — PINNED MAGICAL OPENING                */
/* ============================================================ */

export function ExperienceToToolkitTransition() {
  const stageRef = useRef<HTMLDivElement>(null);

  const reduceMotion = Boolean(useReducedMotion());

  /*
   * GSAP owns the ONE scroll timeline for this handoff.
   * Motion only receives its progress and animates visuals.
   *
   * This prevents Toolkit from scrolling independently
   * while the purple doors are still opening.
   */

  const rawProgress = useMotionValue(0);

const progress = rawProgress;


/* ================================================================
   EXPERIENCE → TOOLKIT — VIEWPORT PIN

   - Pins the 100svh opening shell only
   - Toolkit content remains in its own document flow
   - Preserves the original 1.2 viewport scroll duration
   - Keeps the existing Motion animation timeline
   - Matches the Toolkit card-handoff breakpoint
   ================================================================ */

useLayoutEffect(() => {
  const openingShell = stageRef.current;

  if (!openingShell) return;

  const media = gsap.matchMedia();

  media.add(
    '(min-width: 1280px) and (prefers-reduced-motion: no-preference)',
    () => {
      const trigger = ScrollTrigger.create({
        trigger: openingShell,

        // Only the viewport-sized opening stage is pinned.
        pin: openingShell,

        start: 'top top',

        // Preserve the existing scroll choreography.
        end: () => `+=${window.innerHeight * 1.2}`,

        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,

        onUpdate: (self) => {
          rawProgress.set(self.progress);
        },

        onRefresh: (self) => {
          rawProgress.set(self.progress);
        },

        onLeave: () => {
          rawProgress.set(1);
        },

        onLeaveBack: () => {
          rawProgress.set(0);
        },
      });

      rawProgress.set(trigger.progress);

      const refreshFrame = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });

      return () => {
        cancelAnimationFrame(refreshFrame);

        trigger.kill();

        rawProgress.set(0);
      };
    },
  );

  return () => {
    media.revert();
  };
}, [rawProgress]);

/* ================================================================
   END VIEWPORT PIN
   ================================================================ */

  /* ========================================================== */
  /* TOOLKIT TITLE                                             */
  /* ========================================================== */

  const titleOpacity = useTransform(
    progress,
    [0, 0.32, 0.5, 0.72],
    [1, 1, 1, 0],
  );

  const firstLineX = useTransform(
    progress,
    [0, 0.32, 0.72],
    ['0vw', '0vw', '-22vw'],
  );

  const secondLineX = useTransform(
    progress,
    [0, 0.32, 0.72],
    ['0vw', '0vw', '22vw'],
  );

  const titleScale = useTransform(
    progress,
    [0, 0.32, 0.72],
    [1, 1, 0.88],
  );

  /* ========================================================== */
  /* EXISTING DOOR OPENING TIMING                               */
  /* ========================================================== */

  const leftX = useTransform(
    progress,
    [0, 0.32, 0.9, 1],
    ['0%', '0%', '-105%', '-105%'],
  );

  const rightX = useTransform(
    progress,
    [0, 0.32, 0.9, 1],
    ['0%', '0%', '105%', '105%'],
  );

  const edgeOpacity = useTransform(
    progress,
    [0, 0.22, 0.34, 0.54, 0.83, 0.98],
    [0, 0.08, 0.8, 1, 0.55, 0],
  );

  const edgeWidth = useTransform(
    progress,
    [0.25, 0.4, 0.72, 0.95],
    [3, 15, 28, 8],
  );

  const cornerLabelsOpacity = useTransform(
    progress,
    [0, 0.32, 0.6],
    [1, 1, 0],
  );

  /* ========================================================== */
  /* RENDER                                                    */
  /* ========================================================== */


return (
  <div className="relative isolate">
    <ToolkitContactTransition
      openingShellRef={stageRef}
      openingProgress={progress}
      openingOverlay={
        !reduceMotion ? (

          <div
            aria-hidden="true"
            className="
               pointer-events-none
              absolute
              inset-x-0
              top-0
              z-20
              hidden
              h-svh
              overflow-hidden
              xl:block
              motion-reduce:hidden
            "
          >
            {/* LEFT ENCHANTED DOOR */}


<motion.div
  style={{
    x: leftX,
    background: `
      radial-gradient(
        ellipse 85% 75% at 12% 14%,
        rgba(201,194,227,0.26) 0%,
        rgba(157,113,232,0.12) 46%,
        transparent 82%
      ),
      radial-gradient(
        ellipse 90% 75% at 88% 88%,
        rgba(166,76,97,0.22) 0%,
        transparent 76%
      ),
      linear-gradient(
        135deg,
        #82649A 0%,
        #65477F 32%,
        #49305F 68%,
        #30203D 100%
      )
    `,
  }}
  className="
    absolute
    inset-y-0
    left-0
    z-[2]
    w-1/2
    overflow-hidden
    will-change-transform
  "
>

<div
  aria-hidden="true"
  className="
    pointer-events-none
    absolute -left-[30%] -top-[15%]
    h-[85vh] w-[75vw]
    rounded-full
    bg-[#C9C2E3]/[0.22]
    blur-[115px]
  "
/>

              <motion.div
                style={{
                  opacity: edgeOpacity,
                  width: edgeWidth,
                }}
                className="absolute inset-y-0 right-0 bg-gradient-to-r from-transparent via-[#D8C7A1]/65 to-[#FFF2D6]/90 blur-[7px]"
              />

              <motion.div
                style={{ opacity: edgeOpacity }}
                className="absolute inset-y-0 right-0 w-[2px] bg-[#FFF2D6] shadow-[0_0_20px_rgba(216,199,161,0.75)]"
              />
            </motion.div>

            {/* RIGHT ENCHANTED DOOR */}


<motion.div
  style={{
    x: rightX,
    background: `
      radial-gradient(
        ellipse 85% 90% at 78% 78%,
        rgba(225,143,172,0.27) 0%,
        rgba(166,76,97,0.16) 42%,
        transparent 80%
      ),
      radial-gradient(
        ellipse 75% 85% at 8% 18%,
        rgba(90,59,140,0.20) 0%,
        transparent 76%
      ),
      linear-gradient(
        135deg,
        #38233F 0%,
        #58304C 32%,
        #79465D 65%,
        #A36D83 100%
      )
    `,
  }}
  className="
    absolute
    inset-y-0
    right-0
    z-[2]
    w-1/2
    overflow-hidden
    will-change-transform
  "
>

<div
  aria-hidden="true"
  className="
    pointer-events-none
    absolute -right-[30%] -bottom-[20%]
    h-[75vh] w-[75vw]
    rounded-full
    bg-[#D58BA5]/25
    blur-[110px]
  "
/>

              <motion.div
                style={{
                  opacity: edgeOpacity,
                  width: edgeWidth,
                }}
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#FFF2D6]/90 via-[#D8C7A1]/65 to-transparent blur-[7px]"
              />

              <motion.div
                style={{ opacity: edgeOpacity }}
                className="absolute inset-y-0 left-0 w-[2px] bg-[#FFF2D6] shadow-[0_0_20px_rgba(216,199,161,0.75)]"
              />
            </motion.div>

            {/* FOUR SHUFFLING CARDS */}

            <ArcaneToolkitDeck progress={progress} />

            {/* LARGE TOOLKIT TITLE */}

            <motion.div
              style={{
                opacity: titleOpacity,
                scale: titleScale,
              }}
              className="
                pointer-events-none
                absolute
                inset-0
                z-10
                flex
                flex-col
                justify-center
                px-[6%]
                pb-[9vh]
                pt-[clamp(100px,14vh,160px)]
              "
            >
              <div className="mb-7 flex items-center gap-4">

<span
  className="
    font-pogonia
    text-[12px]
    uppercase
    tracking-[0.14em]
    text-[#F8DCE7]
    sm:text-[14px]
  "
>
  04 / The Toolkit
</span>


                <span className="h-px w-14 bg-gradient-to-r from-[#E5B5C7]/80 to-transparent" />
              </div>

              <div className="w-full">
                <div className="overflow-hidden pb-2">

<motion.div
  style={{ x: firstLineX }}
  className="
    font-belyga
    text-[clamp(3.8rem,9.2vw,10rem)]
    leading-[1.03]
    tracking-[-0.055em]
text-[#FFF1F2]
[text-shadow:0_3px_22px_rgba(36,13,39,0.30),0_0_35px_rgba(255,230,240,0.10)]
  "
>
  Tools for
</motion.div>

                </div>

                <div className="overflow-hidden pb-3">

<motion.div
  style={{ x: secondLineX }}
  className="
    font-belyga
    text-[clamp(3.8rem,9.2vw,10rem)]
    leading-[1.03]
    tracking-[-0.055em]
text-[#F4BBCD]
[text-shadow:0_4px_26px_rgba(40,13,36,0.38),0_0_30px_rgba(244,187,205,0.10)]
    lg:pl-[12%]
  "
>
  what I build.
</motion.div>

                </div>
              </div>

              <div className="mt-9 h-px w-[min(70%,760px)] bg-gradient-to-r from-[#E5B5C7]/90 via-[#F4DEE5]/55 to-transparent" />


<p
  className="
    mt-5
    max-w-[610px]
    font-pogonia
    text-[clamp(16px,1.25vw,19px)]
    leading-[1.6]
    tracking-[0.005em]
    text-[#F4E2EA]
[text-shadow:0_2px_15px_rgba(33,15,39,0.20)]
  "
>
  The technologies behind the things I create.
</p>

            </motion.div>

            {/* MAGICAL UNLOCKING AND SPARKS */}

            <VaultMagic progress={progress} />

            {/* BOTTOM CHAPTER LABELS */}

            <motion.div
              style={{ opacity: cornerLabelsOpacity }}
              className="pointer-events-none absolute bottom-[5.5vh] left-[6%] right-[6%] z-20 flex items-center justify-between gap-5"
            >
              <span className="font-pogonia text-[11px] uppercase tracking-[0.13em] text-[#F1DDE0]/70 sm:text-[13px]">
                From Experience
              </span>

              <span className="font-pogonia text-[11px] uppercase tracking-[0.13em] text-[#F1DDE0]/70 sm:text-[13px]">
                Into the Toolkit
              </span>
            </motion.div>
          </div>
        ) :null
        }
        />
    </div>
  );
}
