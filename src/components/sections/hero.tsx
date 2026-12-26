
'use client';

import {
  useEffect,
  useRef,
  useState,
} from 'react';

import Image from 'next/image';
import dynamic from 'next/dynamic';
import Link from 'next/link';


import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

import { LivingEditorial } from '@/components/sections/hero/living-editorial';
import { ProfessionTypography } from '@/components/sections/hero/profession-typography';
import { HumanReveal } from '@/components/sections/hero/human-reveal';
import { AetherHeroEnvironment } from '@/components/sections/hero/aether-hero-environment';
import { HeroScrollTheatre } from '@/components/sections/hero/hero-scroll-theatre';
import { Container } from '@/components/ui/container';
import { siteConfig } from '@/data/site';

import {
  HeroScrollIntroStory,
  HeroScrollTarotShowcase,
} from '@/components/sections/hero/hero-scroll-portrait-story';

import {
  HeroAlloyDescent,
} from '@/components/sections/hero/hero-alloy-descent';

const ContinuousHeroStage = dynamic(
  () => import('@/components/sections/intro/ContinuousHeroStage'),
  {
    ssr: false,
    loading: () => (
      <div className="absolute inset-0 z-[40] bg-[#211916]" />
    ),
  },
);

type ArchitectureLayer =
  | 'interface'
  | 'backend'
  | 'systems'
  | null;

type HeroAction =
  | 'work'
  | 'resume'
  | 'github'
  | null;


export function Hero({
  continuous = false,
}: {
  continuous?: boolean;
} = {}) {
  const reduceMotion = useReducedMotion();

  // ============================================================
  // HERO REFERENCES
  // ============================================================

  // The outer section provides the scroll distance.
const heroRef = useRef<HTMLElement>(null);

/* ============================================================
   ORIGINAL HERO TIMELINE

   Preserves the approved 480svh animation geometry.

   The physical Hero section will be extended separately
   to accommodate the mechanical About entrance.
   ============================================================ */

const heroTimelineRef = useRef<HTMLDivElement>(null);
const preludeRef = useRef<HTMLDivElement>(null);

  // The inner stage remains visible while the Hero is pinned.
  // This is also what the signature/glasses observe.
  const heroStageRef = useRef<HTMLDivElement>(null);

  const alloyPortraitRef =
  useRef<HTMLDivElement>(null);



/* ============================================================
   DESKTOP MODE — STABLE INITIAL RENDER

   Desktop is the initial rendering mode.
   The media-query effect corrects this on smaller screens.

   This prevents the desktop Hero from initially
   rendering its mobile fallback before switching
   to the full scroll-driven story.
   ============================================================ */

const [isDesktop, setIsDesktop] = useState(true);


  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)');

    const updateDesktop = () => {
      setIsDesktop(media.matches);
    };

    updateDesktop();

    media.addEventListener('change', updateDesktop);

    return () => {
      media.removeEventListener('change', updateDesktop);
    };
  }, []);

  // ============================================================
  // CINEMATIC MODE
  // ============================================================

  // Never activate the previous dark editorial theatre.
  // Preserve the approved Hero background and artwork.

  const cinematicMotion = false;

  // Desktop gets the cinematic scroll narrative.
  // Mobile and reduced-motion settings retain natural scrolling.

  const scrollStory = isDesktop && !Boolean(reduceMotion);
  const continuousMode = scrollStory && continuous;

  const { scrollYProgress: preludeProgress } = useScroll({
    target: preludeRef,
    offset: ['start start', 'end end'],
  });


const { scrollYProgress } = useScroll({
  target: heroTimelineRef,
  offset: ['start start', 'end end'],
});

/* ============================================================
   SHARED HERO STORY PROGRESS

   One spring controls the introduction,
   tarot showcase and portrait choreography.
   ============================================================ */

const storyProgress = useSpring(scrollYProgress, {
  stiffness: 180,
  damping: 36,
  mass: 0.3,
});

  // ============================================================
  // ORIGINAL SIGNATURE TRANSFORMS
  // ============================================================

  const signatureX = useTransform(
    scrollYProgress,
    [0, 0.18, 0.52, 0.72],
    [0, 0, -85, -140],
  );

  const signatureY = useTransform(
    scrollYProgress,
    [0, 0.18, 0.52, 0.72],
    [0, 0, -42, -75],
  );

  const signatureScale = useTransform(
    scrollYProgress,
    [0, 0.2, 0.65],
    [1, 1, 0.78],
  );

  const signatureOpacity = useTransform(
    scrollYProgress,
    [0, 0.3, 0.62, 0.75],
    [1, 1, 0.55, 0],
  );

  // ============================================================
  // ORIGINAL PROFESSION TRANSFORMS
  // ============================================================

  const professionScale = useTransform(
    scrollYProgress,
    [0, 0.18, 0.43, 0.68],
    [1, 1, 1.18, 1.34],
  );

  const professionY = useTransform(
    scrollYProgress,
    [0, 0.2, 0.5, 0.7],
    [0, 0, -32, -80],
  );

  const professionOpacity = useTransform(
    scrollYProgress,
    [0, 0.35, 0.55, 0.72],
    [1, 1, 0.8, 0],
  );

  // ============================================================
  // ORIGINAL PORTRAIT TRANSFORMS
  // ============================================================

  const portraitScale = useTransform(
    scrollYProgress,
    [0, 0.2, 0.48, 0.7],
    [1, 1, 1.16, 1.24],
  );

  const portraitX = useTransform(
    scrollYProgress,
    [0, 0.2, 0.48, 0.7],
    [0, 0, -65, -105],
  );

  const portraitOpacity = useTransform(
    scrollYProgress,
    [0, 0.43, 0.62, 0.75],
    [1, 1, 0.7, 0],
  );

  const introOpacity = useTransform(
    scrollYProgress,
    [0, 0.2, 0.48],
    [1, 1, 0],
  );

  // ============================================================
  // SIGNATURE + GLASSES VISIBILITY
  // ============================================================

  // Observe the actual viewport-sized stage, NOT the
  // much taller scroll-distance section.
  //
  // This prevents the signature-writing animation from
  // remaining permanently hidden in the tall Hero.

  const heroVisible = useInView(heroStageRef, {
    amount: 'some',
    once: false,
  });

  const [activeLayer, setActiveLayer] =
    useState<ArchitectureLayer>(null);

  const [signalPointer, setSignalPointer] =
    useState({
      x: 50,
      y: 50,
      active: false,
    });
const [humanPreview, setHumanPreview] = useState(false);
const [humanLocked, setHumanLocked] = useState(false);

const humanVisible = humanPreview || humanLocked;

useEffect(() => {
  const handleEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      setHumanLocked(false);
      setHumanPreview(false);
    }
  };

  window.addEventListener('keydown', handleEscape);

  return () => {
    window.removeEventListener('keydown', handleEscape);
  };
}, []);

  const [activeAction, setActiveAction] =
  useState<HeroAction>(null);

const professionDriftX =
  reduceMotion || !signalPointer.active
    ? 0
    : ((signalPointer.x - 50) / 50) * 5;

const professionDriftY =
  reduceMotion || !signalPointer.active
    ? 0
    : ((signalPointer.y - 50) / 50) * 2;


  return (
    <section
      ref={heroRef}
      data-continuous-hero={continuousMode ? 'true' : undefined}
      style={{
        height: continuousMode ? '1580svh' : undefined,
      }}
      className={
        scrollStory
          ? `
              relative
              isolate
              min-h-screen
              bg-nocturne-ivory
              text-nocturne-midnight
              lg:h-[620svh]
            `
          : `
              relative
              min-h-screen
              overflow-clip
              bg-nocturne-ivory
              text-nocturne-midnight
            `
      }
      onPointerMove={(event) => {
        if (reduceMotion) return;

        const bounds =
          event.currentTarget.getBoundingClientRect();

        setSignalPointer({
          x:
            ((event.clientX - bounds.left) /
              bounds.width) *
            100,

          y:
            ((event.clientY - bounds.top) /
              bounds.height) *
            100,

          active: true,
        });
      }}
      onPointerLeave={() => {
        setSignalPointer((current) => ({
          ...current,
          active: false,
        }));
      }}
    >

      {/* ============================================================
    ORIGINAL HERO TIMELINE GEOMETRY

    Existing Hero animations and header handoff continue
    measuring the original 480svh narrative.

    The additional 140svh belongs to the mechanical
    Hero → About transition.
    ============================================================ */}

<div
  ref={preludeRef}
  aria-hidden="true"
  className="pointer-events-none invisible absolute inset-x-0 top-0"
  style={{ height: continuousMode ? '1060svh' : '1px' }}
/>

<div
  ref={heroTimelineRef}
  style={{ top: continuousMode ? '960svh' : 0 }}
  data-portfolio-hero
  aria-hidden="true"
  className={`
    pointer-events-none
    invisible
    absolute
    inset-x-0
    top-0
    ${
      scrollStory
        ? 'h-[480svh]'
        : 'h-full'
    }
  `}
/>
      {/* ======================================================== */}
      {/* CINEMATIC HERO — EXPLICITLY PINNED SCROLL STAGE            */}
      {/* ======================================================== */}
<div
  ref={heroStageRef}
  className={
    scrollStory
      ? `
          sticky
          top-0
          z-[1]
          h-svh
          min-h-0
          w-full
          overflow-hidden
          py-20
        `
      : `
          relative
          min-h-screen
          overflow-hidden
          py-20
          sm:py-24
          lg:py-20
        `
  }
>
        {/* ====================================================== */}
        {/* ORIGINAL HERO BACKGROUND CONTINUES BELOW               */}
        {/* ====================================================== */}


<div
  aria-hidden="true"
  className={`
    pointer-events-none
    absolute inset-0 z-0

    ${
      scrollStory
        ? 'hero-alloy-environment--desktop'
        : ''
    }
  `}
>

{/* -------------------------------------------------------------- */}
{/* LIVING NOCTURNE — CINEMATIC EDITORIAL ATMOSPHERE                */}
{/* -------------------------------------------------------------- */}


<AetherHeroEnvironment
  progress={scrollYProgress}
  pointer={signalPointer}
  cinematic={scrollStory}
  reducedMotion={Boolean(reduceMotion)}
/>
  </div>

{/* ================================================================ */}
{/* SCROLL-DRIVEN EDITORIAL THEATRE                                  */}
{/* ================================================================ */}

{cinematicMotion && (
  <HeroScrollTheatre progress={scrollYProgress} />
)}



{/* ============================================================
    AETHER & ALLOY — THREE PHYSICAL METAL SURFACES
    ============================================================ */}

{scrollStory && (
  <HeroAlloyDescent
    progress={storyProgress}
    stageRef={heroStageRef}
    portraitRef={alloyPortraitRef}
    hidePortraits={continuousMode}
  />
)}

{continuousMode && (
  <h1 className="sr-only">
    Naily Ashvitha — Software Engineer
  </h1>
)}

{/* ================================================================ */}
{/* CONTENT                                                          */}
{/* ================================================================ */}

<Container className="relative z-10 w-full">

{/* ============================================================ */}
{/* PROFESSION — IDENTITY RECONSTRUCTION                          */}
{/* ============================================================ */}


{/* ============================================================ */}
{/* HERO PROFESSION — ORIGINAL ANIMATED TYPOGRAPHY                */}
{/* ============================================================ */}


{!continuousMode && (
<ProfessionTypography
  visible={heroVisible}
  reduceMotion={Boolean(reduceMotion)}
  driftX={professionDriftX}
  driftY={professionDriftY}
  progress={scrollYProgress}
  onHumanPreviewChange={setHumanPreview}
  onHumanToggle={() => {
    setHumanLocked((current) => !current);
  }}
  humanLocked={humanLocked}
/>
)}


{/* ============================================================ */}
{/* LEFT-SIDE TAROT SHOWCASE — SHARED SCROLL TIMELINE             */}
{/* ============================================================ */}

{scrollStory && !continuousMode && (
    <HeroScrollTarotShowcase
        progress={storyProgress}
    />
)}

{continuousMode && (
    <div className="sr-only">
        <section aria-label="Engineering interests">
            <h2>Software &amp; Systems</h2>

            <p>
                Full-stack Development,
                Software Architecture,
                AI &amp; ML.
            </p>
        </section>

        <section aria-label="Creative interests">
            <h2>Design &amp; Interaction</h2>

            <p>
                Digital Experiences,
                Creative Development,
                Interface Design.
            </p>
        </section>
    </div>
)}

{/* ============================================================ */}
{/* END TAROT SHOWCASE                                           */}
{/* ============================================================ */}


  <div className="relative z-[2] grid items-center gap-10 lg:grid-cols-[minmax(0,1.12fr)_minmax(360px,0.88fr)] lg:gap-10 xl:gap-16">
    {/* ============================================================ */}
    {/* LEFT — IDENTITY                                              */}
    {/* ============================================================ */}

    <div className="relative">
      {/* small system marker */}

      {/* ======================================================== */}
      {/* SIGNATURE / PEEK EASTER EGG                              */}
      {/* ======================================================== */}


<motion.div
  style={{
    x: cinematicMotion ? signatureX : 0,
    y: cinematicMotion ? signatureY : 0,
    scale: cinematicMotion ? signatureScale : 1,
    opacity: cinematicMotion ? signatureOpacity : 1,
    transformOrigin: '25% 35%',
  }}
>

<motion.div
  initial={
    reduceMotion
      ? false
      : {
          opacity: 0,
          y: 12,
        }
  }
  animate={{
    opacity: 1,
    y: 0,
  }}
  transition={{
    delay: reduceMotion ? 0 : 0.12,
    duration: reduceMotion ? 0 : 0.9,
    ease: [0.22, 1, 0.36, 1],
  }}
        className="relative -ml-3 mt-5 h-[300px] w-[108%] overflow-visible sm:-ml-6 sm:h-[350px] sm:w-[116%] lg:-ml-14 lg:mt-6 lg:h-[400px] lg:w-[128%] lg:-translate-x-14 lg:-translate-y-12"
      >
{/* Signature — writes first */}
<motion.div
  data-hero-signature-source
  aria-label="Naily Ashvitha"
  role="img"
  className="pointer-events-none absolute inset-0 z-20"
>
  <motion.div
    className="absolute inset-0"
    initial={reduceMotion ? false : { clipPath: 'inset(0 100% 0 0)' }}
    animate={{
      clipPath:
        reduceMotion || heroVisible
          ? 'inset(0 0% 0 0)'
          : 'inset(0 100% 0 0)',
    }}
    transition={{
      duration: reduceMotion ? 0 : 4.8,
      delay: reduceMotion ? 0 : 0.35,
      ease: [0.45, 0, 0.2, 1],
    }}
  >
    <Image
      src="/images/naily-signature-ink-v2.png"
      alt=""
      fill
      priority
      sizes="(max-width: 768px) 90vw, 1000px"
      className="object-contain object-left"
    />
  </motion.div>

{/* Glasses — arrive after writing finishes */}
<motion.div
  data-hero-glasses-layer
  className="absolute inset-0"
  style={{ transformOrigin: '19% 45%' }}
    initial={
      reduceMotion
        ? false
        : {
            opacity: 0,
            y: -65,
            rotate: -9,
          }
    }
    animate={
      reduceMotion || heroVisible
        ? {
            opacity: 1,
            y: 0,
            rotate: 0,
          }
        : {
            opacity: 0,
            y: -65,
            rotate: -9,
          }
    }
    transition={{
      delay: reduceMotion ? 0 : 5.25,
      duration: reduceMotion ? 0 : 1.4,
      ease: [0.22, 1, 0.36, 1],
    }}
  >

{/* Glasses positioning — aligned toward the tail of "y" */}
<div
  data-hero-glasses-source
  className="absolute inset-0"
  style={{
    transform: 'translate(8%, 23%)',
  }}
>
  <Image
    src="/images/naily-signature-glasses-v2.png"
    alt=""
    fill
    priority
    sizes="(max-width: 768px) 90vw, 1000px"
    className="object-contain object-left"
  />
</div>

 </motion.div>
</motion.div>
      </motion.div>
</motion.div>



{/* ============================================================ */}
{/* FOUR-STATE SCROLL INTRODUCTION — LEFT COLUMN                  */}
{/* ============================================================ */}

<motion.div
  className="relative lg:translate-y-44"
  style={{
    opacity: cinematicMotion ? introOpacity : 1,
  }}
>
  {scrollStory ? (
    /* ======================================================== */
    /* DESKTOP — FOUR SCROLL-CONTROLLED PHRASES                  */
    /* ======================================================== */

    <div className="relative mt-3 w-full max-w-[42rem]">
<HeroScrollIntroStory
  progress={storyProgress}
  showGreeting={!continuousMode}
/>
    </div>
  ) : (
    /* ======================================================== */
    /* ORIGINAL INTRODUCTION — MOBILE / REDUCED MOTION          */
    /* ======================================================== */

    <motion.div
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: 16,
            }
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        delay: 0.27,
        duration: reduceMotion ? 0 : 0.65,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="relative mt-3 max-w-[42rem]"
    >
      <p
        className="
          font-pogonia
          text-[clamp(1.45rem,2vw,1.9rem)]
          leading-[1.3]
          tracking-[-0.035em]
          text-nocturne-midnight
        "
      >
        Still here?{' '}
        <span className="font-belyga text-nocturne-orchid">
          The good stuff is below.
        </span>
      </p>

      <p
        className="
          mt-2
          max-w-[580px]
          font-pogonia
          text-[clamp(14px,1.1vw,17px)]
          leading-[1.55]
          text-nocturne-midnight/70
        "
      >
        Go on, scroll a little. I didn&apos;t build
        all this for you to stop at hello.
      </p>
    </motion.div>
  )}
</motion.div>


{/* Preserve the Hero's original vertical composition.

    This space can later become a scroll transition cue. */}
<div
  aria-hidden="true"
  className="mt-40 h-[48px]"
/>

{/* CLOSE LEFT IDENTITY COLUMN */}
</div>


{/* ============================================================ */}
{/* RIGHT — ORIGINAL HERO + SCROLL-DRIVEN PORTRAIT STORY           */}
{/* ============================================================ */}

<motion.div
initial={
  reduceMotion || scrollStory
    ? false
    : {
        opacity: 0,
        x: 20,
      }
}
  animate={{
    opacity: 1,
    x: 0,
  }}
  transition={{
    delay: 0.3,
    duration: reduceMotion ? 0 : 0.9,
    ease: [0.22, 1, 0.36, 1],
  }}
  className="
    relative
    mx-auto
    w-full
    max-w-[620px]
    min-h-[480px]
    sm:min-h-[540px]
    lg:h-[560px]
    lg:min-h-0
    lg:-mr-10
    lg:ml-auto
    lg:translate-y-28
    xl:-mr-16
  "
>
  <motion.div
    className="
      relative
      h-full
      min-h-[480px]
      sm:min-h-[540px]
      lg:min-h-0
    "
    style={{
      scale: cinematicMotion ? portraitScale : 1,
      x: cinematicMotion ? portraitX : 0,
      opacity: cinematicMotion ? portraitOpacity : 1,
      transformOrigin: '60% 70%',
    }}
  >
    {/* ======================================================== */}
    {/* DESKTOP — COMPLETE SCROLL-DRIVEN HERO STORY                */}
    {/* ======================================================== */}

{scrollStory ? (
  <div
    ref={alloyPortraitRef}
    aria-hidden="true"
    className="
      pointer-events-none
      absolute
      origin-bottom

      bottom-[8%]
      right-[-7%]
      h-[96%]
      w-[96%]

      sm:bottom-[11%]
      sm:right-[-9%]
      sm:h-[105%]
      sm:w-[100%]

      lg:bottom-[18%]
      lg:right-[-16%]
      lg:h-[112%]
      lg:w-[108%]

      xl:bottom-[19%]
      xl:right-[-16%]
    "
  />
) : (
      <>
        {/* ==================================================== */}
        {/* ORIGINAL PORTRAIT ATMOSPHERE                          */}
        {/* MOBILE AND REDUCED MOTION FALLBACK                   */}
        {/* ==================================================== */}

        {humanVisible && (
          <motion.div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              inset-0
              z-0
              overflow-visible
            "
            initial={
              reduceMotion
                ? false
                : { opacity: 0 }
            }
            animate={{
              opacity: 1,
            }}
            transition={{
              duration: reduceMotion ? 0 : 1.1,
              ease: 'easeOut',
            }}
          >
            {/* Lavender depth */}

            <div
              className="
                absolute
                left-[8%]
                top-[11%]
                h-[78%]
                w-[86%]
                rounded-full
              "
              style={{
                background:
                  'radial-gradient(ellipse, rgba(172,105,68,0.16) 0%, rgba(235,225,211,0.13) 38%, transparent 75%)',
                filter: 'blur(43px)',
              }}
            />

            {/* Pearl illumination */}

            <div
              className="
                absolute
                left-[23%]
                top-[2%]
                h-[48%]
                w-[58%]
                rounded-full
              "
              style={{
                background:
                  'radial-gradient(ellipse, rgba(255,244,248,0.32) 0%, transparent 72%)',
                filter: 'blur(30px)',
              }}
            />

            {/* Rose depth */}

            <div
              className="
                absolute
                bottom-[2%]
                left-[19%]
                h-[42%]
                w-[68%]
                rounded-full
              "
              style={{
                background:
                  'radial-gradient(ellipse, rgba(88,38,48,0.08), transparent 72%)',
                filter: 'blur(36px)',
              }}
            />
          </motion.div>
        )}

        {/* ==================================================== */}
        {/* ORIGINAL HOVER-BASED PORTRAIT EXPERIENCE              */}
        {/* ==================================================== */}

        <AnimatePresence
          mode="sync"
          initial={false}
        >
          {humanVisible ? (
            <motion.div
              key="human"
              initial={
                reduceMotion
                  ? false
                  : {
                      opacity: 0,
                      y: 20,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                y: -12,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.6,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="
                absolute
                inset-0
                z-20
                w-full
                lg:-ml-6
                lg:w-[calc(100%+1.5rem)]
                xl:-ml-8
                xl:w-[calc(100%+2rem)]
              "
            >
              <HumanReveal
                reduceMotion={Boolean(reduceMotion)}
              />
            </motion.div>
          ) : (
            <motion.div
              key="architecture"
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0 }
              }
              animate={{
                opacity: 1,
              }}
              exit={{
                opacity: 0,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.25,
              }}
              className="
                absolute
                inset-0
                w-full
              "
            >
              <LivingEditorial
                activeLayer={activeLayer}
                reduceMotion={Boolean(reduceMotion)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </>
    )}
  </motion.div>
</motion.div>

{/* ============================================================ */}
{/* CLOSE HERO CONTENT GRID                                      */}
{/* ============================================================ */}

</div>

{/* ============================================================ */}
{/* CLOSE CONTAINER                                              */}
{/* ============================================================ */}

</Container>

{continuousMode && (
  <ContinuousHeroStage
    progress={preludeProgress}
    storyProgress={storyProgress}
    rawStoryProgress={scrollYProgress}
    stageRef={heroStageRef}
  />
)}

{/* ============================================================ */}
{/* CLOSE STICKY HERO STAGE                                      */}
{/* ============================================================ */}

</div>

{/* ============================================================ */}
{/* CLOSE HERO SECTION                                           */}
{/* ============================================================ */}

</section>
  );
}
