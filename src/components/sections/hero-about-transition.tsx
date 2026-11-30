
'use client';

import { useRef } from 'react';

import { About } from '@/components/sections/about';
import { Hero } from '@/components/sections/hero';
import { HeroToAboutBloom } from '@/components/sections/hero-to-about-bloom';

/* ============================================================
   NAILY — SEAMLESS HERO → ABOUT

   Hero retains its own animation timeline.

   The bloom is driven by the approaching About
   section, adding ZERO extra scroll height.

   About retains its original title, portrait,
   interactive glass, copy, and cards.

   The bloom is decorative and never blocks
   pointer interactions.
   ============================================================ */

export function HeroAboutTransition() {
  const aboutRef = useRef<HTMLDivElement>(null);

  return (
    <div className="relative w-full">

      {/* ====================================================== */}
      {/* ACT 01 — ORIGINAL HERO                               */}
      {/* ====================================================== */}

      <div className="relative z-0 w-full">
        <Hero />
      </div>

      {/* ====================================================== */}
      {/* ACT 02 — ABOUT + SHARED BOUNDARY TRANSITION           */}
      {/* ====================================================== */}

      <div
        ref={aboutRef}
        className="relative z-20 w-full"
      >
        {/* Color takeover across the Hero/About boundary */}
        <HeroToAboutBloom targetRef={aboutRef} />

        {/* The ONE original About section */}
        <About />
      </div>

    </div>
  );
}
