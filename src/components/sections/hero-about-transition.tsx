'use client';

import {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  motion,
  useScroll,
  useTransform,
} from 'motion/react';

import { About } from '@/components/sections/about';

import { Hero } from '@/components/sections/hero';

import {
  HeroToAboutBloom,
} from '@/components/sections/hero-to-about-bloom';

/* ============================================================
   NAILY — HERO → ABOUT

   Original Hero narrative remains independent.

   The mechanical entrance receives its own timeline.

   The original About scene is revealed behind the
   completely raised metallic surface.

   No duplicate About section.
   No replacement About title.
   ============================================================ */

export function HeroAboutTransition() {
  const aboutRef = useRef<HTMLDivElement>(null);

  const [mechanicalEnabled, setMechanicalEnabled] =
    useState(false);

  /* ==========================================================
     RESPONSIVE MOTION MODE
     ========================================================== */

  useEffect(() => {
    const media = window.matchMedia(
      '(min-width: 1024px) and ' +
      '(prefers-reduced-motion: no-preference)',
    );

    const update = () => {
      setMechanicalEnabled(media.matches);
    };

    update();

    media.addEventListener('change', update);

    return () => {
      media.removeEventListener(
        'change',
        update,
      );
    };
  }, []);

  /* ==========================================================
     DEDICATED MECHANICAL TIMELINE

     Starts after the original Hero narrative.

     Continues slightly beyond the point where the
     original About section reaches the viewport,
     allowing the metallic surface to disappear.
     ========================================================== */

  const {
    scrollYProgress: mechanicalProgress,
  } = useScroll({
    target: aboutRef,

    offset: [
      'start 140vh',
      'start -6vh',
    ],
  });

  /* ==========================================================
     REAL ABOUT — HANDOFF VISIBILITY

     Do not change its internal scroll choreography.

     Only control when its surrounding wrapper
     becomes visible behind the metallic surface.
     ========================================================== */

  const aboutOpacity = useTransform(
    mechanicalProgress,
    [
      0,
      0.84,
      0.94,
      1,
    ],
    [
      0,
      0,
      1,
      1,
    ],
  );

  const aboutVisibility = useTransform(
    mechanicalProgress,
    (value) =>
      value < 0.84
        ? ('hidden' as const)
        : ('visible' as const),
  );

  return (
    <div className="relative w-full">

      {/* ======================================================
          ACT 01 — ORIGINAL HERO
          ====================================================== */}

      <div className="relative z-0 w-full">
        <Hero />
      </div>

      {/* ======================================================
          ACT 02 — ORIGINAL ABOUT

          The overlap allows About to arrive while the
          Hero's final frame is still pinned.
          ====================================================== */}

      <motion.div
        ref={aboutRef}
        className="
          relative
          z-20
          w-full
          motion-safe:lg:-mt-[100svh]
        "
        style={{
          opacity: mechanicalEnabled
            ? aboutOpacity
            : 1,

          visibility: mechanicalEnabled
            ? aboutVisibility
            : 'visible',
        }}
      >
        <About />
      </motion.div>

      {/* ======================================================
          ACT 03 — MECHANICAL BOUNDARY

          Must remain outside the About visibility wrapper.

          Otherwise, the chains would disappear along
          with the hidden About content.
          ====================================================== */}

      {mechanicalEnabled && (
        <HeroToAboutBloom
          progress={mechanicalProgress}
        />
      )}

    </div>
  );
}