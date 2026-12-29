"use client";

import {
  memo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
} from "motion/react";

import type { MotionValue } from "motion/react";

import {
  featuredProjects as projects,
  type Project,
} from "@/data/projects";

import {
  ProjectArtwork,
  ProjectDetails,
} from "./ProjectPresentation";

import {
  getProjectAccent,
} from "./project-alloy.data";

import styles from "./ProjectAlloy.module.css";
import dynamic from "next/dynamic";

const PulsatingBorder = dynamic(
  () => import("@/components/originkit/pulsating-border"),
  {
    ssr: false,
    loading: () => null,
  }
);

const StablePulsatingBorder = memo(PulsatingBorder);

const FRAME_STYLE = {
  zIndex: 5,
  pointerEvents: "none",
} as const;

const FRAME_COLORS = [
  "#AC6944",
  "#A7ADB5",
  "#873C48",
];

const number = (value: number) =>
  String(value).padStart(2, "0");

// ============================================================
// RESPONSIVE EXHIBITION MODE
// ============================================================

const EXHIBITION_QUERY =
  "(min-width: 1024px) and " +
  "(min-height: 740px) and " +
  "(prefers-reduced-motion: no-preference)";

function subscribeToExhibition(
  callback: () => void
) {
  const query = window.matchMedia(
    EXHIBITION_QUERY
  );

  query.addEventListener("change", callback);

  return () => {
    query.removeEventListener(
      "change",
      callback
    );
  };
}

function getExhibitionSnapshot() {
  return window.matchMedia(
    EXHIBITION_QUERY
  ).matches;
}

function useExhibitionMode() {
  return useSyncExternalStore(
    subscribeToExhibition,
    getExhibitionSnapshot,
    () => false
  );
}

// ============================================================
// SPATIAL PROJECT CHOREOGRAPHY
//
// Original animation ranges are retained.
// ============================================================

function ProjectScene({
  project,
  index,
  active,
  timeline,
}: {
  project: Project;
  index: number;
  active: boolean;
  timeline: MotionValue<number>;
}) {
  const local = useTransform(
    timeline,
    (value) => value - index
  );

  // ==========================================================
  // ARTWORK MOTION
  // ==========================================================

  const artworkOpacity = useTransform(
    local,
    [-0.35, -0.18, 0, 0.65, 0.83, 1],
    [0, 0.5, 1, 1, 0.5, 0]
  );

  const artworkScale = useTransform(
    local,
    [-0.35, 0, 0.65, 1],
    [0.78, 1, 1, 0.84]
  );

  const artworkRotate = useTransform(
    local,
    [-0.35, 0, 0.65, 1],
    [18, 0, 0, -14]
  );

  const artworkY = useTransform(
    local,
    [-0.35, 0, 0.65, 1],
    [30, 0, 0, -25]
  );

  // ==========================================================
  // PROJECT INFORMATION MOTION
  // ==========================================================

  const detailsOpacity = useTransform(
    local,
    [-0.29, -0.13, 0, 0.68, 0.83, 0.96],
    [0, 0.45, 1, 1, 0.4, 0]
  );

  const detailsX = useTransform(
    local,
    [-0.35, 0, 0.65, 1],
    [46, 0, 0, -32]
  );

  const detailsY = useTransform(
    local,
    [-0.35, 0, 0.65, 1],
    [14, 0, 0, -10]
  );

  const sceneOpacity = useTransform(
    local,
    [-0.36, -0.35, 0.99, 1],
    [0, 1, 1, 0]
  );

  const sceneVisibility = useTransform(
    sceneOpacity,
    (value) => value <= 0 ? "hidden" as const : "visible" as const
  );

  return (
    <motion.article
      aria-hidden={!active}
      className={styles.scene}
      style={{
        opacity: sceneOpacity,
        visibility: sceneVisibility,
        pointerEvents: active ? "auto" : "none",
        zIndex: active ? 2 : 1,
      }}
    >
      {/* ARTWORK */}

      <div className={styles.artworkPerspective}>
        <motion.div
          className={styles.artworkMotion}
          style={{
            opacity: artworkOpacity,
            scale: artworkScale,
            rotateY: artworkRotate,
            y: artworkY,
          }}
        >
          <ProjectArtwork project={project} />
        </motion.div>
      </div>

      {/* INFORMATION */}

      <motion.div
        className={styles.detailsMotion}
        style={{
          opacity: detailsOpacity,
          x: detailsX,
          y: detailsY,
        }}
      >
        <ProjectDetails
  project={project}
  interactive={active}
/>
      </motion.div>
    </motion.article>
  );
}

// ============================================================
// SCROLL PROGRESS SEGMENTS
// ============================================================

const StableProjectScene = memo(ProjectScene);

function ProgressSegment({
  index,
  count,
  active,
  timeline,
}: {
  index: number;
  count: number;
  active: boolean;
  timeline: MotionValue<number>;
}) {
  const last = index === count - 1;

  const scaleX = useTransform(
    timeline,
    [
      index,
      index + (last ? 0.75 : 1),
    ],
    [0, 1]
  );

  return (
    <div className={styles.progressTrack}>
      <motion.div
        className={styles.progressFill}
        style={{ scaleX }}
      />

      {active && (
        <div
          className={styles.progressActive}
        />
      )}
    </div>
  );
}

// ============================================================
// DESKTOP EXHIBITION
// ============================================================

function DesktopExhibition() {
  const stageRef = useRef<HTMLDivElement>(null);

  const count = projects.length;

  const [activeIndex, setActiveIndex] =
    useState(0);

  const activeIndexRef = useRef(0);

  // Optional diagnostic: never changes the default portfolio.
  const [shaderDisabled] = useState(() =>
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("workShader") === "0"
  );

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start start", "end end"],
  });

  // Original timeline length.

  const totalUnits =
    Math.max(0, count - 1) + 0.75;

  const timeline = useTransform(
    scrollYProgress,
    [0, 1],
    [0, totalUnits]
  );

  // Original active-project calculation.

  useMotionValueEvent(
    timeline,
    "change",
    (value) => {
      const nextIndex = Math.min(
        count - 1,
        Math.max(
          0,
          Math.floor(value + 0.175)
        )
      );

      if (activeIndexRef.current === nextIndex) return;

      activeIndexRef.current = nextIndex;
      setActiveIndex(nextIndex);
    }
  );

  const activeProject =
    projects[activeIndex] ?? projects[0];

  if (!activeProject) {
    return null;
  }

  const activeAccent =
    getProjectAccent(activeProject);

  // IMPORTANT:
  // Original vertical scroll budget is retained.

  const scrollDistance = count * 62;

  return (
    <div
      ref={stageRef}
      className="relative min-w-0"
      style={{
        height: `calc(100svh + ${scrollDistance}svh)`,
      }}
    >
      {/* ORIGINAL PINNED VIEWPORT */}

      <div
        className="
          sticky top-0
          flex h-svh
          min-w-0
          items-center justify-center
          px-[8%]
          pt-[clamp(110px,13vh,145px)]
          pb-[clamp(28px,5vh,65px)]
        "
      >
        <div
          className="
            relative flex h-full
            max-h-[820px]
            min-w-0
            w-full max-w-[1440px]
            flex-col justify-center
          "
        >
          {/* EXHIBITION HEADER */}

          <div
            className={`
              ${styles.exhibitionHeader}
              font-pogonia
            `}
          >
            <span className={styles.headerLabel}>
              <span
                aria-hidden="true"
                className={styles.headerDot}
                style={{
                  backgroundColor: activeAccent,
                  color: activeAccent,
                }}
              />

              Selected projects
            </span>

            <span className="tabular-nums">
              {number(activeIndex + 1)}
              {" / "}
              {number(count)}
            </span>
          </div>

          {/* PERSISTENT ALLOY STAGE */}

{/* PERSISTENT ALLOY STAGE */}

<div className={styles.stageFrame}>
  <div className={styles.stage}>
    {projects.map((project, index) => (
      <StableProjectScene
        key={project.slug}
        project={project}
        index={index}
        active={activeIndex === index}
        timeline={timeline}
      />
    ))}
  </div>

  {/* ORIGINAL ORIGINKIT COMPONENT */}

  {!shaderDisabled && (
  <StablePulsatingBorder
    colors={FRAME_COLORS}
    colorBack="rgba(0,0,0,0)"
    thickness={6}
    radius={35}
    softness={75}
    intensity={50}
    bloom={60}
    spread={30}
    speed={1}
    spotSize={70}
    style={FRAME_STYLE}
  />
  )}
</div>

          {/* ORIGINAL EXHIBITION PROGRESS */}

          <div className={styles.exhibitionFooter}>
            <div className={styles.progressSegments}>
              {projects.map((project, index) => (
                <ProgressSegment
                  key={project.slug}
                  index={index}
                  count={count}
                  active={activeIndex === index}
                  timeline={timeline}
                />
              ))}
            </div>

            <div
              className={`
                ${styles.progressInformation}
                font-pogonia
              `}
            >
              <span className={styles.activeProjectName}>
                {activeProject.title}
              </span>

              <span>
                {activeIndex === count - 1
                  ? "Continue to more projects"
                  : "Scroll to explore"}

                {" ↓"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// STATIC EXHIBITION
//
// Mobile, short viewports and reduced motion.
// No nested scrolling.
// ============================================================

function StaticExhibition() {
  return (
    <div className={styles.staticExhibition}>
      {projects.map((project) => (
        <article
          key={project.slug}
          className={styles.staticCard}
        >
          <ProjectArtwork project={project} />

          <ProjectDetails project={project} />
        </article>
      ))}
    </div>
  );
}

// ============================================================
// PUBLIC EXHIBITION COMPONENT
// ============================================================

export function ProjectExhibition() {
  const cinematicMode = useExhibitionMode();

  return cinematicMode
    ? <DesktopExhibition />
    : <StaticExhibition />;
}