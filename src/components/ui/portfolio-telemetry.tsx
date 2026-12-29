'use client';

import { useEffect, useState } from 'react';

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from 'motion/react';

import styles from './PortfolioTelemetry.module.css';

/* ============================================================
   AETHER & ALLOY — LINEAR TELEMETRY

   Precision-machined alloy navigation rail.
   Scroll-synchronised mechanical carriage.
   Reversible section tracking.
   ============================================================ */

const telemetryStates = [
  { id: 'hero', number: '01', label: 'IDENTITY' },
  { id: 'about', number: '02', label: 'APPROACH' },
  { id: 'work', number: '03', label: 'BUILD' },
  { id: 'experience', number: '04', label: 'JOURNEY' },
  { id: 'toolkit', number: '05', label: 'SYSTEM' },
  { id: 'contact', number: '06', label: 'CONNECT' },
] as const;

const RAIL_LENGTH = 160;
const RAIL_START = 18;

const STOP_INTERVAL =
  RAIL_LENGTH / (telemetryStates.length - 1);

const UPDATE_INTERVAL = 50;

const EASE = [0.22, 1, 0.36, 1] as const;

/* ============================================================
   VISUAL SECTION DETECTION

   Pinned and overlapping cinematic sections may occupy
   the same viewport coordinates.

   Prefer the section actually visible at sampled
   viewport positions before using geometry.
   ============================================================ */

function detectVisibleSection(): number | null {
  const width = window.innerWidth;
  const height = window.innerHeight;

  const samples = [
    [width * 0.25, height * 0.46],
    [width * 0.50, height * 0.46],
    [width * 0.75, height * 0.46],
  ];

  const votes = new Map<number, number>();

  for (const [x, y] of samples) {
    let element = document.elementFromPoint(x, y);

    while (element) {
      const index = telemetryStates.findIndex(
        (state) => state.id === element?.id,
      );

      if (index !== -1) {
        votes.set(index, (votes.get(index) ?? 0) + 1);
        break;
      }

      element = element.parentElement;
    }
  }

  let bestIndex: number | null = null;
  let bestVotes = 0;

  votes.forEach((count, index) => {
    if (count > bestVotes) {
      bestVotes = count;
      bestIndex = index;
    }
  });

  // Require agreement from at least two viewport samples.
  return bestVotes >= 2 ? bestIndex : null;
}

/* ============================================================
   COMPONENT
   ============================================================ */

export function PortfolioTelemetry() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [mounted, setMounted] = useState(false);

  const [isOverDarkSurface, setIsOverDarkSurface] =
    useState(false);

  const reduceMotion = Boolean(useReducedMotion());

  /* ==========================================================
     SECTION TELEMETRY
     ========================================================== */

  useEffect(() => {
    setMounted(true);

    const desktopQuery = window.matchMedia(
      '(min-width: 1024px)',
    );

    let frameId: number | null = null;
    let timeoutId: number | null = null;

    let lastUpdate = -Infinity;
    let previousIndex = -1;

    let sectionElements: (HTMLElement | null)[] = [];

    const cacheSections = () => {
      sectionElements = telemetryStates.map(
        ({ id }) => document.getElementById(id),
      );
    };

    const commitIndex = (index: number) => {
      if (index === previousIndex) return;

      previousIndex = index;
      setActiveIndex(index);
    };

    const updateActiveSection = () => {
      if (!desktopQuery.matches) return;

      // Prevent an incorrect initial chapter.
      if (window.scrollY <= 2) {
        commitIndex(0);
        return;
      }

      if (
        sectionElements.some(
          (element) => !element || !element.isConnected,
        )
      ) {
        cacheSections();
      }

      const viewportHeight = window.innerHeight;
      const reference = viewportHeight * 0.46;

      const sections = sectionElements.map(
        (element, index) => {
          if (!element) return null;

          const rect = element.getBoundingClientRect();

          return {
            index,
            top: rect.top,
            bottom: rect.bottom,
          };
        },
      );

      const aboutSection = sections[1];

      // Preserve the original Hero boundary.
      if (
        aboutSection &&
        aboutSection.top > reference
      ) {
        commitIndex(0);
        return;
      }

      const visibleIndex = detectVisibleSection();

      if (visibleIndex !== null) {
        commitIndex(visibleIndex);
        return;
      }

      /* Geometry fallback for decorative overlays,
         non-interactive surfaces and transition frames. */

      let bestIndex = 0;
      let bestDistance = Infinity;

      for (const section of sections) {
        if (!section) continue;

        if (
          section.bottom <= 0 ||
          section.top >= viewportHeight
        ) {
          continue;
        }

        const nearestPoint = Math.min(
          Math.max(reference, section.top),
          section.bottom,
        );

        const distance = Math.abs(
          nearestPoint - reference,
        );

        if (distance < bestDistance) {
          bestDistance = distance;
          bestIndex = section.index;
        }
      }

      if (bestDistance === Infinity) {
        for (const section of sections) {
          if (
            section &&
            section.top <= reference
          ) {
            bestIndex = section.index;
          }
        }
      }

      commitIndex(bestIndex);
    };

    const queueFrame = () => {
      if (frameId !== null) return;

      frameId = window.requestAnimationFrame(() => {
        frameId = null;
        lastUpdate = performance.now();

        updateActiveSection();
      });
    };

    const scheduleUpdate = () => {
      if (!desktopQuery.matches) return;

      if (
        frameId !== null ||
        timeoutId !== null
      ) {
        return;
      }

      const elapsed =
        performance.now() - lastUpdate;

      if (elapsed >= UPDATE_INTERVAL) {
        queueFrame();
        return;
      }

      timeoutId = window.setTimeout(() => {
        timeoutId = null;
        queueFrame();
      }, UPDATE_INTERVAL - elapsed);
    };

    const handleResize = () => {
      cacheSections();
      scheduleUpdate();
    };

    cacheSections();
    scheduleUpdate();

    window.addEventListener(
      'scroll',
      scheduleUpdate,
      { passive: true },
    );

    window.addEventListener(
      'resize',
      handleResize,
      { passive: true },
    );

    window.addEventListener(
      'pageshow',
      handleResize,
    );

    desktopQuery.addEventListener(
      'change',
      handleResize,
    );

    return () => {
      window.removeEventListener(
        'scroll',
        scheduleUpdate,
      );

      window.removeEventListener(
        'resize',
        handleResize,
      );

      window.removeEventListener(
        'pageshow',
        handleResize,
      );

      desktopQuery.removeEventListener(
        'change',
        handleResize,
      );

      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }

      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
    };
  }, []);

  /* ==========================================================
     EXISTING SURFACE THEME INTEGRATION
     ========================================================== */

  useEffect(() => {
    const handleSurfaceTheme = (event: Event) => {
      const surfaceEvent = event as CustomEvent<{
        isDark: boolean;
      }>;

      setIsOverDarkSurface(
        Boolean(surfaceEvent.detail?.isDark),
      );
    };

    window.addEventListener(
      'portfolio-surface-theme',
      handleSurfaceTheme,
    );

    return () => {
      window.removeEventListener(
        'portfolio-surface-theme',
        handleSurfaceTheme,
      );
    };
  }, []);

  /* ==========================================================
     EXISTING SECTION NAVIGATION
     ========================================================== */

  const goToSection = (id: string) => {
    const element = document.getElementById(id);

    if (!element) return;

    const top =
      element.getBoundingClientRect().top +
      window.scrollY;

    window.scrollTo({
      top: Math.max(0, top),
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  };

  if (!mounted) return null;

  const active = telemetryStates[activeIndex];

  const carriageY =
    RAIL_START + activeIndex * STOP_INTERVAL;

  return (
<aside
  data-portfolio-telemetry
  aria-label="Portfolio section navigation"
      className={styles.telemetry}
      data-surface={
        isOverDarkSurface ? 'dark' : 'light'
      }
    >
      <motion.div
        className={styles.instrument}
        initial={
          reduceMotion
            ? false
            : { opacity: 0, x: 10 }
        }
        animate={{ opacity: 1, x: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.45,
          delay: reduceMotion ? 0 : 0.35,
          ease: EASE,
        }}
      >
        {/* MACHINED RAIL HOUSING */}

        <div
          aria-hidden="true"
          className={styles.railHousing}
        >
          <div className={styles.railChannel} />

          <div className={styles.railHighlight} />
        </div>

        {/* CALIBRATED SECTION STOPS */}

        {telemetryStates.map((state, index) => {
          const isActive = index === activeIndex;

          const y =
            RAIL_START + index * STOP_INTERVAL;

          return (
            <button
              key={state.id}
              type="button"
              title={state.label}
              aria-label={`Go to ${state.label}`}
              aria-current={
                isActive ? 'location' : undefined
              }
              className={styles.stopButton}
              data-active={isActive}
              style={{ top: y }}
              onClick={() => goToSection(state.id)}
            >
              <span className={styles.stopTick} />

              <span className={styles.stopSocket}>
                <span className={styles.stopCore} />
              </span>
            </button>
          );
        })}

        {/* SCROLL-SYNCHRONISED CARRIAGE */}

        <motion.div
          className={styles.carriageAssembly}
          initial={false}
          animate={{ y: carriageY }}
          transition={{
            duration: reduceMotion ? 0 : 0.42,
            ease: EASE,
          }}
        >
          {/* ACTIVE CHAPTER READOUT */}

          <div className={styles.readout}>
            <AnimatePresence
              mode="wait"
              initial={false}
            >
              <motion.div
                key={active.id}
                className={styles.readoutContent}
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, y: 4 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: -4 }
                }
                transition={{
                  duration: reduceMotion ? 0 : 0.18,
                  ease: EASE,
                }}
              >
                <span className={styles.chapterNumber}>
                  {active.number}
                </span>

                <span className={styles.chapterLabel}>
                  {active.label}
                </span>
              </motion.div>
            </AnimatePresence>

            <span
              aria-hidden="true"
              className={styles.readoutConnector}
            />
          </div>

          {/* POLISHED METALLIC CARRIAGE */}

          <div
            aria-hidden="true"
            className={styles.carriage}
          >
            <span
              className={styles.carriageBevel}
            />

            <div className={styles.carriageInsert}>
              <span
                className={styles.indicatorLight}
              />
            </div>
          </div>
        </motion.div>
      </motion.div>
    </aside>
  );
}