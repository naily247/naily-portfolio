
'use client';

import type { RefObject } from 'react';

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

/* ============================================================
   NAILY — HERO → ABOUT
   ROSE NOCTURNE / SEAMLESS COLOR TAKEOVER

   No standalone scroll section.
   No duplicated ABOUT ME typography.
   No additional scroll height.

   The animation is driven by the approach
   of the REAL About section.

   01 — Hero is still visible.
   02 — Rose rises from the bottom.
   03 — Burgundy and aubergine take over.
   04 — The dark wash dissolves into blush.
   05 — The real About title becomes visible.
   ============================================================ */

type HeroToAboutBloomProps = {
  targetRef: RefObject<HTMLDivElement | null>;
};

const ABOUT_BACKGROUND = `
  radial-gradient(
    ellipse 72% 68% at 88% 26%,
    rgba(188,85,111,0.18) 0%,
    rgba(188,85,111,0.06) 46%,
    transparent 78%
  ),
  radial-gradient(
    ellipse 55% 62% at 8% 82%,
    rgba(109,18,63,0.06) 0%,
    transparent 74%
  ),
  linear-gradient(
    115deg,
    #F0DDE1 0%,
    #E8D5DF 48%,
    #DED0DF 100%
  )
`;

export function HeroToAboutBloom({
  targetRef,
}: HeroToAboutBloomProps) {
  const reduceMotion = Boolean(useReducedMotion());

  /*
   * The timeline is the final viewport of scrolling
   * BEFORE the About section reaches the top.
   *
   * Progress = 0:
   *   About begins entering the bottom of the viewport.
   *
   * Progress = 1:
   *   About reaches the top of the viewport.
   *
   * No new section or empty scrolling interval.
   */
// Begin the bloom 20vh BEFORE About enters the viewport.
// About's actual position and scroll height stay unchanged.
const { scrollYProgress } = useScroll({
  target: targetRef,
  offset: ['start 120vh', 'start start'],
});

// Direct scroll control prevents spring lag from exposing
// the next section's background during faster scrolling.
const progress = scrollYProgress;


  /* ==========================================================
     OVERALL TRANSITION VISIBILITY
     ========================================================== */

const transitionOpacity = useTransform(
  progress,
  [0, 0.03, 0.12, 0.7, 0.88, 1],
  [0, 0.65, 1, 1, 1, 0],
);

  /* ==========================================================
     ACT 01 — ROSE WAVE GROWS FROM THE BOTTOM
     ========================================================== */

const roseRise = useTransform(
  progress,
  [0, 0.04, 0.16, 0.45, 0.66, 1],
  [0.02, 0.14, 0.65, 1, 1.15, 1.15],
);

const roseOpacity = useTransform(
  progress,
  [0, 0.04, 0.14, 0.48, 0.69, 0.89, 1],
  [0, 0.7, 1, 1, 0.75, 0, 0],
);

  /* ==========================================================
     ACT 02 — DARK AUBERGINE TAKEOVER
     ========================================================== */

  const darknessOpacity = useTransform(
    progress,
    [0, 0.14, 0.34, 0.52, 0.7, 0.86, 1],
    [0, 0.02, 0.62, 1, 1, 1, 1],
  );

  /* ==========================================================
     ACT 03 — SOFT COLOR DEPTH

     Violet is a minor atmospheric reflection.
     Rose and burgundy remain dominant.
     ========================================================== */

  const atmosphericOpacity = useTransform(
    progress,
    [0, 0.15, 0.4, 0.62, 0.82, 1],
    [0, 0.1, 0.38, 0.44, 0.12, 0],
  );

  const atmosphericScale = useTransform(
    progress,
    [0, 0.4, 0.75, 1],
    [0.9, 1.15, 1.5, 1.5],
  );

  /* ==========================================================
     ACT 04 — RETURN TO ABOUT'S ORIGINAL BLUSH
     ========================================================== */

  const blushOpacity = useTransform(
    progress,
    [0, 0.68, 0.8, 0.94, 1],
    [0, 0, 0, 0, 0],
  );

  /* ==========================================================
     SUBTLE LIGHT LEFT BEHIND
     ========================================================== */

  const residualLight = useTransform(
    progress,
    [0, 0.64, 0.83, 0.97, 1],
    [0, 0, 0.22, 0.08, 0],
  );

  /* ==========================================================
     ACCESSIBILITY
     ========================================================== */

  if (reduceMotion) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      className="
        pointer-events-none
        fixed inset-0
        z-[30]
        overflow-hidden
      "
      style={{
        opacity: transitionOpacity,
      }}
    >
      {/* ====================================================== */}
      {/* BASE — TRANSPARENT UNTIL THE ROSE WAVE ARRIVES         */}
      {/* ====================================================== */}

      {/* ====================================================== */}
      {/* ACT 01 — RISING ROSE COLOR                            */}
      {/* ====================================================== */}

      <motion.div
        className="
          pointer-events-none
          absolute inset-0
          origin-bottom
        "
        style={{
          scaleY: roseRise,
          opacity: roseOpacity,

          background: `
            linear-gradient(
              to top,
              #6D123F 0%,
              #91435D 17%,
              #BC556F 43%,
              #D6A0B1 68%,
              rgba(232,213,223,0) 100%
            )
          `,
        }}
      />

      {/* ====================================================== */}
      {/* ACT 02 — FULL-SCREEN BURGUNDY / AUBERGINE             */}
      {/* ====================================================== */}

      <motion.div
        className="
          pointer-events-none
          absolute inset-0
        "
        style={{
          opacity: darknessOpacity,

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

      {/* ====================================================== */}
      {/* ACT 03 — ATMOSPHERIC COLOR REFLECTION                 */}
      {/* ====================================================== */}

      <motion.div
        className="
          pointer-events-none
          absolute inset-0
        "
        style={{
          opacity: atmosphericOpacity,
          scale: atmosphericScale,

          background: `
            radial-gradient(
              ellipse 54% 62% at 70% 45%,
              rgba(196,124,105,0.32) 0%,
              rgba(188,85,111,0.17) 45%,
              transparent 78%
            ),
            radial-gradient(
              ellipse 44% 60% at 15% 74%,
              rgba(157,113,232,0.15) 0%,
              transparent 78%
            )
          `,
        }}
      />

      {/* ====================================================== */}
      {/* ACT 04 — EXACT ABOUT BACKGROUND RETURNS              */}
      {/* ====================================================== */}

      <motion.div
        className="
          pointer-events-none
          absolute inset-0
        "
        style={{
          opacity: blushOpacity,
          background: ABOUT_BACKGROUND,
        }}
      />

      {/* ====================================================== */}
      {/* ACT 05 — LAST SOFT ROSE REFLECTION                    */}
      {/* ====================================================== */}

      <motion.div
        className="
          pointer-events-none
          absolute inset-0
        "
        style={{
          opacity: residualLight,

          background: `
            radial-gradient(
              ellipse 58% 42% at 50% 62%,
              rgba(188,85,111,0.26) 0%,
              rgba(196,124,105,0.08) 46%,
              transparent 80%
            )
          `,
        }}
      />
    </motion.div>
  );
}
