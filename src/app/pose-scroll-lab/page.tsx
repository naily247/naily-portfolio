'use client';

import Image from 'next/image';
import { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';

/**
 * Isolated scroll-scrub prototype. Does not modify the existing Hero.
 * This is a pose-to-pose preview, NOT a generated intermediate-frame animation.
 * After generating the intermediate frames, replace the two Image layers
 * with a scroll-driven frame-sequence canvas using the same progress value.
 */
export default function PoseScrollLabPage() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  // Hold the salute, blend through the gesture, then hold the wink.
  const transitionProgress = useTransform(scrollYProgress, [0.12, 0.78], [0, 1], {
    clamp: true,
  });
  const saluteOpacity = useTransform(transitionProgress, [0, 0.3, 0.75, 1], [1, 1, 0, 0]);
  const winkOpacity = useTransform(transitionProgress, [0, 0.3, 0.75, 1], [0, 0, 1, 1]);

  // Tiny motion cue only. Actual hand/head movement requires real in-between images.
  const saluteY = useTransform(transitionProgress, [0, 1], [0, -8]);
  const winkY = useTransform(transitionProgress, [0, 1], [8, 0]);
  const progressScaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <main className="min-h-screen bg-[#DED6EE] text-[#32203F]">
      <section ref={sectionRef} className="relative h-[250svh]">
        <div className="sticky top-0 flex h-svh min-h-[560px] flex-col overflow-hidden bg-[radial-gradient(ellipse_at_25%_20%,#F1DDE0_0%,#DED6EE_55%,#C9C2E3_100%)]">
          <div className="relative z-20 mx-auto w-full max-w-6xl px-6 pt-20 sm:pt-24">
            <p className="text-xs uppercase tracking-[0.24em] text-[#5A3B8C]">Hero portrait / motion study</p>
            <h1 className="mt-3 max-w-lg font-serif text-4xl leading-tight text-[#5A3B8C] sm:text-5xl">
              One character. Two poses.
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed">
              Scroll to preview the salute-to-wink transition. Scroll up to reverse it.
            </p>
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-10 top-[195px] mx-auto w-full max-w-6xl sm:top-[165px]">
            {/* Both poses share ONE image rectangle: no jumping due to differing CSS anchors. */}
            <div className="absolute bottom-0 right-[-7%] h-[96%] w-[96%] sm:right-[-9%] sm:h-[105%] sm:w-full lg:right-[-12%] lg:h-[112%] lg:w-[108%]">
              <motion.div
                style={{ opacity: reduceMotion ? 0 : saluteOpacity, y: reduceMotion ? 0 : saluteY }}
                className="absolute inset-0"
              >
                <Image
                  src="/images/naily-signature-salute.png"
                  alt="Naily giving a two-finger salute"
                  fill
                  priority
                  sizes="(max-width: 1024px) 90vw, 620px"
                  className="object-contain object-bottom"
                />
              </motion.div>

              <motion.div
                style={{ opacity: reduceMotion ? 1 : winkOpacity, y: reduceMotion ? 0 : winkY }}
                className="absolute inset-0"
              >
                <Image
                  src="/images/naily-signature-peek.png"
                  alt="Naily smiling and winking"
                  fill
                  priority
                  sizes="(max-width: 1024px) 90vw, 620px"
                  className="object-contain object-bottom"
                />
              </motion.div>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 z-30 bg-[#F1DDE0]/80 px-6 pb-7 pt-5 backdrop-blur-md">
            <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#5A3B8C]">
              <span>Salute</span>
              <span>Scroll to change pose</span>
              <span>Wink</span>
            </div>
            <div className="mx-auto mt-3 h-1 w-full max-w-6xl overflow-hidden rounded-full bg-[#5A3B8C]/15">
              <motion.div className="h-full origin-left bg-[#5A3B8C]" style={{ scaleX: progressScaleX }} />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
