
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
        bg-nocturne-ivory
        text-nocturne-midnight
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
        {/* Soft orchid radiance */}

        <div
          className="
            absolute left-[7%] top-[9%]
            h-[25rem] w-[29rem]
            rounded-full
            bg-[#5A3B8C]/[0.045]
            blur-[135px]
          "
        />

        {/* Pearlescent lilac glow */}

        <div
          className="
            absolute right-[7%] top-[23%]
            h-[23rem] w-[27rem]
            rounded-full
            bg-[#C9C2E3]/[0.18]
            blur-[140px]
          "
        />

        {/* Muted rose illumination */}

        <div
          className="
            absolute left-[28%] top-[55%]
            h-[24rem] w-[35rem]
            rounded-full
            bg-[#A64C61]/[0.035]
            blur-[145px]
          "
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
