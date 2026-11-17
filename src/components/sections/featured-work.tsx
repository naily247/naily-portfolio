'use client';

import {
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowUpRight,
  Braces,
  Database,
  Layers3,
  Smartphone,
  Users,
  Workflow,
} from 'lucide-react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { WorkSystemField } from '@/components/sections/work/work-system-field';
import { Container } from '@/components/ui/container';
import { projects } from '@/data/projects';

type Project = (typeof projects)[number];

const featuredProjectSlugs = [
  'eventure',
  'eatme',
  'library-hub',
] as const;

const projectSystems = {
  eventure: {
    code: 'EV / 01',
    primary: 'PRODUCT SYSTEM',
    secondary: 'FULL-STACK',
    nodes: [
      {
        label: 'Interface',
        value: 'React',
        icon: Layers3,
      },
      {
        label: 'Application',
        value: 'Express',
        icon: Braces,
      },
      {
        label: 'Data',
        value: 'PostgreSQL',
        icon: Database,
      },
    ],
    center: 'Eventure',
    centerMeta: 'Event workspace',
    previewImage:
      '/images/projects/eventure/plan/event-workspace.png',
    previewType: 'desktop',
  },

  eatme: {
    code: 'EM / 02',
    primary: 'MOBILE SYSTEM',
    secondary: 'COLLABORATIVE',
    nodes: [
      {
        label: 'Experience',
        value: 'Mobile',
        icon: Smartphone,
      },
      {
        label: 'Module',
        value: 'Admin',
        icon: Workflow,
      },
      {
        label: 'Context',
        value: 'Team',
        icon: Users,
      },
    ],
    center: 'EatMe',
    centerMeta: 'Admin module',
    previewImage:
      '/images/projects/eatme/admin-dashboard.jpeg',
    previewType: 'mobile',
  },

  'library-hub': {
    code: 'LH / 03',
    primary: 'ACADEMIC SYSTEM',
    secondary: 'REPORTING',
    nodes: [
      {
        label: 'Workflow',
        value: 'Reports',
        icon: Workflow,
      },
      {
        label: 'Logic',
        value: 'CRUD',
        icon: Braces,
      },
      {
        label: 'Data',
        value: 'Records',
        icon: Database,
      },
    ],
    center: 'Library Hub',
    centerMeta: 'Report management',
    previewImage:
      '/images/projects/library-hub/report-management.jpeg',
    previewType: 'desktop',
  },
} as const;

function ProjectVisual({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const reduceMotion = useReducedMotion();

  /*
    Pointer-reactive exhibit depth.

    The raw pointer values stay intentionally small.
    Springs remove the mechanical "cursor tracking" feel
    and make the exhibit behave more like a physical object.
  */
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const [isSystemActive, setIsSystemActive] =
  useState(false);

  const smoothPointerX = useSpring(pointerX, {
    stiffness: 150,
    damping: 22,
    mass: 0.55,
  });

  const smoothPointerY = useSpring(pointerY, {
    stiffness: 150,
    damping: 22,
    mass: 0.55,
  });

  const rotateY = useTransform(
    smoothPointerX,
    [-1, 1],
    [-2.6, 2.6],
  );

  const rotateX = useTransform(
    smoothPointerY,
    [-1, 1],
    [2.1, -2.1],
  );

  const lightX = useTransform(
    smoothPointerX,
    [-1, 1],
    ['18%', '82%'],
  );

  const lightY = useTransform(
    smoothPointerY,
    [-1, 1],
    ['18%', '82%'],
  );

const handlePointerMove = (
  event: ReactPointerEvent<HTMLDivElement>,
) => {
  if (reduceMotion) return;

  setIsSystemActive(true);

  const rect =
    event.currentTarget.getBoundingClientRect();

    const x =
      (event.clientX - rect.left) / rect.width;

    const y =
      (event.clientY - rect.top) / rect.height;

    pointerX.set((x - 0.5) * 2);
    pointerY.set((y - 0.5) * 2);
  };

const handlePointerLeave = () => {
  setIsSystemActive(false);

  pointerX.set(0);
  pointerY.set(0);
};

  const system =
    projectSystems[
      project.slug as keyof typeof projectSystems
    ];

  /*
    Keep a graceful fallback in case the data file
    changes before this exhibit configuration does.
  */
  if (!system) {
    return (
      <Link
        href={`/projects/${project.slug}`}
        className="group relative block overflow-hidden rounded-[1.5rem] border border-current/10 bg-current/[0.035]"
      >
        <div className="relative aspect-[16/10] overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(109,158,232,.18),transparent_38%),radial-gradient(circle_at_75%_78%,rgba(111,93,244,.13),transparent_40%)]" />

          <div className="absolute inset-[6%] flex items-center justify-center rounded-[1rem] border border-current/10 bg-black/10">
            <p className="font-serif text-5xl opacity-10">
              {project.title}
            </p>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/projects/${project.slug}`}
      aria-label={`View ${project.title} case study`}
      className="group relative block"
    >
      <motion.div
        initial={
          reduceMotion
            ? false
            : {
                opacity: 0,
                scale: 0.965,
                y: 18,
              }
        }
        whileInView={{
          opacity: 1,
          scale: 1,
          y: 0,
        }}
        viewport={{
          once: false,
          amount: 0.38,
        }}
      transition={{
        duration: 0.8,
        delay: index * 0.04,
        ease: [0.22, 1, 0.36, 1],
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        reduceMotion
          ? undefined
          : {
              rotateX,
              rotateY,
              transformPerspective: 1100,
              transformStyle: 'preserve-3d',
            }
      }
      className="relative overflow-hidden rounded-[1.65rem] border border-current/10 bg-current/[0.025] will-change-transform"
    >
      {/* ============================================================ */}
      {/* ATMOSPHERE                                                   */}
      {/* ============================================================ */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        {!reduceMotion && (
          <div className="absolute inset-0 z-[1] opacity-90">
<WorkSystemField
  variant={
    project.slug as
      | 'eventure'
      | 'eatme'
      | 'library-hub'
  }
  active={isSystemActive}
  pointerX={smoothPointerX}
  pointerY={smoothPointerY}
/>
          </div>
        )}

        {/* your EXISTING atmosphere/glows/grid continue here */}
<div className="absolute -left-[18%] -top-[25%] h-[70%] w-[70%] rounded-full bg-soft-violet/[0.13] blur-[95px]" />

<div className="absolute -bottom-[30%] right-[-10%] h-[65%] w-[65%] rounded-full bg-soft-violet/[0.085] blur-[100px]" />

<div className="absolute right-[12%] top-[18%] h-[38%] w-[38%] rounded-full bg-cool-blue/[0.045] blur-[90px]" />

        {!reduceMotion && (
          <motion.div
            aria-hidden="true"
            style={{
              left: lightX,
              top: lightY,
              x: '-50%',
              y: '-50%',
            }}
            className="absolute h-[42%] w-[42%] rounded-full bg-soft-violet/[0.10] blur-[65px]"
          />
        )}

          <div className="absolute inset-0 opacity-[0.035] [background-image:linear-gradient(currentColor_1px,transparent_1px),linear-gradient(90deg,currentColor_1px,transparent_1px)] [background-size:44px_44px]" />
        </div>

        <div className="relative aspect-[16/10] min-h-[390px] p-5 sm:p-6">
          {/* ========================================================== */}
          {/* EXHIBIT HEADER                                             */}
          {/* ========================================================== */}

          <div className="relative z-20 flex items-center justify-between border-b border-current/10 pb-4">
            <div className="flex items-center gap-3">
              <span className="relative flex h-2 w-2">
                {!reduceMotion && (
                  <motion.span
                    animate={{
                      scale: [1, 2.2, 1],
                      opacity: [0.45, 0, 0.45],
                    }}
                    transition={{
                      duration: 2.8,
                      repeat: Infinity,
                      ease: 'easeOut',
                    }}
                    className="absolute inset-0 rounded-full bg-soft-violet"
                  />
                )}

                <span className="relative h-2 w-2 rounded-full bg-soft-violet shadow-[0_0_10px_rgba(124,108,242,0.45)]" />
              </span>

              <span className="text-[8px] font-semibold uppercase tracking-[0.2em] opacity-45">
                {system.primary}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <span className="hidden text-[8px] uppercase tracking-[0.18em] opacity-25 sm:block">
                {system.secondary}
              </span>

              <span className="text-[8px] font-semibold tabular-nums tracking-[0.18em] text-soft-violet">
                {system.code}
              </span>
            </div>
          </div>

          {/* ========================================================== */}
          {/* SYSTEM MAP                                                 */}
          {/* ========================================================== */}

                  <div
          className="absolute inset-x-5 bottom-5 top-[66px] sm:inset-x-6 sm:bottom-6"
          style={{
            transformStyle: 'preserve-3d',
          }}
        >
            {/* signal architecture */}

            <svg
              aria-hidden="true"
              viewBox="0 0 800 430"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full overflow-visible [transform:translateZ(5px)]"
            >
              <defs>
                <linearGradient
                  id={`system-line-${project.slug}`}
                  x1="0%"
                  y1="50%"
                  x2="100%"
                  y2="50%"
                >
                  <stop
                    offset="0%"
                    stopColor="#7c6cf2"
                    stopOpacity="0.10"
                  />

                  <stop
                    offset="50%"
                    stopColor="#8b7cf6"
                    stopOpacity="0.42"
                  />

                  <stop
                    offset="100%"
                    stopColor="#7c6cf2"
                    stopOpacity="0.12"
                  />
                </linearGradient>

                <linearGradient
                  id={`system-pulse-${project.slug}`}
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop
                    offset="0%"
                    stopColor="#7c6cf2"
                    stopOpacity="0"
                  />

                  <stop
                    offset="50%"
                    stopColor="#9a8cff"
                    stopOpacity="0.9"
                  />

                  <stop
                    offset="100%"
                    stopColor="#6f5df4"
                    stopOpacity="0"
                  />
                </linearGradient>
              </defs>

              <path
                d="
                  M105 105
                  C225 105 235 215 400 215
                  C565 215 575 105 695 105
                "
                fill="none"
                stroke={`url(#system-line-${project.slug})`}
                strokeWidth="1"
              />

              <path
                d="
                  M105 325
                  C235 325 250 215 400 215
                "
                fill="none"
                stroke={`url(#system-line-${project.slug})`}
                strokeWidth="1"
              />

              {!reduceMotion && (
                <>
                  <motion.path
                    d="
                      M105 105
                      C225 105 235 215 400 215
                      C565 215 575 105 695 105
                    "
                    fill="none"
                    stroke={`url(#system-pulse-${project.slug})`}
                    strokeWidth="1.4"
                    strokeDasharray="38 470"
                    animate={{
                      strokeDashoffset: [
                        510,
                        -510,
                      ],
                    }}
                    transition={{
                      duration: 5.8,
                      repeat: Infinity,
                      ease: 'linear',
                      delay: index * 0.35,
                    }}
                  />

                  <motion.path
                    d="
                      M105 325
                      C235 325 250 215 400 215
                    "
                    fill="none"
                    stroke={`url(#system-pulse-${project.slug})`}
                    strokeWidth="1.4"
                    strokeDasharray="30 300"
                    animate={{
                      strokeDashoffset: [
                        330,
                        -330,
                      ],
                    }}
                    transition={{
                      duration: 4.8,
                      repeat: Infinity,
                      ease: 'linear',
                      delay:
                        0.7 + index * 0.25,
                    }}
                  />
                </>
              )}
            </svg>

            {/* center product */}

          <motion.div
            whileHover={
              reduceMotion
                ? undefined
                : {
                    scale: 1.025,
                    y: -2,
                  }
            }
            transition={{
              duration: 0.4,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="absolute left-1/2 top-1/2 z-10 w-[46%] max-w-[250px] -translate-x-1/2 -translate-y-1/2 [transform-style:preserve-3d]"
style={{
  translateZ: reduceMotion ? 0 : 26,
}}
          >
            <div className="group/product relative overflow-hidden rounded-[1.25rem] border border-current/15 bg-[#0d1113]/80 p-2.5 backdrop-blur-md transition-[border-color,box-shadow] duration-500 hover:border-soft-violet/40 hover:shadow-[0_18px_55px_rgba(124,108,242,0.12)]">
              {/* active top signal */}
              <div className="absolute left-1/2 top-0 z-30 h-px w-1/2 -translate-x-1/2 bg-gradient-to-r from-transparent via-soft-violet/80 to-transparent" />

              {/* product identity */}
              <div className="relative z-20 flex items-center justify-between gap-3 px-1.5 pb-2.5 pt-1">
                <div className="min-w-0 text-left">
                  <p className="text-[6px] font-semibold uppercase tracking-[0.2em] text-soft-violet/65">
                    {system.previewType === 'mobile'
                      ? 'Mobile product'
                      : 'Product'}
                  </p>

                  <p className="mt-1 truncate font-serif text-[clamp(1rem,1.6vw,1.35rem)] leading-none tracking-[-0.035em]">
                    {system.center}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="h-1 w-1 rounded-full bg-cool-blue/65" />
                  <span className="h-px w-4 bg-current/15" />
                  <span className="h-1 w-1 rounded-full bg-soft-violet/80" />
                </div>
              </div>

              {/* real product interface */}
              <div
                className={
                  system.previewType === 'mobile'
                    ? 'relative mx-auto h-[150px] w-[76px] overflow-hidden rounded-[0.8rem] border border-white/10 bg-black/30 shadow-[0_12px_35px_rgba(0,0,0,0.24)]'
                    : 'relative aspect-[16/9] overflow-hidden rounded-[0.8rem] border border-white/10 bg-black/30 shadow-[0_12px_35px_rgba(0,0,0,0.24)]'
                }
              >
                <Image
                  src={system.previewImage}
                  alt={`${system.center} ${system.centerMeta}`}
                  fill
                  sizes={
                    system.previewType === 'mobile'
                      ? '80px'
                      : '(min-width: 1024px) 250px, 40vw'
                  }
                  className={
                    system.previewType === 'mobile'
                      ? 'object-cover object-top opacity-75 saturate-[0.75] transition-[opacity,filter,transform] duration-700 ease-out group-hover/product:scale-[1.025] group-hover/product:opacity-100 group-hover/product:saturate-100'
                      : 'object-cover object-top opacity-70 saturate-[0.7] transition-[opacity,filter,transform] duration-700 ease-out group-hover/product:scale-[1.025] group-hover/product:opacity-100 group-hover/product:saturate-100'
                  }
                />

                {/* keeps the screenshot inside the Works atmosphere */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d1113]/35 via-transparent to-soft-violet/[0.04] transition-opacity duration-500 group-hover/product:opacity-40" />

                {/* subtle scan signal */}
                {!reduceMotion && (
                  <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-soft-violet/60 to-transparent opacity-0 group-hover/product:opacity-100"
                    animate={{
                      top: ['15%', '85%', '15%'],
                    }}
                    transition={{
                      duration: 4.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                )}
              </div>

              {/* product context */}
              <div className="flex items-center justify-between gap-3 px-1.5 pb-0.5 pt-2.5">
                <p className="text-[6px] font-medium uppercase tracking-[0.17em] opacity-35">
                  {system.centerMeta}
                </p>

                <div className="flex items-center gap-1 text-[6px] font-semibold uppercase tracking-[0.14em] text-soft-violet/45 transition-colors duration-300 group-hover/product:text-soft-violet/80">
                  View
                  <ArrowUpRight
                    size={8}
                    className="transition-transform duration-300 group-hover/product:-translate-y-px group-hover/product:translate-x-px"
                  />
                </div>
              </div>
            </div>
          </motion.div>

            {/* node 01 */}

            {(() => {
              const node = system.nodes[0];
              const Icon = node.icon;

              return (
                <motion.div
                  initial={
                    reduceMotion
                      ? false
                      : {
                          opacity: 0,
                          x: -12,
                        }
                  }
                  whileInView={{
                    opacity: 1,
                    x: 0,
                  }}
                  viewport={{
                    once: false,
                    amount: 0.5,
                  }}
                  transition={{
                    duration: 0.6,
                    delay: 0.12,
                  }}
                  className="absolute left-[2%] top-[9%] z-10 [transform:translateZ(12px)]"
                >
                  <SystemNode
                    label={node.label}
                    value={node.value}
                    icon={Icon}
                  />
                </motion.div>
              );
            })()}

            {/* node 02 */}

            {(() => {
              const node = system.nodes[1];
              const Icon = node.icon;

              return (
                <motion.div
                  initial={
                    reduceMotion
                      ? false
                      : {
                          opacity: 0,
                          x: 12,
                        }
                  }
                  whileInView={{
                    opacity: 1,
                    x: 0,
                  }}
                  viewport={{
                    once: false,
                    amount: 0.5,
                  }}
                  transition={{
                    duration: 0.6,
                    delay: 0.2,
                  }}
                  className="absolute right-[2%] top-[9%] z-10 [transform:translateZ(12px)]"
                >
                  <SystemNode
                    label={node.label}
                    value={node.value}
                    icon={Icon}
                  />
                </motion.div>
              );
            })()}

            {/* node 03 */}

            {(() => {
              const node = system.nodes[2];
              const Icon = node.icon;

              return (
                <motion.div
                  initial={
                    reduceMotion
                      ? false
                      : {
                          opacity: 0,
                          y: 10,
                        }
                  }
                  whileInView={{
                    opacity: 1,
                    y: 0,
                  }}
                  viewport={{
                    once: false,
                    amount: 0.5,
                  }}
                  transition={{
                    duration: 0.6,
                    delay: 0.28,
                  }}
                  className="absolute bottom-[5%] left-[2%] z-10 [transform:translateZ(12px)]"
                >
                  <SystemNode
                    label={node.label}
                    value={node.value}
                    icon={Icon}
                  />
                </motion.div>
              );
            })()}

            {/* case-study hint */}

            <div className="absolute bottom-[4%] right-[2%] z-10 flex items-center gap-2 text-[8px] font-semibold uppercase tracking-[0.16em] opacity-30 transition-opacity duration-300 group-hover:opacity-70">
              Explore system
              <ArrowUpRight size={11} />
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}


function SystemNode({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{
    size?: number;
    className?: string;
  }>;
}) {
  return (
    <div
      className="
        group/node
        min-w-[145px]
        rounded-[16px]
        border
        border-[#C9C2E3]/30
        bg-[#0E0B1D]/85
        px-4
        py-3.5
        text-[#F1DDE0]
        shadow-[0_12px_35px_rgba(14,11,29,0.14)]
        backdrop-blur-lg
        transition-[border-color,background-color,box-shadow,transform]
        duration-300
        group-hover/node:-translate-y-0.5
        group-hover/node:border-[#9D71E8]/65
        group-hover/node:bg-[#241A3C]/95
        group-hover/node:shadow-[0_16px_40px_rgba(90,59,140,0.18)]
      "
    >
      <div className="flex items-center justify-between gap-3">
        <span
          className="
            font-pogonia
            text-[11px]
            uppercase
            leading-[1.3]
            tracking-[0.07em]
            text-[#C9C2E3]
          "
        >
          {label}
        </span>

        <Icon
          size={16}
          className="
            shrink-0
            text-[#D8C7A1]
          "
        />
      </div>

      <p
        className="
          mt-2.5
          font-pogonia
          text-[16px]
          leading-[1.3]
          text-[#F1DDE0]
        "
      >
        {value}
      </p>
    </div>
  );
}

function ProjectInformation({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const reduceMotion = useReducedMotion();

  const projectNumber = String(
    index + 1,
  ).padStart(2, '0');

  const accents = [
    {
      main: '#9D71E8',
      soft: '#C9C2E3',
    },
    {
      main: '#A64C61',
      soft: '#E2B8C4',
    },
    {
      main: '#B49AE3',
      soft: '#D8CCEF',
    },
  ] as const;

  const accent = accents[index % accents.length];

  return (
    <div
      className="
        group/info
        relative
        py-6
        lg:px-3
        lg:py-0
        xl:px-7
      "
    >
      {/* ====================================================== */}
      {/* PROJECT IDENTITY                                       */}
      {/* ====================================================== */}

      <div className="flex items-center gap-3">
        <span
          className="
            font-qadone
            text-[22px]
            leading-none
          "
          style={{
            color: accent.main,
          }}
        >
          {projectNumber}
        </span>

        <span
          aria-hidden="true"
          className="
            h-px
            w-11
            origin-left
            bg-current/25
            transition-transform
            duration-500
            group-hover/info:scale-x-125
          "
        />

        <span
          className="
            font-pogonia
            text-[12px]
            uppercase
            tracking-[0.08em]
            text-current/75
            sm:text-[13px]
          "
        >
          {project.eyebrow}
        </span>
      </div>

      {/* ====================================================== */}
      {/* PROJECT NAME                                           */}
      {/* ====================================================== */}

      <div className="relative mt-6 w-fit max-w-full">
        {/* Subtle permanent glow */}

        <span
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            -inset-x-4
            -inset-y-3
            -z-10
            rounded-full
            bg-[#9D71E8]/10
            blur-[34px]
            transition-transform
            duration-700
            group-hover/info:scale-110
          "
        />

        <h3
          className="
            relative
            font-qadone
            text-[clamp(3rem,4.4vw,5.1rem)]
            font-normal
            leading-[1.07]
            tracking-[-0.035em]
            transition-transform
            duration-500
            ease-out
            group-hover/info:-translate-y-0.5
          "
        >
          {project.title}
        </h3>

        {/* Fine colored underline */}

        <span
          aria-hidden="true"
          className="
            absolute
            -bottom-3
            left-0
            h-[2px]
            w-[37%]
            origin-left
            rounded-full
            transition-[width,opacity]
            duration-700
            group-hover/info:w-[78%]
          "
          style={{
            background:
              `linear-gradient(90deg, ${accent.main}, transparent)`,
          }}
        />
      </div>

      {/* ====================================================== */}
      {/* DESCRIPTION                                            */}
      {/* ====================================================== */}

      <p
        className="
          mt-9
          max-w-[540px]
          font-pogonia
          text-[clamp(16px,1.32vw,19px)]
          leading-[1.7]
          tracking-[-0.01em]
          text-current/85
        "
      >
        {project.summary}
      </p>

      {/* ====================================================== */}
      {/* ROLE AND STATUS                                        */}
      {/* ====================================================== */}

      <div
        className="
          mt-8
          grid
          gap-7
          border-y
          border-current/20
          py-6
          sm:grid-cols-2
        "
      >
        {/* YOUR CONTRIBUTION */}

        <div>
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="
                h-[6px]
                w-[6px]
                shrink-0
                rounded-full
              "
              style={{
                backgroundColor: accent.main,
              }}
            />

            <span
              className="
                font-pogonia
                text-[12px]
                uppercase
                tracking-[0.09em]
                text-current/70
              "
            >
              My role
            </span>
          </div>

          <p
            className="
              mt-3
              font-pogonia
              text-[clamp(15px,1.2vw,18px)]
              leading-[1.5]
              text-current/95
            "
          >
            {project.role}
          </p>
        </div>

        {/* PROJECT STATUS */}

        <div>
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="
                h-[6px]
                w-[6px]
                shrink-0
                rounded-full
                bg-[#A64C61]
              "
            />

            <span
              className="
                font-pogonia
                text-[12px]
                uppercase
                tracking-[0.09em]
                text-current/70
              "
            >
              Status
            </span>
          </div>

          <p
            className="
              mt-3
              font-pogonia
              text-[clamp(15px,1.2vw,18px)]
              leading-[1.5]
              text-current/95
            "
          >
            {project.status}
          </p>
        </div>
      </div>

      {/* ====================================================== */}
      {/* TECHNOLOGIES                                           */}
      {/* ====================================================== */}

      {project.technologies.length > 0 && (
        <div className="mt-7">
          <p
            className="
              font-pogonia
              text-[12px]
              uppercase
              tracking-[0.09em]
              text-current/65
            "
          >
            Built with
          </p>

          <div
            className="
              mt-3
              flex
              flex-wrap
              gap-2.5
            "
          >
            {project.technologies
              .slice(0, 5)
              .map((technology) => (
                <span
                  key={technology}
                  className="
                    relative
                    inline-flex
                    items-center
                    gap-2
                    rounded-full
                    border
                    border-[#9D71E8]/35
                    bg-[#9D71E8]/10
                    px-3.5
                    py-2
                    font-pogonia
                    text-[13px]
                    leading-none
                    text-current/90
                    transition-[border-color,background-color,transform]
                    duration-300
                    hover:-translate-y-0.5
                    hover:border-[#9D71E8]/70
                    hover:bg-[#9D71E8]/20
                  "
                >
                  <span
                    aria-hidden="true"
                    className="
                      h-1.5
                      w-1.5
                      rounded-full
                    "
                    style={{
                      backgroundColor: accent.main,
                    }}
                  />

                  {technology}
                </span>
              ))}
          </div>
        </div>
      )}

      {/* ====================================================== */}
      {/* OPEN THE CASE STUDY                                    */}
      {/* ====================================================== */}

      <Link
        href={`/projects/${project.slug}`}
        className="
          group/link
          relative
          mt-9
          inline-flex
          min-h-[52px]
          items-center
          gap-5
          border-b
          border-current/30
          pb-2
          font-pogonia
          text-[clamp(16px,1.3vw,19px)]
          text-current
          transition-[border-color]
          duration-300
          hover:border-[#9D71E8]
          focus-visible:rounded-sm
          focus-visible:outline-2
          focus-visible:outline-offset-4
        "
      >
        <span>Take a closer look</span>

        <span
          className="
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-full
            border
            border-[#9D71E8]/45
            bg-[#9D71E8]/10
            transition-[transform,border-color,background-color]
            duration-300
            group-hover/link:-translate-y-1
            group-hover/link:translate-x-1
            group-hover/link:border-[#9D71E8]
            group-hover/link:bg-[#9D71E8]/20
          "
        >
          <ArrowUpRight
            aria-hidden="true"
            size={20}
          />
        </span>

        {/* Tiny champagne highlight */}

        {!reduceMotion && (
          <span
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              -bottom-px
              left-0
              h-px
              w-12
              bg-gradient-to-r
              from-transparent
              via-[#D8C7A1]/80
              to-transparent
              opacity-0
              transition-[opacity,transform]
              duration-700
              group-hover/link:translate-x-20
              group-hover/link:opacity-100
            "
          />
        )}
      </Link>
    </div>
  );
}

function DesktopHorizontalProjects({
  featuredProjects,
}: {
  featuredProjects: Project[];
}) {
  const stageRef =
    useRef<HTMLDivElement>(null);

  const reduceMotion =
    useReducedMotion();

  const { scrollYProgress } =
    useScroll({
      target: stageRef,
      offset: [
        'start start',
        'end end',
      ],
    });

  const smoothProgress =
    useSpring(scrollYProgress, {
      stiffness: 72,
      damping: 26,
      mass: 0.72,
      restDelta: 0.0001,
    });

  /*
    Horizontal choreography — LOCKED.

    0.00 → 0.14  Eventure holds
    0.14 → 0.39  Eventure travels to EatMe
    0.39 → 0.48  EatMe holds
    0.48 → 0.73  EatMe travels to Library Hub
    0.73 → 1.00  Library Hub holds.
  */

  const x = useTransform(
    smoothProgress,
    [
      0,
      0.14,
      0.39,
      0.48,
      0.73,
      1,
    ],
    [
      '0vw',
      '0vw',
      '-78vw',
      '-78vw',
      '-140vw',
      '-140vw',
    ],
  );

  const controlsOpacity =
    useTransform(
      smoothProgress,
      [0.7, 0.76, 1],
      [0, 1, 1],
    );

  const controlsY = useTransform(
    smoothProgress,
    [0.7, 0.76, 1],
    [8, 0, 0],
  );

  return (
    <div
      ref={stageRef}
      className="relative hidden h-[175vh] lg:block"
    >
      <div
  className="
    sticky
    top-0
    flex
    h-screen
    flex-col
    justify-start
    overflow-hidden
    pt-[clamp(130px,15vh,170px)]
  "
>
        <motion.div
          style={
            reduceMotion
              ? undefined
              : { x }
          }
          className="flex w-max will-change-transform"
        >
          {featuredProjects.map(
            (project, index) => (
              <article
                key={project.slug}
                className="w-[78vw] shrink-0 px-[3vw]"
              >
                <div className="grid min-h-[62vh] grid-cols-[1.08fr_0.92fr] items-center gap-8 border-r border-current/10 pr-[3vw]">
                  <ProjectVisual
                    project={project}
                    index={index}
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

        {/* ENDING CONTROLS LIVE INSIDE THE STICKY STAGE */}

        <motion.div
          style={
            reduceMotion
              ? undefined
              : {
                  opacity:
                    controlsOpacity,
                  y: controlsY,
                }
          }
          className="absolute inset-x-0 bottom-[22vh] z-20"
        >
          <Container>
            <div className="flex items-center justify-between pt-4">
              <p className="text-xs leading-6 opacity-35">
                Selected projects shown
                above. More work continues
                below.
              </p>

              <a
                href="#more-projects"
                className="inline-flex items-center gap-2 text-xs font-semibold opacity-65 transition-opacity hover:opacity-100"
              >
                Browse more projects

                <ArrowUpRight
                  size={13}
                />
              </a>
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
      {featuredProjects.map(
        (project, index) => (
          <article
            key={project.slug}
            className="grid gap-8 border-b border-current/10 py-14"
          >
            <ProjectVisual
              project={project}
              index={index}
            />

            <ProjectInformation
              project={project}
              index={index}
            />
          </article>
        ),
      )}

      <div className="flex flex-col gap-4 pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-6 opacity-35">
          Selected projects shown above.
          More work continues below.
        </p>

        <a
          href="#more-projects"
          className="inline-flex items-center gap-2 text-xs font-semibold opacity-65 transition-opacity hover:opacity-100"
        >
          Browse more projects

          <ArrowUpRight size={13} />
        </a>
      </div>
    </div>
  );
}

export function FeaturedWork() {
  const featuredProjects =
    featuredProjectSlugs
      .map((slug) =>
        projects.find(
          (project) =>
            project.slug === slug,
        ),
      )
      .filter(
        (
          project,
        ): project is Project =>
          Boolean(project),
      );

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
{/* FEATURED WORK — EDITORIAL INTRODUCTION                      */}
{/* ============================================================ */}

<Container className="relative z-10">
  <div
    className="
      grid
      gap-8
      border-b
      border-current/15
      pb-12
      sm:pb-14
      lg:grid-cols-[1.15fr_0.85fr]
      lg:items-end
      lg:gap-16
    "
  >
    {/* LEFT — SECTION IDENTITY */}

    <div>
      <div className="flex items-center gap-4">
        <span
          className="
            font-pogonia
            text-[13px]
            uppercase
            tracking-[0.1em]
            text-[#9D71E8]
          "
        >
          02 / Selected work
        </span>

        <span
          aria-hidden="true"
          className="
            h-px
            w-16
            bg-gradient-to-r
            from-[#A64C61]/70
            to-transparent
          "
        />
      </div>

      <h2
        className="
          mt-7
          max-w-[850px]
          font-belyga
          text-[clamp(3.4rem,5.7vw,6.3rem)]
          font-normal
          leading-[1.07]
          tracking-[-0.04em]
        "
      >
        Things I&apos;ve
        <br />

        <span className="text-[#9D71E8]">
          actually built.
        </span>
      </h2>
    </div>

    {/* RIGHT — A SHORT, PERSONAL INTRODUCTION */}

    <div className="max-w-[460px] lg:justify-self-end">
      <p
        className="
          font-pogonia
          text-[clamp(17px,1.4vw,20px)]
          leading-[1.7]
          text-current/85
        "
      >
        Some ideas stayed in my head.
        These made it out.
      </p>

      <p
        className="
          mt-3
          font-pogonia
          text-[clamp(15px,1.15vw,17px)]
          leading-[1.7]
          text-current/70
        "
      >
        Three projects, different problems,
        and quite a few lessons learned
        along the way.
      </p>

      {/* Three-project visual marker */}

      <div
        aria-hidden="true"
        className="mt-7 flex items-center gap-2"
      >
        {[0, 1, 2].map((index) => (
          <span
            key={index}
            className="
              h-[3px]
              w-9
              rounded-full
            "
            style={{
              backgroundColor:
                index === 0
                  ? '#9D71E8'
                  : index === 1
                    ? '#A64C61'
                    : '#C9C2E3',
            }}
          />
        ))}

        <span
          className="
            ml-3
            font-pogonia
            text-[12px]
            tracking-[0.06em]
            text-current/65
          "
        >
          01 — 03
        </span>
      </div>
    </div>
  </div>
</Container>

      <DesktopHorizontalProjects
        featuredProjects={
          featuredProjects
        }
      />

      <Container className="relative z-10">
        <MobileProjects
          featuredProjects={
            featuredProjects
          }
        />
      </Container>
    </section>
  );
}