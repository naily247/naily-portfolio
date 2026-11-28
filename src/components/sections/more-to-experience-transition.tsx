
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



/* ============================================================
   EXPERIENCE — NOCTURNE BLOOM ATMOSPHERE

   Shared by all Experience chapters.

   - Violet and aubergine foundation
   - Burgundy and dusty-rose illumination
   - Scroll-responsive ambient lighting
   - Subdued background chapter number
   - No additional interaction handlers
   ============================================================ */

function PurpleAtmosphere({
  progress,
}: {
  progress: MotionValue<number>;
}) {
  // Preserve the existing chapter-number movement.
  const numberX = useTransform(
    progress,
    [0, 1],
    [100, -120],
  );

  // Slow-moving light fields.
  const lilacDrift = useTransform(
    progress,
    [0, 1],
    [-55, 75],
  );

  const roseDrift = useTransform(
    progress,
    [0, 1],
    [65, -55],
  );

  // Let the rose illumination gradually become more
  // prominent as the Experience chapters progress.
  const roseOpacity = useTransform(
    progress,
    [0, 0.3, 0.65, 1],
    [0.45, 0.62, 0.85, 1],
  );

  const lilacOpacity = useTransform(
    progress,
    [0, 0.35, 0.7, 1],
    [0.88, 1, 0.75, 0.6],
  );

  return (
    <div
      aria-hidden="true"
      className="
        pointer-events-none
        absolute inset-0
        isolate overflow-hidden
      "
    >
      {/* ============================================
          THE BASE PALETTE

          Violet → aubergine → burgundy rose
          ============================================ */}

      <div
        className="absolute inset-0"
        style={{
          background: `
            linear-gradient(
              122deg,
              #76558F 0%,
              #664685 24%,
              #5B3B78 48%,
              #613C69 70%,
              #84516F 100%
            )
          `,
        }}
      />

      {/* ============================================
          SOFT LILAC STUDIO LIGHT — UPPER LEFT
          ============================================ */}

      <motion.div
        style={{
          x: lilacDrift,
          opacity: lilacOpacity,
        }}
        className="
          absolute
          -left-[20%] -top-[30%]
          h-[100vh] w-[95vw]
          rounded-full
          blur-[130px]
          will-change-transform
        "
      >
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: `
              radial-gradient(
                ellipse at center,
                rgba(201, 194, 227, 0.27) 0%,
                rgba(157, 113, 232, 0.12) 36%,
                transparent 73%
              )
            `,
          }}
        />
      </motion.div>

      {/* ============================================
          DUSTY-ROSE ILLUMINATION — LOWER RIGHT
          ============================================ */}

      <motion.div
        style={{
          x: roseDrift,
          opacity: roseOpacity,
        }}
        className="
          absolute
          -bottom-[35%] -right-[18%]
          h-[105vh] w-[90vw]
          rounded-full
          blur-[125px]
          will-change-transform
        "
      >
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: `
              radial-gradient(
                ellipse at center,
                rgba(188, 137, 149, 0.43) 0%,
                rgba(166, 76, 97, 0.22) 42%,
                transparent 76%
              )
            `,
          }}
        />
      </motion.div>

      {/* ============================================
          QUIET AUBERGINE DEPTH — CENTER
          ============================================ */}

      <div
        className="
          absolute
          left-[32%] top-[8%]
          h-[80vh] w-[50vw]
          rounded-full
          blur-[145px]
        "
        style={{
          background: `
            radial-gradient(
              ellipse at center,
              rgba(43, 24, 40, 0.19) 0%,
              rgba(74, 35, 65, 0.09) 45%,
              transparent 78%
            )
          `,
        }}
      />

      {/* ============================================
          SUBTLE PEARLESCENT LIGHT — CENTER LEFT
          ============================================ */}

      <div
        className="
          absolute
          left-[8%] top-[18%]
          h-[55vh] w-[38vw]
          rounded-full
          blur-[115px]
        "
        style={{
          background: `
            radial-gradient(
              ellipse at center,
              rgba(241, 221, 224, 0.085) 0%,
              transparent 75%
            )
          `,
        }}
      />

      {/* ============================================
          LARGE CHAPTER NUMBER — QUIETER

          Preserves the original horizontal movement.
          ============================================ */}

      <motion.div
        style={{
          x: numberX,
        }}
        className="
          absolute
          right-[-3vw] top-1/2
          -translate-y-1/2
          select-none
          font-qadone
          text-[clamp(15rem,37vw,38rem)]
          leading-none
          tracking-[-0.09em]
          text-[#F1DDE0]/[0.025]
        "
      >
        04
      </motion.div>

      {/* ============================================
          SOFT DEPTH AT THE VIEWPORT EDGES
          ============================================ */}

      <div
        className="
          absolute inset-0
          shadow-[inset_0_0_120px_rgba(32,17,46,0.11)]
        "
      />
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
    ['18vw', '0vw', '0vw', '-18vw'],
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


const isSchool = index === 2;



const accent =
  index === 0
    ? '#E6B3C3'
    : index === 1
      ? '#EAC1D6'
      : '#E9B5C7';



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
  className={`
    text-[clamp(2rem,4vw,4.2rem)]
    leading-none
    ${
      index === 1
        ? 'font-pogonia font-medium tracking-[-0.06em]'
        : 'font-qadone'
    }
  `}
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
  className={`
    mt-5 max-w-[780px]
    font-belyga
    leading-[1.01]
    tracking-[-0.048em]
    ${
      index === 1
        ? `
          text-[clamp(3rem,5.8vw,6.5rem)]
          text-[#F4DEE5]
          [text-shadow:0_8px_30px_rgba(43,24,40,0.15)]
        `
        : isSchool
          ? `
            text-[clamp(3.1rem,6.1vw,6.8rem)]
            text-[#F1DDE0]
            [text-shadow:0_8px_28px_rgba(43,24,40,0.15)]
          `
          : `
            text-[clamp(3.1rem,6.2vw,6.9rem)]
            text-[#F5DEE8]
            [text-shadow:0_8px_30px_rgba(43,24,40,0.17)]
          `
    }
  `}
>
  {item.role}
</h3>




<p
  className={`
    mt-5
    font-pogonia
    leading-[1.4]
    ${
      index === 0
        ? 'text-[clamp(19px,1.75vw,25px)] text-[#E9B5CA]'
        : index === 1
          ? 'text-[clamp(19px,1.8vw,25px)] text-[#E9B5CA]'
          : 'text-[clamp(17px,1.65vw,23px)] text-[#E8D4E9]'
    }
  `}
>
  {item.organisation}
</p>



<div
  className={`
    mt-7 h-px
    w-[min(100%,520px)]
    bg-gradient-to-r
    to-transparent
    ${
      isSchool
        ? 'from-[#E9B5C7]/85'
        : 'from-[#D8C7A1]/70'
    }
  `}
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

{/* ==================================================
    RIGHT — ORGANISATION LOGO EXHIBIT

    School receives a more considered emblem frame.
    Work and university preserve their prior treatment.
    ================================================== */}

<motion.div
  style={{ x: imageX }}
  className="
    relative hidden
    h-[min(45vh,450px)]
    items-center justify-center
    lg:flex
  "
>
  {/* Outer orbital outline */}

  <div
    aria-hidden="true"
    className={`
      absolute inset-[6%]
      rounded-full border
      ${
        isSchool
          ? 'border-[#E9B5C7]/25'
          : 'border-[#C9C2E3]/20'
      }
    `}
  />

  {/* Inner subtle outline */}

  <div
    aria-hidden="true"
    className={`
      absolute inset-[18%]
      rounded-full border
      ${
        isSchool
          ? 'border-[#F4DEE5]/20'
          : 'border-[#D8C7A1]/20'
      }
    `}
  />

  {/* Ambient glow */}


<div
  aria-hidden="true"
  className={`
    absolute inset-[23%]
    rounded-full blur-[55px]
    ${
      index === 1
        ? 'bg-[#C9C2E3]/30'
        : isSchool
          ? 'bg-[#A64C61]/25'
          : 'bg-[#C9C2E3]/10'
    }
  `}
/>


  {/* Emblem's physical frame */}


<div
  className={`
    relative flex
    h-[clamp(180px,24vw,310px)]
    w-[clamp(180px,24vw,310px)]
    items-center justify-center
    overflow-hidden border

${
  index === 0
    ? `
        rounded-[30px]
        border-[#E9B5CA]/45
        bg-[#EAD8E5]
        shadow-[0_28px_85px_rgba(43,24,40,0.28),0_0_38px_rgba(166,76,97,0.12)]
      `
    : index === 1
      ? `
          rounded-[32px]
          border-[#EAC1D6]/55
          bg-[#F1DFEA]
          shadow-[0_28px_85px_rgba(43,24,40,0.27),0_0_44px_rgba(201,194,227,0.18)]
        `
      : `
          rounded-[32px]
          border-[#F4DEE5]/50
          bg-[#F2E1E6]
          shadow-[0_28px_85px_rgba(43,24,40,0.30),0_0_40px_rgba(233,181,199,0.13)]
        `
}

  `}
>

    {/* Subtle inner border, school only */}

    {isSchool && (
      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-[7px] z-10
          rounded-[25px]
          border border-[#874B67]/15
        "
      />
    )}


<Image
  src={item.logo}
  alt={item.logoAlt}
  fill
  sizes="310px"
  className={
    index === 0
      ? 'object-contain p-[10%]'
      : 'object-contain p-[16%]'
  }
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


/* ============================================================
   CONTINUED LEARNING — EDITORIAL CREDENTIAL CHAPTER

   Preserves:
   - Existing horizontal scroll movement
   - Existing progress range
   - Existing opacity / scaling
   - Existing credential URL
   - Existing pointer-event timing

   Refines:
   - Typography and supporting copy
   - Credential presentation
   - Rose / aubergine / lilac palette
   - Hover and keyboard-focus interaction
   ============================================================ */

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
        absolute inset-0
        flex items-center
        overflow-y-auto
        px-[6%]
        pb-[80px]
        pt-[120px]
        sm:px-[8%]
      "
    >
      <div
        className="
          mx-auto grid w-full
          max-w-[1420px]
          grid-cols-1
          items-center
          gap-10
          lg:grid-cols-[minmax(0,1fr)_minmax(0,0.88fr)]
          lg:gap-[9%]
        "
      >
        {/* ==========================================
            LEFT — LEARNING STATEMENT
            ========================================== */}

        <div className="relative z-10 min-w-0">
          <div className="flex items-center gap-4">
            <span
              className="
                font-pogonia
                text-[13px]
                uppercase
                tracking-[0.13em]
                text-[#EBC3D0]
              "
            >
              04 / Continued learning
            </span>

            <span
              aria-hidden="true"
              className="
                h-px w-12
                bg-gradient-to-r
                from-[#E5B5C7]/80
                to-transparent
              "
            />
          </div>

          <h3
            className="
              mt-7 font-belyga
              text-[clamp(4rem,7.1vw,8.3rem)]
              leading-[0.93]
              tracking-[-0.052em]
            "
          >
            <span className="block text-[#F4DEE5]">
              Still
            </span>

            <span
              className="
                mt-2 block italic
                text-[#E9B5CA]
                [text-shadow:0_10px_30px_rgba(43,24,40,0.14)]
              "
            >
              learning.
            </span>
          </h3>

          <div
            className="
              mt-8 h-px w-full
              max-w-[500px]
              bg-gradient-to-r
              from-[#E5B5C7]/60
              via-[#F4DEE5]/20
              to-transparent
            "
          />

          <p
            className="
              mt-6 max-w-[510px]
              font-pogonia
              text-[clamp(17px,1.45vw,21px)]
              leading-[1.7]
              text-[#F4DEE5]/90
            "
          >
            Software engineering never really
            stands still. Beyond university and
            hands-on experience, there&apos;s
            always more to explore, understand,
            and put into practice.
          </p>
        </div>

        {/* ==========================================
            RIGHT — CREDENTIAL AS A DIGITAL
            EDITORIAL CERTIFICATE

            One actual destination.
            No invented verification claims.
            ========================================== */}

        <a
          href={credential.credentialUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View ${credential.title} credential from ${credential.issuer}`}
          className="
            group/credential
            relative isolate
            block min-w-0
            overflow-hidden
            rounded-[23px]
            border border-[#E5B5C7]/45
            bg-[#2B1828]/40
            p-[7px]
            shadow-[0_24px_65px_rgba(29,12,34,0.16)]
            outline-none
            transition-[border-color,box-shadow,transform]
            duration-500
            hover:-translate-y-1
            hover:border-[#F4DEE5]/80
            hover:shadow-[0_28px_80px_rgba(29,12,34,0.30),0_0_30px_rgba(229,181,199,0.13)]
            focus-visible:outline-2
            focus-visible:outline-offset-4
            focus-visible:outline-[#F4DEE5]
            motion-reduce:transform-none
          "
        >
          {/* Outer reflected-light treatment */}

          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute inset-0
              bg-[radial-gradient(ellipse_at_5%_0%,rgba(244,222,229,0.18),transparent_55%),radial-gradient(ellipse_at_100%_100%,rgba(166,76,97,0.18),transparent_60%)]
            "
          />

          {/* Inner certificate surface */}

          <div
            className="
              relative overflow-hidden
              rounded-[17px]
              border border-[#E5B5C7]/25
              px-7 py-8
              sm:px-9 sm:py-9
            "
          >
            {/* Subtle edge illumination */}

            <div
              aria-hidden="true"
              className="
                pointer-events-none
                absolute inset-0
                bg-[linear-gradient(115deg,rgba(241,221,224,0.08),transparent_42%,rgba(229,181,199,0.06))]
              "
            />

            {/* Certificate header */}

            <div
              className="
                relative flex items-start
                justify-between gap-5
              "
            >
              <span
                className="
                  font-pogonia
                  text-[13px]
                  tracking-[0.08em]
                  text-[#E9C5D2]
                "
              >
                A learning milestone
              </span>

              {/* Simple, restrained certificate emblem */}

              <div
                aria-hidden="true"
                className="
                  relative flex h-12 w-12
                  shrink-0 items-center justify-center
                  rounded-full
                  border border-[#E5B5C7]/60
                  bg-[#A64C61]/10
                  text-[#F4DEE5]
                  transition-[background-color,box-shadow]
                  duration-500
                  group-hover/credential:bg-[#A64C61]/25
                  group-hover/credential:shadow-[0_0_24px_rgba(229,181,199,0.22)]
                "
              >
                <span
                  className="
                    font-belyga
                    text-[28px]
                    leading-none
                  "
                >
                  C
                </span>
              </div>
            </div>

            {/* Main qualification */}

            <div className="relative mt-9">
              <h4
                className="
                  max-w-[450px]
                  font-qadone
                  text-[clamp(2rem,3.1vw,3.5rem)]
                  leading-[1.12]
                  tracking-[-0.025em]
                  text-[#F4DEE5]
                  transition-colors duration-300
                  group-hover/credential:text-[#FFE6EC]
                "
              >
                {credential.title}
              </h4>

              <div
                className="
                  mt-6 flex flex-wrap
                  items-center gap-x-3 gap-y-2
                  font-pogonia
                  text-[16px]
                  text-[#E9C5D2]/85
                "
              >
                <span>{credential.issuer}</span>

                <span
                  aria-hidden="true"
                  className="
                    h-1 w-1 rounded-full
                    bg-[#E5B5C7]/80
                  "
                />

                <span>{credential.issued}</span>
              </div>
            </div>

            {/* Actual credential interaction */}

            <div
              className="
                relative mt-10
                flex items-center
                justify-between gap-4
                border-t border-[#E5B5C7]/30
                pt-5
              "
            >
              <span
                className="
                  font-pogonia text-[17px]
                  text-[#F4DEE5]
                "
              >
                View credential
              </span>

              <span
                className="
                  flex h-11 w-11
                  shrink-0 items-center justify-center
                  rounded-full
                  border border-[#E5B5C7]/40
                  text-[#F4DEE5]
                  transition-all duration-400
                  group-hover/credential:-translate-y-1
                  group-hover/credential:translate-x-1
                  group-hover/credential:border-[#F4DEE5]
                  group-hover/credential:bg-[#F4DEE5]/10
                  group-focus-visible/credential:border-[#F4DEE5]
                  motion-reduce:transform-none
                "
              >
                <ArrowUpRight
                  size={22}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </span>
            </div>

            {/* Fine hover sweep */}

            <div
              aria-hidden="true"
              className="
                pointer-events-none
                absolute inset-y-0 -left-[55%]
                w-[38%]
                skew-x-[-18deg]
                bg-gradient-to-r
                from-transparent
                via-[#F4DEE5]/[0.09]
                to-transparent
                transition-transform duration-1000
                ease-out
                group-hover/credential:translate-x-[480%]
                motion-reduce:hidden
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

/* ============================================================
   EXPERIENCE ENTRANCE — NOCTURNE CONSTELLATIONS

   Decorative, restrained, and non-interactive.
   The parent entrance controls the reveal and fade.
   ============================================================ */

const VIRGO_STARS = [
  { x: 930, y: 180, r: 2.7, delay: 0.0 },  // Zavijava area
  { x: 1015, y: 228, r: 3.2, delay: 0.4 },
  { x: 1090, y: 195, r: 2.5, delay: 0.8 },
  { x: 1178, y: 250, r: 3.6, delay: 1.1 }, // Spica emphasis
  { x: 1238, y: 332, r: 2.4, delay: 1.5 },
  { x: 1142, y: 352, r: 2.3, delay: 1.8 },
  { x: 1052, y: 318, r: 2.2, delay: 1.2 },
  { x: 980, y: 280, r: 2.1, delay: 0.6 },
] as const;

function ExperienceEntranceConstellation() {
  const reduceMotion = Boolean(useReducedMotion());

  return (
    <div
      aria-hidden="true"
      className="
        pointer-events-none
        absolute inset-0
        z-0 overflow-hidden
      "
    >
      {/* Soft distant illumination */}

      <div
        className="
          absolute right-[7%] top-[13%]
          h-[30vw] w-[30vw]
          rounded-full
          bg-[#E5B5C7]/[0.045]
          blur-[90px]
        "
      />

      <div
        className="
          absolute bottom-[10%] left-[3%]
          h-[22vw] w-[32vw]
          rounded-full
          bg-[#C9C2E3]/[0.04]
          blur-[90px]
        "
      />

      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient
            id="experience-star-line"
            x1="0"
            y1="0"
            x2="1"
            y2="1"
          >
            <stop
              offset="0%"
              stopColor="#C9C2E3"
              stopOpacity="0.08"
            />
            <stop
              offset="55%"
              stopColor="#F1DDE0"
              stopOpacity="0.30"
            />
            <stop
              offset="100%"
              stopColor="#E5B5C7"
              stopOpacity="0.12"
            />
          </linearGradient>
        </defs>

        {/* Virgo constellation */}

<motion.path
  d="M930 180 L1015 228 L1090 195 L1178 250 L1238 332 L1142 352 L1052 318 L980 280 L1015 228"
  stroke="url(#experience-star-line)"
  strokeWidth="1"
  strokeLinecap="round"
  strokeLinejoin="round"
  initial={
    reduceMotion
      ? false
      : { pathLength: 0, opacity: 0 }
  }
  animate={{
    pathLength: 1,
    opacity: 1,
  }}
  transition={{
    duration: reduceMotion ? 0 : 2.8,
    ease: 'easeInOut',
  }}
/>

        {/* Fine starlight points */}

        {VIRGO_STARS.map((star, index) => (
          <motion.circle
            key={index}
            cx={star.x}
            cy={star.y}
            r={star.r}
            fill={
              index % 3 === 0
                ? '#F4DEE5'
                : index % 3 === 1
                  ? '#C9C2E3'
                  : '#E5B5C7'
            }
            style={{
              filter:
                'drop-shadow(0 0 5px rgba(244,222,229,0.65))',
            }}
            animate={
              reduceMotion
                ? { opacity: 0.65 }
                : {
                    opacity: [0.3, 0.9, 0.3],
                    scale: [0.85, 1.25, 0.85],
                  }
            }
            transition={{
              duration: 3.5 + index * 0.3,
              delay: star.delay,
              repeat: reduceMotion ? 0 : Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </svg>
    </div>
  );
}

/* ============================================================
   END — EXPERIENCE ENTRANCE CONSTELLATIONS
   ============================================================ */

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
    text-[#F1DDE0]
    lg:h-[410svh]
  "
  style={{
    backgroundColor: '#BB94B3',
    backgroundImage: `
      radial-gradient(
        ellipse 65% 90% at 8% 24%,
        rgba(233, 181, 199, 0.34),
        transparent 78%
      ),
      radial-gradient(
        ellipse 70% 90% at 92% 78%,
        rgba(90, 59, 140, 0.19),
        transparent 78%
      ),
      linear-gradient(
        120deg,
        #D2A5B7 0%,
        #BB94B3 46%,
        #A184B0 100%
      )
    `,
  }}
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
            {/* Fine constellations behind the opening typography */}

<ExperienceEntranceConstellation />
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
