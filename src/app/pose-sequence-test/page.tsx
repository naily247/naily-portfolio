
'use client';

import { useRef, useState } from 'react';

import {
  useMotionValueEvent,
  useScroll,
} from 'motion/react';

import { HeroPoseSequence } from '@/components/sections/hero/hero-pose-sequence';

const FRAME_COUNT = 48;

const phases = [
  { until: 5, name: '01 / Original Salute' },
  { until: 13, name: '02 / Salute Release' },
  { until: 23, name: '03 / Hand Lowering' },
  { until: 32, name: '04 / Shoulder and Torso Shift' },
  { until: 42, name: '05 / Cozy Pose Settling' },
  { until: 47, name: '06 / Final Wink' },
];

function getPhase(frame: number) {
  return (
    phases.find((phase) => frame <= phase.until)?.name ??
    '06 / Final Wink'
  );
}

export default function PoseSequenceTestPage() {
  const sectionRef = useRef<HTMLElement>(null);

  const [currentFrame, setCurrentFrame] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    const frame = Math.max(
      0,
      Math.min(
        FRAME_COUNT - 1,
        Math.round(value * (FRAME_COUNT - 1)),
      ),
    );

    setCurrentFrame((previous) =>
      previous === frame ? previous : frame,
    );
  });

  return (
    <main className="min-h-screen bg-[#DED6EE] text-[#0E0B1D]">
      <section
        ref={sectionRef}
        className="relative h-[350svh]"
      >
        <div className="sticky top-0 flex h-svh flex-col overflow-hidden">
          {/* PAGE HEADER */}
          <div className="relative z-20 flex items-center justify-between border-b border-[#5A3B8C]/15 px-5 py-4 sm:px-10">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#5A3B8C]">
                Naily / Motion Laboratory
              </p>

              <h1 className="mt-1 font-pogonia text-xl sm:text-2xl">
                Salute to Wink
              </h1>
            </div>

            <a
              href="/"
              className="rounded-full border border-[#5A3B8C]/30 px-4 py-2 text-xs transition-colors hover:bg-white/40"
            >
              Back to portfolio
            </a>
          </div>

          {/* PORTRAIT STAGE */}
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 sm:px-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-[65%] w-[65%] rounded-full bg-[#C9C2E3]/60 blur-[90px]"
            />

            <div className="relative h-[min(70svh,650px)] w-[min(52.5svh,488px)] max-w-full">
              <HeroPoseSequence
                progress={scrollYProgress}
                frameCount={FRAME_COUNT}
                basePath="/images/hero-pose-frames"
                className="pointer-events-none"
              />
            </div>
          </div>

          {/* FRAME INFORMATION */}
          <div className="relative z-20 mx-auto w-full max-w-3xl px-5 pb-7 sm:px-10">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5A3B8C]">
                  Current movement
                </p>

                <p className="mt-2 font-pogonia text-lg sm:text-xl">
                  {getPhase(currentFrame)}
                </p>
              </div>

              <div className="text-right">
                <p className="font-mono text-[11px] text-[#5A3B8C]">
                  Frame
                </p>
                <p className="font-mono text-xl tabular-nums">
                  {String(currentFrame).padStart(4, '0')}
                  <span className="text-sm text-[#5A3B8C]/60">
                    {' '}/ 0047
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-4 h-[3px] overflow-hidden rounded-full bg-[#5A3B8C]/15">
              <div
                className="h-full rounded-full bg-[#5A3B8C] transition-[width] duration-75"
                style={{
                  width: `${
                    (currentFrame / (FRAME_COUNT - 1)) * 100
                  }%`,
                }}
              />
            </div>

            <div className="mt-3 flex justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-[#5A3B8C]/70">
              <span>Scroll down to animate</span>
              <span>Scroll up to reverse</span>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL SECTION TO TEST THE END OF THE STICKY STAGE */}
      <section className="flex min-h-[50svh] flex-col items-center justify-center px-6 text-center">
        <p className="font-pogonia text-3xl text-[#5A3B8C]">
          Motion sequence complete.
        </p>
        <p className="mt-3 max-w-md text-sm text-[#0E0B1D]/65">
          Scroll upward to replay the entire sequence in reverse.
        </p>
      </section>
    </main>
  );
}
