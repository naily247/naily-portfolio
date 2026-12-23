'use client';

import {
  ToolkitContactTransition,
} from '@/components/sections/toolkit-contact-transition';

/* ============================================================
   EXPERIENCE → TOOLKIT

   The Alloy Toolkit owns its entire scroll choreography.

   - Metallic arrival
   - Four sculptural formations
   - Technology collection transitions
   - Metallic departure

   Contact continues in the existing document flow.
   ============================================================ */

export function ExperienceToToolkitTransition() {
  return (
    <div className="relative isolate">
      <ToolkitContactTransition />
    </div>
  );
}