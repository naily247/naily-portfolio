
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

import type { MotionValue } from 'motion/react';

/* ============================================================ */
/* EXPERIENCE DATA — ORIGINAL CONTENT                           */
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
/* SHARED TIMELINE CONSTANTS                                     */
/* ============================================================ */

/*
 * Each chapter has four scroll points:
 *
 * 1. Entering from the right
 * 2. Fully visible
 * 3. Still fully visible
 * 4. Exiting to the left
 *
 * The overlapping intervals prevent empty frames.
 */

const CHAPTER_RANGES = [
  [0.125, 0.17, 0.29, 0.36],
  [0.325, 0.37, 0.48, 0.55],
  [0.515, 0.56, 0.67, 0.74],
] as const;

const CREDENTIAL_RANGE = [
  0.705, 0.755, 1, 1.06,
] as const;

const EASE = [0.22, 1, 0.36, 1] as const;

/* ============================================================ */
/* AMBIENT PURPLE BACKGROUND                                     */
/* ============================================================ */


function PurpleAtmosphere({
  progress,
}: {
  progress: MotionValue<number>;
}) {
  const numberX = useTransform(
    progress,
    [0, 1],
    [100, -120],
  );

  const glowX = useTransform(
    progress,
    [0, 1],
    [-55, 75],
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* PURPLE BACKGROUND — UNCHANGED */}

      <div
        className="
          absolute
          inset-0
          bg-[linear-gradient(135deg,#67448E_0%,#5A3B8C_45%,#77437A_100%)]
        "
      />

      {/* AMBIENT LILAC GLOW */}

      <motion.div
        style={{ x: glowX }}
        className="
          absolute
          -left-[18%]
          -top-[15%]
          h-[85vh]
          w-[85vw]
          rounded-full
          bg-[#C9C2E3]/[0.13]
          blur-[150px]
        "
      />

      {/* ROSE GLOW */}

      <div
        className="
          absolute
          -bottom-[28%]
          -right-[16%]
          h-[70vh]
          w-[70vw]
          rounded-full
          bg-[#A64C61]/20
          blur-[145px]
        "
      />

      {/* LARGE BACKGROUND CHAPTER NUMBER */}

      <motion.div
        style={{ x: numberX }}
        className="
          absolute
          right-[-3vw]
          top-1/2
          -translate-y-1/2
          select-none
          font-qadone
          text-[clamp(15rem,37vw,38rem)]
          leading-none
          tracking-[-0.09em]
          text-[#F1DDE0]/[0.055]
        "
      >
        04
      </motion.div>
    </div>
  );
}

/*
 * A stable MotionValue for static / reduced-motion use.
 * No React hooks are called outside a component.
 */

const FALLBACK_PROGRESS = {
  get: () => 0,
  on: () => () => {},
  onChange: () => () => {},
} as unknown as MotionValue<number>;

/* ============================================================ */
/* EXPERIENCE CHAPTER                                           */
/* ============================================================ */

function ExperienceChapter({
  item,
  index,
  progress,
}: {
  item: (typeof experiences)[number];
  index: number;
  progress: MotionValue<number>;
}) {
  const range = CHAPTER_RANGES[index];

  const x = useTransform(
    progress,
    [...range],
    ['105vw', '0vw', '0vw', '-105vw'],
  );

  const opacity = useTransform(
    progress,
    [...range],
    [0, 1, 1, 0],
  );

  const scale = useTransform(
    progress,
    [...range],
    [0.9, 1, 1, 0.92],
  );

  const imageX = useTransform(
    progress,
    [...range],
    [65, 0, 0, -65],
  );

  const textY = useTransform(
    progress,
    [...range],
    [35, 0, 0, -20],
  );

  const chapterNumber = String(index + 1).padStart(
    2,
    '0',
  );

  const accent =
    index === 1 ? '#E8B1C2' : '#D8C7A1';

  return (
    <motion.article
      style={{ x, opacity, scale }}
      className="
        absolute
        inset-0
        flex
        items-center
        overflow-hidden
        px-[6%]
        pt-[120px]
        pb-[100px]
        sm:px-[8%]
        lg:pt-[135px]
      "
    >
      <div
        className="
          mx-auto
          grid
          w-full
          max-w-[1420px]
          items-center
          gap-8
          lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]
          lg:gap-14
        "
      >
        {/* ================================================== */}
        {/* LEFT — CHAPTER STORY                                */}
        {/* ================================================== */}

        <motion.div
          style={{ y: textY }}
          className="relative z-10 min-w-0"
        >
          <div
            className="
              flex
              flex-wrap
              items-center
              gap-x-5
              gap-y-3
            "
          >
            <span
              className="
                font-qadone
                text-[clamp(2rem,4vw,4.2rem)]
                leading-none
              "
              style={{ color: accent }}
            >
              {chapterNumber}
            </span>

            <span
              className="
                h-px
                w-12
                bg-[#D8C7A1]/60
              "
            />

            <span
              className="
                font-pogonia
                text-[13px]
                uppercase
                tracking-[0.11em]
                text-[#F1DDE0]/85
                sm:text-[14px]
              "
            >
              {item.type}
            </span>
          </div>

          <div
            className="
              mt-5
              font-pogonia
              text-[clamp(14px,1.3vw,18px)]
              text-[#F1DDE0]/80
            "
          >
            {item.period}
          </div>

          <h3
            className="
              mt-5
              max-w-[780px]
              font-belyga
              text-[clamp(3rem,6.4vw,7rem)]
              leading-[1.03]
              tracking-[-0.045em]
              text-[#F1DDE0]
            "
          >
            {item.role}
          </h3>

          <p
            className="
              mt-5
              font-pogonia
              text-[clamp(17px,1.65vw,23px)]
              leading-[1.4]
              text-[#E8D4E9]
            "
          >
            {item.organisation}
          </p>

          <div
            className="
              mt-7
              h-px
              w-[min(100%,520px)]
              bg-gradient-to-r
              from-[#D8C7A1]/70
              to-transparent
            "
          />

          <p
            className="
              mt-6
              max-w-[640px]
              font-pogonia
              text-[clamp(15px,1.25vw,18px)]
              leading-[1.7]
              text-[#F1DDE0]/85
            "
          >
            {item.description}
          </p>
        </motion.div>

        {/* ================================================== */}
        {/* RIGHT — ORGANISATION LOGO EXHIBIT                    */}
        {/* ================================================== */}

        <motion.div
          style={{ x: imageX }}
          className="
            relative
            hidden
            h-[min(45vh,450px)]
            items-center
            justify-center
            lg:flex
          "
        >
          <div
            className="
              absolute
              inset-[6%]
              rounded-full
              border
              border-[#C9C2E3]/20
            "
          />

          <div
            className="
              absolute
              inset-[18%]
              rounded-full
              border
              border-[#D8C7A1]/20
            "
          />

          <div
            className="
              absolute
              inset-[28%]
              rounded-full
              bg-[#C9C2E3]/10
              blur-[55px]
            "
          />

          <div
            className="
              relative
              flex
              h-[clamp(180px,24vw,310px)]
              w-[clamp(180px,24vw,310px)]
              items-center
              justify-center
              overflow-hidden
              rounded-[36px]
              border
              border-[#F1DDE0]/25
              bg-[#F1DDE0]/95
              shadow-[0_25px_80px_rgba(14,11,29,0.22)]
            "
          >
            <Image
              src={item.logo}
              alt={item.logoAlt}
              fill
              sizes="310px"
              className="object-contain p-[16%]"
            />
          </div>
        </motion.div>
      </div>
    </motion.article>
  );
}

/* ============================================================ */
/* CREDENTIAL CHAPTER                                           */
/* ============================================================ */

function CredentialChapter({
  progress,
}: {
  progress: MotionValue<number>;
}) {
  const x = useTransform(
    progress,
    [...CREDENTIAL_RANGE],
    ['105vw', '0vw', '0vw', '-105vw'],
  );

  const opacity = useTransform(
    progress,
    [...CREDENTIAL_RANGE],
    [0, 1, 1, 0],
  );

  const scale = useTransform(
    progress,
    [...CREDENTIAL_RANGE],
    [0.92, 1, 1, 0.94],
  );

  const pointerEvents = useTransform(
    progress,
    [0.705, 0.755, 1, 1.06],
    ['none', 'auto', 'auto', 'none'],
  );

  const credential = credentials[0];

  return (
    <motion.div
      style={{
        x,
        opacity,
        scale,
        pointerEvents,
      }}
      className="
        absolute
        inset-0
        flex
        items-center
        px-[6%]
        pt-[120px]
        pb-[100px]
        sm:px-[8%]
      "
    >
      <div
        className="
          mx-auto
          grid
          w-full
          max-w-[1420px]
          items-center
          gap-10
          lg:grid-cols-[minmax(0,1fr)_minmax(0,0.7fr)]
          lg:gap-20
        "
      >
        <div>
          <span
            className="
              font-pogonia
              text-[13px]
              uppercase
              tracking-[0.13em]
              text-[#D8C7A1]
            "
          >
            04 / Continued learning
          </span>

          <h3
            className="
              mt-6
              font-belyga
              text-[clamp(3.5rem,7vw,8rem)]
              leading-[1.02]
              tracking-[-0.045em]
              text-[#F1DDE0]
            "
          >
            Still
            <br />
            learning.
          </h3>

          <p
            className="
              mt-6
              max-w-[480px]
              font-pogonia
              text-[clamp(16px,1.4vw,20px)]
              leading-[1.7]
              text-[#F1DDE0]/80
            "
          >
            The degree and the work experience
            aren&apos;t the whole story.
            There&apos;s always something else to learn.
          </p>
        </div>

        <a
          href={credential.credentialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="
            group/credential
            relative
            block
            rounded-[26px]
            border
            border-[#C9C2E3]/35
            bg-[#F1DDE0]/[0.08]
            p-7
            transition-[border-color,background-color,transform]
            duration-500
            hover:-translate-y-1
            hover:border-[#D8C7A1]/70
            hover:bg-[#F1DDE0]/[0.13]
            focus-visible:outline-2
            focus-visible:outline-offset-4
            focus-visible:outline-[#D8C7A1]
            sm:p-9
          "
        >
          <span
            className="
              font-pogonia
              text-[12px]
              uppercase
              tracking-[0.1em]
              text-[#D8C7A1]
            "
          >
            Verified credential
          </span>

          <h4
            className="
              mt-5
              font-qadone
              text-[clamp(1.6rem,2.6vw,2.7rem)]
              leading-[1.2]
              text-[#F1DDE0]
            "
          >
            {credential.title}
          </h4>

          <p
            className="
              mt-4
              font-pogonia
              text-[16px]
              text-[#F1DDE0]/80
            "
          >
            {credential.issuer}
            {' · '}
            {credential.issued}
          </p>

          <div
            className="
              mt-8
              flex
              items-center
              justify-between
              border-t
              border-[#C9C2E3]/25
              pt-5
            "
          >
            <span
              className="
                font-pogonia
                text-[15px]
                text-[#F1DDE0]
              "
            >
              View credential
            </span>

            <ArrowUpRight
              size={22}
              className="
                text-[#D8C7A1]
                transition-transform
                duration-300
                group-hover/credential:-translate-y-1
                group-hover/credential:translate-x-1
              "
            />
          </div>
        </a>
      </div>
    </motion.div>
  );
}

/* ============================================================ */
/* REDUCED-MOTION / ACCESSIBLE STATIC EXPERIENCE                */
/* ============================================================ */

function StaticExperience() {
  return (
    <section
      id="experience"
      className="
        relative
        overflow-hidden
        bg-[#5A3B8C]
        px-[6%]
        py-24
        text-[#F1DDE0]
      "
    >
      <div className="mx-auto max-w-[1300px]">
        <p className="font-pogonia text-[13px] uppercase tracking-[0.1em]">
          04 / Experience
        </p>

        <h2 className="mt-6 font-belyga text-[clamp(3.5rem,7vw,7rem)]">
          Built. Becoming.
        </h2>

        <div className="mt-12 space-y-10">
          {experiences.map((item) => (
            <article
              key={`${item.role}-${item.organisation}`}
              className="border-t border-[#C9C2E3]/40 pt-7"
            >
              <p className="font-pogonia text-[14px] text-[#D8C7A1]">
                {item.period} · {item.type}
              </p>

              <h3 className="mt-4 font-belyga text-[clamp(2.5rem,4vw,4.5rem)]">
                {item.role}
              </h3>

              <p className="mt-2 font-pogonia text-[18px] text-[#C9C2E3]">
                {item.organisation}
              </p>

              <p className="mt-4 max-w-[700px] font-pogonia text-[16px] leading-[1.75]">
                {item.description}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-14 border-t border-[#C9C2E3]/40 pt-8">
          <h3 className="font-belyga text-[clamp(2.5rem,4vw,4.5rem)]">
            Credentials.
          </h3>

          {credentials.map((credential) => (
            <a
              key={credential.title}
              href={credential.credentialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-3 font-pogonia text-[17px] underline underline-offset-4"
            >
              {credential.title}
              {' — '}
              {credential.issuer}
              <ArrowUpRight size={18} />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================ */
/* THE CONTINUOUS PURPLE EXPERIENCE                             */
/* ============================================================ */

export function MoreToExperienceTransition() {
  const sectionRef = useRef<HTMLElement>(null);

  const reduceMotion = Boolean(useReducedMotion());

  /*
   * The stage is sticky.
   *
   * Vertical scrolling advances the chapter animations.
   * The document still scrolls naturally.
   */

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const progress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 32,
    mass: 0.6,
    restDelta: 0.0001,
  });


/* ========================================================== */
/* MORE WORK → PURPLE EXPERIENCE TAKEOVER                     */
/* ========================================================== */

/*
 * Starts while the Experience section is entering
 * from below the viewport.
 *
 * This is separate from the chapter timeline, so
 * horizontal chapter animations remain unchanged.
 */

const { scrollYProgress: entryScroll } = useScroll({
  target: sectionRef,
  offset: ['start end', 'start start'],
});

const entryProgress = useSpring(entryScroll, {
  stiffness: 110,
  damping: 30,
  mass: 0.55,
});

const entranceClip = useTransform(
  entryProgress,
  [0, 0.42, 1],
  [
    'inset(0% 46% 0% 46% round 48px)',
    'inset(0% 18% 0% 18% round 36px)',
    'inset(0% 0% 0% 0% round 0px)',
  ],
);

const entranceScale = useTransform(
  entryProgress,
  [0, 1],
  [0.92, 1],
);


  /* ========================================================== */
  /* OPENING — BUILT / BECOMING                                 */
  /* ========================================================== */

const introOpacity = useTransform(
  progress,
  [0, 0.045, 0.105, 0.155],
  [1, 1, 0.65, 0],
);

  const builtX = useTransform(
    progress,
    [0, 0.055, 0.15],
    ['0vw', '0vw', '-75vw'],
  );

  const becomingX = useTransform(
    progress,
    [0, 0.055, 0.15],
    ['0vw', '0vw', '75vw'],
  );

  const introScale = useTransform(
    progress,
    [0, 0.14],
    [1, 0.85],
  );

  /* ========================================================== */
  /* CHAPTER INTERFACE                                          */
  /* ========================================================== */

  const interfaceOpacity = useTransform(
    progress,
    [0.08, 0.16, 0.89, 0.97],
    [0, 1, 1, 0],
  );

  const progressLineScale = useTransform(
    progress,
    [0.12, 0.9],
    [0, 1],
  );


  if (reduceMotion) {
    return <StaticExperience />;
  }

  return (
    <section
      ref={sectionRef}
      id="experience"
      aria-label="Experience and education"
      className="
        relative
        h-[440svh]
        bg-nocturne-ivory
        text-[#F1DDE0]
        lg:h-[410svh]
      "
    >
      {/* ====================================================== */}
      {/* FULL-VIEWPORT STICKY STAGE                              */}
      {/* ====================================================== */}

      <div
        className="
          sticky
          top-0
          h-svh
          w-full
          overflow-hidden
        "
      >


<motion.div
  style={{
    clipPath: entranceClip,
  }}
  className="
    absolute
    inset-0
    overflow-hidden
    bg-[#5A3B8C]
  "
>

  <motion.div
    aria-hidden="true"
    style={{ scale: entranceScale }}
    className="
      pointer-events-none
      absolute
      inset-0
      border
      border-[#C9C2E3]/10
    "
  />

          {/* SAME PURPLE ATMOSPHERE THROUGHOUT */}

          <PurpleAtmosphere progress={progress} />

          {/* ================================================== */}
          {/* OPENING — EXISTING KINETIC IDENTITY                */}
          {/* ================================================== */}

          <motion.div
            style={{
              opacity: introOpacity,
              scale: introScale,
            }}
            className="
              pointer-events-none
              absolute
              inset-0
              z-10
              flex
              flex-col
              justify-between
              px-[6%]
              pb-[9vh]
              pt-[clamp(140px,17vh,195px)]
            "
          >
            <div className="flex items-center justify-between gap-4">
              <span
                className="
                  font-pogonia
                  text-[12px]
                  uppercase
                  tracking-[0.14em]
                  text-[#F1DDE0]/75
                  sm:text-[14px]
                "
              >
                03 / Selected work
              </span>

              <span
                className="
                  font-pogonia
                  text-[12px]
                  uppercase
                  tracking-[0.14em]
                  text-[#F1DDE0]/75
                  sm:text-[14px]
                "
              >
                04 / Experience
              </span>
            </div>

            <div className="relative flex-1 content-center">
              <div className="overflow-hidden">
                <motion.h2
                  style={{ x: builtX }}
                  className="
                    font-belyga
                    text-[clamp(5rem,14vw,15rem)]
                    leading-[0.98]
                    tracking-[-0.055em]
                    text-[#F1DDE0]
                  "
                >
                  BUILT.
                </motion.h2>
              </div>

              <div className="overflow-hidden">
                <motion.div
                  style={{ x: becomingX }}
                  className="
                    text-right
                    font-belyga
                    text-[clamp(3.2rem,10vw,11rem)]
                    leading-[1.02]
                    tracking-[-0.055em]
                    text-[#C9C2E3]
                  "
                >
                  BECOMING.
                </motion.div>
              </div>
            </div>

            <div>
              <div
                className="
                  h-[2px]
                  w-full
                  bg-gradient-to-r
                  from-[#F1DDE0]
                  via-[#D8C7A1]/75
                  to-transparent
                "
              />

              <p
                className="
                  mt-5
                  font-pogonia
                  text-[13px]
                  text-[#F1DDE0]/75
                "
              >
                From the work to the journey.
              </p>
            </div>
          </motion.div>

          {/* ================================================== */}
          {/* PERSISTENT EXPERIENCE INTERFACE                    */}
          {/* ================================================== */}

          <motion.div
            style={{ opacity: interfaceOpacity }}
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              inset-x-[6%]
              top-[clamp(105px,14vh,170px)]
              z-30
            "
          >
            <div
              className="
                flex
                items-center
                justify-between
                gap-5
              "
            >
              <span
                className="
                  font-pogonia
                  text-[13px]
                  uppercase
                  tracking-[0.12em]
                  text-[#F1DDE0]
                "
              >
                04 / Experience
              </span>

              <span
                className="
                  font-pogonia
                  text-[12px]
                  uppercase
                  tracking-[0.09em]
                  text-[#C9C2E3]
                "
              >
                The journey so far
              </span>
            </div>

            <div
              className="
                mt-4
                h-px
                w-full
                bg-[#C9C2E3]/20
              "
            >
              <motion.div
                style={{
                  scaleX: progressLineScale,
                }}
                className="
                  h-[2px]
                  w-full
                  origin-left
                  bg-gradient-to-r
                  from-[#D8C7A1]
                  via-[#F1DDE0]
                  to-[#C9C2E3]
                "
              />
            </div>
          </motion.div>

          {/* ================================================== */}
          {/* THREE EXPERIENCES — HORIZONTAL MOTION              */}
          {/* ================================================== */}

          {experiences.map((item, index) => (
            <ExperienceChapter
              key={`${item.role}-${item.organisation}`}
              item={item}
              index={index}
              progress={progress}
            />
          ))}

          {/* ================================================== */}
          {/* FINAL CHAPTER — CREDENTIAL                          */}
          {/* ================================================== */}

          <CredentialChapter progress={progress} />

          {/* ================================================== */}
          {/* BOTTOM CHAPTER COUNTER                              */}
          {/* ================================================== */}

          <motion.div
            style={{
              opacity: interfaceOpacity,
            }}
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              bottom-[5vh]
              left-[6%]
              right-[6%]
              z-30
              flex
              items-center
              justify-between
            "
          >
            <span
              className="
                font-pogonia
                text-[12px]
                uppercase
                tracking-[0.1em]
                text-[#F1DDE0]/65
              "
            >
              Work / Education / Learning
            </span>

            <span
              className="
                font-qadone
                text-[15px]
                text-[#D8C7A1]
              "
            >
              01 — 04
            </span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
