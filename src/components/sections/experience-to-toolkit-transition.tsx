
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
      className="pointer-events-none absolute inset-0 z-[18] overflow-hidden"
    >
      <motion.div
        style={{
          opacity: bloomOpacity,
          scaleX: bloomScaleX,
        }}
        className="
          absolute
          inset-y-[8%]
          left-1/2
          w-[min(22vw,280px)]
          -translate-x-1/2
          rounded-full
          bg-[radial-gradient(ellipse_at_center,rgba(241,221,224,0.62)_0%,rgba(216,199,161,0.35)_24%,rgba(166,76,97,0.18)_48%,transparent_75%)]
          blur-[50px]
        "
      />

      <motion.div
        style={{
          opacity: seamOpacity,
          scaleY: seamScaleY,
        }}
        className="
          absolute
          inset-y-0
          left-1/2
          w-[3px]
          -translate-x-1/2
          origin-center
          bg-gradient-to-b
          from-transparent
          via-[#FFF2D6]
          to-transparent
          shadow-[0_0_10px_rgba(255,242,214,0.85),0_0_35px_rgba(216,199,161,0.55)]
        "
      />

      <motion.div
        style={{ opacity: seamOpacity }}
        className="absolute inset-y-0 left-1/2 w-[16px] -translate-x-1/2 overflow-hidden"
      >
        <motion.div
          animate={{ y: ['-120%', '480%'] }}
          transition={{
            duration: 3.2,
            repeat: Infinity,
            ease: 'easeInOut',
            repeatDelay: 0.6,
          }}
          className="
            absolute
            top-0
            h-[25%]
            w-full
            rounded-full
            bg-gradient-to-b
            from-transparent
            via-[#FFF4DE]/70
            to-transparent
            blur-[6px]
          "
        />
      </motion.div>

      {SPARKS.map((spark) => (
        <MagicSpark
          key={spark.id}
          spark={spark}
          progress={progress}
        />
      ))}

      <motion.div
        style={{ opacity: unlockOpacity }}
        className="
          absolute
          left-1/2
          top-1/2
          flex
          h-14
          w-14
          -translate-x-1/2
          -translate-y-1/2
          items-center
          justify-center
          rounded-full
          border
          border-[#D8C7A1]/55
          bg-[#5A3B8C]/65
          shadow-[0_0_35px_rgba(216,199,161,0.25)]
          backdrop-blur-sm
        "
      >
        <motion.span
          animate={{ rotate: 360 }}
          transition={{
            duration: 16,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="font-belyga text-[30px] text-[#F1DDE0]"
        >
          ✧
        </motion.span>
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

  const progress = useSpring(rawProgress, {
    stiffness: 130,
    damping: 35,
    mass: 0.55,
  });


useLayoutEffect(() => {
  const openingShell = stageRef.current;

  if (!openingShell) return;

  const media = gsap.matchMedia();

  media.add(
    '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
    () => {
      const trigger = ScrollTrigger.create({
        /*
         * CRITICAL:
         * This ref now points to the TOOLKIT-ONLY shell,
         * not the container holding Toolkit and Contact.
         */
        trigger: openingShell,
        pin: openingShell,

        start: 'top top',

        /*
         * The Toolkit remains stationary while these
         * 1.2 viewport heights of scrolling open the door.
         */
        end: () => `+=${window.innerHeight * 1.2}`,

        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        refreshPriority: 10,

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

      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });

      return () => {
        trigger.kill();
        rawProgress.set(0);
      };
    },
  );

  return () => media.revert();
}, [rawProgress]);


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
              lg:block
              motion-reduce:hidden
            "
          >
            {/* LEFT ENCHANTED DOOR */}

            <motion.div
              style={{ x: leftX }}
              className="
                absolute
                inset-y-0
                left-0
                z-[2]
                w-1/2
                overflow-hidden
                bg-[linear-gradient(135deg,#67448E_0%,#5A3B8C_100%)]
                will-change-transform
              "
            >
              <div className="absolute -left-[30%] -top-[15%] h-[85vh] w-[75vw] rounded-full bg-[#C9C2E3]/[0.14] blur-[130px]" />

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
              style={{ x: rightX }}
              className="
                absolute
                inset-y-0
                right-0
                z-[2]
                w-1/2
                overflow-hidden
                bg-[linear-gradient(135deg,#5A3B8C_0%,#77437A_100%)]
                will-change-transform
              "
            >
              <div className="absolute -right-[30%] -bottom-[20%] h-[75vh] w-[75vw] rounded-full bg-[#A64C61]/20 blur-[135px]" />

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
                <span className="font-pogonia text-[12px] uppercase tracking-[0.14em] text-[#D8C7A1] sm:text-[14px]">
                  05 / The Toolkit
                </span>

                <span className="h-px w-14 bg-gradient-to-r from-[#D8C7A1] to-transparent" />
              </div>

              <div className="w-full">
                <div className="overflow-hidden pb-2">
                  <motion.div
                    style={{ x: firstLineX }}
                    className="font-belyga text-[clamp(3.8rem,9.2vw,10rem)] leading-[1.03] tracking-[-0.055em] text-[#F1DDE0]"
                  >
                    Tools for
                  </motion.div>
                </div>

                <div className="overflow-hidden pb-3">
                  <motion.div
                    style={{ x: secondLineX }}
                    className="font-belyga text-[clamp(3.8rem,9.2vw,10rem)] leading-[1.03] tracking-[-0.055em] text-[#C9C2E3] lg:pl-[12%]"
                  >
                    what I build.
                  </motion.div>
                </div>
              </div>

              <div className="mt-9 h-[2px] w-[min(70%,760px)] bg-gradient-to-r from-[#D8C7A1] via-[#F1DDE0]/75 to-transparent" />

              <p className="mt-5 font-pogonia text-[clamp(14px,1.15vw,17px)] leading-[1.6] text-[#F1DDE0]/75">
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
