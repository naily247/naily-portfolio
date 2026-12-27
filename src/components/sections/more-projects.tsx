import Image from "next/image";

import { additionalProjects } from "@/data/projects";

import {
  getProjectPresentation,
  getProjectAccent,
} from "./work/project-alloy.data";

export function MoreProjects() {
  if (!additionalProjects.length) {
    return null;
  }

  return (
    <section
      id="more-projects"
      aria-labelledby="more-projects-heading"
      className="
        relative mx-auto
        w-full max-w-[1650px]
        px-[8%]
        pt-10 pb-24
        sm:pt-16 sm:pb-32
        font-pogonia
      "
    >
      {/* Section heading */}

      <div
        className="
          mb-10
          flex items-end justify-between
          border-b border-[#d4c4b2]/20
          pb-6
        "
      >
        <h2
          id="more-projects-heading"
          className="
            font-belyga
            alloy-text-champagne
            text-[clamp(2.4rem,4.5vw,4.7rem)]
            leading-[1.08]
            tracking-[-0.035em]
          "
        >
          More projects
        </h2>
      </div>

      {/* Additional project collection */}

      <div
        className="
          grid
          grid-cols-1
          gap-5
          md:grid-cols-2
          xl:grid-cols-3
        "
      >
        {additionalProjects.map((project) => {
          const presentation =
            getProjectPresentation(project);

          const accent =
            getProjectAccent(project);

          return (
            <article
              key={project.slug}
              className="
                group relative
                flex min-w-0 flex-col
                overflow-hidden
                rounded-[18px]
                border border-[#cbbba8]/20
                bg-[linear-gradient(145deg,#322b27,#201c1b_65%,#191716)]
                p-6
                shadow-[0_18px_45px_rgba(0,0,0,0.22)]
                transition-colors duration-300
                hover:border-[#cbbba8]/45
                sm:p-7
              "
            >
              {/* Metallic upper rim */}

              <div
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute inset-x-6 top-0
                  h-px
                  opacity-60
                  transition-opacity duration-300
                  group-hover:opacity-100
                "
                style={{
                  background: `
                    linear-gradient(
                      90deg,
                      transparent,
                      ${accent},
                      transparent
                    )
                  `,
                }}
              />

              {/* Project identity */}

              <div className="flex items-center gap-5">
                <div
                  className="
                    flex h-[82px] w-[82px]
                    shrink-0 items-center
                    justify-center
                    overflow-hidden
                    rounded-xl
                    border
                    bg-[#e6ded2]
                    p-1.5
                    shadow-[0_5px_15px_rgba(0,0,0,0.3)]
                  "
                  style={{
                    borderColor: accent,
                  }}
                >
                  <Image
                    src={presentation.image}
                    alt=""
                    width={80}
                    height={80}
                    className="
                      h-full w-full
                      object-contain
                      rounded-lg
                    "
                  />
                </div>

                <div className="min-w-0">
                  <h3
                    className={`
                      font-belyga
                      alloy-text-${presentation.alloy}
                      text-[clamp(1.7rem,2.1vw,2.5rem)]
                      leading-[1.1]
                      tracking-[-0.025em]
                    `}
                  >
                    {project.title}
                  </h3>

                  <p
                    className="
                      mt-2 text-[11px]
                      text-[#b8ada1]
                    "
                  >
                    {project.year}
                    {" · "}
                    {project.status}
                  </p>
                </div>
              </div>

              {/* Project description */}

              <p
                className="
                  mt-6
                  text-[14px]
                  leading-relaxed
                  text-[#ded5c9]
                "
              >
                {project.eyebrow}
              </p>

              {/* Individual contribution */}

              <div
                className="
                  mt-5
                  border-t border-[#d4c4b2]/10
                  pt-4
                "
              >
                <p
                  className="
                    text-[10px]
                    uppercase
                    tracking-[0.14em]
                    text-[#b8ada1]
                  "
                >
                  My contribution
                </p>

                <p
                  className="
                    mt-2 text-[13px]
                    leading-relaxed
                    text-[#ede5d9]
                  "
                >
                  {project.role}
                </p>
              </div>

              {/* Technology signatures */}

              <ul
                className="
                  mt-5 flex flex-wrap
                  gap-x-3 gap-y-2
                "
              >
                {project.technologies.map((technology) => (
                  <li
                    key={technology}
                    className="
                      flex items-center gap-2
                      text-[11px]
                      text-[#c8beb2]
                    "
                  >
                    <span
                      aria-hidden="true"
                      className="
                        h-[3px] w-[3px]
                        rounded-full
                      "
                      style={{
                        backgroundColor: accent,
                      }}
                    />

                    {technology}
                  </li>
                ))}
              </ul>

              {/* Repository */}

              {project.repository && (
                <div className="mt-auto pt-6">
                  <a
                    href={project.repository}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="
                      inline-flex items-center gap-2
                      text-[12px]
                      transition-opacity
                      hover:opacity-70
                      focus-visible:outline
                      focus-visible:outline-offset-4
                    "
                    style={{
                      color: accent,
                    }}
                    aria-label={`View ${project.title} source code on GitHub`}
                  >
                    View source
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}