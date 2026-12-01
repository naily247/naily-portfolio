
'use client';

import { useLayoutEffect, useRef } from 'react';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react';

import type { MotionValue } from 'motion/react';

import { LivingInvitation } from './LivingInvitation';

gsap.registerPlugin(ScrollTrigger);

/* ============================================================ */
/* SIGNAL VAULT — THE LIVING LETTER                              */
/* ============================================================ */
/*
 * Replaces low-resolution image-frame playback.
 *
 * A single, scroll-controlled illustration:
 *
 * 01. Sealed plum envelope
 * 02. Flap folds open at its real hinge
 * 03. Folded letter rises from the envelope
 * 04. Letter unfolds into a readable parchment
 * 05. Parchment hands off to LivingInvitation
 * 06. The HTML invitation remains interactive
 *
 * All artwork is vector / CSS.
 *
 * No external images.
 * No additional downloaded frames.
 * No wheel-event interception.
 *
 * Existing LivingInvitation stays unchanged.
 */
/* ============================================================ */

const BACKGROUND = '#F1DDE0';
const PLUM = '#32203F';
const CHAMPAGNE = '#D8C7A1';

const SCROLL_VIEWPORTS = 3.1;
const ANIMATION_PORTION = 0.82;

const clamp01 = (value: number) =>
  Math.min(1, Math.max(0, value));

type SceneProps = {
  progress: MotionValue<number>;
};

/* ============================================================ */
/* DECORATIVE ENVELOPE SEAL                                      */
/* ============================================================ */

function EnvelopeSeal() {
  return (
    <div
      aria-hidden="true"
      className="
        absolute left-1/2 top-[45%]
        z-10 flex h-[49px] w-[49px]
        -translate-x-1/2 -translate-y-1/2
        items-center justify-center
        rounded-full
        border border-[#F1DDE0]/35
        bg-[#A64C61]
        shadow-[0_5px_16px_rgba(14,11,29,0.24)]
      "
    >
      <div
        className="
          absolute inset-[5px] rounded-full
          border border-[#D8C7A1]/70
        "
      />

      <span
        className="
          relative font-belyga text-[27px]
          leading-none text-[#FFF2D6]
        "
      >
        ✧
      </span>
    </div>
  );
}

/* ============================================================ */
/* THE ENVELOPE — LAYERED, NOT A FLAT IMAGE                      */
/* ============================================================ */

function OpeningEnvelope({
  progress,
}: SceneProps) {
  /*
   * The envelope stays still while the flap opens.
   *
   * Only after opening does the letter rise.
   */

  const flapRotation = useTransform(
    progress,
    [0, 0.08, 0.28, 0.34],
    [0, 0, 180, 180],
  );

  const sealOpacity = useTransform(
    progress,
    [0, 0.09, 0.14],
    [1, 1, 0],
  );

  const letterY = useTransform(
    progress,
    [0, 0.29, 0.53, 0.7],
    [38, 38, -116, -155],
  );

  const letterScale = useTransform(
    progress,
    [0, 0.4, 0.67, 0.78],
    [0.94, 0.94, 1.08, 1.17],
  );

  const letterFold = useTransform(
    progress,
    [0, 0.49, 0.7],
    [178, 178, 0],
  );

  const envelopeOpacity = useTransform(
    progress,
    [0, 0.73, 0.83, 0.91],
    [1, 1, 0.52, 0],
  );

  const envelopeY = useTransform(
    progress,
    [0, 0.65, 0.87],
    [0, 0, 35],
  );

  const envelopeScale = useTransform(
    progress,
    [0, 0.7, 0.88],
    [1, 1, 0.94],
  );

  return (
    <motion.div
      aria-hidden="true"
      style={{
        opacity: envelopeOpacity,
        y: envelopeY,
        scale: envelopeScale,
      }}
      className="
        pointer-events-none
        absolute inset-0 z-10
        flex items-center justify-center
      "
    >
      <div
        className="
          relative w-[min(86vw,520px)]
          aspect-[520/360]
          [perspective:1200px]
        "
      >
        {/* ========================================== */}
        {/* SOFT GROUNDING SHADOW                      */}
        {/* ========================================== */}

        <div
          className="
            absolute bottom-[8%] left-[12%]
            h-[14%] w-[76%]
            rounded-full
            bg-[#5A3B8C]/25
            blur-[34px]
          "
        />

        {/* ========================================== */}
        {/* ENVELOPE BACK — THE REAL POCKET            */}
        {/* ========================================== */}

        <svg
          viewBox="0 0 520 360"
          preserveAspectRatio="xMidYMid meet"
          className="
            absolute inset-0 z-[1]
            h-full w-full
            overflow-visible
            drop-shadow-[0_18px_23px_rgba(14,11,29,0.18)]
          "
          fill="none"
        >
          <path
            d="M20 112 Q20 98 34 98 H486 Q500 98 500 112 V290 Q500 306 484 306 H36 Q20 306 20 290 Z"
            fill="#54366E"
            stroke="#D8C7A1"
            strokeWidth="2"
          />

          <path
            d="M22 110 L260 275 L498 110"
            stroke="#D8C7A1"
            strokeOpacity=".33"
            strokeWidth="1.5"
          />

          <path
            d="M35 105 H485"
            stroke="#C9C2E3"
            strokeOpacity=".35"
          />
        </svg>

        {/* ========================================== */}
        {/* FOLDED LETTER — BEHIND THE FRONT POCKET    */}
        {/* ========================================== */}

        <motion.div
          style={{
            y: letterY,
            scale: letterScale,
          }}
          className="
            absolute left-[13%] top-[31%]
            z-[2] h-[63%] w-[74%]
            [perspective:1100px]
          "
        >
          <div
            className="
              relative h-full w-full
              rounded-[5px]
              border border-[#D8C7A1]/85
              bg-[#FFF7F0]
              shadow-[0_12px_25px_rgba(14,11,29,0.16)]
            "
          >
            {/* Fine stationery engraving */}

            <div
              className="
                pointer-events-none
                absolute inset-[10px]
                rounded-[2px]
                border border-[#D8C7A1]/45
              "
            />

            <div
              className="
                absolute left-1/2 top-[26%]
                flex -translate-x-1/2
                flex-col items-center
                gap-2
              "
            >
              <span
                className="
                  font-belyga text-[30px]
                  leading-none text-[#5A3B8C]
                "
              >
                ✧
              </span>

              <span
                className="
                  whitespace-nowrap font-pogonia
                  text-[9px] uppercase
                  tracking-[0.22em]
                  text-[#5A3B8C]
                "
              >
                A letter for you
              </span>
            </div>

            {/* The visible fold line */}

            <div
              className="
                pointer-events-none
                absolute inset-x-[10px] top-0
                h-px bg-[#D8C7A1]/50
              "
            />

            {/* ====================================== */}
            {/* UPPER PAPER FOLD                       */}
            {/* ====================================== */}

            <motion.div
              style={{
                rotateX: letterFold,
                transformOrigin: '50% 100%',
                transformStyle: 'preserve-3d',
              }}
              className="
                absolute -top-[49%] left-[-1px]
                h-[50%] w-[calc(100%+2px)]
                rounded-t-[5px]
                border border-b-0
                border-[#D8C7A1]/85
                bg-[#FFF7F0]
                shadow-[0_-6px_16px_rgba(14,11,29,0.08)]
                [backface-visibility:visible]
              "
            >
              <div
                className="
                  absolute inset-[10px]
                  border border-b-0
                  border-[#D8C7A1]/40
                "
              />

              <div
                className="
                  absolute bottom-[13%] left-1/2
                  h-px w-[28%]
                  -translate-x-1/2
                  bg-[#D8C7A1]/65
                "
              />
            </motion.div>
          </div>
        </motion.div>

        {/* ========================================== */}
        {/* FRONT POCKET — COVERS THE BOTTOM OF PAPER  */}
        {/* ========================================== */}

        <svg
          viewBox="0 0 520 360"
          preserveAspectRatio="xMidYMid meet"
          className="
            pointer-events-none
            absolute inset-0 z-[3]
            h-full w-full
          "
          fill="none"
        >
          {/* Side folds */}

          <path
            d="M20 108 L260 262 L20 299 Z"
            fill="#654681"
          />

          <path
            d="M500 108 L260 262 L500 299 Z"
            fill="#4F315F"
          />

          {/* Lower pocket */}

          <path
            d="M20 298 L260 174 L500 298 Q498 306 484 306 H36 Q22 306 20 298 Z"
            fill="#5A3B8C"
          />

          {/* Elegant fold edges */}

          <path
            d="M20 108 L260 262 L500 108"
            stroke="#D8C7A1"
            strokeOpacity=".62"
            strokeWidth="1.5"
          />

          <path
            d="M20 298 L260 174 L500 298"
            stroke="#D8C7A1"
            strokeOpacity=".38"
            strokeWidth="1.2"
          />

          <path
            d="M20 108 V290 Q20 306 36 306 H484 Q500 306 500 290 V108"
            stroke="#D8C7A1"
            strokeOpacity=".75"
            strokeWidth="2"
          />
        </svg>

        {/* ========================================== */}
        {/* TOP FLAP — ROTATES ABOUT ITS HINGE         */}
        {/* ========================================== */}

        <motion.div
          style={{
            rotateX: flapRotation,
            transformOrigin: '50% 0%',
            transformStyle: 'preserve-3d',
          }}
          className="
            pointer-events-none
            absolute left-[3.85%] top-[27.2%]
            z-[4] h-[45%] w-[92.3%]
          "
        >
          <svg
            viewBox="0 0 480 160"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            <path
              d="M0 0 L240 157 L480 0 Z"
              fill="#6F4C8A"
              stroke="#D8C7A1"
              strokeWidth="2"
              strokeLinejoin="round"
            />

            <path
              d="M17 10 L240 146 L463 10"
              fill="none"
              stroke="#F1DDE0"
              strokeOpacity=".21"
              strokeWidth="1.1"
            />
          </svg>

          <motion.div
            style={{
              opacity: sealOpacity,
            }}
          >
            <EnvelopeSeal />
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}

/* ============================================================ */
/* FINAL PARCHMENT — SAME SIZE AS THE HTML INVITATION            */
/* ============================================================ */

function UnfoldedParchment({
  progress,
}: SceneProps) {
  const opacity = useTransform(
    progress,
    [0, 0.76, 0.85, 0.925, 0.965],
    [0, 0, 1, 1, 0],
  );

  const scale = useTransform(
    progress,
    [0.76, 0.86, 0.96],
    [0.91, 1, 1],
  );

  const y = useTransform(
    progress,
    [0.76, 0.86, 0.96],
    [24, 0, 0],
  );

  return (
    <motion.div
      aria-hidden="true"
      style={{
        opacity,
        scale,
        y,
      }}
      className="
        pointer-events-none
        absolute inset-0 z-20
        flex items-center justify-center
        px-3
      "
    >
      <div
        className="
          relative isolate
          w-[min(94vw,600px)]
          overflow-hidden
          rounded-[14px]
          border border-[#D8C7A1]
          bg-[#FFF7F0]
          shadow-[0_22px_65px_rgba(90,59,140,0.18)]
          sm:w-[min(55.1vw,97.9svh)]
          sm:aspect-[606/490]
          sm:max-w-none
        "
      >
        {/* Keep the reference size consistent */}

        <div
          className="
            relative flex min-h-[340px]
            flex-col items-center justify-center
            gap-5 px-6 py-10
            text-center
            sm:min-h-0 sm:h-full
          "
        >
          <div
            className="
              pointer-events-none
              absolute inset-[11px]
              rounded-[7px]
              border border-[#D8C7A1]/65
            "
          />

          <span
            className="
              font-belyga text-[46px]
              leading-none text-[#5A3B8C]
            "
          >
            ✧
          </span>

          <p
            className="
              font-pogonia text-[10px]
              uppercase tracking-[0.2em]
              text-[#5A3B8C]
            "
          >
            The final correspondence
          </p>

          <h2
            className="
              font-belyga
              text-[clamp(2.5rem,4.6vw,4.5rem)]
              leading-[1.08]
              text-[#32203F]
            "
          >
            Let&apos;s Connect
          </h2>

          <div
            className="
              h-px w-[110px]
              bg-gradient-to-r
              from-transparent
              via-[#A64C61]
              to-transparent
            "
          />

          <p
            className="
              font-pogonia text-[12px]
              italic text-[#5A3B8C]
            "
          >
            Perhaps the next story begins here.
          </p>
        </div>
      </div>
    </motion.div>
  );
}

/* ============================================================ */
/* SCROLL-CONTROLLED CONTACT FINALE                              */
/* ============================================================ */

export function SignalVaultCinematicFinale() {
  const sectionRef = useRef<HTMLElement>(null);

  const reduceMotion = Boolean(useReducedMotion());

  const progress = useMotionValue(0);

  useLayoutEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const media = gsap.matchMedia();

    /*
     * Keep the same GSAP architecture as the
     * existing Contact finale.
     *
     * Only the artwork has been replaced.
     */
    media.add(
      '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
      () => {
        const trigger = ScrollTrigger.create({
          trigger: section,
          start: 'top top',

          end: () =>
            `+=${Math.round(
              window.innerHeight * SCROLL_VIEWPORTS,
            )}`,

          pin: true,
          pinSpacing: true,

          anticipatePin: 1,
          invalidateOnRefresh: true,

          onUpdate: (self) => {
            progress.set(
              clamp01(
                self.progress / ANIMATION_PORTION,
              ),
            );
          },

          onRefresh: (self) => {
            progress.set(
              clamp01(
                self.progress / ANIMATION_PORTION,
              ),
            );
          },

          onLeave: () => {
            progress.set(1);
          },

          onLeaveBack: () => {
            progress.set(0);
          },
        });

        progress.set(
          clamp01(
            trigger.progress / ANIMATION_PORTION,
          ),
        );

        return () => {
          trigger.kill();
        };
      },
    );

    /*
     * Mobile / reduced motion:
     * reveal the existing accessible HTML Contact
     * without requiring a scroll animation.
     */
    media.add(
      '(max-width: 1023px), (prefers-reduced-motion: reduce)',
      () => {
        progress.set(1);
      },
    );

    return () => {
      media.revert();
    };
  }, [progress]);

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-label="Contact — A Living Invitation"
      className="
        relative isolate w-full
        min-h-[760px]
        overflow-hidden
        bg-[#F1DDE0]
        lg:h-svh lg:min-h-0
      "
    >
      {/* ============================================== */}
      {/* VECTOR-BASED ENVELOPE OPENING                  */}
      {/* ============================================== */}

      {!reduceMotion && (
        <>
          <OpeningEnvelope progress={progress} />

          <UnfoldedParchment progress={progress} />
        </>
      )}

      {/* ============================================== */}
      {/* ORIGINAL INTERACTIVE HTML INVITATION           */}
      {/* ============================================== */}

      <LivingInvitation progress={progress} />
    </section>
  );
}
