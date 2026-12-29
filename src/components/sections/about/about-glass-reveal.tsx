
'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import type { PointerEvent } from 'react';

import Image from 'next/image';

import {
  useReducedMotion,
} from 'motion/react';

import type {
  MotionValue,
} from 'motion/react';

/* ============================================================
   ABOUT — DIGITAL GLASS DOPPELGÄNGER
   ============================================================ */

type Props = {
  progress: MotionValue<number>;
};

const ORIGINAL =
  '/images/naily-about-approved-2026.png';

const DIGITAL =
  '/images/naily-portrait-digital-glass.png';

const DESKTOP_RADIUS = 235;
const TOUCH_RADIUS = 150;

/* ============================================================
   ORIGINAL PORTRAIT — APPROVED POSITION
   Do not change these values.
   ============================================================ */

const ORIGINAL_SCALE = 1;

const ORIGINAL_X = '3%';
const ORIGINAL_Y = '-3%';

/* ============================================================
   DIGITAL PORTRAIT — MATCH ORIGINAL GEOMETRY

   Both portrait layers use identical transforms
   so the masked reveal can replace the original
   without introducing a scale difference.
   ============================================================ */

const DIGITAL_SCALE = ORIGINAL_SCALE;

const DIGITAL_X = ORIGINAL_X;
const DIGITAL_Y = ORIGINAL_Y;

// Enable the digital reveal only after the portrait
// has completed its movement to the right.
// Portrait reaches its final position at progress 0.90.

const ACTIVATE_AT = 0.92;

type PointerData = {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  radius: number;
  targetRadius: number;
  trackingTouch: boolean;
  touchId: number | null;
};

export function AboutGlassReveal({
  progress,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);

  const rafRef = useRef<number | null>(null);

  const reduceMotion =
    Boolean(useReducedMotion());

  const [ready, setReady] = useState(false);

  const pointer = useRef<PointerData>({
    x: -999,
    y: -999,
    targetX: -999,
    targetY: -999,
    radius: 0,
    targetRadius: 0,
    trackingTouch: false,
    touchId: null,
  });

  /* ==========================================================
     SCROLL ACTIVATION
     ========================================================== */

  useEffect(() => {
    const update = (value: number) => {
      const active =
        reduceMotion || value >= ACTIVATE_AT;

      setReady((previous) =>
        previous === active ? previous : active,
      );
    };

    update(progress.get());

    return progress.on('change', update);
  }, [progress, reduceMotion]);

  /* ==========================================================
     SINGLE ANIMATION LOOP
     ========================================================== */

  const animateMask = useCallback(() => {
    const reveal = revealRef.current;
    const data = pointer.current;

    if (!reveal) {
      rafRef.current = null;
      return;
    }

    const positionFactor =
      reduceMotion ? 1 : 0.14;

    const radiusFactor =
      reduceMotion ? 1 : 0.12;

    data.x +=
      (data.targetX - data.x) *
      positionFactor;

    data.y +=
      (data.targetY - data.y) *
      positionFactor;

    data.radius +=
      (data.targetRadius - data.radius) *
      radiusFactor;

    reveal.style.setProperty(
      '--reveal-x',
      `${data.x}px`,
    );

    reveal.style.setProperty(
      '--reveal-y',
      `${data.y}px`,
    );

    reveal.style.setProperty(
      '--reveal-radius',
      `${data.radius}px`,
    );

    const moving =
      Math.abs(data.targetX - data.x) > 0.25 ||
      Math.abs(data.targetY - data.y) > 0.25 ||
      Math.abs(
        data.targetRadius - data.radius,
      ) > 0.25;

    if (moving) {
      rafRef.current =
        requestAnimationFrame(animateMask);
    } else {
      rafRef.current = null;
    }
  }, [reduceMotion]);

  const requestFrame = useCallback(() => {
    if (rafRef.current !== null) return;

    rafRef.current =
      requestAnimationFrame(animateMask);
  }, [animateMask]);

  /* ==========================================================
     POINTER POSITION
     ========================================================== */

  const movePointer = (
    event: PointerEvent<HTMLDivElement>,
  ) => {
    if (!ready) return;

    const isMouse =
      event.pointerType === 'mouse';

    if (
      !isMouse &&
      (
        !pointer.current.trackingTouch ||
        pointer.current.touchId !== event.pointerId
      )
    ) {
      return;
    }

    const bounds =
      rootRef.current?.getBoundingClientRect();

    if (!bounds) return;

    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;

    const data = pointer.current;

    if (data.x === -999 || data.radius < 0.5) {
      data.x = x;
      data.y = y;
    }

    data.targetX = x;
    data.targetY = y;

    data.targetRadius = isMouse
      ? DESKTOP_RADIUS
      : TOUCH_RADIUS;

    requestFrame();
  };

  const closeReveal = () => {
    pointer.current.targetRadius = 0;
    requestFrame();
  };

  const startTouch = (
    event: PointerEvent<HTMLDivElement>,
  ) => {
    if (
      !ready ||
      event.pointerType === 'mouse'
    ) {
      return;
    }

    pointer.current.trackingTouch = true;
    pointer.current.touchId = event.pointerId;

    try {
      event.currentTarget.setPointerCapture(
        event.pointerId,
      );
    } catch {
      // Pointer capture may not be available.
    }

    movePointer(event);
  };

  const endTouch = (
    event: PointerEvent<HTMLDivElement>,
  ) => {
    if (
      pointer.current.touchId !==
      event.pointerId
    ) {
      return;
    }

    pointer.current.trackingTouch = false;
    pointer.current.touchId = null;

    closeReveal();

    if (
      event.currentTarget.hasPointerCapture(
        event.pointerId,
      )
    ) {
      event.currentTarget.releasePointerCapture(
        event.pointerId,
      );
    }
  };

  /* ==========================================================
     CLOSE WHEN THE PORTRAIT IS NOT SETTLED
     ========================================================== */

  useEffect(() => {
    if (ready) return;

    pointer.current.trackingTouch = false;
    pointer.current.touchId = null;
    pointer.current.targetRadius = 0;

    requestFrame();
  }, [ready, requestFrame]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  /* ==========================================================
     FEATHERED CIRCULAR MASK
     ========================================================== */

  const mask = `
    radial-gradient(
      circle var(--reveal-radius, 0px)
      at var(--reveal-x, -999px)
         var(--reveal-y, -999px),
      rgba(255,255,255,0.94) 0%,
      rgba(255,255,255,0.94) 62%,
      rgba(255,255,255,0.72) 76%,
      rgba(255,255,255,0.28) 90%,
      transparent 100%
    )
  `;

  /* ==========================================================
     RENDER
     ========================================================== */

  return (
    <div
      ref={rootRef}
      className={`
        aether-portrait-integration relative h-full w-full
        ${
          ready
            ? 'pointer-events-auto'
            : 'pointer-events-none'
        }
      `}
      style={{
        touchAction: ready ? 'none' : 'auto',
      }}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') {
          movePointer(event);
        }
      }}
      onPointerMove={movePointer}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') {
          closeReveal();
        }
      }}
      onPointerDown={startTouch}
      onPointerUp={endTouch}
      onPointerCancel={endTouch}
    >
      {/* ======================================================
          BASE PORTRAIT — UNCHANGED
          ====================================================== */}


<Image
  src={ORIGINAL}
  alt="Portrait of Naily Ashvitha"
  fill
  priority
  sizes="(max-width: 1024px) 44vw, 40vw"
  className="
    pointer-events-none
    select-none
    object-contain
    object-bottom
    drop-shadow-[0_24px_44px_rgba(109,18,63,0.10)]
  "
  style={{
    transform: `
      translate(${ORIGINAL_X}, ${ORIGINAL_Y})
      scale(${ORIGINAL_SCALE})
    `,
    transformOrigin: 'bottom center',
  }}
/>


      {/* ======================================================

{/* ======================================================
    DIGITAL PORTRAIT — MASKED REVEAL

    The reveal mask stays fixed.

    Only the image inside it is transformed.

    Original photograph remains unchanged.
    ====================================================== */}

<div
  ref={revealRef}
  aria-hidden="true"
  className="
    pointer-events-none
    absolute inset-0
    select-none
  "
  style={{
    maskImage: mask,
    WebkitMaskImage: mask,
  }}
>
  <Image
    src={DIGITAL}
    alt=""
    fill
    priority
    sizes="(max-width: 1024px) 44vw, 40vw"
    className="
      pointer-events-none
      select-none
      object-contain
      object-bottom
    "
    style={{
      transform: `
        translate(${DIGITAL_X}, ${DIGITAL_Y})
        scale(${DIGITAL_SCALE})
      `,
      transformOrigin: 'bottom center',
    }}
  />
</div>

    </div>
  );
}
