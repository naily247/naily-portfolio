'use client';

import { useEffect } from 'react';

import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/* ============================================================
   EXPERIENCE — LOCAL SCROLL SENSITIVITY

   Only modifies mouse wheel and trackpad scroll distance.

   Does not modify:
   - Animation timelines
   - Section heights
   - Sticky positioning
   - Credential archive transforms
   - GSAP choreography
   - Programmatic navigation
   ============================================================ */

type ScrollZone = {
  start: number;
  end: number;
  multiplier: number;
};

/*
 * Original Experience timeline positions.
 *
 * These match the existing MoreToExperienceTransition.
 */

const EXPERIENCE_TIMELINE_END = 0.77;

const SCHOOL_SCROLL_MULTIPLIER = 0.65;

const CREDENTIAL_ARRIVAL_MULTIPLIER = 0.80;

const CREDENTIAL_HOLD_MULTIPLIER = 0.35;


/* ============================================================
   LOCAL SCROLL DISTANCE
   ============================================================ */

function adjustScrollDistance(
  start: number,
  delta: number,
  zones: ScrollZone[],
): number {
  if (!delta) return 0;

  const direction = Math.sign(delta);

  let remaining = Math.abs(delta);

  let position = start;

  /*
   * Respect zone boundaries even during larger
   * trackpad gestures.
   */

  const boundaries = Array.from(
    new Set(
      zones.flatMap((zone) => [
        zone.start,
        zone.end,
      ]),
    ),
  )
    .filter((boundary) =>
      direction > 0
        ? boundary > position
        : boundary < position,
    )
    .sort((a, b) =>
      direction > 0 ? a - b : b - a,
    );

  for (const boundary of boundaries) {
    const distance = Math.abs(
      boundary - position,
    );

    const midpoint =
      (position + boundary) / 2;

    const multiplier =
      zones.find(
        (zone) =>
          midpoint >= zone.start &&
          midpoint < zone.end,
      )?.multiplier ?? 1;

    const requiredInput =
      distance / multiplier;

    if (remaining <= requiredInput) {
      return (
        position -
        start +
        direction *
          remaining *
          multiplier
      );
    }

    remaining -= requiredInput;

    position = boundary;
  }

  return (
    position -
    start +
    direction * remaining
  );
}


/* ============================================================
   SMOOTH SCROLL PROVIDER
   ============================================================ */

export function SmoothScrollProvider() {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    /* Existing native scrolling diagnostic fallback. */

    const nativeScroll = new URLSearchParams(
      window.location.search,
    ).get('nativeScroll') === '1';

    if (prefersReducedMotion || nativeScroll) {
      ScrollTrigger.refresh();
      return;
    }

    const lenis: Lenis = new Lenis({
      autoRaf: false,

      orientation: 'vertical',

      gestureOrientation: 'vertical',

      smoothWheel: true,

      syncTouch: false,

      lerp: 0.16,

      wheelMultiplier: 1,

      anchors: true,

      /* ======================================================
         LOCAL SCROLL REFINEMENT

         All other sections retain their original
         scroll sensitivity.
         ====================================================== */

      virtualScroll: (data): boolean => {
        const { event, deltaY } = data;

        /*
         * Leave touch scrolling, horizontal gestures
         * and browser zoom gestures untouched.
         */

        if (
          !(event instanceof WheelEvent) ||
          event.ctrlKey ||
          event.shiftKey ||
          Math.abs(data.deltaX) >
            Math.abs(deltaY) ||
          !deltaY
        ) {
          return true;
        }

        /*
         * Reuse the existing stationary Credentials
         * navigation anchor.

         * No new elements or changes to layout.
         */

        const anchor =
          document.querySelector<HTMLElement>(
            '[data-credentials-pin-target]',
          );

        const track = anchor?.parentElement;

        if (!track) return true;

        const rect =
          track.getBoundingClientRect();

        const trackStart =
          rect.top + window.scrollY;

        const trackTravel =
          track.offsetHeight -
          window.innerHeight;

        if (trackTravel <= 0) return true;

        /*
         * Convert the existing animation progress
         * into actual document scroll coordinates.
         */

        const toScrollPosition = (
          progress: number,
        ) =>
          trackStart +
          trackTravel *
            (
              progress /
              EXPERIENCE_TIMELINE_END
            );

        /*
         * School receives slightly more deliberate
         * scrolling while its content is readable.
         *
         * Credentials retains its original arrival,
         * followed by reduced scroll sensitivity
         * during its existing fully visible interval.
         */

        const zones: ScrollZone[] = [
          {
            start: toScrollPosition(0.55),
            end: toScrollPosition(0.69),
            multiplier:
              SCHOOL_SCROLL_MULTIPLIER,
          },

          {
            start: toScrollPosition(0.705),
            end: toScrollPosition(0.755),
            multiplier:
              CREDENTIAL_ARRIVAL_MULTIPLIER,
          },

          {
            start: toScrollPosition(0.755),
            end: toScrollPosition(0.77),
            multiplier:
              CREDENTIAL_HOLD_MULTIPLIER,
          },
        ];

        data.deltaY = adjustScrollDistance(
  lenis.targetScroll,
  deltaY,
  zones,
);

return true;
},
    });

    const handlePortfolioInstantScroll = (
    event: Event,
) => {
    const scrollEvent = event as CustomEvent<{
        top: number;
    }>;

    const top = scrollEvent.detail?.top;

    if (!Number.isFinite(top)) return;

    scrollEvent.preventDefault();

    lenis.scrollTo(top, {
        immediate: true,
        force: true,
    });
};

window.addEventListener(
    'portfolio-instant-scroll',
    handlePortfolioInstantScroll,
);

    /* ======================================================
       ORIGINAL LENIS + GSAP SYNCHRONIZATION

       Completely preserved.
       ====================================================== */

    const updateScrollTrigger = () => {
      ScrollTrigger.update();
    };

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    lenis.on(
      'scroll',
      updateScrollTrigger,
    );

    gsap.ticker.add(updateLenis);

    gsap.ticker.lagSmoothing(0);

    const refreshFrame =
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });

    return () => {
      cancelAnimationFrame(
        refreshFrame,
      );

      gsap.ticker.remove(
        updateLenis,
      );

      lenis.off(
        'scroll',
        updateScrollTrigger,
      );

      window.removeEventListener(
    'portfolio-instant-scroll',
    handlePortfolioInstantScroll,
);

      lenis.destroy();
    };
  }, []);

  return null;
}