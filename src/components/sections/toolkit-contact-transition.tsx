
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

/*
 * TOOLKIT → SIGNAL VAULT → CONTACT
 *
 * Keep the original Experience → Toolkit
 * opening shell exactly as before.
 *
 * Toolkit exists only once.
 *
 * The final Contact section is now the
 * animated Signal Vault / Living Invitation.
 *
 * No separate Toolkit → Contact pin is
 * created in this wrapper.
 */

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
      {/* ============================================= */}
      {/* TOOLKIT — ORIGINAL OPENING SHELL             */}
      {/* ============================================= */}

      <div
        ref={openingShellRef}
        className="relative z-0"
      >
        {/* One real Toolkit instance */}

        <div className="relative z-0">
          <Toolkit openingProgress={openingProgress} />
        </div>

        {/*
         * Preserve the existing magical opening
         * supplied by ExperienceToToolkitTransition.
         *
         * This includes the vault doors, flying
         * tarot cards and their destination landing.
         */}

        {openingOverlay}
      </div>

      {/* ============================================= */}
      {/* FINAL CORRESPONDENCE                          */}
      {/* ============================================= */}

      <SignalVaultCinematicFinale />
    </div>
  );
}
