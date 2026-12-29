'use client';

import './hero-living-matter.css';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';

/* ============================================================
   AETHER & ALLOY — LIVING MATTER

   HERO → HEADER
   SIGNATURE + SPECTACLES SCROLL HANDOFF
   ============================================================ */

const SIGNATURE =
  '/images/naily-signature-ink-v2.png';

const GLASSES =
  '/images/naily-signature-glasses-v2.png';

/* ============================================================
   SCROLL TIMELINE
   ============================================================ */

const START = 0.78;
const FINISH = 0.96;

/* ============================================================
   APPROVED HEADER SPECTACLE POSITION
   ============================================================ */

const GLASSES_WIDTH = 550;
const GLASSES_HEIGHT = 390;

const GLASSES_X = 2;
const GLASSES_Y = 0;

const GLASSES_ANCHOR_X = 0.28;
const GLASSES_ANCHOR_Y = 0.50;

const GLASSES_ROTATION = -12;

/* ============================================================
   TYPES
   ============================================================ */

type Box = {
  x: number;
  y: number;
  width: number;
  height: number;
};

/* ============================================================
   HELPERS
   ============================================================ */

const clamp = (value: number) =>
  Math.max(0, Math.min(1, value));

const lerp = (
  start: number,
  end: number,
  progress: number,
) => start + (end - start) * progress;

const ease = (value: number) => {
  const t = clamp(value);

  return t * t * (3 - 2 * t);
};

const measure = (element: Element): Box => {
  const rect = element.getBoundingClientRect();

  return {
    x: rect.left,
    y: rect.top,
    width: rect.width,
    height: rect.height,
  };
};

const interpolate = (
  from: Box,
  to: Box,
  progress: number,
): Box => ({
  x: lerp(from.x, to.x, progress),
  y: lerp(from.y, to.y, progress),
  width: lerp(from.width, to.width, progress),
  height: lerp(from.height, to.height, progress),
});

/* ============================================================
   COMPONENT
   ============================================================ */

export function HeroHeaderHandoff() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    /* ========================================================
       DOM REFERENCES
       ======================================================== */

    const hero = document.querySelector<HTMLElement>(
      '[data-portfolio-hero]',
    );

    const signatureSource =
      document.querySelector<HTMLElement>(
        '[data-hero-signature-source]',
      );

    const glassesSource =
      document.querySelector<HTMLElement>(
        '[data-hero-glasses-source]',
      );

    const glassesLayer =
      document.querySelector<HTMLElement>(
        '[data-hero-glasses-layer]',
      );

    const signatureTarget =
      document.querySelector<HTMLElement>(
        '[data-header-signature-target]',
      );

    const contactTarget =
      document.querySelector<HTMLElement>(
        '[data-header-glasses-target]',
      );

    const signatureTraveler =
      document.querySelector<HTMLElement>(
        '[data-traveling-signature]',
      );

    const glassesTraveler =
      document.querySelector<HTMLElement>(
        '[data-traveling-glasses]',
      );

    if (
      !hero ||
      !signatureSource ||
      !glassesSource ||
      !glassesLayer ||
      !signatureTarget ||
      !contactTarget ||
      !signatureTraveler ||
      !glassesTraveler
    ) {
      return;
    }

    /* ========================================================
       VIEWPORT PREFERENCES
       ======================================================== */

    const desktop = window.matchMedia(
      '(min-width: 1024px)',
    );

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    );

    let frameId = 0;

    let cachedSignature: Box | null = null;
    let cachedGlasses: Box | null = null;

    /* ========================================================
       WEIGHTED SPECTACLE RESPONSE
       ======================================================== */

    let swingFrame = 0;
    let swingAngle = 0;
    let swingVelocity = 0;
    let swingTime = 0;

    const originalGlassesRotate =
      glassesSource.style.rotate;

    const originalGlassesOrigin =
      glassesSource.style.transformOrigin;

    glassesSource.style.transformOrigin =
      '55% 12%';

    const resetSwing = () => {
      if (swingFrame) {
        cancelAnimationFrame(swingFrame);
      }

      swingFrame = 0;
      swingAngle = 0;
      swingVelocity = 0;
      swingTime = 0;

      glassesSource.style.rotate =
        originalGlassesRotate;
    };

    const animateSwing = (time: number) => {
      swingFrame = 0;

      if (
        reducedMotion.matches ||
        !desktop.matches ||
        document.hidden ||
        glassesLayer.style.visibility === 'hidden'
      ) {
        resetSwing();
        return;
      }

      const dt = swingTime
        ? Math.min(
            (time - swingTime) / 1000,
            0.032,
          )
        : 1 / 60;

      swingTime = time;

      const acceleration =
        -24 * swingAngle -
        3.8 * swingVelocity;

      swingVelocity += acceleration * dt;

      swingAngle += swingVelocity * dt;

      glassesSource.style.rotate =
        `${swingAngle}deg`;

      if (
        Math.abs(swingAngle) > 0.025 ||
        Math.abs(swingVelocity) > 0.025
      ) {
        swingFrame =
          requestAnimationFrame(animateSwing);
      } else {
        resetSwing();
      }
    };

    const nudgeGlasses = (
      event: PointerEvent,
    ) => {
      if (
        reducedMotion.matches ||
        !desktop.matches ||
        event.pointerType === 'touch' ||
        glassesLayer.style.visibility === 'hidden'
      ) {
        return;
      }

      const bounds =
        glassesSource.getBoundingClientRect();

      const center =
        bounds.left + bounds.width / 2;

      const direction =
        event.clientX < center ? -1 : 1;

      swingVelocity = Math.max(
        -32,
        Math.min(
          32,
          swingVelocity + direction * 23,
        ),
      );

      if (!swingFrame) {
        swingTime = 0;

        swingFrame =
          requestAnimationFrame(animateSwing);
      }
    };

    /* ========================================================
       VISIBILITY
       ======================================================== */

    const showOriginals = () => {
      signatureSource.style.visibility =
        'visible';

      glassesLayer.style.visibility =
        'visible';
    };

    const hideOriginals = () => {
      resetSwing();

      signatureSource.style.visibility =
        'hidden';

      glassesLayer.style.visibility =
        'hidden';
    };

    const hideTravelers = () => {
      signatureTraveler.style.visibility =
        'hidden';

      glassesTraveler.style.visibility =
        'hidden';
    };

    /* ========================================================
       PLACE TRAVELLING ARTWORK
       ======================================================== */

    const place = (
      element: HTMLElement,
      rect: Box,
      rotation = 0,
    ) => {
      element.style.left = `${rect.x}px`;
      element.style.top = `${rect.y}px`;

      element.style.width =
        `${rect.width}px`;

      element.style.height =
        `${rect.height}px`;

      element.style.transform =
        `rotate(${rotation}deg)`;

      element.style.visibility = 'visible';
    };

    /* ========================================================
       SINGLE SCROLL UPDATE
       ======================================================== */

    const update = () => {
      frameId = 0;

      const enabled =
        desktop.matches &&
        !reducedMotion.matches;

      if (!enabled) {
        resetSwing();

        showOriginals();
        hideTravelers();

        return;
      }

      /* The continuous Hero now owns the physical
   signature and spectacle handoff. */

if (
    hero.closest(
        '[data-physical-header-flight="true"]',
    )
) {
    hideOriginals();
    hideTravelers();

    return;
}

      /* ------------------------------------------------------
         HERO SCROLL PROGRESS
         ------------------------------------------------------ */

      const heroRect =
        hero.getBoundingClientRect();

      const scrollDistance = Math.max(
        1,
        hero.offsetHeight - window.innerHeight,
      );

      const progress = clamp(
        -heroRect.top / scrollDistance,
      );

      const raw = clamp(
        (progress - START) / (FINISH - START),
      );

      /* ------------------------------------------------------
         BEFORE HANDOFF
         ------------------------------------------------------ */

      if (progress < START) {
        showOriginals();
        hideTravelers();

        cachedSignature =
          measure(signatureSource);

        // Measure the original resting geometry,
        // not the temporarily rotated bounding box.

        const currentRotate =
          glassesSource.style.rotate;

        glassesSource.style.rotate =
          originalGlassesRotate;

        cachedGlasses =
          measure(glassesSource);

        glassesSource.style.rotate =
          currentRotate;

        return;
      }

      /* ------------------------------------------------------
         DIRECT LOAD FALLBACK
         ------------------------------------------------------ */

      if (!cachedSignature || !cachedGlasses) {
        cachedSignature =
          measure(signatureSource);

        const currentRotate =
          glassesSource.style.rotate;

        glassesSource.style.rotate =
          originalGlassesRotate;

        cachedGlasses =
          measure(glassesSource);

        glassesSource.style.rotate =
          currentRotate;
      }

      /* ------------------------------------------------------
         DESTINATION 01 — HEADER SIGNATURE
         ------------------------------------------------------ */

      const signatureDestination =
        measure(signatureTarget);

      /* ------------------------------------------------------
         DESTINATION 02 — LET'S TALK BUTTON
         ------------------------------------------------------ */

      const button = measure(contactTarget);

      const glassesDestination: Box = {
        x:
          button.x +
          button.width -
          GLASSES_WIDTH * GLASSES_ANCHOR_X +
          GLASSES_X,

        y:
          button.y +
          button.height -
          GLASSES_HEIGHT * GLASSES_ANCHOR_Y +
          GLASSES_Y,

        width: GLASSES_WIDTH,
        height: GLASSES_HEIGHT,
      };

      /* ------------------------------------------------------
         SIGNATURE MATERIAL RESPONSE
         ------------------------------------------------------ */

      const signatureT = ease(raw);

      signatureTraveler.style.setProperty(
        '--signature-material-position',
        `${120 - signatureT * 140}%`,
      );

      /* ------------------------------------------------------
         SPECTACLES ANIMATION PROGRESS
         ------------------------------------------------------ */

      const glassesT = ease(
        clamp((raw - 0.08) / 0.92),
      );

      /* ------------------------------------------------------
         INTERPOLATE POSITION AND SIZE
         ------------------------------------------------------ */

      const signatureRect = interpolate(
        cachedSignature,
        signatureDestination,
        signatureT,
      );

      const glassesRect = interpolate(
        cachedGlasses,
        glassesDestination,
        glassesT,
      );

      /* ------------------------------------------------------
         TRANSFER ARTWORK OWNERSHIP
         ------------------------------------------------------ */

      hideOriginals();

      place(
        signatureTraveler,
        signatureRect,
      );

      /* ------------------------------------------------------
         REVERSIBLE PENDULUM FLIGHT

         Additional rotation returns to zero at
         both endpoints of the handoff.
         ------------------------------------------------------ */

      const flightSwing =
        Math.sin(glassesT * Math.PI * 2) *
        Math.sin(glassesT * Math.PI) *
        11;

      place(
        glassesTraveler,
        glassesRect,
        lerp(
          0,
          GLASSES_ROTATION,
          glassesT,
        ) + flightSwing,
      );
    };

    /* ========================================================
       REQUEST ANIMATION FRAME
       ======================================================== */

    const schedule = () => {
      if (frameId) return;

      frameId =
        requestAnimationFrame(update);
    };

    const handleResize = () => {
      resetSwing();

      cachedSignature = null;
      cachedGlasses = null;

      schedule();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        resetSwing();
      } else {
        schedule();
      }
    };

    /* ========================================================
       INITIAL POSITIONING
       ======================================================== */

    update();

    /* ========================================================
       EVENT REGISTRATION
       ======================================================== */

    glassesSource.addEventListener(
      'pointerenter',
      nudgeGlasses,
    );

    glassesSource.addEventListener(
      'pointerdown',
      nudgeGlasses,
    );

    window.addEventListener(
      'scroll',
      schedule,
      { passive: true },
    );

    window.addEventListener(
      'resize',
      handleResize,
    );

    desktop.addEventListener(
      'change',
      handleResize,
    );

    reducedMotion.addEventListener(
      'change',
      handleResize,
    );

    document.addEventListener(
      'visibilitychange',
      handleVisibilityChange,
    );

    /* ========================================================
       COMPLETE CLEANUP
       ======================================================== */

    return () => {
      window.removeEventListener(
        'scroll',
        schedule,
      );

      window.removeEventListener(
        'resize',
        handleResize,
      );

      desktop.removeEventListener(
        'change',
        handleResize,
      );

      reducedMotion.removeEventListener(
        'change',
        handleResize,
      );

      glassesSource.removeEventListener(
        'pointerenter',
        nudgeGlasses,
      );

      glassesSource.removeEventListener(
        'pointerdown',
        nudgeGlasses,
      );

      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange,
      );

      if (frameId) {
        cancelAnimationFrame(frameId);
      }

      resetSwing();

      glassesSource.style.transformOrigin =
        originalGlassesOrigin;

      signatureTraveler.style.removeProperty(
        '--signature-material-position',
      );

      showOriginals();
      hideTravelers();
    };
  }, [mounted]);

  /* ==========================================================
     PORTAL MOUNT
     ========================================================== */

  if (!mounted) return null;

  return createPortal(
    <div
      aria-hidden="true"
      className="
        pointer-events-none
        fixed inset-0
        z-[70]
      "
    >
      {/* ====================================================
          TRAVELLING SIGNATURE
          ==================================================== */}

      <div
        data-traveling-signature
        className="
          pointer-events-none
          absolute
          invisible
        "
        style={{
          transformOrigin: 'center center',
        }}
      >
        <Image
          src={SIGNATURE}
          alt=""
          fill
          sizes="100vw"
          draggable={false}
          className="
            pointer-events-none
            select-none
            object-contain
            object-left
          "
        />
      </div>

      {/* ====================================================
          TRAVELLING SPECTACLES
          ==================================================== */}

      <div
        data-traveling-glasses
        className="
          pointer-events-none
          absolute
          invisible
        "
        style={{
          transformOrigin: '55% 12%',
        }}
      >
        <Image
          src={GLASSES}
          alt=""
          fill
          sizes="100vw"
          draggable={false}
          className="
            pointer-events-none
            select-none
            object-contain
            object-left
          "
        />
      </div>
    </div>,
    document.body,
  );
}