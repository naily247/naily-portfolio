
'use client';

import Link from 'next/link';

import {
  ArrowUpRight,
} from 'lucide-react';

import {
  motion,
  useReducedMotion,
} from 'motion/react';


import { projects } from '@/data/projects';

const EASE = [0.22, 1, 0.36, 1] as const;

export function MoreProjects() {
  const additionalProjects = projects.slice(3);
  const reduceMotion = Boolean(useReducedMotion());

  if (additionalProjects.length === 0) {
    return null;
  }

  return (
    <section
      id="more-projects"
      className="
        relative
        -mt-[18vh]
        overflow-hidden
        bg-nocturne-ivory
        pb-24
        pt-16
        text-nocturne-midnight
        sm:pb-32
        sm:pt-20
      "
    >
      {/* ====================================================== */}
      {/* SOFT NOCTURNE BLOOM ATMOSPHERE                         */}
      {/* ====================================================== */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-0
          overflow-hidden
        "
      >
        <div
          className="
            absolute
            -left-[12%]
            top-[8%]
            h-[30rem]
            w-[30rem]
            rounded-full
            bg-[#C9C2E3]/25
            blur-[135px]
          "
        />

        <div
          className="
            absolute
            -right-[10%]
            bottom-[4%]
            h-[25rem]
            w-[25rem]
            rounded-full
            bg-[#A64C61]/[0.055]
            blur-[120px]
          "
        />
      </div>

      <div
  className="
    relative
    z-10
    mx-auto
    w-[92%]
    max-w-[1650px]
    2xl:w-[90%]
  "
>
        {/* ==================================================== */}
        {/* SECTION INTRO                                       */}
        {/* ==================================================== */}

        <motion.div
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: 30 }
          }
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
            amount: 0.2,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.85,
            ease: EASE,
          }}
          className="
            grid
            gap-8
            border-b
            border-nocturne-orchid/20
            pb-10
            sm:pb-12
            lg:grid-cols-[1.1fr_0.9fr]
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
                  text-nocturne-orchid
                "
              >
                03 / More work
              </span>

              <span
                aria-hidden="true"
                className="
                  h-px
                  w-14
                  bg-gradient-to-r
                  from-[#A64C61]/75
                  to-transparent
                "
              />
            </div>

            <h2
              className="
                mt-6
                font-belyga
                text-[clamp(3.6rem,5.5vw,6.2rem)]
                font-normal
                leading-[1.08]
                tracking-[-0.045em]
                text-nocturne-midnight
              "
            >
              And there&apos;s
              <br />

              <span className="text-nocturne-orchid">
                more.
              </span>
            </h2>
          </div>

          {/* RIGHT — SMALL EDITORIAL INTRO */}

          <div className="max-w-[440px] lg:justify-self-end">
            <p
              className="
                font-pogonia
                text-[clamp(16px,1.35vw,19px)]
                leading-[1.7]
                text-nocturne-midnight/85
              "
            >
              A few more things I&apos;ve worked on,
              each with its own story.
            </p>

            <div className="mt-5 flex items-center gap-3">
              <span
                aria-hidden="true"
                className="
                  h-2
                  w-2
                  rounded-full
                  bg-nocturne-rose
                "
              />

              <span
                className="
                  font-pogonia
                  text-[12px]
                  uppercase
                  tracking-[0.09em]
                  text-nocturne-orchid
                "
              >
                Projects 04 —{' '}
                {String(
                  additionalProjects.length + 3,
                ).padStart(2, '0')}
              </span>
            </div>
          </div>
        </motion.div>

        {/* ==================================================== */}
        {/* EDITORIAL PROJECT INDEX                              */}
        {/* ==================================================== */}

        <div className="relative">
          {additionalProjects.map((project, index) => {
            const projectNumber = String(
              index + 4,
            ).padStart(2, '0');

            const accentColor =
              index % 2 === 0
                ? '#5A3B8C'
                : '#A64C61';

            return (
              <motion.div
                key={project.slug}
                initial={
                  reduceMotion
                    ? false
                    : {
                        opacity: 0,
                        y: 38,
                      }
                }
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{
                  once: true,
                  amount: 0.18,
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.8,
                  delay: reduceMotion
                    ? 0
                    : Math.min(index * 0.07, 0.21),
                  ease: EASE,
                }}
              >
                <Link
                  href={`/projects/${project.slug}`}
                  aria-label={`Explore ${project.title}`}
                  className="
                    group/project
                    relative
                    block
                    overflow-hidden
                    border-b
                    border-nocturne-orchid/20
                    py-9
                    transition-[border-color]
                    duration-500
                    hover:border-nocturne-orchid/50
                    focus-visible:outline-2
                    focus-visible:outline-offset-4
                    focus-visible:outline-nocturne-orchid
                    sm:py-11
                    lg:py-12
                  "
                >
                  {/* ========================================== */}
                  {/* PALETTE-TINTED HOVER SURFACE               */}
                  {/* ========================================== */}

                  <span
                    aria-hidden="true"
                    className="
                      pointer-events-none
                      absolute
                      inset-0
                      bg-gradient-to-r
                      from-[#C9C2E3]/0
                      via-[#C9C2E3]/0
                      to-transparent
                      transition-[background-color,opacity]
                      duration-500
                      group-hover/project:from-[#C9C2E3]/25
                      group-hover/project:via-[#F1DDE0]/30
                    "
                  />

                  <span
                    aria-hidden="true"
                    className="
                      pointer-events-none
                      absolute
                      bottom-[16%]
                      left-0
                      top-[16%]
                      w-[3px]
                      origin-center
                      scale-y-0
                      rounded-full
                      bg-nocturne-orchid
                      transition-transform
                      duration-500
                      ease-out
                      group-hover/project:scale-y-100
                    "
                  />

                  {/* ========================================== */}
                  {/* CONTENT GRID                              */}
                  {/* ========================================== */}

                  <div
                    className="
                      relative
                      z-10
                      grid
                      gap-5
                      sm:grid-cols-[64px_1fr]
                      sm:gap-x-7
                      lg:grid-cols-[80px_minmax(0,1.25fr)_minmax(0,0.9fr)_64px]
                      lg:items-center
                      lg:gap-x-10
                    "
                  >
                    {/* PROJECT NUMBER */}

                    <div className="flex items-start">
                      <span
                        className="
                          font-qadone
                          text-[clamp(1.5rem,2vw,2.2rem)]
                          leading-none
                        "
                        style={{
                          color: accentColor,
                        }}
                      >
                        {projectNumber}
                      </span>
                    </div>

                    {/* PROJECT IDENTITY */}

                    <div className="max-w-[560px]">
                      <h3
                        className="
                          font-qadone
                          text-[clamp(2rem,3vw,3.2rem)]
                          font-normal
                          leading-[1.12]
                          tracking-[-0.035em]
                          text-nocturne-midnight
                          transition-[color,transform]
                          duration-500
                          ease-out
                          group-hover/project:translate-x-1
                          group-hover/project:text-nocturne-orchid
                        "
                      >
                        {project.title}
                      </h3>

                      <p
                        className="
                          mt-3
                          max-w-[520px]
                          font-pogonia
                          text-[clamp(15px,1.18vw,17px)]
                          leading-[1.6]
                          text-nocturne-midnight/80
                        "
                      >
                        {project.role}
                      </p>
                    </div>

                    {/* TECHNOLOGY GROUP */}

                    <div
                      className="
                        sm:col-start-2
                        lg:col-auto
                      "
                    >
                      {project.technologies.length > 0 && (
                        <>
                          <p
                            className="
                              mb-3
                              font-pogonia
                              text-[12px]
                              uppercase
                              tracking-[0.09em]
                              text-nocturne-orchid/85
                            "
                          >
                            Built with
                          </p>

                          <div
                            className="
                              flex
                              flex-wrap
                              gap-2
                            "
                          >
                            {project.technologies
                              .slice(0, 4)
                              .map((technology) => (
                                <span
                                  key={technology}
                                  className="
                                    inline-flex
                                    items-center
                                    gap-2
                                    rounded-full
                                    border
                                    border-nocturne-orchid/25
                                    bg-white/30
                                    px-3
                                    py-2
                                    font-pogonia
                                    text-[12px]
                                    leading-none
                                    text-nocturne-midnight/85
                                    transition-[border-color,background-color]
                                    duration-300
                                    group-hover/project:border-nocturne-orchid/45
                                    group-hover/project:bg-white/55
                                    sm:text-[13px]
                                  "
                                >
                                  <span
                                    aria-hidden="true"
                                    className="
                                      h-[5px]
                                      w-[5px]
                                      shrink-0
                                      rounded-full
                                    "
                                    style={{
                                      backgroundColor: accentColor,
                                    }}
                                  />

                                  {technology}
                                </span>
                              ))}
                          </div>
                        </>
                      )}
                    </div>

                    {/* CASE STUDY ARROW */}

                    <div
                      className="
                        flex
                        items-center
                        sm:col-start-2
                        lg:col-auto
                        lg:justify-end
                      "
                    >
                      <span
                        className="
                          flex
                          h-12
                          w-12
                          shrink-0
                          items-center
                          justify-center
                          rounded-full
                          border
                          border-nocturne-orchid/35
                          bg-nocturne-orchid/5
                          text-nocturne-orchid
                          transition-[background-color,border-color,color,transform,box-shadow]
                          duration-500
                          ease-out
                          group-hover/project:-translate-y-1
                          group-hover/project:translate-x-1
                          group-hover/project:border-nocturne-orchid
                          group-hover/project:bg-nocturne-orchid
                          group-hover/project:text-nocturne-ivory
                          group-hover/project:shadow-[0_8px_25px_rgba(90,59,140,0.18)]
                        "
                      >
                        <ArrowUpRight
                          aria-hidden="true"
                          size={22}
                          strokeWidth={1.6}
                        />
                      </span>
                    </div>
                  </div>

                  {/* ========================================== */}
                  {/* HOVERING UNDERLINE                         */}
                  {/* ========================================== */}

                  <span
                    aria-hidden="true"
                    className="
                      pointer-events-none
                      absolute
                      bottom-0
                      left-0
                      h-[2px]
                      w-full
                      origin-left
                      scale-x-0
                      bg-gradient-to-r
                      from-[#5A3B8C]
                      via-[#A64C61]
                      to-transparent
                      transition-transform
                      duration-700
                      ease-out
                      group-hover/project:scale-x-100
                    "
                  />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
