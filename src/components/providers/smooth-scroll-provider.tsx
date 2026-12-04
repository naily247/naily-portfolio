
'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function SmoothScrollProvider() {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    /*
     * Diagnostic fallback:
     *
     * localhost:3000/?nativeScroll=1
     *
     * Disables Lenis while preserving GSAP
     * ScrollTrigger and the vault animations.
     */
    const nativeScroll = new URLSearchParams(
      window.location.search,
    ).get('nativeScroll') === '1';

    if (prefersReducedMotion || nativeScroll) {
      ScrollTrigger.refresh();
      return;
    }

    /*
     * Lenis and GSAP share one animation ticker.
     *
     * A higher lerp makes scrolling more responsive
     * and reduces the visual catch-up distance.
     */
    const lenis = new Lenis({
      autoRaf: false,
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      syncTouch: false,
      lerp: 0.16,
      wheelMultiplier: 1,
      anchors: true,
    });

    const updateScrollTrigger = () => {
      ScrollTrigger.update();
    };

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    lenis.on('scroll', updateScrollTrigger);

    gsap.ticker.add(updateLenis);

    gsap.ticker.lagSmoothing(0);

    const refreshFrame = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(refreshFrame);

      gsap.ticker.remove(updateLenis);

      lenis.off('scroll', updateScrollTrigger);

      lenis.destroy();
    };
  }, []);

  return null;
}
