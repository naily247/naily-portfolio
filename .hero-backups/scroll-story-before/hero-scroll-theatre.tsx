
'use client';

import { motion, useTransform } from 'motion/react';
import type { MotionValue } from 'motion/react';

type Props = {
  progress: MotionValue<number>;
};

export function HeroScrollTheatre({ progress }: Props) {
  // The editorial panels enter from opposite sides.
  const leftX = useTransform(
    progress,
    [0, 0.32, 0.7, 1],
    ['-110%', '-110%', '0%', '0%']
  );

  const rightX = useTransform(
    progress,
    [0, 0.32, 0.7, 1],
    ['110%', '110%', '0%', '0%']
  );

  const sceneOpacity = useTransform(
    progress,
    [0, 0.3, 0.48, 0.72, 1],
    [0, 0, 0.65, 1, 1]
  );

  const leftRotation = useTransform(
    progress,
    [0.32, 0.7],
    [-5, 0]
  );

  const rightRotation = useTransform(
    progress,
    [0.32, 0.7],
    [5, 0]
  );

  const headlineOpacity = useTransform(
    progress,
    [0, 0.68, 0.8, 1],
    [0, 0, 1, 1]
  );

  const headlineY = useTransform(
    progress,
    [0.67, 0.88],
    [85, 0]
  );

  const headlineScale = useTransform(
    progress,
    [0.67, 1],
    [0.88, 1]
  );

  const ornamentScale = useTransform(
    progress,
    [0.48, 0.92],
    [0.6, 1]
  );

  return (
    <motion.div
      aria-hidden="true"
      className="
        pointer-events-none
        absolute inset-0
        z-30
        hidden
        overflow-hidden
        lg:block
      "
      style={{ opacity: sceneOpacity }}
    >
      {/* ====================================================== */}
      {/* LEFT — SCULPTURAL PLUM EDITORIAL PANEL                  */}
      {/* ====================================================== */}

      <motion.div
        className="
          absolute
          -left-[6%] top-[-8%]
          h-[116%] w-[64%]
          overflow-hidden
          rounded-r-[5rem]
        "
        style={{
          x: leftX,
          rotate: leftRotation,
          transformOrigin: 'left center',
          background: `
            linear-gradient(
              128deg,
              #75518E 0%,
              #5D3C7D 35%,
              #422554 72%,
              #32203F 100%
            )
          `,
          boxShadow:
            '24px 0 90px rgba(37,18,53,0.28)',
        }}
      >
        {/* Light across the surface */}
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(
                ellipse 85% 75% at 22% 24%,
                rgba(234,207,242,0.24),
                transparent 75%
              )
            `,
          }}
        />

        {/* Soft vertical fabric-like shading */}
        <div
          className="absolute inset-0"
          style={{
            background: `
              linear-gradient(
                92deg,
                transparent 0%,
                rgba(255,255,255,0.065) 28%,
                transparent 46%,
                rgba(24,8,39,0.11) 74%,
                transparent 100%
              )
            `,
          }}
        />

        {/* Very fine inner rim */}
        <div
          className="
            absolute inset-[14px]
            rounded-r-[4.3rem]
            border border-[#E7C9DD]/15
          "
        />
      </motion.div>

      {/* ====================================================== */}
      {/* RIGHT — ROSE-PLUM EDITORIAL PANEL                       */}
      {/* ====================================================== */}

      <motion.div
        className="
          absolute
          -right-[6%] top-[-8%]
          h-[116%] w-[64%]
          overflow-hidden
          rounded-l-[5rem]
        "
        style={{
          x: rightX,
          rotate: rightRotation,
          transformOrigin: 'right center',
          background: `
            linear-gradient(
              222deg,
              #A16E96 0%,
              #865A89 29%,
              #644477 62%,
              #422A57 100%
            )
          `,
          boxShadow:
            '-24px 0 90px rgba(37,18,53,0.22)',
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(
                ellipse 90% 80% at 87% 80%,
                rgba(221,148,171,0.26),
                transparent 75%
              )
            `,
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background: `
              linear-gradient(
                88deg,
                rgba(29,13,45,0.17),
                transparent 32%,
                rgba(255,232,242,0.075) 76%,
                transparent
              )
            `,
          }}
        />

        <div
          className="
            absolute inset-[14px]
            rounded-l-[4.3rem]
            border border-[#F1DDE0]/15
          "
        />
      </motion.div>

      {/* ====================================================== */}
      {/* CENTRAL EDITORIAL REVEAL                                */}
      {/* ====================================================== */}

      <motion.div
        className="
          absolute inset-0
          flex items-center justify-center
        "
        style={{
          opacity: headlineOpacity,
          y: headlineY,
          scale: headlineScale,
        }}
      >
        {/* Soft central illumination */}
        <div
          className="
            absolute
            h-[70%] w-[72%]
            rounded-full
          "
          style={{
            background:
              'radial-gradient(ellipse, rgba(234,196,221,0.18) 0%, transparent 72%)',
            filter: 'blur(48px)',
          }}
        />

        {/* Decorative editorial frame */}
        <motion.div
          className="
            absolute
            h-[min(68vh,570px)]
            w-[min(76vw,940px)]
            rounded-[50%]
            border border-[#F1DDE0]/20
          "
          style={{ scale: ornamentScale }}
        />

        <div
          className="
            relative z-10
            mx-auto
            max-w-[1100px]
            px-12
            text-center
          "
        >
          <p
            className="
              mb-10
              font-pogonia
              text-[10px]
              uppercase
              tracking-[0.38em]
              text-[#E9C8D8]
            "
          >
            A little more than hello
          </p>

          <h2
            className="
              font-qadone
              text-[clamp(4rem,8.5vw,9.5rem)]
              leading-[0.91]
              tracking-[-0.065em]
              text-[#F1DDE0]
            "
          >
            Made of
            <span className="block italic text-[#D9C5E7]">
              curiosity.
            </span>
          </h2>

          <p
            className="
              mx-auto mt-10
              max-w-[430px]
              font-pogonia
              text-[clamp(13px,1.2vw,16px)]
              leading-relaxed
              text-[#F1DDE0]/75
            "
          >
            A little imagination.
            A lot of intention.
            And a world still unfolding.
          </p>
        </div>
      </motion.div>

      {/* Soft lower edge for the next chapter */}
      <div
        className="
          absolute bottom-0 left-0 right-0
          h-[9%]
          bg-gradient-to-b
          from-transparent
          to-[#F1DDE0]/20
        "
      />
    </motion.div>
  );
}
