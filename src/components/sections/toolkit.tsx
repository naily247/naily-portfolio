
'use client';

import type { MotionValue } from 'motion/react';

import { ArcaneToolkitGateway } from './toolkit/ArcaneToolkitGateway';

/* ============================================================ */
/* TOOLKIT — THE FOUR ENCHANTED CAPABILITY LAYERS               */
/* ============================================================ */
/*
 * The purple vault introduces the Toolkit.
 *
 * Four magical cards travel from the opening vault
 * and land in the interactive Toolkit.
 *
 * Each card:
 * - Reveals an awakened face
 * - Summons its entire technology collection
 * - Softly blurs the other cards
 *
 * The former architecture, extended technology index,
 * Final Invocation and closing signature are not rendered.
 *
 * The Toolkit ends directly after its interactive gateway,
 * allowing Signal Vault to begin without an extra chapter.
 *
 * IMPORTANT:
 * Do not add a section-wide entrance animation.
 * ExperienceToToolkitTransition already controls
 * the vault-to-card handoff.
 */
/* ============================================================ */

type ToolkitProps = {
  openingProgress?: MotionValue<number>;
};

export function Toolkit({
  openingProgress,
}: ToolkitProps) {
  return (



<section
  id="toolkit"
  className="
    relative isolate
    overflow-visible
    bg-transparent
    text-nocturne-midnight
    pb-8
    lg:pb-12
  "
>


      {/* ============================================== */}
      {/* NOCTURNE BLOOM ATMOSPHERE                      */}
      {/* ============================================== */}

           <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-0 -z-10
          overflow-hidden
        "
      >
        {/* Base dusty-rose to lilac atmospheric wash */}


{/* Deep dusty rose → mauve → aubergine-lilac */}

<div
  className="absolute inset-0"
  style={{
    background: `
      radial-gradient(
        ellipse 70% 75% at 3% 28%,
        rgba(166, 76, 97, 0.19),
        transparent 78%
      ),
      radial-gradient(
        ellipse 65% 85% at 95% 62%,
        rgba(90, 59, 140, 0.15),
        transparent 80%
      ),
      linear-gradient(
        115deg,
        #D5A6B4 0%,
        #CC9FB4 27%,
        #BFA0BD 62%,
        #AA91B9 100%
      )
    `,
  }}
/>


        {/* Warm dusty-rose bloom — left side */}

        <div
          className="
            absolute left-[-8%] top-[8%]
            h-[28rem] w-[34rem]
            rounded-full
            blur-[150px]
          "
          style={{
            background:
              'radial-gradient(circle, rgba(166,76,97,0.18) 0%, rgba(166,76,97,0.08) 40%, transparent 72%)',
          }}
        />

        {/* Soft lilac haze — right side */}

        <div
          className="
            absolute right-[-8%] top-[14%]
            h-[28rem] w-[34rem]
            rounded-full
            blur-[155px]
          "
          style={{
            background:
              'radial-gradient(circle, rgba(201,194,227,0.34) 0%, rgba(201,194,227,0.16) 42%, transparent 75%)',
          }}
        />

        {/* Burgundy-aubergine depth — upper middle */}

        <div
          className="
            absolute left-[26%] top-[2%]
            h-[20rem] w-[30rem]
            rounded-full
            blur-[145px]
          "
          style={{
            background:
              'radial-gradient(circle, rgba(74,34,58,0.12) 0%, rgba(90,59,140,0.07) 42%, transparent 72%)',
          }}
        />

        {/* Terracotta warmth — lower left */}

        <div
          className="
            absolute left-[6%] bottom-[-10%]
            h-[18rem] w-[24rem]
            rounded-full
            blur-[135px]
          "
          style={{
            background:
              'radial-gradient(circle, rgba(184,116,98,0.16) 0%, rgba(184,116,98,0.07) 40%, transparent 72%)',
          }}
        />

        {/* Contact-bridge glow — lower right */}

        <div
          className="
            absolute right-[4%] bottom-[-12%]
            h-[22rem] w-[28rem]
            rounded-full
            blur-[150px]
          "
          style={{
            background:
              'radial-gradient(circle, rgba(90,59,140,0.12) 0%, rgba(201,194,227,0.14) 44%, transparent 76%)',
          }}
        />

        {/* Very soft center lift to avoid flatness */}

        <div
          className="
            absolute left-1/2 top-[34%]
            h-[20rem] w-[40rem]
            -translate-x-1/2
            rounded-full
            blur-[130px]
          "
          style={{
            background:
              'radial-gradient(circle, rgba(255,248,249,0.45) 0%, rgba(255,248,249,0.18) 38%, transparent 75%)',
          }}
        />
      </div>

      {/* ============================================== */}
      {/* FOUR ENCHANTED TOOLKIT CARDS                   */}
      {/* ============================================== */}

      <div className="relative z-10">
        <ArcaneToolkitGateway
          progress={openingProgress}
        />
      </div>
    </section>
  );
}
