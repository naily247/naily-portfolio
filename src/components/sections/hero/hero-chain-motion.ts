/* ============================================================
   AETHER & ALLOY — SHARED MECHANICAL TIMELINE

   The mechanical surface remains stationary until
   BOTH chains have completed their engagement.

   All components derive their positions from this
   single source of geometry.
   ============================================================ */

export type ChainSide = 'left' | 'right';

export const CHAIN_POSITIONS = {
  left: 7.3,
  right: 92.7,
} as const;

export const CHAIN_TIMINGS = {
  left: {
    start: 0.08,
    engage: 0.46,
  },

  right: {
    start: 0.12,
    engage: 0.51,
  },
} as const;

/* ============================================================
   MASTER TIMELINE
   ============================================================ */

export const PULL_START = 0.60;
export const PULL_END = 0.88;

export const DOCK_EDGE = 101.2;
export const FINAL_EDGE = -32;

export const FINAL_SLOPE = 19;

/*
 * The eyelet extends slightly above the parked
 * surface, allowing the hook to engage visibly
 * while the actual About panel remains hidden.
 */

export const EYELET_OFFSET = 36;

/* ============================================================
   INTERPOLATION
   ============================================================ */

export function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function mix(
  from: number,
  to: number,
  amount: number,
) {
  return from + (to - from) * amount;
}

export function smoothstep(value: number) {
  const t = clamp(value);

  return t * t * (3 - 2 * t);
}

/* ============================================================
   SURFACE GEOMETRY

   Before 0.60:
   Completely stationary below the viewport.

   After 0.60:
   Surface rises and gradually acquires its
   original diagonal inclination.
   ============================================================ */

export function getSurfacePose(
  progress: number,
) {
  const pull = smoothstep(
    (progress - PULL_START) /
    (PULL_END - PULL_START),
  );

  const tilt = smoothstep(
    (progress - PULL_START) / 0.11,
  );

  const left = mix(
    DOCK_EDGE,
    FINAL_EDGE,
    pull,
  );

  const slope = FINAL_SLOPE * tilt;

  return {
    left,
    right: left - slope,
    slope,
    pull,
  };
}

/* ============================================================
   EXACT EDGE POSITION AT A HORIZONTAL COORDINATE
   ============================================================ */

export function getEdgeAt(
  progress: number,
  x: number,
) {
  const surface = getSurfacePose(progress);

  return (
    surface.left -
    surface.slope * (x / 100)
  );
}

/* ============================================================
   CHAIN GEOMETRY

   During descent:
   Chain moves independently towards the eyelet.

   After engagement:
   Its endpoint is mathematically attached to
   the actual moving surface.
   ============================================================ */

export function getChainPose(
  progress: number,
  side: ChainSide,
) {
  const x = CHAIN_POSITIONS[side];

  const timing = CHAIN_TIMINGS[side];

  const edge = getEdgeAt(progress, x);

  const engaged =
    progress >= timing.engage;

  const local = clamp(
    (progress - timing.start) /
    (timing.engage - timing.start),
  );

  const descent = smoothstep(local);

  const hookY = engaged
    ? edge
    : mix(-18, DOCK_EDGE, descent);

  const direction =
    side === 'left' ? -1 : 1;

  const sway = engaged
    ? 0
    : Math.sin(local * Math.PI * 2) *
      (1 - local) *
      9 *
      direction;

  const hookRotation = mix(
    direction * 0.18,
    direction * 1.05,
    descent,
  );

  return {
    x,
    edge,
    hookY,
    sway,
    hookRotation,
    engaged,
    visible: progress > timing.start,
  };
}