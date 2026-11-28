
'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';

/* ============================================================
   HERO → HEADER
   SIGNATURE + SPECTACLES SCROLL HANDOFF

   Signature:
   Hero → left header identity

   Spectacles:
   Hero → Let's talk button (bottom-right edge)

   Both animations are scroll-driven and reversible.
   ============================================================ */

// ============================================================
// ORIGINAL ARTWORK — DO NOT REPLACE
// ============================================================

const SIGNATURE =
  '/images/naily-signature-ink-v2.png';

const GLASSES =
  '/images/naily-signature-glasses-v2.png';

// ============================================================
// SCROLL TIMELINE
// Matches the morphing header navigation.
// ============================================================

const START = 0.78;
const FINISH = 0.96;

// ============================================================
// GLASSES — FINAL HEADER APPEARANCE
// ============================================================

// Preserve the approved image canvas dimensions.
const GLASSES_WIDTH = 550;
const GLASSES_HEIGHT = 390;

// Fine positioning, in pixels.
// Positive X = right; positive Y = down.
const GLASSES_X = 2;
const GLASSES_Y = 0;

// Canvas anchor relative to Let's talk's bottom-right corner.
// Higher X anchor = canvas moves left.
// Higher Y anchor = canvas moves up.
const GLASSES_ANCHOR_X = 0.28;
const GLASSES_ANCHOR_Y = 0.50;

// Gentle hanging tilt.
const GLASSES_ROTATION = -12;

// ============================================================
// TYPES
// ============================================================

type Box = {
  x: number;
  y: number;
  width: number;
  height: number;
};

// ============================================================
// HELPERS
// ============================================================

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

// ============================================================
// COMPONENT
// ============================================================

export function HeroHeaderHandoff() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    // --------------------------------------------------------
    // DOM REFERENCES
    // --------------------------------------------------------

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

    // --------------------------------------------------------
    // VIEWPORT PREFERENCES
    // --------------------------------------------------------

    const desktop = window.matchMedia(
      '(min-width: 1024px)',
    );

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    );

    let frameId = 0;

    let cachedSignature: Box | null = null;
    let cachedGlasses: Box | null = null;

    // --------------------------------------------------------
    // VISIBILITY
    // --------------------------------------------------------

    const showOriginals = () => {
      signatureSource.style.visibility = 'visible';
      glassesLayer.style.visibility = 'visible';
    };

    const hideOriginals = () => {
      signatureSource.style.visibility = 'hidden';
      glassesLayer.style.visibility = 'hidden';
    };

    const hideTravelers = () => {
      signatureTraveler.style.visibility = 'hidden';
      glassesTraveler.style.visibility = 'hidden';
    };

    // --------------------------------------------------------
    // PLACE A TRAVELING ARTWORK LAYER
    // --------------------------------------------------------

    const place = (
      element: HTMLElement,
      rect: Box,
      rotation = 0,
    ) => {
      element.style.left = `${rect.x}px`;
      element.style.top = `${rect.y}px`;
      element.style.width = `${rect.width}px`;
      element.style.height = `${rect.height}px`;
      element.style.transform =
        `rotate(${rotation}deg)`;
      element.style.visibility = 'visible';
    };

    // --------------------------------------------------------
    // SINGLE SCROLL UPDATE
    // --------------------------------------------------------

    const update = () => {
      frameId = 0;

      const enabled =
        desktop.matches &&
        !reducedMotion.matches;

      if (!enabled) {
        showOriginals();
        hideTravelers();
        return;
      }

      // ------------------------------------------------------
      // HERO SCROLL PROGRESS
      // ------------------------------------------------------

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

      // ------------------------------------------------------
      // BEFORE HANDOFF — ORIGINAL HERO ARTWORK
      // ------------------------------------------------------

      if (progress < START) {
        showOriginals();
        hideTravelers();

        // Capture the original positions before movement.
        cachedSignature =
          measure(signatureSource);

        cachedGlasses =
          measure(glassesSource);

        return;
      }

      // Fallback for direct loads at a saved scroll position.
      if (!cachedSignature || !cachedGlasses) {
        cachedSignature =
          measure(signatureSource);

        cachedGlasses =
          measure(glassesSource);
      }

      // ------------------------------------------------------
      // DESTINATION 01 — HEADER SIGNATURE
      // ------------------------------------------------------

      const signatureDestination =
        measure(signatureTarget);

      // ------------------------------------------------------
      // DESTINATION 02 — LET'S TALK BUTTON
      // ------------------------------------------------------

      /*
        The portal is fixed to the viewport, so
        getBoundingClientRect() already provides
        the correct coordinate system.

        We anchor the glasses canvas to the
        button's bottom-right edge.
      */

      const button =
        measure(contactTarget);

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

      // ------------------------------------------------------
      // ANIMATION PROGRESS
      // ------------------------------------------------------

      const signatureT = ease(raw);

      // Spectacles start just after the signature.
      const glassesT = ease(
        clamp((raw - 0.08) / 0.92),
      );

      // ------------------------------------------------------
      // INTERPOLATE POSITION AND SIZE
      // ------------------------------------------------------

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

      // ------------------------------------------------------
      // TRANSFER OWNERSHIP TO MOVING ARTWORK
      // ------------------------------------------------------

      hideOriginals();

      // Signature: original Hero → left header.
      place(
        signatureTraveler,
        signatureRect,
      );

      // Spectacles: original Hero → Let's talk.
      place(
        glassesTraveler,
        glassesRect,
        lerp(
          0,
          GLASSES_ROTATION,
          glassesT,
        ),
      );
    };

    // --------------------------------------------------------
    // REQUEST ANIMATION FRAME
    // --------------------------------------------------------

    const schedule = () => {
      if (frameId) return;

      frameId =
        requestAnimationFrame(update);
    };

    const handleResize = () => {
      cachedSignature = null;
      cachedGlasses = null;

      schedule();
    };

    // Initial positioning.
    update();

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

    // --------------------------------------------------------
    // CLEANUP
    // --------------------------------------------------------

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

      if (frameId) {
        cancelAnimationFrame(frameId);
      }

      showOriginals();
      hideTravelers();
    };
  }, [mounted]);

  // ----------------------------------------------------------
  // PORTAL MOUNT
  // ----------------------------------------------------------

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
      {/* ====================================================== */}
      {/* TRAVELING SIGNATURE                                    */}
      {/* ====================================================== */}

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
          className="
            pointer-events-none
            object-contain
            object-left
          "
        />
      </div>

      {/* ====================================================== */}
      {/* TRAVELING SPECTACLES                                   */}
      {/* ====================================================== */}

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
          className="
            pointer-events-none
            object-contain
            object-left
          "
        />
      </div>
    </div>,
    document.body,
  );
}
