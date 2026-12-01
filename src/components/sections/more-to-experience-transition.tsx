
'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import {
  ShieldCheck,
  Database,
} from '@phosphor-icons/react';

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

import type { MotionValue } from 'motion/react';
import PlexusNetworkSpin from '@/components/effects/plexus-network-spin';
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
    number: '01',
    title: 'Introduction to Cybersecurity',
    issuer: 'Cisco',
    issued: 'Jun 2026',
    category: 'Cybersecurity',
    kind: 'badge',
    description:
      'Foundations of cybersecurity, digital threats, and protecting connected systems.',
    credentialUrl:
      'https://www.credly.com/badges/bf2e9830-db08-4f0e-9c2a-25e23a485b11',
  },
  {
    number: '02',
    title: 'MongoDB Atlas Administrator Path',
    issuer: 'MongoDB, Inc.',
    issued: 'Oct 2026',
    category: 'Database Administration',
    kind: 'certificate',
    description:
      'Completed the MongoDB Atlas Administrator learning path.',
    credentialUrl:
      '/certificates/mongodb-atlas-administrator-path.pdf',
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
   EXPERIENCE ATMOSPHERE — ROSE NOCTURNE

   Aubergine foundation, burgundy depth, dusty-rose light.

   Shared by all Experience chapters.
   Preserves the existing scroll-driven atmospheric drift.
   ============================================================ */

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

  const roseDrift = useTransform(
    progress,
    [0, 1],
    [45, -55],
  );

  const burgundyDrift = useTransform(
    progress,
    [0, 1],
    [-45, 65],
  );

  const roseOpacity = useTransform(
    progress,
    [0, 0.3, 0.65, 1],
    [0.52, 0.65, 0.8, 0.9],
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
      {/* DEEP AUBERGINE FOUNDATION */}

      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(
              ellipse 75% 95% at 93% 76%,
              rgba(116, 46, 76, 0.65) 0%,
              rgba(72, 28, 57, 0.31) 45%,
              transparent 78%
            ),
            radial-gradient(
              ellipse 75% 80% at 8% 10%,
              rgba(93, 54, 113, 0.32) 0%,
              transparent 73%
            ),
            linear-gradient(
              123deg,
              #1B1029 0%,
              #24142F 28%,
              #30172F 58%,
              #482039 83%,
              #57263E 100%
            )
          `,
        }}
      />

      {/* BURGUNDY LIGHT — TOP LEFT */}

      <motion.div
        style={{ x: burgundyDrift }}
        className="
          absolute
          -left-[35%] -top-[45%]
          h-[110vh] w-[105vw]
          rounded-full
          blur-[120px]
          will-change-transform
        "
      >
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: `
              radial-gradient(
                ellipse at center,
                rgba(109, 44, 79, 0.35) 0%,
                rgba(90, 59, 140, 0.12) 42%,
                transparent 74%
              )
            `,
          }}
        />
      </motion.div>

      {/* DUSTY ROSE LIGHT — LOWER RIGHT */}

      <motion.div
        style={{
          x: roseDrift,
          opacity: roseOpacity,
        }}
        className="
          absolute
          -bottom-[42%] -right-[28%]
          h-[125vh] w-[110vw]
          rounded-full
          blur-[110px]
          will-change-transform
        "
      >
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: `
              radial-gradient(
                ellipse at center,
                rgba(196, 135, 149, 0.36) 0%,
                rgba(166, 76, 97, 0.25) 40%,
                transparent 75%
              )
            `,
          }}
        />
      </motion.div>

      {/* DEEP CENTER TO ANCHOR THE PLEXUS */}

      <div
        className="
          absolute
          left-[22%] top-[4%]
          h-[90vh] w-[63vw]
          rounded-full blur-[100px]
        "
        style={{
          background: `
            radial-gradient(
              ellipse at center,
              rgba(20, 12, 35, 0.44) 0%,
              rgba(41, 20, 45, 0.18) 47%,
              transparent 76%
            )
          `,
        }}
      />

      {/* SUBTLE BLUSH REFLECTION */}

      <div
        className="
          absolute
          bottom-[7%] right-[8%]
          h-[40vh] w-[40vw]
          rounded-full blur-[105px]
        "
        style={{
          background: `
            radial-gradient(
              ellipse at center,
              rgba(241, 221, 224, 0.09) 0%,
              transparent 74%
            )
          `,
        }}
      />

      {/* BACKGROUND CHAPTER NUMBER */}

      <motion.div
        style={{ x: numberX }}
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

      {/* EDGE DEPTH */}

      <div
        className="
          absolute inset-0
          shadow-[inset_0_0_120px_rgba(14,11,29,0.18)]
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


/* ============================================================
   EXPERIENCE CHAPTER — ROSE NOCTURNE EXHIBITS

   Three individual editorial identities:
   01 — Source Code / Professional exhibit
   02 — SLIIT / Academic crest
   03 — Baduriya / Heritage archive

   Original chapter ranges and scroll-driven movement
   are preserved.

   The shared Plexus is rendered by the parent stage.
   ============================================================ */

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

  const isWork = index === 0;
  const isUniversity = index === 1;
  const isSchool = index === 2;

  const accent = isWork
    ? '#E9B5C7'
    : isUniversity
      ? '#C9C2E3'
      : '#DEA0B4';

  const chapterLabel = isWork
    ? 'PROFESSIONAL PRACTICE'
    : isUniversity
      ? 'ACADEMIC JOURNEY'
      : 'EARLY FOUNDATIONS';

  const exhibitLabel = isWork
    ? 'THE PROFESSIONAL CHAPTER'
    : isUniversity
      ? 'THE ACADEMIC CHAPTER'
      : 'THE FOUNDATION CHAPTER';

  return (
    <motion.article
      style={{
        x,
        opacity,
        scale,
        pointerEvents: 'none',
      }}
      className="
        absolute inset-0 z-10
        flex items-center
        overflow-hidden
        px-[6%]
        pb-[100px]
        pt-[120px]
        sm:px-[8%]
        lg:pt-[135px]
      "
    >
      <div
        className={`
          relative mx-auto grid w-full
          max-w-[1420px]
          items-center
          gap-8
          lg:gap-[5%]
          ${
            isUniversity
              ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]'
              : 'lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]'
          }
        `}
      >
        {/* ================================================
            LEFT — EDITORIAL STORY
            ================================================ */}

        <motion.div
          style={{ y: textY }}
          className="
            relative z-20 min-w-0
          "
        >
          {/* Chapter identification */}

          <div className="flex items-center gap-5">
            <span
              className="
                font-qadone
                text-[clamp(2.5rem,4.8vw,5rem)]
                leading-none
              "
              style={{
                color: accent,
                textShadow: `0 0 36px ${accent}35`,
              }}
            >
              {chapterNumber}
            </span>

            <div className="flex flex-col gap-2">
              <span
                className="
                  font-pogonia
                  text-[10px]
                  uppercase
                  tracking-[0.2em]
                  text-[#F1DDE0]/65
                  sm:text-[11px]
                "
              >
                {chapterLabel}
              </span>

              <span
                className="
                  h-px w-24
                  bg-gradient-to-r
                  from-[#E9B5C7]/85
                  to-transparent
                "
              />
            </div>
          </div>

          {/* Period */}

          <div
            className="
              mt-7 flex items-center gap-3
              font-pogonia
              text-[clamp(14px,1.2vw,17px)]
              tracking-[0.02em]
              text-[#F1DDE0]/75
            "
          >
            <span
              className="
                h-[5px] w-[5px]
                rounded-full
              "
              style={{
                backgroundColor: accent,
                boxShadow: `0 0 13px ${accent}`,
              }}
            />

            {item.period}
          </div>

          {/* Main editorial title */}

          <h3
            className={`
              relative mt-5
              max-w-[790px]
              font-belyga
              leading-[1.02]
              tracking-[-0.048em]
              text-[#F4E4E9]
              ${
                isUniversity
                  ? 'text-[clamp(3rem,5.5vw,6.25rem)]'
                  : isSchool
                    ? 'text-[clamp(3.1rem,5.9vw,6.6rem)]'
                    : 'text-[clamp(3.1rem,6vw,6.8rem)]'
              }
            `}
            style={{
              textShadow: `
                0 4px 34px rgba(18,8,24,0.23),
                0 0 65px ${accent}16
              `,
            }}
          >
            {item.role}
          </h3>

          {/* Organisation */}

          <p
            className="
              mt-7
              font-pogonia
              text-[clamp(19px,1.85vw,26px)]
              leading-[1.3]
            "
            style={{
              color: accent,
              textShadow: `0 0 28px ${accent}2A`,
            }}
          >
            {item.organisation}
          </p>

          {/* Glowing editorial rule */}

          <div
            className="
              relative mt-7
              h-px
              w-[min(100%,540px)]
              bg-gradient-to-r
              from-[#E9B5C7]/80
              via-[#C9C2E3]/30
              to-transparent
            "
          >
            <span
              className="
                absolute -top-[2px] left-0
                h-[5px] w-12
                rounded-full blur-[4px]
              "
              style={{
                backgroundColor: accent,
                opacity: 0.65,
              }}
            />
          </div>

          {/* Description */}

          <p
            className="
              mt-6 max-w-[600px]
              font-pogonia
              text-[clamp(15px,1.23vw,18px)]
              leading-[1.75]
              text-[#F1DDE0]/85
            "
          >
            {item.description}
          </p>

          {/* Quiet editorial footnote */}

          <div
            className="
              mt-9 hidden
              items-center gap-3
              lg:flex
            "
          >
            <span
              className="
                h-px w-7
              "
              style={{
                backgroundColor: accent,
                opacity: 0.65,
              }}
            />

            <span
              className="
                font-pogonia
                text-[10px]
                uppercase
                tracking-[0.18em]
                text-[#F1DDE0]/50
              "
            >
              {exhibitLabel}
            </span>
          </div>
        </motion.div>

        {/* ================================================
            RIGHT — INDIVIDUAL ORGANISATION EXHIBIT
            ================================================ */}

        <motion.div
          style={{ x: imageX }}
          className="
            pointer-events-auto
            group/exhibit
            relative hidden
            h-[min(62vh,610px)]
            min-w-0
            items-center
            justify-center
            lg:flex
          "
        >
          {/* Shared soft light behind the exhibit */}

          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute inset-[4%]
              rounded-full
              opacity-75
              blur-[75px]
              transition-[opacity,transform]
              duration-700
              group-hover/exhibit:scale-110
              group-hover/exhibit:opacity-100
              motion-reduce:transition-none
            "
            style={{
              background: `
                radial-gradient(
                  circle at center,
                  ${accent}4A 0%,
                  ${accent}20 38%,
                  transparent 75%
                )
              `,
            }}
          />

          {/* ============================================
              SOURCE CODE — PROFESSIONAL EXHIBIT
              ============================================ */}

          {isWork && (
            <div
              className="
                relative flex
                h-full w-full
                items-center justify-center
              "
            >
              {/* Outer technical geometry */}

              <div
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute
                  h-[min(46vh,450px)]
                  w-[min(46vh,450px)]
                  rotate-[-11deg]
                  rounded-[45px]
                  border border-[#E9B5C7]/30
                  bg-gradient-to-br
                  from-[#E9B5C7]/[0.06]
                  via-transparent
                  to-[#A64C61]/[0.09]
                  transition-transform
                  duration-700
                  group-hover/exhibit:rotate-[-5deg]
                  motion-reduce:transition-none
                "
              />

              <div
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute
                  h-[min(43vh,410px)]
                  w-[min(43vh,410px)]
                  rotate-[9deg]
                  rounded-[38px]
                  border border-[#F1DDE0]/15
                  transition-transform
                  duration-700
                  group-hover/exhibit:rotate-[3deg]
                  motion-reduce:transition-none
                "
              />

              {/* Professional logo presentation */}

              <div
                className="
                  relative z-10
                  flex aspect-square
                  w-[min(32vw,345px)]
                  items-center justify-center
                  overflow-hidden
                  rounded-[31px]
                  border border-[#F1DDE0]/60
                  bg-[#F0DDE5]
                  shadow-[0_30px_85px_rgba(12,5,20,0.38),0_0_65px_rgba(182,91,131,0.26)]
                  transition-[transform,box-shadow]
                  duration-700
                  group-hover/exhibit:-translate-y-2
                  group-hover/exhibit:shadow-[0_38px_105px_rgba(12,5,20,0.45),0_0_95px_rgba(225,143,172,0.46)]
                  motion-reduce:transform-none
                  motion-reduce:transition-none
                "
              >
                <div
                  className="
                    pointer-events-none
                    absolute inset-0
                    bg-gradient-to-br
                    from-white/45
                    via-transparent
                    to-[#B65B83]/10
                  "
                />

                <Image
                  src={item.logo}
                  alt={item.logoAlt}
                  fill
                  sizes="345px"
                  className="
                    object-contain p-[10%]
                    transition-transform
                    duration-700
                    group-hover/exhibit:scale-[1.045]
                    motion-reduce:transition-none
                  "
                />
              </div>

              {/* Corner markers */}

              <span
                aria-hidden="true"
                className="
                  absolute left-[12%] top-[16%]
                  h-7 w-7
                  border-l border-t
                  border-[#E9B5C7]/70
                "
              />

              <span
                aria-hidden="true"
                className="
                  absolute bottom-[16%] right-[12%]
                  h-7 w-7
                  border-b border-r
                  border-[#E9B5C7]/70
                "
              />
            </div>
          )}

          {/* ============================================
              SLIIT — ACADEMIC CREST
              ============================================ */}

          {isUniversity && (
            <div
              className="
                relative flex
                h-full w-full
                items-center justify-center
              "
            >
              {/* Vertical illuminated backdrop */}

              <div
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute
                  h-[min(56vh,530px)]
                  w-[min(38vw,410px)]
                  rounded-[48%_48%_32px_32px]
                  border border-[#C9C2E3]/35
                  bg-gradient-to-b
                  from-[#C9C2E3]/[0.12]
                  via-[#A64C61]/[0.04]
                  to-transparent
                  shadow-[0_0_70px_rgba(201,194,227,0.10)]
                "
              />

              <div
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute
                  h-[min(49vh,465px)]
                  w-[min(33vw,355px)]
                  rounded-[46%_46%_27px_27px]
                  border border-[#F1DDE0]/20
                "
              />

              {/* Academic crest surface */}

              <div
                className="
                  relative z-10
                  flex
                  h-[min(42vh,385px)]
                  w-[min(31vw,330px)]
                  items-center justify-center
                  overflow-hidden
                  rounded-[40%_40%_27px_27px]
                  border border-[#F1DDE0]/65
                  bg-[#F1E2E9]
                  shadow-[0_28px_80px_rgba(16,6,26,0.36),0_0_65px_rgba(201,194,227,0.28)]
                  transition-[transform,box-shadow]
                  duration-700
                  group-hover/exhibit:-translate-y-2
                  group-hover/exhibit:shadow-[0_38px_95px_rgba(16,6,26,0.42),0_0_100px_rgba(201,194,227,0.48)]
                  motion-reduce:transform-none
                  motion-reduce:transition-none
                "
              >
                <div
                  className="
                    pointer-events-none
                    absolute inset-0
                    bg-gradient-to-b
                    from-white/50
                    via-transparent
                    to-[#C9C2E3]/15
                  "
                />

                <Image
                  src={item.logo}
                  alt={item.logoAlt}
                  fill
                  sizes="330px"
                  className="
                    object-contain p-[15%]
                    transition-transform
                    duration-700
                    group-hover/exhibit:scale-[1.045]
                    motion-reduce:transition-none
                  "
                />
              </div>

              {/* Architectural detail */}

              <div
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute bottom-[9%]
                  h-px w-[58%]
                  bg-gradient-to-r
                  from-transparent
                  via-[#C9C2E3]/70
                  to-transparent
                "
              />
            </div>
          )}

          {/* ============================================
              BADURIYA — HERITAGE EXHIBIT
              ============================================ */}

          {isSchool && (
            <div
              className="
                relative flex
                h-full w-full
                items-center justify-center
              "
            >
              {/* Warm archival light */}

              <div
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute
                  h-[min(51vh,480px)]
                  w-[min(41vw,450px)]
                  rounded-[36px]
                  border border-[#DEA0B4]/30
                  bg-gradient-to-br
                  from-[#A64C61]/[0.16]
                  via-[#6D2C4F]/[0.10]
                  to-transparent
                "
              />

              <div
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute
                  h-[min(46vh,435px)]
                  w-[min(36vw,390px)]
                  rounded-[29px]
                  border border-[#E9B5C7]/30
                "
              />

              {/* Archival emblem surface */}

              <div
                className="
                  relative z-10
                  flex aspect-square
                  w-[min(31vw,335px)]
                  items-center justify-center
                  overflow-hidden
                  rounded-[26px]
                  border border-[#F1DDE0]/65
                  bg-[#F3E5E8]
                  shadow-[0_30px_90px_rgba(15,5,20,0.40),0_0_65px_rgba(166,76,97,0.30)]
                  transition-[transform,box-shadow]
                  duration-700
                  group-hover/exhibit:-translate-y-2
                  group-hover/exhibit:shadow-[0_40px_100px_rgba(15,5,20,0.45),0_0_100px_rgba(225,143,172,0.48)]
                  motion-reduce:transform-none
                  motion-reduce:transition-none
                "
              >
                <div
                  aria-hidden="true"
                  className="
                    pointer-events-none
                    absolute inset-[9px] z-10
                    rounded-[19px]
                    border border-[#874B67]/15
                  "
                />

                <div
                  className="
                    pointer-events-none
                    absolute inset-0
                    bg-gradient-to-br
                    from-white/40
                    via-transparent
                    to-[#A64C61]/10
                  "
                />

                <Image
                  src={item.logo}
                  alt={item.logoAlt}
                  fill
                  sizes="335px"
                  className="
                    object-contain p-[15%]
                    transition-transform
                    duration-700
                    group-hover/exhibit:scale-[1.045]
                    motion-reduce:transition-none
                  "
                />
              </div>

              {/* Archive rule */}

              <div
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute bottom-[8%]
                  flex items-center gap-3
                "
              >
                <span
                  className="
                    h-px w-12
                    bg-gradient-to-r
                    from-transparent
                    to-[#E9B5C7]/65
                  "
                />

                <span
                  className="
                    h-[5px] w-[5px]
                    rounded-full
                    bg-[#E9B5C7]
                    shadow-[0_0_15px_rgba(233,181,199,0.8)]
                  "
                />

                <span
                  className="
                    h-px w-12
                    bg-gradient-to-l
                    from-transparent
                    to-[#E9B5C7]/65
                  "
                />
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </motion.article>
  );
}


/* ============================================================ */
/* CREDENTIAL CHAPTER                                           */
/* ============================================================ */


/* ============================================================
   CREDENTIAL CHAPTER — THE LEARNING ARCHIVE

   Full-width editorial credential gallery.

   - One screen for every credential
   - No oversized left introduction
   - Responsive, expandable card collection
   - More credentials added through the data array
   - Scrollable gallery when content exceeds viewport
   - Original horizontal chapter timeline preserved
   - Hover-driven rose / lilac illumination
   ============================================================ */

function CredentialChapter({
  progress,
}: {
  progress: MotionValue<number>;
}) {
  /* ==========================================================
     ORIGINAL CHAPTER MOTION — PRESERVED
     ========================================================== */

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

  /* ==========================================================
     RESPONSIVE GALLERY

     1 credential  → one spacious card
     2 credentials → two spacious cards
     3 credentials → three columns on wide screens
     4+            → responsive multi-row collection

     No hardcoded certificate count.
     ========================================================== */

const credentialCount: number = credentials.length;

const gridColumns =
  credentialCount === 1
    ? 'lg:grid-cols-1 lg:max-w-[760px]'
    : credentialCount === 2
      ? 'lg:grid-cols-2'
      : credentialCount === 3
        ? 'lg:grid-cols-2 xl:grid-cols-3'
        : 'lg:grid-cols-2 2xl:grid-cols-3';

  return (
    <motion.div
      style={{
        x,
        opacity,
        scale,
        pointerEvents,
      }}
      className="
        absolute inset-0 z-20
        flex flex-col
        overflow-hidden
        px-[6%]
        pb-[clamp(78px,11vh,115px)]
        pt-[clamp(175px,22vh,225px)]
        sm:px-[8%]
      "
    >
      {/* ======================================================
          CONTENT CONTAINER
          ====================================================== */}

      <div
        className="
          mx-auto
          flex h-full min-h-0 w-full
          max-w-[1420px]
          flex-col
        "
      >
        {/* ====================================================
            TOP — EDITORIAL HEADING
            ==================================================== */}

        <div
          className="
            relative z-10
            mb-6 shrink-0
            lg:mb-8
          "
        >
          {/* Eyebrow */}

          <div
            className="
              flex flex-wrap
              items-center gap-x-4 gap-y-2
            "
          >
            <span
              className="
                font-pogonia
                text-[11px]
                uppercase
                tracking-[0.17em]
                text-[#E9B5C7]
                sm:text-[12px]
              "
            >
              04 / Continued learning
            </span>

            <span
              aria-hidden="true"
              className="
                h-px w-12
                bg-gradient-to-r
                from-[#E9B5C7]/80
                to-transparent
              "
            />
          </div>

          {/* Main heading and collection count */}

          <div
            className="
              mt-3 flex
              flex-wrap items-end
              justify-between
              gap-x-8 gap-y-3
            "
          >
            <div className="min-w-0">
              <h3
                className="
                  font-belyga
                  text-[clamp(3.2rem,6.5vw,7rem)]
                  leading-[0.99]
                  tracking-[-0.055em]
                  text-[#F4E4E9]
                  [text-shadow:0_0_55px_rgba(225,143,172,0.18)]
                "
              >
                Credentials
                <span
                  className="
                    text-[#E18FAC]
                    [text-shadow:0_0_32px_rgba(225,143,172,0.38)]
                  "
                >
                  .
                </span>
              </h3>

              <p
                className="
                  mt-3 font-pogonia
                  text-[clamp(13px,1.15vw,16px)]
                  leading-[1.5]
                  text-[#EBC3D0]/85
                "
              >
                A growing collection of learning milestones.
              </p>
            </div>

            {/* Automatic certificate counter */}

            <div
              className="
                flex shrink-0 items-baseline gap-3
                pb-1
              "
            >
              <span
                className="
                  font-qadone
                  text-[clamp(1.8rem,2.8vw,3rem)]
                  leading-none text-[#F4DEE5]
                "
              >
                {String(credentials.length).padStart(2, '0')}
              </span>

              <span
                className="
                  font-pogonia text-[10px]
                  uppercase tracking-[0.17em]
                  text-[#EBC3D0]/75
                "
              >
                Collected
              </span>
            </div>
          </div>

          {/* Horizontal illumination */}

          <div
            className="
              relative mt-5 h-px w-full
              bg-gradient-to-r
              from-[#E9B5C7]/70
              via-[#C9C2E3]/30
              to-transparent
            "
          >
            <div
              aria-hidden="true"
              className="
                absolute -top-[2px] left-0
                h-[5px] w-[14%]
                rounded-full
                bg-[#E18FAC]/55
                blur-[5px]
              "
            />
          </div>
        </div>

        {/* ====================================================
            FULL-WIDTH CREDENTIAL COLLECTION

            This is the only independently scrollable area.
            The outer section's scroll timeline is unchanged.
            ==================================================== */}

        <div
          className="
            credential-gallery
            relative min-h-0
            flex-1
            overflow-y-auto
            overscroll-contain
            pr-1
            lg:pr-3
            [scrollbar-color:#98657F_transparent]
            [scrollbar-width:thin]
          "
          aria-label="Professional certificates and credentials"
          tabIndex={0}
        >
          <div
            className={`
              grid
              grid-cols-1
              content-start
              gap-4
              sm:gap-5
              ${gridColumns}
            `}
          >
            {credentials.map((credential) => {
              const isMongoDB =
                credential.kind === 'certificate';

              const accent = isMongoDB
                ? '#E18FAC'
                : '#C9C2E3';

              const secondaryAccent = isMongoDB
                ? '#B65B83'
                : '#9D71E8';

                const CredentialIcon = isMongoDB
  ? Database
  : ShieldCheck;

              return (
                <a
                  key={`${credential.issuer}-${credential.title}`}
                  href={credential.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${credential.title} from ${credential.issuer}`}
                  className="
                    group/credential
                    relative flex min-w-0
                    min-h-[235px]
                    flex-col justify-between
                    overflow-hidden

                    rounded-[22px]
                    border border-[#E9B5C7]/30

                    bg-gradient-to-br
                    from-[#40233E]/85
                    via-[#311C38]/85
                    to-[#21162D]/90

                    p-5
                    sm:p-6
                    lg:min-h-[250px]

                    shadow-[0_18px_55px_rgba(14,5,23,0.24)]

                    transition-[transform,border-color,box-shadow,background-color]
                    duration-500

                    hover:-translate-y-1
                    hover:border-[#E9B5C7]/75
                    hover:shadow-[0_25px_75px_rgba(14,5,23,0.35),0_0_48px_rgba(182,91,131,0.19)]

                    focus-visible:outline-2
                    focus-visible:outline-offset-2
                    focus-visible:outline-[#F4DEE5]

                    motion-reduce:transform-none
                    motion-reduce:transition-none
                  "
                >
                  {/* ==========================================
                      HOVER — ATMOSPHERIC LIGHT
                      ========================================== */}

                  <div
                    aria-hidden="true"
                    className="
                      pointer-events-none
                      absolute -right-[20%] -top-[45%]
                      h-[110%] w-[85%]
                      rounded-full
                      blur-[65px]
                      opacity-30
                      transition-[opacity,transform]
                      duration-700
                      group-hover/credential:scale-125
                      group-hover/credential:opacity-65
                      motion-reduce:transition-none
                    "
                    style={{
                      background: `
                        radial-gradient(
                          circle at center,
                          ${accent}99 0%,
                          ${secondaryAccent}40 42%,
                          transparent 75%
                        )
                      `,
                    }}
                  />

                  {/* Secondary bottom light */}

                  <div
                    aria-hidden="true"
                    className="
                      pointer-events-none
                      absolute -bottom-[65%] -left-[25%]
                      h-[105%] w-[85%]
                      rounded-full
                      blur-[65px]
                      opacity-20
                      transition-opacity duration-500
                      group-hover/credential:opacity-45
                    "
                    style={{
                      backgroundColor: secondaryAccent,
                    }}
                  />

                  {/* Subtle internal border */}

                  <div
                    aria-hidden="true"
                    className="
                      pointer-events-none
                      absolute inset-[6px]
                      rounded-[17px]
                      border border-[#F4DEE5]/[0.055]
                    "
                  />

                  {/* ==========================================
                      TOP — INDEX AND ISSUER
                      ========================================== */}

                  <div
                    className="
                      relative z-10
                      flex items-start
                      justify-between gap-3
                    "
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="
                          font-qadone
                          text-[clamp(1.6rem,2.3vw,2.4rem)]
                          leading-none
                        "
                        style={{
                          color: accent,
                          textShadow: `0 0 25px ${accent}40`,
                        }}
                      >
                        {credential.number}
                      </span>

                      <span
                        className="
                          h-5 w-px
                          bg-[#E9B5C7]/30
                        "
                      />

                      <span
                        className="
                          font-pogonia
                          text-[10px]
                          uppercase
                          tracking-[0.13em]
                          text-[#EBC3D0]/85
                          sm:text-[11px]
                        "
                      >
                        {credential.issuer}
                      </span>
                    </div>


<div
  className="
    relative flex
    h-12 w-12
    shrink-0
    items-center justify-center
    rounded-[14px]
    border border-[#E9B5C7]/25
    bg-[#F1DDE0]/[0.045]

    transition-[transform,border-color,background-color,box-shadow]
    duration-500

    group-hover/credential:-translate-y-1
    group-hover/credential:scale-110
    group-hover/credential:border-[#E9B5C7]/60
    group-hover/credential:bg-[#E9B5C7]/10

    motion-reduce:transform-none
    motion-reduce:transition-none
  "
  style={{
    boxShadow: `0 0 24px ${accent}16`,
  }}
>
  <CredentialIcon
    size={27}
    weight="duotone"
    aria-hidden="true"
    style={{
      color: accent,
      filter: `drop-shadow(0 0 9px ${accent}65)`,
    }}
  />
</div>

                  </div>

                  {/* ==========================================
                      CENTER — CREDENTIAL IDENTITY
                      ========================================== */}

                  <div className="relative z-10 my-6">
                    <p
                      className="
                        font-pogonia
                        text-[10px]
                        uppercase
                        tracking-[0.16em]
                        text-[#EBC3D0]/70
                      "
                    >
                      {credential.category}
                    </p>

                    <h4
                      className="
                        mt-3 max-w-[540px]
                        font-belyga
                        text-[clamp(1.8rem,2.45vw,2.8rem)]
                        leading-[1.09]
                        tracking-[-0.035em]
                        text-[#F4E4E9]

                        transition-[text-shadow]
                        duration-500

                        group-hover/credential:[text-shadow:0_0_28px_rgba(233,181,199,0.26)]
                      "
                    >
                      {credential.title}
                    </h4>

                    <p
                      className="
                        mt-3 font-pogonia
                        text-[12px]
                        leading-[1.5]
                        text-[#EBC3D0]/85
                      "
                    >
                      {credential.issued}
                    </p>

                    <p
                      className="
                        mt-4 max-w-[530px]
                        font-pogonia
                        text-[12px]
                        leading-[1.65]
                        text-[#F4DEE5]/70
                        sm:text-[13px]
                      "
                    >
                      {credential.description}
                    </p>
                  </div>

                  {/* ==========================================
                      BOTTOM — CREDENTIAL ACTION
                      ========================================== */}

                  <div className="relative z-10">
                    <div
                      className="
                        h-px w-full
                        bg-gradient-to-r
                        from-[#E9B5C7]/40
                        via-[#C9C2E3]/15
                        to-transparent
                      "
                    />

                    <div
                      className="
                        mt-4 flex
                        items-center justify-between
                        gap-4
                      "
                    >
                      <span
                        className="
                          font-pogonia
                          text-[12px]
                          text-[#F4DEE5]

                          transition-colors duration-300
                          group-hover/credential:text-[#E9B5C7]
                        "
                      >
                        {isMongoDB
                          ? 'View certificate'
                          : 'View credential'}
                      </span>

                      <span
                        className="
                          font-pogonia
                          text-[9px]
                          uppercase
                          tracking-[0.12em]
                          text-[#EBC3D0]/60
                        "
                      >
                        {isMongoDB
                          ? 'Completion'
                          : 'Digital badge'}
                      </span>
                    </div>
                  </div>

                  {/* ==========================================
                      DECORATIVE HOVER REFLECTION
                      ========================================== */}

                  <div
                    aria-hidden="true"
                    className="
                      pointer-events-none
                      absolute inset-y-0
                      -left-[80%] w-[36%]
                      skew-x-[-20deg]

                      bg-gradient-to-r
                      from-transparent
                      via-[#F4DEE5]/[0.09]
                      to-transparent

                      transition-transform
                      duration-1000
                      ease-out

                      group-hover/credential:translate-x-[650%]
                      motion-reduce:hidden
                    "
                  />
                </a>
              );
            })}
          </div>
        </div>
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
        bg-[#21132C]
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


/* ============================================================
   EXPERIENCE ENTRANCE — BLOOMING BOX

   01 — Small centered rectangular bloom
   02 — Box expands horizontally and vertically
   03 — Rounded corners gradually soften away
   04 — Experience takes over the entire viewport

   Scroll-controlled and fully reversible.
   ============================================================ */

const entranceClip = useTransform(
  entryProgress,
  [0, 0.28, 0.58, 0.82, 1],
  [
    'inset(44% 45% 44% 45% round 28px)',
    'inset(36% 35% 36% 35% round 34px)',
    'inset(22% 18% 22% 18% round 30px)',
    'inset(7% 5% 7% 5% round 18px)',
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

  
const plexusOpacity = useTransform(
  progress,
  [0, 0.11, 0.18, 0.68, 0.76, 1],
  [0.95, 0.95, 0.78, 0.78, 0, 0],
);

const plexusPointerEvents = useTransform(
  progress,
  [0, 0.68, 0.76, 1],
  ['auto', 'auto', 'none', 'none'],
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
    portfolio-rose-canvas
    relative
    h-[440svh]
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
    bg-[#21132C]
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


{/* ============================================================
    SHARED ROSE NOCTURNE PLEXUS

    One continuous network for the opening and
    three Experience chapters.

    Never remounts between chapters.
    Fades away before the credential gallery.
    ============================================================ */}

<motion.div
  aria-hidden="true"
  className="
    absolute
    left-[18%]
    top-[3%]
    z-[2]
    hidden
    h-[94%]
    w-[80%]
    overflow-hidden
    lg:block
  "
  style={{
    opacity: plexusOpacity,
    pointerEvents: plexusPointerEvents,
    maskImage:
      'radial-gradient(ellipse 62% 70% at 55% 50%, black 48%, rgba(0,0,0,0.72) 72%, transparent 100%)',
    WebkitMaskImage:
      'radial-gradient(ellipse 62% 70% at 55% 50%, black 48%, rgba(0,0,0,0.72) 72%, transparent 100%)',
  }}
>
  <PlexusNetworkSpin
    background="transparent"
    baseColor="#B65B83"
    nodeColor="#E18FAC"
    speed={26}
    scale={140}
    density={820}
    linkDistance={19}
    depth={78}
    hover={14}
  />
</motion.div>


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
    text-[#F3E4E8]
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
    text-[#DEA0B4]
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
