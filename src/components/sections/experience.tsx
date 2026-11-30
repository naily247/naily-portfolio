
'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

const EASE = [0.22, 1, 0.36, 1] as const;

/* ============================================================ */
/* EXPERIENCE DATA — ORIGINAL DETAILS PRESERVED                 */
/* ============================================================ */

const experiences = [
  {
    period: 'Aug 2026 — Present',
    type: 'Work',
    role: 'Software Engineer Intern',
    organisation: 'Source Code Limited',
    description:
      'Working with real project requirements through implementation, development workflows, collaboration, and iterative software development.',
    logo: '/images/experience/source-code-logo.png',
    logoAlt: 'Source Code Limited logo',
    active: true,
  },
  {
    period: '2024 — Present',
    type: 'University',
    role: 'BSc (Hons) Information Technology',
    organisation: 'SLIIT · Software Engineering',
    description:
      'Building experience across software engineering, databases, web and mobile development, UX, testing, and collaborative software projects.',
    logo: '/images/experience/sliit-logo.png',
    logoAlt: 'SLIIT logo',
    active: false,
  },
  {
    period: '2016 — 2022',
    type: 'School',
    role: 'Baduriya Central College',
    organisation: 'Mawanella',
    description:
      'Completed my secondary education before beginning my path into software engineering.',
    logo: '/images/experience/baduriya-central-college-logo.png',
    logoAlt: 'Baduriya Central College logo',
    active: false,
  },
] as const;

const credentials = [
  {
    title: 'Introduction to Cybersecurity',
    issuer: 'Cisco',
    issued: 'Jun 2026',
    credentialUrl:
      'https://www.credly.com/badges/bf2e9830-db08-4f0e-9c2a-25e23a485b11',
  },
] as const;

/* ============================================================ */
/* SCROLL-REVEALED EXPERIENCE ENTRY                              */
/* ============================================================ */

function ExperienceEntry({
  item,
  index,
  reduceMotion,
}: {
  item: (typeof experiences)[number];
  index: number;
  reduceMotion: boolean;
}) {
  const number = String(index + 1).padStart(2, '0');

  const accent =
    index === 1 ? '#A64C61' : '#5A3B8C';

  const reveal = {
    initial: reduceMotion
      ? false
      : { opacity: 0, y: 26 },
    whileInView: {
      opacity: 1,
      y: 0,
    },
    viewport: {
      once: true,
      amount: 0.15,
    },
    transition: {
      duration: reduceMotion ? 0 : 0.75,
      ease: EASE,
    },
  };

  return (
    <motion.article
      {...reveal}
      className="
        group/experience
        relative
        border-b
        border-nocturne-orchid/20
        py-9
        sm:py-12
        lg:py-14
      "
    >
      {/* TIMELINE NODE — ALIGNED WITH THE RAIL */}

      <span
        aria-hidden="true"
        className="
          absolute
          -left-[35px]
          top-[39px]
          z-10
          flex
          h-4
          w-4
          items-center
          justify-center
          rounded-full
          border-[1.5px]
          border-nocturne-orchid
          bg-nocturne-ivory
          transition-transform
          duration-500
          group-hover/experience:scale-125
          sm:-left-[51px]
          sm:top-[55px]
          lg:top-[63px]
        "
      >
        <span
          className="h-[5px] w-[5px] rounded-full"
          style={{ backgroundColor: accent }}
        />
      </span>

      {/* QUIET HOVER SURFACE */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -inset-x-4
          inset-y-2
          -z-10
          rounded-[20px]
          bg-[#C9C2E3]/0
          transition-colors
          duration-500
          group-hover/experience:bg-[#C9C2E3]/15
        "
      />

      {/* DATE, NUMBER, AND CATEGORY */}

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, x: -14 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{
          duration: reduceMotion ? 0 : 0.6,
          delay: reduceMotion ? 0 : 0.08,
          ease: EASE,
        }}
        className="flex flex-wrap items-center gap-x-4 gap-y-2"
      >
        <span
          className="
            font-qadone
            text-[clamp(1.4rem,2vw,2rem)]
            leading-none
          "
          style={{ color: accent }}
        >
          {number}
        </span>

        <span
          className="
            font-pogonia
            text-[13px]
            tracking-[0.035em]
            text-nocturne-midnight/85
            sm:text-[14px]
          "
        >
          {item.period}
        </span>

        <span
          className="
            rounded-full
            border
            border-nocturne-orchid/25
            bg-white/40
            px-3
            py-1.5
            font-pogonia
            text-[12px]
            text-nocturne-orchid
          "
        >
          {item.type}
        </span>
      </motion.div>

      {/* LOGO AND EXPERIENCE CONTENT */}

      <div
        className="
          mt-6
          grid
          gap-5
          sm:grid-cols-[100px_minmax(0,1fr)]
          sm:gap-6
          lg:grid-cols-[118px_minmax(0,1fr)]
          lg:gap-8
        "
      >
        {/* ORGANISATION LOGO REVEAL */}

        <motion.div
          initial={
            reduceMotion
              ? false
              : { opacity: 0, scale: 0.88, y: 15 }
          }
          whileInView={{
            opacity: 1,
            scale: 1,
            y: 0,
          }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{
            duration: reduceMotion ? 0 : 0.7,
            delay: reduceMotion ? 0 : 0.12,
            ease: EASE,
          }}
          className="
            relative
            flex
            h-[94px]
            w-[100px]
            items-center
            justify-center
            overflow-hidden
            rounded-[18px]
            border
            border-nocturne-orchid/20
            bg-white/55
            shadow-[0_8px_28px_rgba(90,59,140,0.06)]
            transition-[border-color,transform,box-shadow]
            duration-500
            group-hover/experience:-translate-y-1
            group-hover/experience:border-nocturne-orchid/45
            group-hover/experience:shadow-[0_15px_36px_rgba(90,59,140,0.11)]
            lg:h-[105px]
            lg:w-[118px]
          "
        >
          <Image
            src={item.logo}
            alt={item.logoAlt}
            fill
            sizes="(max-width: 1024px) 100px, 118px"
            className="object-contain p-4"
          />

          <span
            aria-hidden="true"
            className="
              absolute
              inset-x-5
              bottom-0
              h-px
              bg-gradient-to-r
              from-transparent
              via-[#D8C7A1]/70
              to-transparent
            "
          />
        </motion.div>

        {/* EDITORIAL TEXT REVEAL */}

        <div className="min-w-0">
          <motion.h3
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 22 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{
              duration: reduceMotion ? 0 : 0.75,
              delay: reduceMotion ? 0 : 0.15,
              ease: EASE,
            }}
            className="
              font-pogonia
              text-[clamp(1.55rem,2.3vw,2.65rem)]
              leading-[1.16]
              tracking-[-0.035em]
              text-nocturne-midnight
            "
          >
            {item.role}
          </motion.h3>

          <motion.p
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 12 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{
              duration: reduceMotion ? 0 : 0.7,
              delay: reduceMotion ? 0 : 0.25,
              ease: EASE,
            }}
            className="
              mt-3
              font-pogonia
              text-[clamp(16px,1.3vw,19px)]
              leading-[1.5]
              text-nocturne-orchid
            "
          >
            {item.organisation}
          </motion.p>

          <motion.p
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 15 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: reduceMotion ? 0 : 0.7,
              delay: reduceMotion ? 0 : 0.32,
              ease: EASE,
            }}
            className="
              mt-5
              max-w-[690px]
              font-pogonia
              text-[clamp(15px,1.2vw,18px)]
              leading-[1.75]
              text-nocturne-midnight/80
            "
          >
            {item.description}
          </motion.p>
        </div>
      </div>

      {/* SUBTLE BOTTOM TRACE */}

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
          from-nocturne-orchid
          via-nocturne-rose
          to-transparent
          transition-transform
          duration-700
          group-hover/experience:scale-x-100
        "
      />
    </motion.article>
  );
}

/* ============================================================ */
/* EXPERIENCE — ONE CONTINUOUS SCROLLING COMPOSITION             */
/* ============================================================ */

export function Experience() {
  const reduceMotion = Boolean(useReducedMotion());

  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  /* Scroll progress across the section, for a subtle
     editorial movement of the left-hand heading. */

  const { scrollYProgress: sectionScroll } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const smoothSectionProgress = useSpring(sectionScroll, {
    stiffness: 100,
    damping: 30,
    mass: 0.65,
  });

  const headingY = useTransform(
    smoothSectionProgress,
    [0, 0.25, 0.65, 1],
    [28, 0, 0, -16],
  );

  const headingScale = useTransform(
    smoothSectionProgress,
    [0, 0.3, 1],
    [0.975, 1, 0.985],
  );

  /* The timeline line is driven by the position of
     its own content, not by a fixed-duration animation. */

  const { scrollYProgress: timelineScroll } = useScroll({
    target: timelineRef,
    offset: ['start 78%', 'end 65%'],
  });

  const smoothTimelineProgress = useSpring(timelineScroll, {
    stiffness: 90,
    damping: 27,
    mass: 0.65,
  });

  return (
    <section
      ref={sectionRef}
      id="experience"
      className="
        relative
        isolate
        overflow-hidden
        bg-nocturne-ivory
        pb-24
        pt-20
        text-nocturne-midnight
        sm:pb-32
        sm:pt-24
        lg:pt-28
      "
    >
      {/* ====================================================== */}
      {/* SHARED NOCTURNE BLOOM ATMOSPHERE                        */}
      {/* ====================================================== */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-0
          -z-10
          overflow-hidden
        "
      >
        <div
          className="
            absolute
            -left-[12%]
            top-[5%]
            h-[35rem]
            w-[35rem]
            rounded-full
            bg-[#C9C2E3]/25
            blur-[145px]
          "
        />

        <div
          className="
            absolute
            -right-[12%]
            top-[46%]
            h-[30rem]
            w-[30rem]
            rounded-full
            bg-[#A64C61]/[0.055]
            blur-[140px]
          "
        />
      </div>

      {/* ====================================================== */}
      {/* SINGLE EDITORIAL COMPOSITION                            */}
      {/* ====================================================== */}

      <div
        className="
          relative
          mx-auto
          w-[92%]
          max-w-[1650px]
          2xl:w-[90%]
        "
      >
        <div
          className="
            grid
            items-start
            gap-12
            lg:grid-cols-[minmax(0,0.38fr)_minmax(0,0.62fr)]
            lg:gap-16
            xl:gap-24
          "
        >
          {/* ================================================== */}
          {/* LEFT — STICKY EDITORIAL IDENTITY                    */}
          {/* ================================================== */}

          <div className="relative min-w-0">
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
                duration: reduceMotion ? 0 : 0.8,
                ease: EASE,
              }}
              className="
                relative
                lg:sticky
                lg:top-[170px]
              "
            >
              <motion.div
                style={
                  reduceMotion
                    ? undefined
                    : {
                        y: headingY,
                        scale: headingScale,
                      }
                }
                className="origin-left"
              >
                {/* EDITORIAL SECTION LABEL */}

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
                    04 / The journey so far
                  </span>

                  <span
                    aria-hidden="true"
                    className="
                      h-px
                      w-12
                      bg-gradient-to-r
                      from-nocturne-rose/70
                      to-transparent
                    "
                  />
                </div>

                {/* LARGE HEADING — MASKED TEXT ENTRANCE */}

                <h2
                  className="
                    mt-7
                    font-belyga
                    text-[clamp(3.7rem,5.3vw,7rem)]
                    font-normal
                    leading-[1.07]
                    tracking-[-0.045em]
                    text-nocturne-midnight
                  "
                >
                  <span className="block overflow-hidden pb-1">
                    <motion.span
                      initial={
                        reduceMotion
                          ? false
                          : { y: '105%', opacity: 0 }
                      }
                      whileInView={{
                        y: '0%',
                        opacity: 1,
                      }}
                      viewport={{
                        once: true,
                        amount: 0.2,
                      }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.9,
                        ease: EASE,
                      }}
                      className="block"
                    >
                      A little
                    </motion.span>
                  </span>

                  <span className="block overflow-hidden pb-2">
                    <motion.span
                      initial={
                        reduceMotion
                          ? false
                          : { y: '105%', opacity: 0 }
                      }
                      whileInView={{
                        y: '0%',
                        opacity: 1,
                      }}
                      viewport={{
                        once: true,
                        amount: 0.2,
                      }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.95,
                        delay: reduceMotion ? 0 : 0.12,
                        ease: EASE,
                      }}
                      className="
                        block
                        text-nocturne-orchid
                      "
                    >
                      backstory.
                    </motion.span>
                  </span>
                </h2>

                {/* SUPPORTING INTRODUCTION */}

                <motion.p
                  initial={
                    reduceMotion
                      ? false
                      : { opacity: 0, y: 18 }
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
                    duration: reduceMotion ? 0 : 0.75,
                    delay: reduceMotion ? 0 : 0.24,
                    ease: EASE,
                  }}
                  className="
                    mt-6
                    max-w-[390px]
                    font-pogonia
                    text-[clamp(17px,1.35vw,20px)]
                    leading-[1.7]
                    text-nocturne-midnight/80
                  "
                >
                  A few places, plenty of learning,
                  and a lot still ahead.
                </motion.p>

                {/* DECORATIVE LINE — NOT A SECOND TIMELINE */}

                <motion.div
                  initial={
                    reduceMotion
                      ? false
                      : { scaleX: 0 }
                  }
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: reduceMotion ? 0 : 1,
                    delay: reduceMotion ? 0 : 0.4,
                    ease: EASE,
                  }}
                  aria-hidden="true"
                  className="
                    mt-9
                    h-px
                    w-[65%]
                    origin-left
                    bg-gradient-to-r
                    from-nocturne-orchid/65
                    via-nocturne-rose/40
                    to-transparent
                  "
                />
              </motion.div>
            </motion.div>
          </div>

          {/* ================================================== */}
          {/* RIGHT — ACTUAL EXPERIENCE TIMELINE                  */}
          {/* ================================================== */}

          <div className="relative min-w-0">
            <div
              ref={timelineRef}
              className="
                relative
                pl-10
                sm:pl-14
              "
            >
              {/* FAINT PERMANENT TIMELINE RAIL */}

              <div
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute
                  bottom-0
                  left-[12px]
                  top-0
                  w-px
                  bg-nocturne-orchid/20
                "
              />

              {/* SCROLL-DRIVEN TIMELINE PROGRESS */}

              <motion.div
                aria-hidden="true"
                style={{
                  scaleY: reduceMotion
                    ? 1
                    : smoothTimelineProgress,
                }}
                className="
                  pointer-events-none
                  absolute
                  bottom-0
                  left-[11px]
                  top-0
                  w-[3px]
                  origin-top
                  rounded-full
                  bg-gradient-to-b
                  from-[#5A3B8C]
                  via-[#A64C61]
                  to-[#C9C2E3]
                "
              />

              {/* EXPERIENCE ENTRIES */}

              {experiences.map((item, index) => (
                <ExperienceEntry
                  key={`${item.role}-${item.organisation}`}
                  item={item}
                  index={index}
                  reduceMotion={reduceMotion}
                />
              ))}
            </div>

            {/* ================================================= */}
            {/* CREDENTIAL — NATURAL TIMELINE CONTINUATION        */}
            {/* ================================================= */}

            <motion.div
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, y: 28 }
              }
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              viewport={{
                once: true,
                amount: 0.15,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.8,
                ease: EASE,
              }}
              className="
                mt-12
                pl-10
                sm:mt-16
                sm:pl-14
              "
            >
              <div className="flex items-center gap-3">
                <span
                  className="
                    font-pogonia
                    text-[13px]
                    uppercase
                    tracking-[0.09em]
                    text-nocturne-orchid
                  "
                >
                  A little extra learning
                </span>

                <span
                  aria-hidden="true"
                  className="
                    h-px
                    w-12
                    bg-gradient-to-r
                    from-nocturne-rose/60
                    to-transparent
                  "
                />
              </div>

              <h3
                className="
                  mt-4
                  font-belyga
                  text-[clamp(2.5rem,3.5vw,4.5rem)]
                  leading-[1.12]
                  text-nocturne-midnight
                "
              >
                Credentials.
              </h3>

              <div className="mt-7">
                {credentials.map((credential) => (
                  <a
                    key={`${credential.title}-${credential.issuer}`}
                    href={credential.credentialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="
                      group/credential
                      flex
                      flex-wrap
                      items-center
                      justify-between
                      gap-5
                      border-y
                      border-nocturne-orchid/20
                      py-7
                      transition-[border-color,background-color]
                      duration-300
                      hover:border-nocturne-orchid/50
                      focus-visible:outline-2
                      focus-visible:outline-offset-4
                      focus-visible:outline-nocturne-orchid
                    "
                  >
                    <div>
                      <h4
                        className="
                          font-pogonia
                          text-[clamp(19px,1.7vw,25px)]
                          leading-[1.35]
                          text-nocturne-midnight
                        "
                      >
                        {credential.title}
                      </h4>

                      <p
                        className="
                          mt-2
                          font-pogonia
                          text-[15px]
                          text-nocturne-midnight/75
                        "
                      >
                        {credential.issuer}
                        {' · '}
                        {credential.issued}
                      </p>
                    </div>

                    <span
                      className="
                        flex
                        items-center
                        gap-3
                        font-pogonia
                        text-[15px]
                        text-nocturne-orchid
                      "
                    >
                      View credential

                      <ArrowUpRight
                        size={20}
                        aria-hidden="true"
                        className="
                          transition-transform
                          duration-300
                          group-hover/credential:-translate-y-1
                          group-hover/credential:translate-x-1
                        "
                      />
                    </span>
                  </a>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
