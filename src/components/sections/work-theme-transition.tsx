
'use client';

import { useRef } from 'react';

import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'motion/react';

import { FeaturedWork } from '@/components/sections/featured-work';

/* ============================================================
   WORK THEME TRANSITION — STABLE BASELINE

   Original Light → Dark → Light transition.

   No synchronization with the horizontal project stage.
   No additional scroll controllers or event bridges.

   Preserves:
   - Original Work entrance
   - Original dark overlay
   - Original text color interpolation
   - Portfolio telemetry theme event
   - Existing Experience handoff
   ============================================================ */

export function WorkThemeTransition() {
  const workRef = useRef<HTMLDivElement>(null);

  const publishedDarkStateRef = useRef(false);

  /* ============================================================
     WORK SCROLL PROGRESS
     ============================================================ */

  const { scrollYProgress } = useScroll({
    target: workRef,
    offset: ['start 95%', 'end 10%'],
  });

/* ============================================================
   SYNCHRONIZED WORK THEME PROGRESS

   Lenis already interpolates document scrolling.
   Keep the background transition synchronized with
   the actual scroll position in both directions.
   ============================================================ */

const smoothProgress = scrollYProgress;

  /* ============================================================
     DARK OVERLAY — ORIGINAL TIMING

     0.10 → 0.25 : Light to dark
     0.25 → 0.75 : Full dark
     0.75 → 0.92 : Dark to light
     ============================================================ */

  const darkOverlayOpacity = useTransform(
    smoothProgress,
    [
      0,
      0.1,
      0.14,
      0.19,
      0.25,
      0.83,
      0.95,
      1,
    ],
    [
      0,
      0,
      0.14,
      0.58,
      1,
      1,
      0,
      0,
    ],
  );

  /* ============================================================
     TEXT COLOR — MATCHED TO OVERLAY

     The project text remains readable as the
     background changes between light and dark.
     ============================================================ */

  const textColor = useTransform(
    smoothProgress,
    [
      0,
      0.1,
      0.14,
      0.19,
      0.25,
      0.75,
      0.92,
      1,
    ],
    [
      '#0d1113',
      '#0d1113',
      '#38393b',
      '#b9b8bb',
      '#f7f7f7',
      '#f7f7f7',
      '#0d1113',
      '#0d1113',
    ],
  );

  /* ============================================================
     PORTFOLIO TELEMETRY THEME EVENT

     Published only when the visible overlay crosses
     the dark/light threshold.
     ============================================================ */

  useMotionValueEvent(
    darkOverlayOpacity,
    'change',
    (opacity) => {
      const nextIsDark = opacity >= 0.5;

      if (
        publishedDarkStateRef.current ===
        nextIsDark
      ) {
        return;
      }

      publishedDarkStateRef.current =
        nextIsDark;

      window.dispatchEvent(
        new CustomEvent(
          'portfolio-surface-theme',
          {
            detail: {
              isDark: nextIsDark,
            },
          },
        ),
      );
    },
  );

  /* ============================================================
     ORIGINAL SECTION STRUCTURE
     ============================================================ */

  return (
    <div className="portfolio-rose-canvas relative">
      {/* Scroll-controlled darkening layer */}

      <motion.div
        aria-hidden="true"
        style={{
          opacity: darkOverlayOpacity,
        }}
        className="
          pointer-events-none
          fixed inset-0
          z-[30]
          bg-[#0d1113]
        "
      />

      {/* Featured Work */}

      <motion.div
        ref={workRef}
        style={{
          color: textColor,
        }}
        className="relative z-[40]"
      >
        <FeaturedWork />
      </motion.div>
    </div>
  );
}
