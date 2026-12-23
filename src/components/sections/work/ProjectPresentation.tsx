"use client";

import { useState } from "react";

import Image from "next/image";

import type { Project } from "@/data/projects";

import {
  getProjectPresentation,
  getProjectAlloy,
} from "./project-alloy.data";

import styles from "./ProjectAlloy.module.css";

// ============================================================
// PROJECT ARTWORK
// ============================================================

export function ProjectArtwork({
  project,
}: {
  project: Project;
}) {
  const presentation = getProjectPresentation(project);

  const [imageFailed, setImageFailed] =
    useState(false);

  return (
    <div
      className={styles.artwork}
      data-alloy={presentation.alloy}
    >
      {/* Local material atmosphere */}

      <div
        aria-hidden="true"
        className={styles.artworkAtmosphere}
      />

      {/* Physical artwork shadow */}

      <div
        aria-hidden="true"
        className={styles.artworkShadow}
      />

      {/* Machined metallic plaque */}

      <div className={styles.plaque}>
        <div
          aria-hidden="true"
          className={styles.plaqueRim}
        />

        <div className={styles.plaqueFace}>
          {presentation.image && !imageFailed ? (
            <Image
              src={presentation.image}
              alt={`${project.title} project logo`}
              fill
              sizes="
                (min-width: 1440px) 380px,
                (min-width: 1024px) 320px,
                (min-width: 768px) 300px,
                75vw
              "
              className={styles.artworkImage}
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className={styles.artworkFallback}>
              <span className="font-belyga">
                {presentation.code}
              </span>

              <p className="font-pogonia">
                {project.title}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PROJECT INFORMATION
// ============================================================

export function ProjectDetails({
  project,
}: {
  project: Project;
}) {
  const alloy = getProjectAlloy(project);

  return (
    <div
      className={`${styles.details} font-pogonia`}
      data-alloy={alloy}
    >
      {/* Project classification */}

      <p className={styles.eyebrow}>
        {project.eyebrow}
      </p>

      {/* Existing global metallic typography */}

      <h3
        className={`
          ${styles.title}
          font-belyga
          alloy-text-${alloy}
        `}
      >
        {project.title}
      </h3>

      <div
        aria-hidden="true"
        className={styles.titleRule}
      />

      {/* Overview */}

      <p className={styles.summary}>
        {project.summary}
      </p>

      {/* Individual contribution */}

      <div className={styles.contribution}>
        <p className={styles.metaLabel}>
          My contribution
        </p>

        <p className={styles.role}>
          {project.role}
        </p>
      </div>

      {/* Technologies */}

      <div className={styles.technologies}>
        <p className={styles.metaLabel}>
          Built with
        </p>

        <ul className={styles.techList}>
          {project.technologies.map((technology) => (
            <li
              key={technology}
              className={styles.tech}
            >
              {technology}
            </li>
          ))}
        </ul>
      </div>

      {/* Project metadata */}

      <div className={styles.detailsFooter}>
        <span className={styles.status}>
          <span
            aria-hidden="true"
            className={styles.statusDot}
            style={{
              backgroundColor:
                project.status === "Completed"
                  ? "#A9B79C"
                  : "#C38A60",
            }}
          />

          {project.status}
        </span>

        <span className={styles.year}>
          {project.year}
        </span>
      </div>
    </div>
  );
}