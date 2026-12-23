'use client';

import dynamic from 'next/dynamic';

import {
  motion,
  useTransform,
} from 'motion/react';

import type {
  MotionValue,
} from 'motion/react';

import {
  getSurfacePose,
} from './hero/hero-chain-motion';

/* ============================================================
   AETHER & ALLOY — MECHANICAL ASCENSION

   The Hero remains stationary while the chains
   descend towards the bottom of the viewport.

   The About surface cannot move until BOTH
   forged hooks have engaged.

   The original diagonal surface is then lifted
   by the attached chains.
   ============================================================ */

type Props = {
  progress: MotionValue<number>;
};

/* ============================================================
   CLIENT-ONLY THREE.JS MECHANISM

   Matches the approach used in Toolkit.
   ============================================================ */

const HeroChainMechanism = dynamic(
  () =>
    import(
      './hero/hero-chain-mechanism'
    ).then(
      (module) =>
        module.HeroChainMechanism,
    ),
  {
    ssr: false,
  },
);

/* ============================================================
   COMPONENT
   ============================================================ */

export function HeroToAboutBloom({
  progress,
}: Props) {
  /* ==========================================================
     PRIMARY METALLIC SURFACE

     Geometry derives entirely from the shared
     mechanical timeline.
     ========================================================== */

  const surfaceClip = useTransform(
    progress,
    (p) => {
      const {
        left,
        right,
      } = getSurfacePose(p);

      return `polygon(
        0% ${left}%,
        100% ${right}%,
        100% 100%,
        0% 100%
      )`;
    },
  );

  /* ==========================================================
     PRECISION-CUT LEADING EDGE
     ========================================================== */

  const edgeClip = useTransform(
    progress,
    (p) => {
      const {
        left,
        right,
      } = getSurfacePose(p);

      return `polygon(
        0% ${left - 0.12}%,
        100% ${right - 0.12}%,
        100% ${right + 0.48}%,
        0% ${left + 0.48}%
      )`;
    },
  );

  /* ==========================================================
     REFLECTIVE BEVEL
     ========================================================== */

  const reflectionClip = useTransform(
    progress,
    (p) => {
      const {
        left,
        right,
      } = getSurfacePose(p);

      return `polygon(
        0% ${left + 0.48}%,
        100% ${right + 0.48}%,
        100% ${right + 6.2}%,
        0% ${left + 6.2}%
      )`;
    },
  );

  /* ==========================================================
     MATERIAL THICKNESS
     ========================================================== */

  const undersideClip = useTransform(
    progress,
    (p) => {
      const {
        left,
        right,
      } = getSurfacePose(p);

      return `polygon(
        0% ${left + 0.48}%,
        100% ${right + 0.48}%,
        100% ${right + 1.1}%,
        0% ${left + 1.1}%
      )`;
    },
  );

  /* ==========================================================
     MECHANICAL SCENE VISIBILITY

     Retain the existing About handoff.
     ========================================================== */

  const sceneOpacity = useTransform(
    progress,

    [
      0,
      0.04,
      0.959,
      1,
    ],

    [
      0,
      1,
      1,
      0,
    ],
  );

  const sceneVisibility = useTransform(
  progress,
  (value) =>
    value <= 0 || value >= 1
      ? ('hidden' as const)
      : ('visible' as const),
);

  /* ==========================================================
     EDGE REFLECTION

     No moving reflection or rising plate during
     the chain descent.
     ========================================================== */

  const edgeOpacity = useTransform(
    progress,

    [
      0,
      0.60,
      0.64,
      0.78,
      0.90,
      1,
    ],

    [
      0,
      0,
      1,
      0.85,
      0,
      0,
    ],
  );

  const reflectionOpacity = useTransform(
    progress,

    [
      0,
      0.60,
      0.69,
      0.79,
      0.90,
      1,
    ],

    [
      0,
      0,
      0.45,
      0.30,
      0,
      0,
    ],
  );

  return (
    <motion.div
      aria-hidden="true"
      className="
        pointer-events-none
        fixed
        inset-0
        z-[30]
        hidden
        overflow-hidden
        lg:block
        aether-mechanical-boundary
      "
      style={{
        opacity: sceneOpacity,
        visibility: sceneVisibility,
      }}
    >
      {/* ======================================================
          ORIGINAL ABOUT MATERIAL

          Completely below the viewport while
          the chain mechanisms descend.
          ====================================================== */}

      <motion.div
        className="
          aether-transition-material
        "
        style={{
          clipPath: surfaceClip,
        }}
      />

      {/* Reflective bevel. */}

      <motion.div
        className="
          aether-transition-reflection
        "
        style={{
          clipPath: reflectionClip,
          opacity: reflectionOpacity,
        }}
      />

      {/* Dark underside. */}

      <motion.div
        className="
          aether-transition-underside
        "
        style={{
          clipPath: undersideClip,
          opacity: edgeOpacity,
        }}
      />

      {/* Polished leading edge. */}

      <motion.div
        className="
          aether-transition-edge
        "
        style={{
          clipPath: edgeClip,
          opacity: edgeOpacity,
        }}
      />

      {/* ======================================================
          REAL THREE-DIMENSIONAL ALLOY CHAINS

          Both assemblies are rendered within
          a single WebGL canvas.
          ====================================================== */}

      <HeroChainMechanism
        progress={progress}
      />
    </motion.div>
  );
}