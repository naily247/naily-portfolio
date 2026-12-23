
'use client';

import { useRef } from 'react';
import Image from 'next/image';
import {
  AnimatedCredentialArchive,
  CredentialArchive,
} from './credentials/CredentialArchive';

import type {
  ArchiveCredential,
} from './credentials/CredentialArchive';
import {
  ShieldCheck,
  Database,
  Brain,
} from '@phosphor-icons/react';

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';

import type { MotionValue } from 'motion/react';
import PlexusNetworkSpin from '@/components/originkit/plexus-network-spin';
import styles from './experience/ExperienceAlloy.module.css';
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

const credentials: readonly ArchiveCredential[] = [
  {
    title: 'Introduction to Cybersecurity',
    issuer: 'Cisco',
    issued: 'Jun 2026',
    category: 'Cybersecurity',
    kind: 'badge',
    description:
      'Foundations of cybersecurity, digital threats, and protecting connected systems.',
    credentialUrl:
      'https://www.credly.com/badges/bf2e9830-db08-4f0e-9c2a-25e23a485b11',
    icon: ShieldCheck,
    accent: '#A7ADB5',
    secondaryAccent: '#C38A60',
    metal: 'titanium',
  },
  {
    title: 'MongoDB Atlas Administrator Path',
    issuer: 'MongoDB, Inc.',
    issued: 'Oct 2026',
    category: 'Database Administration',
    kind: 'certificate',
    description:
      'Completed the MongoDB Atlas Administrator learning path.',
    credentialUrl:
      '/certificates/mongodb-atlas-administrator-path.pdf',
    icon: Database,
    accent: '#C38A60',
    secondaryAccent: '#9A4D48',
    metal: 'copper',
  },
  {
    title: 'AI/ML Engineer – Stage 1',
    issuer: 'SLIIT',
    issued: 'Dec 2026',
    category: 'Artificial Intelligence & Machine Learning',
    kind: 'certificate',
    description:
      'AI/ML foundations, neural networks, computer vision and NLP using Python, TensorFlow and Keras.',
    credentialUrl:
      'https://code.sliit.org/certificates/vcmanupgzg',
    icon: Brain,
    accent: '#E7D2B2',
    secondaryAccent: '#9A4D48',
    metal: 'champagne',
    pathway: 'AI/ML Engineer',
    stage: 1,
  },
  {
    title: 'AI/ML Engineer – Stage 2',
    issuer: 'SLIIT',
    issued: 'Dec 2026',
    category: 'Machine Learning & Linear Regression',
    kind: 'certificate',
    description:
      'Machine learning concepts and linear regression.',
    credentialUrl:
      'https://code.sliit.org/certificates/xvskp4gdnz',
    icon: Brain,
    accent: '#D6A787',
    secondaryAccent: '#9A4D48',
    metal: 'champagne',
    pathway: 'AI/ML Engineer',
    stage: 2,
  },
  {
    title: 'AI/ML Engineer – Stage 3',
    issuer: 'SLIIT',
    issued: 'Dec 2026',
    category: 'Machine Learning & Cluster Analysis',
    kind: 'certificate',
    description:
      'Machine learning and cluster analysis.',
    credentialUrl:
      'https://code.sliit.org/certificates/dmy4id6bqj',
    icon: Brain,
    accent: '#E7D2B2',
    secondaryAccent: '#C38A60',
    metal: 'champagne',
    pathway: 'AI/ML Engineer',
    stage: 3,
  },
];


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
  0.705, 0.755, 0.94, 1,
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

  /* Transition into the Toolkit atmosphere
   during the Baduriya → Credentials handoff. */

  const credentialAtmosphereOpacity = useTransform(
    progress,
    [
      CREDENTIAL_RANGE[0],
      CREDENTIAL_RANGE[1],
    ],
    [0, 1],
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
              rgba(88, 38, 48, 0.65) 0%,
              rgba(88, 38, 48, 0.31) 45%,
              transparent 78%
            ),
            radial-gradient(
              ellipse 75% 80% at 8% 10%,
              rgba(59, 41, 35, 0.32) 0%,
              transparent 73%
            ),
            linear-gradient(
              123deg,
              #171311 0%,
              #222123 28%,
              #3B2923 58%,
              #582630 83%,
              #582630 100%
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
          blur-[48px]
          will-change-transform
        "
      >
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: `
              radial-gradient(
                ellipse at center,
                rgba(117, 64, 72, 0.35) 0%,
                rgba(118, 80, 64, 0.12) 42%,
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
          blur-[48px]
          will-change-transform
        "
      >
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: `
              radial-gradient(
                ellipse at center,
                rgba(156, 129, 114, 0.36) 0%,
                rgba(154, 77, 72, 0.25) 40%,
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
              rgba(23, 19, 17, 0.44) 0%,
              rgba(59, 41, 35, 0.18) 47%,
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
              rgba(246, 240, 231, 0.09) 0%,
              transparent 74%
            )
          `,
        }}
      />

{/* ==========================================================
    ROSE ALLOY — MICROSCOPIC SURFACE GRAIN

    Retains the distinct Experience atmosphere while
    introducing the shared Aether & Alloy material language.
    ========================================================== */}

<div
  aria-hidden="true"
  className="
    pointer-events-none
    absolute
    inset-0
    opacity-[0.14]
  "
  style={{
    background: `
      repeating-linear-gradient(
        105deg,
        transparent 0px,
        transparent 3px,
        rgba(231, 210, 178, 0.065) 4px,
        transparent 5px
      )
    `,
  }}
/>

      {/* EDGE DEPTH */}

      <div
        className="
          absolute inset-0
          shadow-[inset_0_0_120px_rgba(23,19,17,0.18)]
        "
      />

      {/* ==========================================================
    CREDENTIALS → TOOLKIT
    SHARED DARK ALLOY ATMOSPHERE
    ========================================================== */}

      <motion.div
        aria-hidden="true"
        className="
    pointer-events-none
    absolute inset-0
  "
        style={{
          opacity: credentialAtmosphereOpacity,
        }}
      >
        {/* Exact Toolkit foundation */}

        <div
          className="absolute inset-0"
          style={{
            background: `
        linear-gradient(
          120deg,
          #151312 0%,
          #292321 38%,
          #211C1C 70%,
          #171311 100%
        )
      `,
          }}
        />

        {/* Toolkit's introductory illumination */}

        <div
          className="absolute inset-0"
          style={{
            background: `
        radial-gradient(
          ellipse at 28% 56%,
          rgba(231,210,178,0.14),
          transparent 48%
        ),
        radial-gradient(
          ellipse at 96% 100%,
          rgba(135,60,72,0.12),
          transparent 52%
        )
      `,
          }}
        />

        {/* Matching metallic surface grain */}

        <div
          className="
      absolute inset-0 opacity-[0.13]
    "
          style={{
            background: `
        repeating-linear-gradient(
          105deg,
          transparent 0px,
          transparent 4px,
          rgba(255,255,255,0.055) 5px,
          transparent 6px
        )
      `,
          }}
        />
        {/* Seamless atmospheric continuation into Toolkit */}

        <div
          aria-hidden="true"
          className="
    pointer-events-none
    absolute inset-x-0 bottom-0
    h-[22%]
  "
          style={{
            transform: 'scaleY(-1)',

            maskImage:
              'linear-gradient(to bottom, black 0%, transparent 100%)',

            WebkitMaskImage:
              'linear-gradient(to bottom, black 0%, transparent 100%)',

            background: `
      radial-gradient(
        ellipse at 28% 56%,
        rgba(231,210,178,0.14),
        transparent 48%
      ),
      radial-gradient(
        ellipse at 96% 100%,
        rgba(135,60,72,0.12),
        transparent 52%
      ),
      linear-gradient(
        120deg,
        #151312 0%,
        #292321 38%,
        #211C1C 70%,
        #171311 100%
      )
    `,

            backgroundSize: '100% 100svh',
            backgroundPosition: 'top left',
            backgroundRepeat: 'no-repeat',
          }}
        />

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
  on: () => () => { },
  onChange: () => () => { },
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

  /* ==========================================================
     ORIGINAL CHAPTER MOTION — PRESERVED
     ========================================================== */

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

  /*
   * Only the fully visible chapter receives pointer events.
   * Invisible overlapping exhibits cannot intercept hovering.
   */

  const exhibitPointerEvents = useTransform(
    progress,
    (value) =>
      value >= range[1] && value <= range[2]
        ? 'auto' as const
        : 'none' as const,
  );


  /* ==========================================================
     CHAPTER IDENTITIES
     ========================================================== */

  const isWork = index === 0;
  const isUniversity = index === 1;
  const isSchool = index === 2;

  const material = isWork
    ? 'copper'
    : isUniversity
      ? 'titanium'
      : 'champagne';

  const metalClass = isWork
    ? 'alloy-text-copper'
    : isUniversity
      ? 'alloy-text-titanium'
      : 'alloy-text-champagne';

  const accent = isWork
    ? '#D6A787'
    : isUniversity
      ? '#A7ADB5'
      : '#E7D2B2';

  const chapterLabel = isWork
    ? 'PROFESSIONAL PRACTICE'
    : isUniversity
      ? 'ACADEMIC JOURNEY'
      : 'EARLY FOUNDATIONS';

  const outerFrame = isWork
    ? styles.workOuter
    : isUniversity
      ? styles.universityOuter
      : styles.schoolOuter;

  const innerFrame = isWork
    ? styles.workInner
    : isUniversity
      ? styles.universityInner
      : styles.schoolInner;

  const bezelClass = isWork
    ? styles.workBezel
    : isUniversity
      ? styles.universityBezel
      : styles.schoolBezel;


  /* ==========================================================
     EXPERIENCE CHAPTER
     ========================================================== */

  return (
    <motion.article
      data-material={material}
      style={{
        x,
        opacity,
        scale,
        pointerEvents: 'none',
        willChange: 'transform, opacity',
      }}
      className={`
        ${styles.chapter}
        absolute inset-0 z-10
        flex items-center
        px-[6%]
        pb-[100px]
        pt-[120px]
        sm:px-[8%]
        lg:pt-[135px]
      `}
    >

      <div
        className={`
          relative mx-auto grid w-full
          max-w-[1420px]
          items-center
          gap-8
          lg:gap-[5%]
          ${isUniversity
            ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]'
            : 'lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]'
          }
        `}
      >

        {/* ==================================================
            LEFT — EDITORIAL STORY
           ================================================== */}

        <motion.div
          style={{
            y: textY,
            willChange: 'transform',
          }}
          className="relative z-20 min-w-0"
        >

          {/* Chapter identification */}

          <div className="flex items-center gap-4">

            <span
              aria-hidden="true"
              className={styles.identityMarker}
            />

            <div className="flex flex-col gap-3">

              <span
                className={`
                  font-pogonia
                  text-[11px]
                  uppercase
                  tracking-[0.22em]
                  sm:text-[12px]
                  ${styles.chapterLabel}
                `}
              >
                {chapterLabel}
              </span>

              <span
                aria-hidden="true"
                className={styles.labelRule}
              />

            </div>

          </div>


          {/* Period */}

          <div
            className="
              mt-7
              flex items-center gap-3
              font-pogonia
              text-[clamp(14px,1.2vw,17px)]
              tracking-[0.02em]
              text-[#F6F0E7]/75
            "
          >

            <span
              aria-hidden="true"
              className="
                h-[5px] w-[5px]
                shrink-0 rounded-full
              "
              style={{
                backgroundColor: accent,
                boxShadow: `0 0 10px ${accent}70`,
              }}
            />

            {item.period}

          </div>


          {/* Metallic main title */}

          <h3
            className={`
              relative mt-5
              w-fit max-w-[790px]
              font-belyga
              leading-[1.02]
              tracking-[-0.048em]
              ${metalClass}
              ${isUniversity
                ? 'text-[clamp(3rem,5.5vw,6.25rem)]'
                : isSchool
                  ? 'text-[clamp(3.1rem,5.9vw,6.6rem)]'
                  : 'text-[clamp(3.1rem,6vw,6.8rem)]'
              }
            `}
          >
            {item.role}
          </h3>


          {/* Organisation */}

          <p
            className={`
              mt-7
              font-pogonia
              text-[clamp(19px,1.85vw,26px)]
              leading-[1.3]
              ${styles.organisation}
            `}
          >
            {item.organisation}
          </p>


          {/* Machined editorial divider */}

          <div
            aria-hidden="true"
            className={`mt-7 ${styles.editorialRail}`}
          />


          {/* Description — retained */}

          <p
            className="
              mt-6 max-w-[600px]
              font-pogonia
              text-[clamp(15px,1.23vw,18px)]
              leading-[1.75]
              text-[#F6F0E7]/85
            "
          >
            {item.description}
          </p>

        </motion.div>


        {/* ==================================================
            RIGHT — ALLOY ORGANISATION EXHIBIT
           ================================================== */}

        <motion.div
          style={{
            x: imageX,
            pointerEvents: exhibitPointerEvents,
            willChange: 'transform',
          }}
          className={`
            ${styles.exhibit}
            relative hidden
            h-[min(62vh,610px)]
            min-w-0
            items-center
            justify-center
            lg:flex
          `}
        >

          {/* Reflected ambient material lighting */}

          <div
            aria-hidden="true"
            className={styles.ambientLight}
          />


          {/* Primary metallic framework */}

          <div
            aria-hidden="true"
            className={`
              ${styles.frame}
              ${styles.framePrimary}
              ${outerFrame}
            `}
          />


          {/* Secondary metallic framework */}

          <div
            aria-hidden="true"
            className={`
              ${styles.frame}
              ${styles.frameSecondary}
              ${innerFrame}
            `}
          />


          {/* ==================================================
              ORGANISATION LOGO

              Original PNG, colours and proportions retained.
              Only its surrounding exhibit is transformed.
             ================================================== */}

          <div
            className={`
              ${styles.logoBezel}
              ${bezelClass}
            `}
          >

            <div className={styles.logoInset}>

              <Image
                src={item.logo}
                alt={item.logoAlt}
                fill
                sizes="
                  (min-width: 1024px) 345px,
                  100vw
                "
                className={styles.logoImage}
              />

            </div>

          </div>


          {/* Professional mechanical accents */}

          {isWork && (
            <>

              <span
                aria-hidden="true"
                className={`
                  ${styles.corner}
                  ${styles.cornerTop}
                `}
              />

              <span
                aria-hidden="true"
                className={`
                  ${styles.corner}
                  ${styles.cornerBottom}
                `}
              />

            </>
          )}


          {/* Academic and archival architectural detail */}

          {!isWork && (

            <div
              aria-hidden="true"
              className={styles.exhibitBase}
            >

              <span className={styles.baseJoint} />

            </div>

          )}

        </motion.div>

      </div>

    </motion.article>
  );
}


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
        bg-[#171311]
        px-[6%]
        py-24
        text-[#F6F0E7]
      "
    >
      <div className="mx-auto max-w-[1300px]">
        <p className="font-pogonia text-[13px] uppercase tracking-[0.1em]">
          Experience
        </p>

        <h2 className="mt-6 font-belyga text-[clamp(3.5rem,7vw,7rem)]">

          <span className="alloy-text-champagne">
            Built.
          </span>

          {' '}

          <span className="alloy-text-copper">
            Becoming.
          </span>

        </h2>

        <div className="mt-12 space-y-10">
          {experiences.map((item, index) => (
            <article
              key={`${item.role}-${item.organisation}`}
              className="border-t border-[#CDC1B4]/40 pt-7"
            >
              <p className="font-pogonia text-[14px] text-[#E7D2B2]">
                {item.period} · {item.type}
              </p>

              <h3
                className={`
    mt-4 w-fit
    font-belyga
    text-[clamp(2.5rem,4vw,4.5rem)]
    ${index === 0
                    ? 'alloy-text-copper'
                    : index === 1
                      ? 'alloy-text-titanium'
                      : 'alloy-text-champagne'
                  }
  `}
              >
                {item.role}
              </h3>

              <p className="mt-2 font-pogonia text-[18px] text-[#CDC1B4]">
                {item.organisation}
              </p>

              <p className="mt-4 max-w-[700px] font-pogonia text-[16px] leading-[1.75]">
                {item.description}
              </p>
            </article>
          ))}
        </div>

        <div
  id="credentials"
  className="scroll-mt-[110px]"
>
  <CredentialArchive credentials={credentials} />
</div>
      </div>
    </section>
  );
}


/* ============================================================ */
/* THE CONTINUOUS PURPLE EXPERIENCE                             */
/* ============================================================ */

export function MoreToExperienceTransition() {
  const sectionRef = useRef<HTMLDivElement>(null);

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

  /*
   * Lenis already smooths document scrolling.
   *
   * Use the actual section scroll progress here to
   * keep horizontal chapters synchronized with
   * the scroll position.
   *
   * This also makes reverse scrolling more direct.
   */
  const progress = useTransform(
    scrollYProgress,
    [0, 1],
    [0, 0.77],
  );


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

  /*
   * Keep the blooming-box transition synchronized
   * with the same document scrolling system.
   */
  const entryProgress = entryScroll;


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

  /*
   * EXPERIENCE ENTRANCE — CLIP OPTIMIZATION
   *
   * During the blooming-box entrance, preserve the
   * original animated clipping.
   *
   * Once the box reaches fullscreen, release the
   * clipping entirely.
   *
   * Reverse scrolling restores the original clip.
   *
   * No React state updates are required per frame.
   */

  const activeEntranceClip = useTransform(
    entryProgress,
    (value) => {
      if (value >= 0.999) {
        return 'none';
      }

      return entranceClip.get();
    },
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
    [0.08, 0.16, 0.69, 0.755],
    [0, 1, 1, 0],
  );

  const progressLineScale = useTransform(
    progress,
    [0.12, 0.74],
    [0, 1],
  );

  /* ============================================================
     PLEXUS — VISIBILITY-AWARE RENDERING
  
     Preserve the original fade.
     Hide the canvas completely after its opacity reaches zero.
     Restore it automatically during reverse scrolling.
     ============================================================ */

  /* ==========================================================
     AETHER & ALLOY — LIVING CONSTELLATION
     ========================================================== */

  const plexusOpacity = useTransform(
    progress,
    [0, 0.055, 0.125, 0.17, 0.36, 0.55, 0.67, 0.755],
    [1, 1, 0.9, 0.78, 0.85, 0.8, 0.85, 0],
  );

  const plexusX = useTransform(
    progress,
    [0, 0.055, 0.17, 0.29, 0.37, 0.48, 0.56, 0.67, 0.755],
    ['0%', '0%', '18%', '18%', '10%', '10%', '16%', '16%', '0%'],
  );

  const plexusY = useTransform(
    progress,
    [0, 0.055, 0.17, 0.37, 0.56, 0.67, 0.755],
    ['0%', '0%', '2%', '-5%', '4%', '4%', '-8%'],
  );

  const plexusChapterScale = useTransform(
    progress,
    [0, 0.055, 0.17, 0.29, 0.37, 0.48, 0.56, 0.67, 0.755],
    [1, 1.06, 0.86, 0.9, 1.02, 1.04, 0.9, 0.95, 1.35],
  );

  const plexusEntranceScale = useTransform(
    entryProgress,
    [0, 0.35, 0.7, 1],
    [0.48, 0.68, 0.88, 1],
  );

  const plexusScale = useTransform(
    () =>
      plexusEntranceScale.get() *
      plexusChapterScale.get(),
  );

  const plexusRotation = useTransform(
    progress,
    [0, 0.055, 0.17, 0.37, 0.56, 0.67, 0.755],
    [-8, 0, 14, -10, 18, 22, 45],
  );

  const plexusPointerEvents = useTransform(
    progress,
    (value) => value < 0.705 ? 'auto' : 'none',
  );

  const plexusDisplay = useTransform(
    progress,
    (value) => value >= 0.755 ? 'none' : '',
  );

  if (reduceMotion) {
    return <StaticExperience />;
  }

  return (



    <section
      id="experience"
      aria-label="Experience, education and credentials"
      className="relative text-[#F6F0E7]"
    >

      <div
        ref={sectionRef}
        className="
      portfolio-rose-canvas
      relative
      h-[362dvh]
      lg:h-[339dvh]
    "
      >

        {/* ======================================================
    CREDENTIALS — STATIONARY NAVIGATION ANCHOR

    Located at the precise release point of the
    Experience sticky timeline.

    Does not participate in the archive's transforms.
    Does not introduce any additional scroll height.
    ====================================================== */}

<div
  id="credentials"
  data-credentials-pin-target
  aria-hidden="true"
  className="
    pointer-events-none
    absolute
    bottom-[100dvh]
    left-0
    h-0
    w-px
  "
/>



        {/* ====================================================== */}
        {/* FULL-VIEWPORT STICKY STAGE                              */}
        {/* ====================================================== */}

        <div
          className="
          sticky
          top-0
          h-dvh
          w-full
          overflow-hidden
        "
        >


          <motion.div
            style={{
              clipPath: activeEntranceClip,
            }}
            className="
    absolute
    inset-0
    overflow-hidden
    bg-[#171311]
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
      border-[#CDC1B4]/10
    "
            />

            {/* SAME PURPLE ATMOSPHERE THROUGHOUT */}

            <PurpleAtmosphere progress={progress} />


            {/* ==========================================================
    LIVING CONSTELLATION — CONTINUOUS ATMOSPHERIC NETWORK
   ========================================================== */}

            <motion.div
              aria-hidden="true"
              className="
    absolute
    inset-0
    z-[2]
    hidden
    overflow-visible
    lg:block
  "
              style={{
                display: plexusDisplay,
                opacity: plexusOpacity,
                pointerEvents: plexusPointerEvents,
                x: plexusX,
                y: plexusY,
                scale: plexusScale,
                rotate: plexusRotation,
                transformOrigin: '50% 50%',
                willChange: 'transform, opacity',

                maskImage:
                  'radial-gradient(ellipse 76% 84% at 50% 50%, black 45%, rgba(0,0,0,0.85) 70%, transparent 100%)',

                WebkitMaskImage:
                  'radial-gradient(ellipse 76% 84% at 50% 50%, black 45%, rgba(0,0,0,0.85) 70%, transparent 100%)',
              }}
            >
<PlexusNetworkSpin
  background="transparent"
  baseColor="#B98765"
  nodeColor="#E7D2B2"
  speed={44}
  scale={200}
  density={900}
  linkDistance={22}
  depth={100}
  hover={30}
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



<div className="w-full">
  <div className="flex items-center justify-between">
    <span
      className="
        font-pogonia
        text-[11px]
        font-medium
        uppercase
        tracking-[0.17em]
        text-[#E7D2B2]
      "
    >
      Experience
    </span>
  </div>

  <div
    aria-hidden="true"
    className="
      mt-4
      h-px
      w-full
      bg-gradient-to-r
      from-[#E7D2B2]/45
      via-[#E7D2B2]/20
      to-transparent
    "
  />
</div>


              <div className="relative flex-1 content-center">
                <div className="overflow-hidden">

                  <motion.h2
                    style={{ x: builtX }}
                    className="
    w-fit
    font-belyga
    alloy-text-champagne
    text-[clamp(5rem,14vw,15rem)]
    leading-[0.98]
    tracking-[-0.055em]
    pb-[0.08em]
  "
                  >
                    BUILT.
                  </motion.h2>

                </div>

                <div className="overflow-hidden">

                  <motion.div
                    style={{ x: becomingX }}
                    className="
    ml-auto w-fit
    text-right
    font-belyga
    alloy-text-copper
    text-[clamp(3.2rem,10vw,11rem)]
    leading-[1.02]
    tracking-[-0.055em]
    pb-[0.08em]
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
                  from-[#F6F0E7]
                  via-[#E7D2B2]/75
                  to-transparent
                "
                />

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
                  text-[12px]
                  uppercase
                  tracking-[0.09em]
                  text-[#CDC1B4]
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
                bg-[#CDC1B4]/20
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
                  from-[#E7D2B2]
                  via-[#F6F0E7]
                  to-[#CDC1B4]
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
                text-[#F6F0E7]/65
              "
              >
                Work / Education / Learning
              </span>

              <span
                className="
                font-qadone
                text-[15px]
                text-[#E7D2B2]
              "
              >
                01 — 04
              </span>
            </motion.div>
          </motion.div>
        </div>

      </div>

      <AnimatedCredentialArchive
        credentials={credentials}
        progress={progress}
        pinProgress={scrollYProgress}
      />

    </section>
  );
}