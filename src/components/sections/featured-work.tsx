"use client";

import type { RefObject } from "react";

import {
  ProjectExhibition,
} from "./work/ProjectExhibition";

import styles from "./work/ProjectAlloy.module.css";
import { ProjectCompanion } from "./work/ProjectCompanion";
import { MoreProjects } from "./more-projects";

// ============================================================
// FEATURED WORK
//
// The section is responsible for:
// 1. Existing editorial entrance
// 2. Shared exhibition boundary
//
// Project artwork, project information and scroll choreography
// are maintained independently inside the work directory.
// ============================================================

interface FeaturedWorkProps {
  exhibitionRef: RefObject<HTMLDivElement | null>;
}

export function FeaturedWork({
  exhibitionRef,
}: FeaturedWorkProps) {
  return (
    <section
      id="work"
      className={`
        ${styles.section}
        relative
        scroll-mt-24
        pt-20 sm:pt-24
      `}
    >
      {/* ======================================================
          EXISTING EDITORIAL ENTRANCE
          ====================================================== */}

      <div
        className="
          relative mx-auto
          max-w-[1500px]
          px-[7%] pb-12
          sm:pb-16 lg:pb-24
        "
      >

        <div
          className="
            flex min-h-[180px]
            items-center justify-center
            pt-8 pb-10
            sm:min-h-[230px]
            lg:min-h-[280px]
          "
        >
          <h2
            className="
    text-center font-belyga
    text-[clamp(2.6rem,6.1vw,6.5rem)]
    font-normal leading-[1.06]
    tracking-[-0.045em]
  "
          >
            <span className={styles.entranceTitanium}>
              A few things I&apos;ve
            </span>

            {" "}

            <span className={styles.entranceEnding}>
              <span className={`${styles.entranceCopper} italic`}>
                engineered
              </span>

              <ProjectCompanion
                className={styles.entranceCompanion}
              />
            </span>
          </h2>
        </div>

      </div>

      {/* ======================================================
          SHARED EXHIBITION BOUNDARY

          Keep this reference here.

          WorkThemeTransition depends on this boundary for
          its existing entrance and departure animations.
          ====================================================== */}

      <div
        ref={exhibitionRef}
        className="relative min-w-0"
      >
        <ProjectExhibition />

        <MoreProjects />
      </div>
    </section>
  );
}