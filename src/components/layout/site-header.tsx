'use client';

import {
  motion,
  useReducedMotion,
} from 'motion/react';

import {
  HeroHeaderHandoff,
} from '@/components/layout/hero-header-handoff';

import {
  MorphingHeaderNavigation,
} from '@/components/layout/morphing-header-navigation';

import { Container } from '@/components/ui/container';

/* ============================================================
   AETHER & ALLOY — THE ALLOY COCKPIT

   Architectural metallic chassis.

   Navigation controls its own mechanical transformation.
   HeroHeaderHandoff retains the original traveling artwork.

   No WebGL canvas.
   No decorative pointer-following glow.
   ============================================================ */

export function SiteHeader() {
  const reducedMotion = useReducedMotion();

  return (
    <motion.header
      data-alloy-header
      initial={
        reducedMotion
          ? false
          : { opacity: 0, y: -12 }
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: reducedMotion ? 0 : 0.55,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="
        alloy-cockpit-header
        fixed inset-x-0 top-0
        z-50
        h-[94px]
        overflow-visible
      "
    >
      {/* PRECISION-MACHINED CHASSIS */}

      <div
        aria-hidden="true"
        className="alloy-cockpit-chassis"
      >
        <div className="alloy-cockpit-grain" />

        <div className="alloy-cockpit-upper-bevel" />

        <div className="alloy-cockpit-lower-bevel" />

        <div className="alloy-cockpit-underside" />
      </div>

      {/* MECHANICAL NAVIGATION ASSEMBLY */}

      <Container className="relative z-10">
        <MorphingHeaderNavigation />
      </Container>

      {/* ORIGINAL HERO SIGNATURE + GLASSES HANDOFF */}

      <HeroHeaderHandoff />
    </motion.header>
  );
}