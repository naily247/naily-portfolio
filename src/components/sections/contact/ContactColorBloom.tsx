'use client';

import {
  motion,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'motion/react';

type Props = {
  progress: MotionValue<number>;
};

/* ============================================================
   NAILY — TOOLKIT → CONTACT
   BOTTOM-UP COLOR BLOOM

   Goal:
   - Contact starts with the SAME soft atmosphere
     as Toolkit, so the site feels continuous.
   - While scrolling into Contact, the new Contact
     color treatment blooms upward from the bottom.
   - Reverse scroll sends it back downward again.

   No particles.
   No hard section break.
   No door-like wipe.
   ============================================================ */


export function ContactColorBloom({
  progress,
}: Props) {
  const reducedMotion = Boolean(
    useReducedMotion(),
  );

/* ============================================================
   CONTACT BLOOM — DIRECT SCROLL SYNCHRONIZATION

   Keep the color bloom synchronized with Contact's
   liquid background and actual document scrolling.
   ============================================================ */

const p = progress;

  /* ==========================================================
     ACT 00 — CONTINUITY WITH TOOLKIT
     Contact begins on the same atmospheric surface.
     ========================================================== */


  /* ==========================================================
     ACT 01 — MAIN BLOOM RISES FROM THE BOTTOM
     This is the dominant color field.
     ========================================================== */

const bloomScaleY = useTransform(
  p,
  [0.03, 0.12, 0.25, 0.4, 0.56],
  [0.02, 0.16, 0.65, 1.35, 1.85],
);

  const bloomScaleX = useTransform(
    p,
    [0.03, 0.22, 0.48],
    [0.72, 1, 1.12],
  );

const bloomOpacity = useTransform(
  p,
  [0, 0.06, 0.16, 0.34, 0.52, 0.66],
  [0, 0.28, 0.82, 1, 0.78, 0],
);

  /* ==========================================================
     ACT 02 — DEEPER RASPBERRY / BURGUNDY BODY
     Adds richness behind the main bloom.
     ========================================================== */

  const depthScaleY = useTransform(
    p,
    [0.08, 0.24, 0.42, 0.6],
    [0.08, 0.42, 0.92, 1.36],
  );

  const depthOpacity = useTransform(
    p,
    [0.04, 0.14, 0.3, 0.5, 0.66],
    [0, 0.22, 0.56, 0.32, 0],
  );

  /* ==========================================================
     ACT 03 — SOFT ORCHID LIFT
     A secondary lighter wash that follows upward.
     ========================================================== */

  const orchidScaleY = useTransform(
    p,
    [0.12, 0.3, 0.5],
    [0.08, 0.66, 1.18],
  );

  const orchidOpacity = useTransform(
    p,
    [0.08, 0.18, 0.34, 0.54, 0.68],
    [0, 0.1, 0.32, 0.16, 0],
  );

  /* ==========================================================
     ACT 04 — FINAL CONTACT TINT
     What remains after the animated takeover settles.
     ========================================================== */

  const finalTintOpacity = useTransform(
    p,
    [0.32, 0.48, 0.65],
    [0, 0.22, 0.4],
  );

  /* ==========================================================
     ACT 05 — SOFT RESIDUAL LIGHT
     A subtle glow left behind after the bloom passes.
     ========================================================== */

  const residualOpacity = useTransform(
    p,
    [0.22, 0.4, 0.56, 0.7],
    [0, 0.14, 0.24, 0],
  );

  const residualScale = useTransform(
    p,
    [0.22, 0.58],
    [0.7, 1.45],
  );

  return (
    <>
      {/* ======================================================
         FINAL SETTLED CONTACT ATMOSPHERE
         This stays as the enriched base of the Contact section.
         ====================================================== */}

      <motion.div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-0
          z-[1]
        "
        style={{
          opacity: reducedMotion
            ? 0.4
            : finalTintOpacity,
          background: `
            radial-gradient(
              ellipse 72% 85% at 18% 100%,
              rgba(213,95,126,0.62) 0%,
              transparent 72%
            ),
            radial-gradient(
              ellipse 78% 86% at 86% 10%,
              rgba(132,92,184,0.34) 0%,
              transparent 76%
            ),
            linear-gradient(
              120deg,
              rgba(216,132,153,0.42) 0%,
              rgba(176,123,184,0.32) 48%,
              rgba(122,90,167,0.28) 100%
            )
          `,
          mixBlendMode: 'multiply',
        }}
      />

      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0
            z-[2]
            overflow-hidden
          "
        >

          {/* MAIN BOTTOM-UP COLOR BLOOM */}

          <motion.div
            className="
              absolute
              left-[-8%] right-[-8%] bottom-[-0%]
              h-full
              origin-bottom
            "
            style={{
              scaleY: bloomScaleY,
              scaleX: bloomScaleX,
              opacity: bloomOpacity,
              background: `
                linear-gradient(
                   to top,
                  rgba(109,18,63,0.96) 0%,
                  rgba(159,72,126,0.94) 23%,
                  rgba(193,87,136,0.95) 47%,
                  rgba(147,79,154,0.86) 72%,
                  rgba(185,136,199,0.62) 90%,
                  rgba(211,165,215,0.36) 100%,
                  transparent 100%
                )
              `,
            }}
          />

          {/* DEEPER BURGUNDY / RASPBERRY BODY */}

          <motion.div
            className="
              absolute
              left-[-14%] right-[-14%] bottom-[-22%]
              h-[82%]
              origin-bottom
              rounded-[48%]
            "
            style={{
              scaleY: depthScaleY,
              opacity: depthOpacity,
              background: `
                radial-gradient(
                  ellipse 86% 88% at 50% 100%,
                  rgba(116,28,74,0.7) 0%,
                  rgba(159,72,126,0.62) 32%,
                  rgba(125,70,158,0.34) 62%,
                  transparent 86%
                )
              `,
            }}
          />

          {/* LIGHTER ORCHID LAYER */}

          <motion.div
            className="
              absolute
              left-[-10%] right-[-10%] bottom-[-18%]
              h-[76%]
              origin-bottom
              rounded-[50%]
            "
            style={{
              scaleY: orchidScaleY,
              opacity: orchidOpacity,
              background: `
                radial-gradient(
                  ellipse 74% 78% at 50% 100%,
                  rgba(238,204,228,0.44) 0%,
                  rgba(214,166,219,0.34) 28%,
                  rgba(168,126,204,0.2) 54%,
                  transparent 82%
                )
              `,
            }}
          />

          {/* SOFT RESIDUAL GLOW */}

          <motion.div
            className="
              absolute
              left-[6%] right-[6%] bottom-[8%]
              h-[42%]
              origin-bottom
              rounded-full
              blur-[42px]
            "
            style={{
              opacity: residualOpacity,
              scale: residualScale,
              background: `
                radial-gradient(
                  ellipse 62% 70% at 50% 100%,
                  rgba(255,239,244,0.42) 0%,
                  rgba(244,193,215,0.18) 46%,
                  transparent 82%
                )
              `,
            }}
          />
        </div>
      )}
    </>
  );
}