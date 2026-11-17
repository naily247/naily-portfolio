
'use client';

import Image from 'next/image';
import { useRef } from 'react';
import type { PointerEvent } from 'react';

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

import {
  ArrowDownRight,
  Asterisk,
} from 'lucide-react';

import { Container } from '@/components/ui/container';


const EASE = [0.22, 1, 0.36, 1] as const;


const stories = [
  {
    number: '01',
    eyebrow: 'FIRST IMPRESSIONS',
    title: 'Quiet at first.',
    emphasis: 'Give it a minute.',
    description:
      "I can be a little reserved when we first meet. Give me some time, though, and you'll probably wonder where that quiet person disappeared to. I love conversations that go completely off-topic and people I can laugh with over absolutely nothing.",
    footnote: 'THE QUIET PART DOES NOT LAST FOREVER',
  },
  {
    number: '02',
    eyebrow: 'THE CURIOUS SIDE',
    title: 'Wait, but',
    emphasis: 'why?',
    description:
      "I have a habit of wanting to know how things work. One question usually leads to another, and before I know it, I'm looking into something I wasn't even supposed to be doing. Sometimes that's how good ideas happen. Sometimes I've just distracted myself.",
    footnote: 'ONE QUESTION IS NEVER JUST ONE QUESTION',
  },
  {
    number: '03',
    eyebrow: 'THE LITTLE THINGS',
    title: 'Some things',
    emphasis: 'just stick.',
    description:
      "A line from a song, a ridiculous inside joke, a small thing someone remembered — those are the things I tend to hold on to. Not everything memorable has to be something big.",
    footnote: 'THE SMALL THINGS COUNT TOO',
  },
] as const;


/* ================================================================
   ABOUT V5 — THE REVEAL / THE STORY

   ACT 01: Massive ABOUT ME lettering
   ACT 02: Portrait emerges and moves right
   ACT 03: Portrait holds while stories unfold on the left

   All three acts use the same warm ivory background as Hero.
   ================================================================ */

export function About() {
  const reduceMotion = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement>(null);

  /* ============================================================ */
  /* SCROLL TIMELINE                                              */
  /* ============================================================ */

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const progress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 32,
    mass: 0.55,
  });

  /*
 * HERO → ABOUT ENTRANCE
 *
 * Tracks About entering the viewport, independently
 * of the longer About storytelling timeline.
 */

const { scrollYProgress: entryScrollProgress } = useScroll({
  target: sectionRef,
  offset: ['start end', 'start start'],
});

const entryProgress = useSpring(entryScrollProgress, {
  stiffness: 100,
  damping: 30,
  mass: 0.6,
});

const titleEntryY = useTransform(
  entryProgress,
  [0, 0.75, 1],
  ['16vh', '0vh', '0vh'],
);

const titleEntryOpacity = useTransform(
  entryProgress,
  [0, 0.2, 0.65],
  [0, 0.35, 1],
);

  /* ============================================================ */
  /* POINTER RESPONSIVENESS                                       */
  /* ============================================================ */

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const smoothPointerX = useSpring(pointerX, {
    stiffness: 55,
    damping: 24,
  });

  const smoothPointerY = useSpring(pointerY, {
    stiffness: 55,
    damping: 24,
  });

  const portraitPointerX = useTransform(
    smoothPointerX,
    [-1, 1],
    [-7, 7],
  );

  const portraitPointerY = useTransform(
    smoothPointerY,
    [-1, 1],
    [-5, 5],
  );

  function handlePointerMove(
    event: PointerEvent<HTMLDivElement>,
  ) {
    if (
      reduceMotion ||
      event.pointerType !== 'mouse'
    ) {
      return;
    }

    const bounds =
      event.currentTarget.getBoundingClientRect();

    pointerX.set(
      ((event.clientX - bounds.left) /
        bounds.width -
        0.5) *
        2,
    );

    pointerY.set(
      ((event.clientY - bounds.top) /
        bounds.height -
        0.5) *
        2,
    );
  }

  function resetPointer() {
    pointerX.set(0);
    pointerY.set(0);
  }

  /* ============================================================ */
  /* ACT 01 — LARGE TYPOGRAPHY                                    */
  /* ============================================================ */

  const aboutX = useTransform(
    progress,
    [0, 0.18, 0.43, 0.56],
    ['0vw', '0vw', '-15vw', '-38vw'],
  );

  const meX = useTransform(
    progress,
    [0, 0.18, 0.43, 0.56],
    ['0vw', '0vw', '15vw', '38vw'],
  );

const titleOpacity = useTransform(
  progress,
  [0, 0.23, 0.36, 0.43],
  [1, 1, 0.65, 0],
);

  const titleScale = useTransform(
    progress,
    [0, 0.25, 0.52],
    [1, 1, 1.07],
  );

  /* ============================================================ */
  /* ACT 02 — PORTRAIT REVEAL                                    */
  /* ============================================================ */

  const portraitOpacity = useTransform(
    progress,
    [0.06, 0.19, 0.96, 1],
    [0, 1, 1, 1],
  );

  const portraitMask = useTransform(
    progress,
    [0.08, 0.30],
    [
      'inset(100% 0% 0% 0%)',
      'inset(0% 0% 0% 0%)',
    ],
  );

  const portraitY = useTransform(
    progress,
    [0.08, 0.30, 0.45],
    [115, 0, 0],
  );

  const portraitScale = useTransform(
    progress,
    [0.08, 0.30, 0.53],
    [0.88, 1, 0.95],
  );

  /*
   * The outer portrait wrapper is centered initially.
   * On desktop, move it right, then keep it stationary.
   */

  const portraitShiftDesktop = useTransform(
    progress,
    [0.31, 0.52, 1],
    ['0vw', '24vw', '24vw'],
  );

  const portraitShiftMobile = useTransform(
    progress,
    [0.31, 0.52, 1],
    ['0vw', '17vw', '17vw'],
  );

  /* ============================================================ */
  /* LIGHTING                                                    */
  /* ============================================================ */

  const spotlightOpacity = useTransform(
    progress,
    [0, 0.16, 0.33, 0.58],
    [0.1, 0.6, 0.5, 0.12],
  );

  const spotlightScale = useTransform(
    progress,
    [0, 0.34, 0.57],
    [0.8, 1, 1.12],
  );


/* ============================================================ */
/* ACT 03 — EDITORIAL STORYTELLING TIMELINE                     */
/* ============================================================ */

/*
 * Each scene gets its own scroll window.
 *
 * The introduction finishes fading out before the
 * first personality chapter becomes fully visible.
 * This prevents paragraphs from overlapping.
 */

const introductionOpacity = useTransform(
  progress,
  [0.35, 0.45, 0.54, 0.59],
  [0, 1, 1, 0],
);

const introductionY = useTransform(
  progress,
  [0.35, 0.47, 0.59],
  [42, 0, -18],
);

const firstOpacity = useTransform(
  progress,
  [0.59, 0.65, 0.70, 0.75],
  [0, 1, 1, 0],
);

const firstY = useTransform(
  progress,
  [0.59, 0.65, 0.75],
  [42, 0, -18],
);

const secondOpacity = useTransform(
  progress,
  [0.75, 0.81, 0.86, 0.91],
  [0, 1, 1, 0],
);

const secondY = useTransform(
  progress,
  [0.75, 0.81, 0.91],
  [42, 0, -18],
);

const thirdOpacity = useTransform(
  progress,
  [0.91, 0.96, 1],
  [0, 1, 1],
);

const thirdY = useTransform(
  progress,
  [0.91, 0.96, 1],
  [42, 0, 0],
);

const storyProgress = [
  {
    opacity: firstOpacity,
    y: firstY,
  },
  {
    opacity: secondOpacity,
    y: secondY,
  },
  {
    opacity: thirdOpacity,
    y: thirdY,
  },
];

/* ============================================================ */
/* END STORYTELLING TIMELINE                                    */
/* ============================================================ */


/* ============================================================ */
/* STATIC REDUCED-MOTION VERSION                                */
/* ============================================================ */

if (reduceMotion) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="
        relative
        overflow-hidden
        bg-nocturne-ivory
        py-24
        text-nocturne-midnight
      "
    >
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span
              className="
                font-pogonia
                text-[13px]
                uppercase
                tracking-[0.1em]
                text-nocturne-orchid
              "
            >
              01 / Beyond the screen
            </span>

            <h2
              id="about-heading"
              className="
                mt-6
                font-belyga
                text-[clamp(3.5rem,6vw,6rem)]
                font-normal
                leading-[1.06]
                tracking-[-0.045em]
                text-nocturne-midnight
              "
            >
              There&apos;s more
              <br />
              to the{' '}
              <span className="text-nocturne-orchid">
                story.
              </span>
            </h2>

            <p
              className="
                mt-7
                max-w-[490px]
                font-pogonia
                text-[clamp(16px,1.4vw,20px)]
                leading-[1.7]
                text-nocturne-midnight/85
              "
            >
              I&apos;m a software engineer in the making,
              but that&apos;s only one side of who I am.
              I&apos;m curious, a little reserved at first,
              and always interested in the details
              that make things special.
            </p>

            {stories.map((story) => (
              <div
                key={story.number}
                className="
                  mt-9
                  border-t
                  border-nocturne-orchid/25
                  pt-5
                "
              >
                <span
                  className="
                    font-pogonia
                    text-[12px]
                    uppercase
                    tracking-[0.09em]
                    text-nocturne-orchid
                  "
                >
                  {story.number} / {story.eyebrow}
                </span>

                <h3
                  className="
                    mt-4
                    font-belyga
                    text-[clamp(2.5rem,3.5vw,3.8rem)]
                    font-normal
                    leading-[1.12]
                    text-nocturne-midnight
                  "
                >
                  {story.title}{' '}
                  <span className="text-nocturne-orchid">
                    {story.emphasis}
                  </span>
                </h3>

                <p
                  className="
                    mt-4
                    max-w-[480px]
                    font-pogonia
                    text-[16px]
                    leading-[1.75]
                    text-nocturne-midnight/80
                  "
                >
                  {story.description}
                </p>
              </div>
            ))}
          </div>

          <div className="relative h-[480px] sm:h-[620px]">
            <Image
              src="/images/naily-portrait-newCutOut.png"
              alt="Portrait of Naily Ashvitha"
              fill
              sizes="(max-width: 1024px) 90vw, 48vw"
              className="object-contain object-bottom"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}


  /* ============================================================ */
  /* MAIN SCROLL-DRIVEN ABOUT                                    */
  /* ============================================================ */

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-label="About me"
      className="
        relative
        isolate
        h-[360svh]
        bg-nocturne-ivory
        text-nocturne-midnight
        sm:h-[380svh]
      "
    >
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointer}
        className="
          sticky
          top-0
          h-svh
          w-full
          overflow-hidden
          bg-nocturne-ivory
        "
      >
        {/* ==================================================== */}
        {/* SHARED HERO-ABOUT ATMOSPHERE                          */}
        {/* ==================================================== */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <div
            className="
              absolute
              inset-0
              bg-[radial-gradient(ellipse_at_72%_38%,rgba(201,194,227,0.43),transparent_48%),radial-gradient(ellipse_at_18%_88%,rgba(166,76,97,0.075),transparent_43%)]
            "
          />

          {/* Spotlight is subtle against ivory. */}

          <motion.div
            style={{
              opacity: spotlightOpacity,
              scale: spotlightScale,
            }}
            className="
              absolute
              left-1/2
              top-[-8%]
              h-[108%]
              w-[85%]
              -translate-x-1/2
              bg-[linear-gradient(180deg,rgba(255,255,255,0.9)_0%,rgba(201,194,227,0.48)_50%,transparent_100%)]
              [clip-path:polygon(43%_0%,57%_0%,90%_100%,10%_100%)]
              blur-[35px]
              sm:w-[68%]
            "
          />
        </div>

        {/* ==================================================== */}
        {/* TOP EDITORIAL LABEL                                  */}
        {/* ==================================================== */}

        <Container className="pointer-events-none relative z-40 pt-24 sm:pt-28">
          <div className="flex items-center justify-between gap-4">

<span
  className="
    font-pogonia
    text-[12px]
    font-normal
    uppercase
    tracking-[0.11em]
    text-nocturne-orchid
    sm:text-[13px]
  "
>
  01 / Beyond the screen
</span>

<span
  className="
    font-pogonia
    text-[12px]
    font-normal
    uppercase
    tracking-[0.08em]
    text-nocturne-orchid/85
    sm:text-[13px]
  "
>
  The person behind the code
</span>

          </div>
        </Container>



{/* ==================================================== */}
{/* ACT 01 — ABOUT ME / TOGETHER, THEN SEPARATING          */}
{/* ==================================================== */}

<motion.div
  aria-hidden="true"
  style={{
    opacity: titleEntryOpacity,
    y: reduceMotion ? 0 : titleEntryY,
  }}
  className="
    pointer-events-none
    absolute
    inset-0
    z-10
  "
>
  <motion.div
    style={{
      opacity: titleOpacity,
      scale: titleScale,
    }}
    className="
      absolute
      inset-0
      flex
      items-center
      justify-center
    "
  >
    {/* Shared layout keeps the words together initially */}

    <div
      className="
        flex
        flex-col
        items-center
        justify-center
        gap-x-[clamp(1.5rem,3vw,3rem)]
        gap-y-2
        whitespace-nowrap
        sm:flex-row
      "
    >
      {/* ABOUT — moves left as scrolling progresses */}

      <motion.span
        style={{ x: aboutX }}
        className="
          relative
          block
          font-belyga
          text-[clamp(4.7rem,12vw,13rem)]
          font-normal
          uppercase
          leading-[1.05]
          tracking-[-0.035em]
          text-nocturne-midnight
        "
      >
        About
      </motion.span>

      {/* ME — moves right as scrolling progresses */}

      <motion.span
        style={{ x: meX }}
        className="
          relative
          block
          font-belyga
          text-[clamp(4.7rem,12vw,13rem)]
          font-normal
          uppercase
          leading-[1.05]
          tracking-[-0.035em]
          text-nocturne-orchid
        "
      >
        Me.
      </motion.span>
    </div>
  </motion.div>
</motion.div>



        {/* ==================================================== */}
        {/* ACT 02 — PORTRAIT REVEAL AND RIGHTWARD MOVEMENT       */}
        {/* ==================================================== */}

        <div className="pointer-events-none absolute inset-0 z-20">
          {/* MOBILE POSITION */}

          <motion.div
            style={{
              x: portraitShiftMobile,
              y: portraitY,
              scale: portraitScale,
              opacity: portraitOpacity,
            }}
            className="
              absolute
              bottom-0
              left-1/2
              h-[70%]
              w-[80%]
              -translate-x-1/2
              sm:hidden
            "
          >
            <motion.div
              style={{
                clipPath: portraitMask,
              }}
              className="absolute inset-0 overflow-hidden"
            >
              <Image
                src="/images/naily-portrait-newCutOut.png"
                alt="Portrait of Naily Ashvitha"
                fill
                priority
                sizes="80vw"
                className="object-contain object-bottom"
              />
            </motion.div>
          </motion.div>

          {/* TABLET + DESKTOP POSITION */}

          <motion.div
            style={{
              x: portraitShiftDesktop,
              y: portraitY,
              scale: portraitScale,
              opacity: portraitOpacity,
            }}
            className="
              absolute
              bottom-0
              left-1/2
              hidden
              h-[82%]
              w-[58%]
              -translate-x-1/2
              sm:block
              lg:h-[87%]
              lg:w-[46%]
            "
          >
            <motion.div
              style={{
                clipPath: portraitMask,
              }}
              className="absolute inset-0 overflow-hidden"
            >
              <motion.div
                style={{
                  x: portraitPointerX,
                  y: portraitPointerY,
                }}
                className="absolute inset-0"
              >
                <Image
                  src="/images/naily-portrait-newCutOut.png"
                  alt="Portrait of Naily Ashvitha"
                  fill
                  priority
                  sizes="(max-width: 1024px) 58vw, 46vw"
                  className="
                    object-contain
                    object-bottom
                    drop-shadow-[0_22px_38px_rgba(90,59,140,0.10)]
                  "
                />
              </motion.div>
            </motion.div>
          </motion.div>
        </div>


{/* ==================================================== */}
{/* ACT 03 — PERSONAL EDITORIAL INTRODUCTION              */}
{/* ==================================================== */}

<motion.div
  style={{
    opacity: introductionOpacity,
    y: introductionY,
  }}
  className="
    pointer-events-none
    absolute
    left-[5%]
    top-[27%]
    z-30
    w-[88%]
    max-w-[650px]
    sm:left-[8%]
    sm:w-[49%]
    lg:left-[12%]
    lg:top-[26%]
    lg:w-[45%]
  "
>
  {/* INTRODUCTION MARKER */}

  <div className="flex items-center gap-3">
    <span
      className="
        font-pogonia
        text-[13px]
        font-normal
        uppercase
        tracking-[0.09em]
        text-nocturne-orchid
      "
    >
      The person behind the code
    </span>

    <span
      aria-hidden="true"
      className="
        h-px
        w-12
        bg-nocturne-rose/60
      "
    />
  </div>

  {/* MAIN EDITORIAL HEADING */}

  <h2
    id="about-heading"
    className="
      mt-6
      font-belyga
      text-[clamp(3.4rem,5.5vw,6rem)]
      font-normal
      leading-[1.06]
      tracking-[-0.045em]
      text-nocturne-midnight
    "
  >
    More than
    <br />
    <span className="text-nocturne-orchid">
      a job title.
    </span>
  </h2>

  {/* PRIMARY PERSONAL STATEMENT */}

  <div className="mt-7 max-w-[530px]">
    <p
      className="
        font-pogonia
        text-[clamp(1.2rem,1.65vw,1.6rem)]
        font-normal
        leading-[1.48]
        tracking-[-0.025em]
        text-nocturne-midnight
      "
    >
      Yes, I spend a lot of time building things and figuring out why they aren't working.
      <br />
      <span className="text-nocturne-orchid">
        But outside of that?&apos;I'm the person who starts off a little quiet, gets comfortable, and suddenly has a lot to say.
      </span>
    </p>

    {/* SUPPORTING PERSONALITY */}

    <p
      className="
        mt-5
        max-w-[490px]
        font-pogonia
        text-[clamp(1.05rem,1.3vw,1.2rem)]
        leading-[1.75]
        tracking-[-0.01em]
        text-nocturne-midnight/80
      "
    >
      Consider this your warning. :)
    </p>
  </div>

  {/* EDITORIAL CLOSING MARKER */}

  <div
    className="
      mt-9
      flex
      items-center
      gap-4
      border-t
      border-nocturne-orchid/20
      pt-5
    "
  >
    <span
      className="
        font-pogonia
        text-[13px]
        uppercase
        tracking-[0.09em]
        text-nocturne-orchid
      "
    >
      Three sides of me
    </span>

    <div
      aria-hidden="true"
      className="flex items-center gap-1.5"
    >
      {[0, 1, 2].map((index) => (
        <span
          key={index}
          className="
            h-[5px]
            w-[18px]
            rounded-full
            bg-nocturne-orchid/50
          "
        />
      ))}
    </div>
  </div>
</motion.div>


{/* ==================================================== */}
{/* ACT 04 — PERSONAL EDITORIAL CHAPTERS                   */}
{/* ==================================================== */}

{stories.map((story, index) => {
  const accentColor =
    index === 1 ? '#A64C61' : '#5A3B8C';

  return (
    <motion.div
      key={story.number}
      style={{
        opacity: storyProgress[index].opacity,
        y: storyProgress[index].y,
      }}
      className="
        pointer-events-none
        absolute
        left-[5%]
        top-[26%]
        z-30
        w-[88%]
        max-w-[650px]
        sm:left-[8%]
        sm:w-[49%]
        lg:left-[12%]
        lg:top-[25%]
        lg:w-[45%]
      "
    >
      {/* ================================================== */}
      {/* CHAPTER IDENTIFICATION                             */}
      {/* ================================================== */}

      <div className="flex items-center gap-4">
        <span
          className="
            font-qadone
            text-[21px]
            font-normal
            leading-none
          "
          style={{
            color: accentColor,
          }}
        >
          {story.number}
        </span>

        <span
          aria-hidden="true"
          className="
            h-px
            w-10
            bg-nocturne-orchid/35
          "
        />

        <span
          className="
            font-pogonia
            text-[13px]
            uppercase
            tracking-[0.09em]
            text-nocturne-orchid
          "
        >
          {story.eyebrow}
        </span>
      </div>

      {/* ================================================== */}
      {/* MAIN TYPOGRAPHIC STATEMENT                         */}
      {/* ================================================== */}

      <div className="relative mt-8">
        {/* Large background chapter number */}

        <span
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            -right-2
            -top-12
            select-none
            font-qadone
            text-[clamp(9rem,15vw,17rem)]
            font-normal
            leading-none
            tracking-[-0.06em]
            opacity-[0.065]
          "
          style={{
            color: accentColor,
          }}
        >
          {story.number}
        </span>

        {/* Chapter title */}

        <h3
          className="
            relative
            z-10
            font-belyga
            text-[clamp(3.5rem,5.4vw,6rem)]
            font-normal
            leading-[1.07]
            tracking-[-0.045em]
            text-nocturne-midnight
          "
        >
          {story.title}
          <br />

          <span
            style={{
              color: accentColor,
            }}
          >
            {story.emphasis}
          </span>
        </h3>
      </div>

      {/* ================================================== */}
      {/* PERSONAL STORY                                     */}
      {/* ================================================== */}

      <div
        className="
          mt-8
          max-w-[530px]
          border-l-[3px]
          pl-5
          sm:pl-6
        "
        style={{
          borderColor: accentColor,
        }}
      >
        <p
          className="
            font-pogonia
            text-[clamp(1.05rem,1.45vw,1.3rem)]
            font-normal
            leading-[1.75]
            tracking-[-0.015em]
            text-nocturne-midnight/85
          "
        >
          {story.description}
        </p>
      </div>

      {/* ================================================== */}
      {/* CLOSING PERSONALITY MARKER                         */}
      {/* ================================================== */}

      <div className="mt-8 flex items-center gap-3">
        <span
          aria-hidden="true"
          className="
            h-2
            w-2
            shrink-0
            rounded-full
          "
          style={{
            backgroundColor: accentColor,
          }}
        />

        <span
          className="
            font-pogonia
            text-[12px]
            uppercase
            leading-[1.5]
            tracking-[0.09em]
          "
          style={{
            color: accentColor,
          }}
        >
          {story.footnote}
        </span>
      </div>

      {/* ================================================== */}
      {/* CHAPTER POSITION                                   */}
      {/* ================================================== */}

      <div
        className="
          mt-9
          flex
          items-center
          gap-3
        "
        aria-hidden="true"
      >
        {stories.map((_, markerIndex) => (
          <span
            key={markerIndex}
            className="
              h-[4px]
              flex-1
              rounded-full
            "
            style={{
              backgroundColor:
                markerIndex <= index
                  ? accentColor
                  : 'rgba(90,59,140,0.14)',
            }}
          />
        ))}

        <span
          className="
            ml-2
            shrink-0
            font-pogonia
            text-[12px]
            tracking-[0.07em]
          "
          style={{
            color: accentColor,
          }}
        >
          {story.number} / 03
        </span>
      </div>
    </motion.div>
  );
})}


        {/* ==================================================== */}
        {/* FIXED EDITORIAL ACCENTS                              */}
        {/* ==================================================== */}

        <motion.div
          aria-hidden="true"
          style={{
            opacity: introductionOpacity,
          }}
          className="
            pointer-events-none
            absolute
            right-[6%]
            top-[24%]
            z-30
            hidden
            flex-col
            items-end
            gap-2
            lg:flex
          "
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{
              duration: 24,
              repeat: Infinity,
              ease: 'linear',
            }}
          >
            <Asterisk
              size={25}
              strokeWidth={1.2}
              className="text-nocturne-orchid/60"
            />
          </motion.div>

<span
  className="
    font-pogonia
    text-[12px]
    uppercase
    tracking-[0.09em]
    text-nocturne-orchid/85
  "
>
  Still a work in progress
</span>
        </motion.div>

        {/* ==================================================== */}
        {/* BOTTOM SCROLL PROGRESS                                */}
        {/* ==================================================== */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            bottom-[5%]
            left-[6%]
            right-[6%]
            z-40
            h-px
            bg-nocturne-orchid/15
          "
        >
          <motion.div
            style={{
              scaleX: progress,
              transformOrigin: 'left',
            }}
            className="h-full w-full bg-nocturne-orchid/65"
          />
        </div>

      </div>
    </section>
  );
}
