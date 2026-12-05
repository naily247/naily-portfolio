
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
   ORIGINAL STRUCTURE RESTORED
   ============================================================ */

export function ToolkitContactTransition({
  openingShellRef,
  openingOverlay,
  openingProgress,
}: ToolkitContactTransitionProps = {}) {
  return (
    <div
      className="
        relative w-full
        bg-nocturne-ivory
      "
    >
      {/* TOOLKIT OPENING SHELL */}

      <div
        ref={openingShellRef}
        className="relative z-0"
      >
        {/* ONE TOOLKIT INSTANCE */}

        <div className="relative z-0">
          <Toolkit
            openingProgress={openingProgress}
          />
        </div>

        {/* ORIGINAL PURPLE OPENING */}

        {openingOverlay}
      </div>

      {/* CONTACT */}

      <SignalVaultCinematicFinale />
    </div>
  );
}
