
'use client';

import type {
  ReactNode,
  Ref,
} from 'react';

import type { MotionValue } from 'motion/react';

import { Toolkit } from '@/components/sections/toolkit';

import { SignalVaultCinematicFinale } from '@/components/sections/contact/SignalVaultCinematicFinale';

type ToolkitContactTransitionProps = {
  openingShellRef?: Ref<HTMLDivElement>;
  openingOverlay?: ReactNode;
  openingProgress?: MotionValue<number>;
};

/* ============================================================
   TOOLKIT → CONTACT

   ONE SHARED BACKGROUND

   Toolkit and Contact sit on the exact same
   continuous atmospheric surface.

   Contact's own color transformation takes
   over as it enters the viewport.

   No additional scroll area.
   No gradient reset between sections.
   ============================================================ */

const SHARED_BACKGROUND = `
  radial-gradient(
    ellipse 70% 75% at 3% 28%,
    rgba(166,76,97,0.19),
    transparent 78%
  ),
  radial-gradient(
    ellipse 65% 85% at 95% 62%,
    rgba(90,59,140,0.15),
    transparent 80%
  ),
  linear-gradient(
    115deg,
    #D5A6B4 0%,
    #CC9FB4 27%,
    #BFA0BD 62%,
    #AA91B9 100%
  )
`;

export function ToolkitContactTransition({
  openingShellRef,
  openingOverlay,
  openingProgress,
}: ToolkitContactTransitionProps = {}) {
  return (
    <div
      className="relative w-full"
      style={{
        background: SHARED_BACKGROUND,
      }}
    >
      {/* ORIGINAL TOOLKIT OPENING SHELL */}

      <div
        ref={openingShellRef}
        className="relative z-0"
      >
        <div className="relative z-0">
          <Toolkit
            openingProgress={openingProgress}
          />
        </div>

        {openingOverlay}
      </div>

      {/* CONTACT USES THE SAME BACKGROUND */}

      <SignalVaultCinematicFinale />
    </div>
  );
}
