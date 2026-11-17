
'use client';

import { useRef } from 'react';

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';

import { About } from '@/components/sections/about';
import { Hero } from '@/components/sections/hero';

export function HeroAboutTransition() {
  const aboutEntryRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  /*
   * Track About as it enters the viewport.
   *
   * 0 = About reaches the bottom of the viewport.
   * 1 = About reaches the top of the viewport.
   *
   * This avoids tying the handoff to the entire
   * multi-screen length of the About section.
   */
  const { scrollYProgress } = useScroll({
    target: aboutEntryRef,
    offset: ['start end', 'start start'],
  });

  /*
   * The Hero recedes behind About.
   *
   * The transformation is deliberately subtle:
   * About should become the next scene without
   * the Hero feeling like it abruptly disappears.
   */
  const heroScale = useTransform(
    scrollYProgress,
    [0, 0.45, 1],
    [1, 0.985, 0.95],
  );

  const heroOpacity = useTransform(
    scrollYProgress,
    [0, 0.35, 1],
    [1, 1, 0.72],
  );

  const heroY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, -22],
  );

  return (
    <div className="relative">
      {/* ================================================ */}
      {/* HERO — STICKY CINEMATIC FIRST SCENE              */}
      {/* ================================================ */}

      <div
        className="
          sticky
          top-0
          z-0
          h-screen
          overflow-hidden
        "
      >
        <motion.div
          className="
            h-full
            w-full
            origin-center
            will-change-transform
          "
          style={
            reduceMotion
              ? undefined
              : {
                  scale: heroScale,
                  opacity: heroOpacity,
                  y: heroY,
                }
          }
        >
          <Hero />
        </motion.div>
      </div>

      {/* ================================================ */}
      {/* ABOUT — TAKES OVER THE HERO                      */}
      {/* ================================================ */}

      <div
        ref={aboutEntryRef}
        className="
          relative
          z-20
          -mt-[6vh]
        "
      >
        <About />
      </div>
    </div>
  );
}
