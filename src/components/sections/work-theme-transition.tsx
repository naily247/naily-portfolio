"use client";

import { useRef } from "react";

import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
} from "motion/react";

import { FeaturedWork } from "@/components/sections/featured-work";

// ============================================================
// WORK THEME TRANSITION
//
// Light editorial entrance
//      ↓
// Progressive darkening
//      ↓
// Fully dark pinned exhibition
//      ↓
// Controlled release into Experience
// ============================================================

export function WorkThemeTransition() {
  const exhibitionRef =
    useRef<HTMLDivElement>(null);

  const publishedDarkStateRef =
    useRef(false);

  // ==========================================================
  // ENTER DARKNESS AS THE FRAME APPROACHES
  // ==========================================================

  const { scrollYProgress: entrance } =
    useScroll({
      target: exhibitionRef,
      offset: [
        "start end",
        "start start",
      ],
    });

  // ==========================================================
  // REMAIN DARK UNTIL THE EXHIBITION ENDS
  // ==========================================================

  const { scrollYProgress: departure } =
    useScroll({
      target: exhibitionRef,
      offset: [
        "end end",
        "end 15%",
      ],
    });

  const entranceOpacity = useTransform(
    entrance,
    [0, 0.15, 0.40, 0.75, 1],
    [0, 0, 0.25, 0.85, 1]
  );

  const departureOpacity = useTransform(
    departure,
    [0, 0.15, 0.55, 1],
    [1, 1, 0.45, 0]
  );

  const darkOverlayOpacity =
    useTransform(() =>
      Math.min(
        entranceOpacity.get(),
        departureOpacity.get()
      )
    );

  // ==========================================================
  // CONTRAST-AWARE EDITORIAL TEXT
  //
  // The exhibit itself always uses its own fixed,
  // readable ivory-on-dark text palette.
  // ==========================================================

  const darkOverlayVisibility = useTransform(
    darkOverlayOpacity,
    (value) => value <= 0 ? "hidden" as const : "visible" as const
  );

  const textColor = useTransform(
    darkOverlayOpacity,
    [0, 0.47, 0.53, 1],
    [
      "#292321",
      "#292321",
      "#F6F0E7",
      "#F6F0E7",
    ]
  );

  // ==========================================================
  // ORIGINAL TELEMETRY EVENT
  // ==========================================================

  useMotionValueEvent(
    darkOverlayOpacity,
    "change",
    (opacity) => {
      const nextIsDark = opacity >= 0.5;

      if (
        publishedDarkStateRef.current ===
        nextIsDark
      ) {
        return;
      }

      publishedDarkStateRef.current =
        nextIsDark;

      window.dispatchEvent(
        new CustomEvent(
          "portfolio-surface-theme",
          {
            detail: {
              isDark: nextIsDark,
            },
          }
        )
      );
    }
  );

  return (
    <div className="portfolio-rose-canvas relative">
      {/* EXISTING FULL-VIEWPORT DARK ATMOSPHERE */}

      <motion.div
        aria-hidden="true"
        className="
          pointer-events-none
          fixed inset-0 z-[30]
        "
        style={{
          opacity: darkOverlayOpacity,
          visibility: darkOverlayVisibility,
          background: `
            radial-gradient(
              ellipse at 78% 85%,
              rgba(88,38,48,0.17),
              transparent 58%
            ),
            radial-gradient(
              ellipse at 8% 15%,
              rgba(83,84,89,0.12),
              transparent 55%
            ),
            linear-gradient(
              135deg,
              #171311,
              #222123 60%,
              #211817
            )
          `,
        }}
      />

      {/* ORIGINAL WORK STACKING CONTEXT */}

      <motion.div
        className="relative z-[40]"
        style={{ color: textColor }}
      >
        <FeaturedWork
          exhibitionRef={exhibitionRef}
        />
      </motion.div>
    </div>
  );
}
