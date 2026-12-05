
'use client';

import { useMemo, useRef } from 'react';
import Image from 'next/image';

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react';



import { Container } from '@/components/ui/container';
import { projects } from '@/data/projects';

type Project = (typeof projects)[number];

const featuredProjectSlugs = [
  'eventure',
  'eatme',
  'library-hub',
  'half-light',
] as const;

/* ================================================================
   FEATURED WORK — BRAND EXHIBITS

   Square logo assets.
   Subtle pointer-reactive depth.
   Atmospheric system field.
   No case-study navigation.
   ================================================================ */


/* ============================================================
   FEATURED WORK — PROJECT IDENTITIES

   All eight projects share the same exhibition layout.

   Projects with existing showcase PNGs use their artwork.
   Projects without artwork use the temporary editorial
   fallback until their logos are created.

   IMPORTANT:
   Hyphenated object keys must be quoted.
   ============================================================ */


type ProjectSystem = {
  code: string;
  primary: string;
  secondary: string;
  image: string;
  accent: string;
};

const projectSystems: Record<string, ProjectSystem> = {

  /* ==========================================================
     01 — EVENTURE
     ========================================================== */

  eventure: {
    code: 'EV / 01',
    primary: 'PRODUCT SYSTEM',
    secondary: 'FULL-STACK',
    image:
      '/images/projects/eventure/eventure-showcase.png',
    accent: '#BC556F',
  },

  /* ==========================================================
     02 — EATME
     ========================================================== */

  eatme: {
    code: 'EM / 02',
    primary: 'MOBILE SYSTEM',
    secondary: 'COLLABORATIVE',
    image:
      '/images/projects/eatme/eatme-showcase.png',
    accent: '#C96945',
  },

  /* ==========================================================
     03 — LIBRARY HUB
     ========================================================== */

  'library-hub': {
    code: 'LH / 03',
    primary: 'ACADEMIC SYSTEM',
    secondary: 'REPORTING',
    image:
      '/images/projects/library-hub/library-hub-showcase.png',
    accent: '#8D83BC',
  },

  /* ==========================================================
     04 — HALF LIGHT
     ========================================================== */

  'half-light': {
    code: 'HL / 04',
    primary: 'HOSPITALITY EXPERIENCE',
    secondary: 'FRONTEND / UI',
    image:
      '/images/projects/half-light/half-light-showcase.png',
    accent: '#C47C69',
  },

  /* ==========================================================
     05 — HEALTH PLATFORM
     ========================================================== */

  'health-platform': {
    code: 'HP / 05',
    primary: 'HEALTHCARE SYSTEM',
    secondary: 'MICROSERVICES',
    image: '/images/projects/health-platform/health-platform-showcase.png',
    accent: '#541ded',
  },

  /* ==========================================================
     06 — TRENDIFY
     ========================================================== */

  trendify: {
    code: 'TR / 06',
    primary: 'ANDROID APPLICATION',
    secondary: 'MOBILE COMMERCE',
    image: '/images/projects/trendify/trendify-showcase.png',
    accent: '#417fd1',
  },


  /* ==========================================================
     07 — CARECONNECT
     ========================================================== */

  careconnect: {
    code: 'CC / 07',
    primary: 'CUSTOMER CARE SYSTEM',
    secondary: 'JAVA WEB',
    image: '/images/projects/careconnect/careconnect-showcase.png',
    accent: '#2458E8',
  },
};

type FeaturedSystemSlug =
  keyof typeof projectSystems;


/* ================================================================
   PROJECT VISUAL — LIVING EDITORIAL COMPOSITION

   - No clickable artwork
   - No lightbox / modal
   - No fake UI or cursor effects
   - Scroll-driven artwork and typography
   - Hover-driven composition
   - Original branding remains the centerpiece
   ================================================================ */


function ProjectVisual({
  project,
  index,
  count,
  progress,
}: {
  project: Project;
  index: number;
  count: number;
  progress?: MotionValue<number>;
}) {

  const visualRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();


const system: (typeof projectSystems)[FeaturedSystemSlug] | undefined =
  Object.prototype.hasOwnProperty.call(projectSystems, project.slug)
    ? projectSystems[project.slug as FeaturedSystemSlug]
    : undefined;


  const { scrollYProgress: localProgress } = useScroll({
    target: visualRef,
    offset: ['start end', 'end start'],
  });

  // Desktop follows the locked horizontal timeline.
  // Mobile follows each visual's vertical position.
  const source = progress ?? localProgress;


/* ============================================================
   DYNAMIC ARTWORK CHOREOGRAPHY

   Each project gets its own part of the
   horizontal scroll timeline.

   32% hold + 68% travel per transition.
   ============================================================ */

const HOLD = 0.32;
const TRAVEL = 0.68;

const totalUnits = Math.max(
  1,
  count * HOLD + (count - 1) * TRAVEL,
);

const entry = index / totalUnits;

const holdEnd =
  (index + HOLD) / totalUnits;

const exit =
  index === count - 1
    ? 1
    : (index + HOLD + TRAVEL) / totalUnits;

const range = progress
  ? index === count - 1
    ? [entry, (entry + 1) / 2, 1]
    : [entry, holdEnd, exit]
  : [0, 0.5, 1];


  const artworkY = useTransform(
    source,
    range,
    [32, 0, -24],
  );

  const artworkRotate = useTransform(
    source,
    range,
    [-2.5, 0, 2],
  );

  const backgroundY = useTransform(
    source,
    range,
    [32, 0, -36],
  );

  const backgroundX = useTransform(
    source,
    range,
    [-18, 0, 24],
  );

  const accentScale = useTransform(
    source,
    range,
    [0.45, 1, 0.65],
  );

  if (!system) {
    return (
      <div className="flex min-h-[400px] items-center justify-center border-y border-current/15">
        <p className="font-qadone text-3xl">
          {project.title}
        </p>
      </div>
    );
  }

  const number = String(index + 1).padStart(2, '0');

  return (
    <motion.figure
      ref={visualRef}
      aria-label={`${project.title} project artwork`}
      className="
        group/visual relative isolate
        flex min-h-[430px] flex-col
        overflow-hidden
        border-y border-white/[0.13]
        py-4
        sm:min-h-[465px]
      "
    >
      {/* TOP EDITORIAL ROW */}

      <div className="relative z-20 flex items-center justify-between gap-4 px-2">
        <span className="font-pogonia text-[11px] uppercase tracking-[0.13em] text-white/60">
          Selected / {number}
        </span>

        <span
          className="font-pogonia text-[10px] uppercase tracking-[0.12em]"
          style={{ color: system.accent }}
        >
          {system.primary}
        </span>
      </div>

      {/* MAIN ARTWORK STAGE */}

      <div className="relative mt-5 flex min-h-[335px] flex-1 items-center justify-center overflow-hidden sm:min-h-[365px]">

        {/* BACKGROUND PANEL */}

        <div
          aria-hidden="true"
          className="
            absolute inset-y-[5%] left-[3%] right-[5%]
            overflow-hidden rounded-[1.5rem]
            border border-white/[0.055]
            bg-[#211C21]
          "
        />
        {/* LARGE BACKGROUND PROJECT NAME */}

        <motion.div
          aria-hidden="true"
          style={
            reduceMotion
              ? undefined
              : {
                  x: backgroundX,
                  y: backgroundY,
                }
          }
          className="
            pointer-events-none absolute
            inset-x-0 top-[14%]
            overflow-hidden
          "
        >
          <span
            className="
              block whitespace-nowrap
              font-qadone
              text-[clamp(5rem,10vw,10rem)]
              leading-none
              tracking-[-0.07em]
              text-white/[0.065]
              select-none

              transition-transform
              duration-700
              ease-out
              group-hover/visual:translate-x-3
              motion-reduce:transform-none
            "
          >
            {project.title}
          </span>
        </motion.div>

        {/* PROJECT NUMBER */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            bottom-[10%] left-[7%]
            font-qadone
            text-[clamp(3.5rem,6vw,6rem)]
            leading-none
            text-white/[0.07]
            select-none
          "
        >
          {number}
        </div>

        {/* SMALL ACCENT RAIL */}

        <motion.div
          aria-hidden="true"
          style={{
            backgroundColor: system.accent,
            scaleY: reduceMotion ? 1 : accentScale,
          }}
          className="
            absolute right-[8%] top-[25%]
            h-[38%] w-[2px]
            origin-center
            opacity-70
            transition-[height,opacity]
            duration-700
            group-hover/visual:h-[48%]
            group-hover/visual:opacity-100
          "
        />

        {/* ====================================================
            MAIN ARTWORK — SEPARATED ANIMATION LAYERS

            Outer layer: scroll-driven position and rotation.
            Inner layer: CSS-controlled hover interaction.

            Prevents CSS transitions from competing with
            Motion's continuously updated scroll transforms.
            ==================================================== */}

        <motion.div
          style={
            reduceMotion
              ? undefined
              : {
                  y: artworkY,
                  rotate: artworkRotate,
                }
          }
          className="
            relative z-10
            aspect-square
            w-[min(72%,325px)]
          "
        >
          <div
            className="
              relative h-full w-full

              transition-transform
              duration-700
              ease-[cubic-bezier(0.22,1,0.36,1)]

              group-hover/visual:scale-[1.055]
              group-hover/visual:-rotate-[1.5deg]

              motion-reduce:transform-none
              motion-reduce:transition-none
            "
          >
            {/* COLORED SHADOW / OFFSET SHEET */}

            <div
              aria-hidden="true"
              className="
                absolute inset-0
                translate-x-[11px]
                translate-y-[11px]
                rounded-[1.35rem]
                opacity-30

                transition-transform
                duration-700
                ease-[cubic-bezier(0.22,1,0.36,1)]

                group-hover/visual:translate-x-[19px]
                group-hover/visual:translate-y-[17px]

                motion-reduce:transform-none
              "
              style={{
                backgroundColor: system.accent,
              }}
            />

            {/* ORIGINAL PROJECT ARTWORK */}

            <div
              className="
                relative h-full w-full
                overflow-hidden
                rounded-[1.35rem]
                bg-[#F8F2F5]
                shadow-[0_22px_65px_rgba(0,0,0,0.23)]
              "
            >
              {system.image ? (
                <Image
                  src={system.image}
                  alt={`${project.title} branded artwork`}
                  fill
                  sizes="
                    (min-width: 1024px) 325px,
                    (min-width: 640px) 300px,
                    72vw
                  "
                  className="
                    object-contain
                    transition-transform
                    duration-700
                    ease-[cubic-bezier(0.22,1,0.36,1)]
                    group-hover/visual:scale-[1.035]
                    motion-reduce:transform-none
                  "
                />
              ) : (
                <div
                  className="
                    flex h-full w-full
                    flex-col items-center justify-center
                    gap-5 px-5 text-center
                  "
                  style={{
                    background: `
                      radial-gradient(
                        ellipse at 50% 35%,
                        ${system.accent}28,
                        transparent 72%
                      ),
                      #F8F2F5
                    `,
                  }}
                >
                  <span
                    className="
                      font-qadone
                      text-[clamp(2rem,3vw,3.5rem)]
                      leading-[1.1]
                      tracking-[-0.04em]
                    "
                    style={{
                      color: system.accent,
                    }}
                  >
                    {project.title}
                  </span>

                  <span
                    className="h-px w-16"
                    style={{
                      backgroundColor: system.accent,
                    }}
                  />

                  <span
                    className="
                      font-pogonia text-[10px]
                      uppercase tracking-[0.16em]
                      text-[#32203F]/60
                    "
                  >
                    {system.secondary}
                  </span>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* EDGE LABEL */}

        <span
          aria-hidden="true"
          className="
            pointer-events-none absolute
            bottom-[10%] right-[8%]
            font-pogonia
            text-[9px] uppercase
            tracking-[0.2em]
            text-white/35
            [writing-mode:vertical-rl]
          "
        >
          {system.code}
        </span>
      </div>

      {/* BOTTOM EDITORIAL ROW */}

      <figcaption className="relative z-20 flex items-center justify-between gap-4 px-2 pt-4">
        <span className="font-pogonia text-[11px] uppercase tracking-[0.1em] text-white/55">
          {project.title}
        </span>

        <div className="flex items-center gap-3">
          <span
            className="
              hidden font-pogonia
              text-[10px] uppercase
              tracking-[0.11em]
              text-white/40
              sm:inline
            "
          >
            {system.secondary}
          </span>

          <span
            aria-hidden="true"
            className="
              h-px w-7
              origin-left
              transition-transform
              duration-500
              group-hover/visual:scale-x-150
            "
            style={{
              backgroundColor: system.accent,
            }}
          />
        </div>
      </figcaption>
    </motion.figure>
  );
}

/* ================================================================
   END PROJECT VISUAL
   ================================================================ */

/* ================================================================
   PROJECT INFORMATION — OPEN EDITORIAL LAYOUT

   - No accordions
   - No hidden project details
   - Distinct title and purpose hierarchy
   - Contribution always visible
   - Technologies integrated into the composition
   - Hover interactions without clicking
   ================================================================ */

function ProjectInformation({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const system =
    projectSystems[project.slug as FeaturedSystemSlug];

  const accent = system?.accent ?? '#BC556F';

  const number = String(index + 1).padStart(2, '0');

  return (
    <div
      className="
        group/info relative
        flex h-full min-w-0
        flex-col justify-center
        py-5
        lg:px-3 xl:px-5
      "
    >
      {/* PROJECT IDENTITY */}

      <div className="flex items-center gap-3">
        <span
          className="font-qadone text-[22px] leading-none"
          style={{ color: accent }}
        >
          {number}
        </span>

        <span className="h-px w-9 bg-current/25" />

        <span
          className="
            font-pogonia text-[11px]
            uppercase tracking-[0.1em]
            text-current/60
          "
        >
          {project.eyebrow}
        </span>
      </div>

      {/* PROJECT TITLE */}

      <div className="relative mt-5 w-fit max-w-full">
        <h3
          className="
            relative z-10
            font-qadone
            text-[clamp(3.1rem,4.2vw,5rem)]
            font-normal leading-[1.05]
            tracking-[-0.04em]
            transition-transform
            duration-700
            ease-[cubic-bezier(0.22,1,0.36,1)]
            group-hover/info:translate-x-2
            motion-reduce:transform-none
          "
        >
          {project.title}
        </h3>

        {/* TITLE UNDERLINE */}

        <span
          aria-hidden="true"
          className="
            mt-3 block h-[2px] w-16
            origin-left
            transition-transform
            duration-700
            ease-[cubic-bezier(0.22,1,0.36,1)]
            group-hover/info:scale-x-[2.2]
            motion-reduce:transform-none
          "
          style={{
            background: `linear-gradient(90deg, ${accent}, transparent)`,
          }}
        />
      </div>

      {/* PURPOSE */}

      <p
        className="
          mt-6 max-w-[490px]
          font-pogonia
          text-[clamp(15px,1.2vw,18px)]
          leading-[1.65]
          text-current/85
        "
      >
        {project.summary}
      </p>

      {/* CONTRIBUTION */}

      <div className="mt-7 border-t border-current/15 pt-4">
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="
              mt-[7px] h-[7px] w-[7px]
              shrink-0 rounded-full
              transition-transform
              duration-500
              group-hover/info:scale-125
            "
            style={{
              backgroundColor: accent,
            }}
          />

          <div className="min-w-0">
            <p
              className="
                font-pogonia text-[10px]
                uppercase tracking-[0.14em]
                text-current/55
              "
            >
              My contribution
            </p>

            <p
              className="
                mt-2 max-w-[440px]
                font-pogonia
                text-[clamp(14px,1.1vw,16px)]
                leading-[1.55]
                text-current/90
              "
            >
              {project.role}
            </p>
          </div>
        </div>
      </div>

      {/* TECHNOLOGIES */}

      <div className="mt-6">
        <p
          className="
            font-pogonia text-[10px]
            uppercase tracking-[0.14em]
            text-current/50
          "
        >
          Built with
        </p>

        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className="
                relative inline-block
                font-pogonia text-[12px]
                text-current/75
                transition-colors duration-300
                hover:text-current
              "
            >
              {tech}

              <span
                aria-hidden="true"
                className="
                  absolute bottom-[-3px]
                  left-0 h-px w-full
                  origin-left scale-x-0
                  transition-transform
                  duration-300
                  hover:scale-x-100
                "
                style={{
                  backgroundColor: accent,
                }}
              />
            </span>
          ))}
        </div>
      </div>

      {/* STATUS — QUIET FOOTNOTE */}

      <div className="mt-7 flex items-start gap-3 border-t border-current/10 pt-4">
        <span
          className="
            font-pogonia text-[10px]
            uppercase tracking-[0.12em]
            text-current/45
          "
        >
          Status
        </span>

        <span
          className="
            font-pogonia text-[11px]
            leading-[1.5]
            text-current/65
          "
        >
          {project.status}
        </span>
      </div>
    </div>
  );
}

/* ================================================================
   END PROJECT INFORMATION
   ================================================================ */


/* ============================================================
   DESKTOP — DYNAMIC HORIZONTAL PROJECT EXHIBITION

   Supports any number of projects.

   - Vertical scroll controls horizontal movement
   - Each project has a deliberate hold
   - Artwork remains scroll-reactive
   - Original 78vw project width preserved
   - Final project holds before the section ends
   - Reversible scrolling
   ============================================================ */



/* ============================================================
   DESKTOP — HORIZONTAL PROJECT EXHIBITION
   ============================================================ */

function DesktopHorizontalProjects({
  featuredProjects,
}: {
  featuredProjects: Project[];
}) {



  const stageRef = useRef<HTMLDivElement>(null);

  const reduceMotion = useReducedMotion();

  const count = featuredProjects.length;

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end end'],
  });


/* ============================================================
   DIRECT HORIZONTAL SCROLL SYNCHRONIZATION

   One shared progress source controls:
   - Horizontal project movement
   - Individual artwork movement
   - Project holding periods
   - Final editorial footnote

   Global Lenis handles scroll interpolation.
   ============================================================ */

const smoothProgress = scrollYProgress;

/* ============================================================
   SHARE THE REAL HORIZONTAL SCROLL POSITION

   Read-only synchronization with WorkThemeTransition.
   Does not change the horizontal timeline or movement.
   ============================================================ */


  /* ==========================================================
     DYNAMIC TIMELINE

     Each project has:
     - A holding period
     - A transition to the next project

     Last project has a final holding period.
     ========================================================== */

/* ============================================================
   HORIZONTAL EXHIBITION — PRESERVED PACING

   The original scroll distance is retained for all
   horizontal project transitions.

   Only the stationary ending receives extra space
   for CareConnect's dark-to-light reveal.
   ============================================================ */

/* ============================================================
   DYNAMIC HORIZONTAL TIMELINE — RESTORED

   All seven projects remain in the exhibition.
   Original horizontal travel and stationary holds.
   No extended ending or shared theme synchronization.
   ============================================================ */

const timeline = useMemo(() => {
  if (count <= 1) {
    return {
      input: [0, 1],
      output: ['0vw', '0vw'],
    };
  }

  const HOLD = 0.32;
  const TRAVEL = 0.68;

  const total =
    count * HOLD + (count - 1) * TRAVEL;

  const input: number[] = [0];
  const output: string[] = ['0vw'];

  for (let index = 0; index < count; index++) {
    const offset = -index * 78;

    const holdEnd =
      (index * (HOLD + TRAVEL) + HOLD) /
      total;

    input.push(holdEnd);
    output.push(`${offset}vw`);

    if (index < count - 1) {
      const travelEnd =
        ((index + 1) * (HOLD + TRAVEL)) /
        total;

      input.push(travelEnd);
      output.push(`${-(index + 1) * 78}vw`);
    }
  }

  return { input, output };
}, [count]);

const stageHeight = Math.max(
  175,
  100 + count * 52,
);



  const x = useTransform(
    smoothProgress,
    timeline.input,
    timeline.output,
  );


/*
 * FINAL WORK EDITORIAL FOOTNOTE
 *
 * The final caption enters while the last project
 * is on screen, holds briefly, then clears before
 * the pinned exhibition releases.
 *
 * This does not alter the project track timeline.
 */

const controlsOpacity = useTransform(
  smoothProgress,
  [0, 0.89, 0.94, 0.975, 1],
  [0, 0, 1, 1, 0],
);

const controlsY = useTransform(
  smoothProgress,
  [0, 0.89, 0.94, 0.975, 1],
  [12, 12, 0, 0, -8],
);


  /*
   * More projects require more vertical scroll distance.
   * The sticky viewport remains the same height.
   *
   * Eight projects -> approximately 516vh.
   */


if (reduceMotion) {
  return (
    <div className="hidden lg:block">
      <Container>
        <div className="space-y-16 py-16">
          {featuredProjects.map((project, index) => (
            <article
              key={project.slug}
              className="
                grid grid-cols-2
                items-center gap-10
                border-b border-current/10
                pb-16
              "
            >
              <ProjectVisual
                project={project}
                index={index}
                count={count}
              />

              <ProjectInformation
                project={project}
                index={index}
              />
            </article>
          ))}
        </div>
      </Container>
    </div>
  );
}

  return (
    <div
      ref={stageRef}
      className="relative hidden lg:block"
      style={{
        height: `${stageHeight}vh`,
      }}
    >
      {/* ====================================================== */}
      {/* PINNED EXHIBITION STAGE                                */}
      {/* ====================================================== */}

      <div
        className="
          sticky top-0
          flex h-screen flex-col
          justify-start
          overflow-hidden
          pt-[clamp(130px,15vh,170px)]
        "
      >
        {/* ==================================================== */}
        {/* HORIZONTAL PROJECT TRACK                             */}
        {/* ==================================================== */}

        <motion.div
          style={
            reduceMotion
              ? undefined
              : { x }
          }
          className="
            flex w-max
            will-change-transform
          "
        >
          {featuredProjects.map(
            (project, index) => (
              <article
                key={project.slug}
                className="
                  group/project
                  w-[78vw] shrink-0
                  px-[3vw]
                "
              >
                <div
                  className="
                    grid min-h-[62vh]
                    grid-cols-[1.08fr_0.92fr]
                    items-center gap-8
                    border-r border-current/10
                    pr-[3vw]
                  "
                >
                  <ProjectVisual
                    project={project}
                    index={index}
                    count={count}
                    progress={smoothProgress}
                  />

                  <ProjectInformation
                    project={project}
                    index={index}
                  />
                </div>
              </article>
            ),
          )}
        </motion.div>

        {/* ==================================================== */}
        {/* FINAL EDITORIAL FOOTNOTE                             */}
        {/* ==================================================== */}

        <motion.div
          style={
            reduceMotion
              ? undefined
              : {
                  opacity: controlsOpacity,
                  y: controlsY,
                }
          }
          className="
            pointer-events-none
            absolute inset-x-0
            bottom-[22vh] z-20
          "
        >
          <Container>
            <div
              className="
                flex items-center
                justify-between
                border-t border-current/15
                pt-4
              "
            >
              <p
                className="
                  font-pogonia
                  text-[11px]
                  tracking-[0.04em]
                  text-current/50
                "
              >
                {count} projects.
                One evolving collection of work.
              </p>

              <div className="flex items-center gap-3">
                <span
                  className="
                    font-pogonia
                    text-[10px] uppercase
                    tracking-[0.12em]
                    text-current/45
                  "
                >
                  Keep scrolling
                </span>

                <span
                  aria-hidden="true"
                  className="h-px w-12 bg-current/30"
                />
              </div>
            </div>
          </Container>
        </motion.div>
      </div>
    </div>
  );
}

function MobileProjects({
  featuredProjects,
}: {
  featuredProjects: Project[];
}) {
  return (
    <div className="lg:hidden">

{featuredProjects.map((project, index) => (
  <article
    key={project.slug}
    className="group/project grid gap-8 border-b border-current/10 py-14"
  >
    <ProjectVisual
      project={project}
      index={index}
      count={featuredProjects.length}
    />

    <ProjectInformation
      project={project}
      index={index}
    />
  </article>
))}


<div className="border-t border-current/15 pt-6">
  <p className="font-pogonia text-[12px] leading-6 text-current/55">
    {featuredProjects.length} projects.
Each one has a story behind the build.
  </p>
</div>

    </div>
  );
}


/* ============================================================
   WORK ARCHIVE — ALL REMAINING PROJECTS
   ============================================================ */

function WorkArchive({
  otherProjects,
}: {
  otherProjects: Project[];
}) {
  if (otherProjects.length === 0) return null;

  return (
    <div
      id="more-projects"
      className="
        relative z-10
        scroll-mt-24
        border-t border-current/15
        px-[6%] pb-20 pt-12
        sm:px-[7%] sm:pb-24
      "
    >
      {/* ARCHIVE HEADING */}

      <div
        className="
          mb-8 flex flex-wrap
          items-end justify-between gap-5
        "
      >
        <div>
          <p
            className="
              font-pogonia text-[12px] uppercase
              tracking-[0.13em] text-[#E5B5C7]
            "
          >
            More from the workspace
          </p>

          <h2
            className="
              mt-3 font-belyga
              text-[clamp(2.4rem,4vw,4rem)]
              font-normal leading-[1.1]
            "
          >
            The rest of the builds.
          </h2>
        </div>

        <span
          className="
            font-pogonia text-[11px]
            tracking-[0.08em] text-current/55
          "
        >
          PROJECT ARCHIVE / {String(otherProjects.length).padStart(2, '0')}
        </span>
      </div>

      {/* COMPACT PROJECT ROWS */}

      <div className="border-t border-current/20">
        {otherProjects.map((project, index) => (
          <motion.article
            key={project.slug}
            initial={{
              opacity: 0,
              y: 16,
            }}
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{
              once: true,
              amount: 0.2,
            }}
            transition={{
              duration: 0.45,
              delay: Math.min(index * 0.06, 0.24),
              ease: [0.22, 1, 0.36, 1],
            }}
            className="
              group grid gap-3
              border-b border-current/15
              py-5 transition-colors
              duration-300
              sm:grid-cols-[42px_minmax(0,1fr)_minmax(0,1.2fr)]
              sm:items-center sm:gap-6
              sm:py-6
            "
          >
            <span
              className="
                font-qadone text-[18px]
                font-medium
                tracking-[0.02em]
                text-[#E8B7CA]
                transition-colors
                duration-300
                group-hover:text-[#FFF0F5]
              "
            >
              {String(index + 4).padStart(2, '0')}
            </span>

            <div className="min-w-0">
              <h3
                className="
                  font-belyga
                  text-[clamp(1.75rem,2.4vw,2.6rem)]
                  leading-[1.15]
                  text-[#F4E4EA]
                  transition-[color,transform]
                  duration-300
                  group-hover:translate-x-1
                  group-hover:text-[#E9B5CA]
                  motion-reduce:transform-none
                "
              >
                {project.title}
              </h3>

              <p
                className="
                  mt-1 font-pogonia
                  text-[11px] uppercase
                  tracking-[0.09em] text-current/55
                "
              >
                {project.eyebrow}
              </p>
            </div>

            <div className="min-w-0">
              <p
                className="
                  font-pogonia text-[14px]
                  leading-[1.65] text-[#EADCE7]/85
                  sm:text-[15px]
                "
              >
                {project.summary}
              </p>

              <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
                {project.technologies.slice(0, 3).map((tech) => (
                  <span
                    key={tech}
                    className="
                      font-pogonia text-[12px]
                      text-[#D8B8CA]/85
                    "
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   END PROJECT ARCHIVE
   ============================================================ */



export function FeaturedWork() {

  /*
   * One unified exhibition.
   *
   * Project order comes directly from projects.ts.
   * All eight projects receive the same visual treatment.
   */

  const featuredProjects = projects;

  return (

    <section
      id="work"
      className="relative pt-16 sm:pt-20"
    >
      {/* ATMOSPHERIC BACKGROUND */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
<div className="absolute -left-32 top-0 h-[28rem] w-[28rem] rounded-full bg-soft-violet/[0.11] blur-[145px]" />

<div className="absolute bottom-[8%] right-[-10%] h-[26rem] w-[26rem] rounded-full bg-soft-violet/[0.075] blur-[150px]" />

<div className="absolute left-[46%] top-[34%] h-72 w-72 rounded-full bg-cool-blue/[0.035] blur-[135px]" />
      </div>



{/* ============================================================ */}
{/* FEATURED WORK — MINIMAL CINEMATIC INTRODUCTION               */}
{/* ============================================================ */}

<div
  className="
    relative
    z-10
    w-full
    px-[5%]
    pb-14
    pt-14
    sm:px-[7%]
    sm:pb-16
    sm:pt-16
    lg:pb-20
  "
>
  {/* ========================================================== */}
  {/* SECTION INDEX — TOP LEFT, ALIGNED WITH ABOUT                */}
  {/* ========================================================== */}

  <div
    className="
      absolute
      left-[7%]
      top-0
    "
  >
    <span
      className="
        font-pogonia
        text-[11px]
        font-normal
        uppercase
        tracking-[0.11em]
        text-[#BC556F]
        sm:text-[12px]
      "
    >
      02 / Selected Work
    </span>
  </div>

  {/* ========================================================== */}
  {/* SINGLE-LINE EDITORIAL HEADLINE                              */}
  {/* ========================================================== */}

  <div
    className="
      flex
      min-h-[150px]
      w-full
      items-center
      justify-center
      sm:min-h-[190px]
      lg:min-h-[230px]
    "
  >
    <h2
      className="
        whitespace-nowrap
        text-center
        font-belyga
        text-[clamp(1.55rem,5.2vw,5.1rem)]
        font-normal
        leading-[1.15]
        tracking-[-0.045em]
        text-current
      "
    >
      Things I&apos;ve{' '}
      <span className="text-[#BC556F]">
        actually built.
      </span>
    </h2>
  </div>

  {/* ========================================================== */}
  {/* MINIMAL EDITORIAL DIVIDER                                  */}
  {/* ========================================================== */}

  <div
    aria-hidden="true"
    className="
      mx-auto
      h-px
      w-full
      max-w-[960px]
      bg-current/15
    "
  />
</div>

{/* ============================================================ */}
{/* END FEATURED WORK INTRODUCTION                               */}
{/* ============================================================ */}


{/* ============================================================ */}
{/* END FEATURED WORK INTRODUCTION                               */}
{/* ============================================================ */}



<DesktopHorizontalProjects
  featuredProjects={featuredProjects}
/>




      <Container className="relative z-10">
        <MobileProjects
          featuredProjects={featuredProjects}
        />
      </Container>

      {/* ==================================================== */}
      {/* UNIFIED WORK ARCHIVE — SAME SECTION                  */}
      {/* ==================================================== */}

    </section>

  );
}