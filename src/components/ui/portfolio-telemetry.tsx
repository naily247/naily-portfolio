'use client';

import { useEffect, useState } from 'react';

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from 'motion/react';

/* ============================================================
   PORTFOLIO TELEMETRY
   POLISHED VERSION OF THE ORIGINAL RIGHT-SIDE INDICATOR

   Direction:
   - Keep the same overall feel you liked
   - No big floating card
   - No expanded hover navigation panel
   - Just a cleaner, taller, more visible editorial rail
   ============================================================ */

const telemetryStates = [
  { id: 'hero', number: '01', label: 'IDENTITY' },
  { id: 'about', number: '02', label: 'APPROACH' },
  { id: 'work', number: '03', label: 'BUILD' },
  { id: 'experience', number: '04', label: 'JOURNEY' },
  { id: 'toolkit', number: '05', label: 'SYSTEM' },
  { id: 'contact', number: '06', label: 'CONNECT' },
] as const;

export function PortfolioTelemetry() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [isOverDarkSurface, setIsOverDarkSurface] =
    useState(false);

  const reduceMotion = Boolean(useReducedMotion());

  /* ==========================================================
     SECTION DETECTION
     ========================================================== */

  useEffect(() => {
    setMounted(true);

    const updateActiveSection = () => {
      const viewportReference =
        window.innerHeight * 0.46;

      const aboutSection =
        document.getElementById('about');

      // Keep Hero active until About actually reaches
      // the viewport reference line.
      if (aboutSection) {
        const aboutRect =
          aboutSection.getBoundingClientRect();

        if (aboutRect.top > viewportReference) {
          setActiveIndex((current) =>
            current === 0 ? current : 0,
          );
          return;
        }
      }

      let bestIndex = 0;
      let bestDistance =
        Number.POSITIVE_INFINITY;

      telemetryStates.forEach((state, index) => {
        const element =
          document.getElementById(state.id);

        if (!element) return;

        const rect =
          element.getBoundingClientRect();

        const isAroundViewport =
          rect.bottom > 0 &&
          rect.top < window.innerHeight;

        if (!isAroundViewport) return;

        const sectionReference = Math.min(
          Math.max(viewportReference, rect.top),
          rect.bottom,
        );

        const distance = Math.abs(
          sectionReference - viewportReference,
        );

        if (distance < bestDistance) {
          bestDistance = distance;
          bestIndex = index;
        }
      });

      // Fallback for sticky / pinned sections
      if (
        bestDistance ===
        Number.POSITIVE_INFINITY
      ) {
        const currentY =
          window.scrollY + viewportReference;

        telemetryStates.forEach((state, index) => {
          const element =
            document.getElementById(state.id);

          if (!element) return;

          const top =
            element.getBoundingClientRect().top +
            window.scrollY;

          if (top <= currentY) {
            bestIndex = index;
          }
        });
      }

      setActiveIndex((current) =>
        current === bestIndex ? current : bestIndex,
      );
    };

    updateActiveSection();

    window.addEventListener(
      'scroll',
      updateActiveSection,
      { passive: true },
    );

    window.addEventListener(
      'resize',
      updateActiveSection,
    );

    return () => {
      window.removeEventListener(
        'scroll',
        updateActiveSection,
      );
      window.removeEventListener(
        'resize',
        updateActiveSection,
      );
    };
  }, []);

  /* ==========================================================
     SURFACE THEME DETECTION
     Preserved from your current system
     ========================================================== */

  useEffect(() => {
    const handleSurfaceTheme = (
      event: Event,
    ) => {
      const surfaceEvent = event as CustomEvent<{
        isDark: boolean;
      }>;

      setIsOverDarkSurface(
        surfaceEvent.detail.isDark,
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
     NAVIGATION
     Small interactivity kept subtle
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
  const stopCount = telemetryStates.length;
  const progress =
    activeIndex / (stopCount - 1);

  const palette = isOverDarkSurface
    ? {
        text: 'rgba(241,221,224,0.88)',
        muted: 'rgba(241,221,224,0.48)',
        number: 'rgba(232,169,188,0.96)',
        line: 'rgba(241,221,224,0.22)',
        glow: 'rgba(232,169,188,0.42)',
        dot: '#F1DDE0',
        activeDot: '#F1DDE0',
        activeRing: 'rgba(232,169,188,0.95)',
      }
    : {
        text: 'rgba(63,41,59,0.78)',
        muted: 'rgba(109,18,63,0.24)',
        number: 'rgba(166,76,97,0.96)',
        line: 'rgba(166,76,97,0.22)',
        glow: 'rgba(166,76,97,0.24)',
        dot: 'rgba(166,76,97,0.38)',
        activeDot: '#A64C61',
        activeRing: 'rgba(166,76,97,0.85)',
      };

  return (
    <motion.aside
      aria-label="Portfolio section indicator"
      initial={
        reduceMotion
          ? false
          : { opacity: 0, x: 10 }
      }
      animate={{ opacity: 1, x: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.45,
        ease: [0.22, 1, 0.36, 1],
        delay: reduceMotion ? 0 : 0.35,
      }}
      className="
        pointer-events-none
        fixed
        right-5
        top-1/2
        z-40
        hidden
        -translate-y-1/2
        lg:block
        xl:right-7
      "
    >
      <div className="relative h-[172px] w-[108px]">
        {/* ==============================================
            ACTIVE TEXT BLOCK
           ============================================== */}

        <div
          className="
            absolute
            right-[24px]
            top-1/2
            -translate-y-1/2
            text-right
          "
        >
          <AnimatePresence
            mode="wait"
            initial={false}
          >
            <motion.div
              key={active.id}
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, y: 8 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{
                duration: reduceMotion ? 0 : 0.24,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <div
                className="
                  font-pogonia
                  text-[12px]
                  font-medium
                  tracking-[0.22em]
                "
                style={{
                  color: palette.number,
                }}
              >
                {active.number}
              </div>

              <div
                className="
                  mt-[5px]
                  font-pogonia
                  text-[10px]
                  uppercase
                  leading-none
                  tracking-[0.34em]
                "
                style={{
                  color: palette.text,
                }}
              >
                {active.label}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ==============================================
            RAIL GLOW
           ============================================== */}

        <div
          aria-hidden="true"
          className="
            absolute
            right-[4px]
            top-1/2
            h-[138px]
            w-[18px]
            -translate-y-1/2
            rounded-full
            blur-[10px]
          "
          style={{
            background: `linear-gradient(
              to bottom,
              transparent 0%,
              ${palette.glow} 18%,
              ${palette.glow} 82%,
              transparent 100%
            )`,
            opacity: 0.8,
          }}
        />

        {/* ==============================================
            MAIN RAIL
           ============================================== */}

        <div
          className="
            absolute
            right-[12px]
            top-1/2
            h-[138px]
            w-[1.5px]
            -translate-y-1/2
            rounded-full
          "
          style={{
            backgroundColor: palette.line,
          }}
        />

        {/* ==============================================
            ACTIVE SEGMENT
           ============================================== */}

        <motion.div
          aria-hidden="true"
          className="
            absolute
            right-[12px]
            w-[1.5px]
            -translate-x-1/2
            rounded-full
          "
          animate={{
            top: `calc(${progress * 138}px + ${
              (172 - 138) / 2
            }px)`,
            height: '34px',
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.34,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            background: `linear-gradient(
              to bottom,
              transparent 0%,
              ${palette.activeRing} 28%,
              ${palette.activeRing} 72%,
              transparent 100%
            )`,
            boxShadow: `0 0 12px ${palette.glow}`,
          }}
        />

        {/* ==============================================
            STOPS / DOTS
           ============================================== */}

        {telemetryStates.map((state, index) => {
          const isActive = index === activeIndex;
          const y =
            ((138 / (stopCount - 1)) * index) +
            (172 - 138) / 2;

          return (
            <button
              key={state.id}
              type="button"
              title={state.label}
              aria-label={`Go to ${state.label}`}
              onClick={() => goToSection(state.id)}
              className="
                pointer-events-auto
                absolute
                right-[4px]
                h-[16px]
                w-[16px]
                -translate-y-1/2
                rounded-full
                border-0
                bg-transparent
                p-0
                outline-none
              "
              style={{
                top: `${y}px`,
              }}
            >
              <motion.span
                aria-hidden="true"
                className="
                  absolute
                  left-1/2
                  top-1/2
                  block
                  -translate-x-1/2
                  -translate-y-1/2
                  rounded-full
                "
                animate={{
                  width: isActive ? 8 : 4,
                  height: isActive ? 8 : 4,
                  backgroundColor: isActive
                    ? palette.activeDot
                    : palette.dot,
                  boxShadow: isActive
                    ? `0 0 0 4px ${palette.glow}, 0 0 12px ${palette.glow}`
                    : '0 0 0 0 transparent',
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.25,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
            </button>
          );
        })}
      </div>
    </motion.aside>
  );
}