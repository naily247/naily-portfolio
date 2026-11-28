
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import Image from 'next/image';
import Link from 'next/link';

import {
  ArrowDown,
  ArrowUpRight,
} from 'lucide-react';

import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';

import { LivingEditorial } from '@/components/sections/hero/living-editorial';
import { ProfessionTypography } from '@/components/sections/hero/profession-typography';
import { HumanReveal } from '@/components/sections/hero/human-reveal';
import { HeroScrollTheatre } from '@/components/sections/hero/hero-scroll-theatre';
import { Container } from '@/components/ui/container';
import { siteConfig } from '@/data/site';

import {
  HeroScrollIntroStory,
  HeroScrollPortraitStory,
  HeroScrollTarotShowcase,
} from '@/components/sections/hero/hero-scroll-portrait-story';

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


export function Hero() {
  const reduceMotion = useReducedMotion();

  // ============================================================
  // HERO REFERENCES
  // ============================================================

  // The outer section provides the scroll distance.
  const heroRef = useRef<HTMLElement>(null);

  // The inner stage remains visible while the Hero is pinned.
  // This is also what the signature/glasses observe.
  const heroStageRef = useRef<HTMLDivElement>(null);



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

  // ============================================================
  // EXPLICIT HERO PINNING
  // ============================================================

  type PinPhase = 'before' | 'pinned' | 'after';

  const [pinPhase, setPinPhase] = useState<PinPhase>('before');

  useEffect(() => {
    if (!scrollStory) {
      setPinPhase('before');
      return;
    }

    let frame = 0;

    const updatePin = () => {
      const section = heroRef.current;

      if (!section) return;

      const rect = section.getBoundingClientRect();
      const viewportHeight = window.innerHeight;

      let nextPhase: PinPhase = 'before';

      // BEFORE:
      // Hero has not yet reached the top of the viewport.

      if (rect.top > 0) {
        nextPhase = 'before';
      }

      // PINNED:
      // Hero has reached the top, but its end has not
      // yet reached the bottom of the viewport.

      else if (rect.bottom > viewportHeight) {
        nextPhase = 'pinned';
      }

      // AFTER:
      // The Hero's scroll sequence has finished.
      // Position its stage at the bottom of the section
      // so that About can continue naturally.

      else {
        nextPhase = 'after';
      }

      setPinPhase((current) =>
        current === nextPhase ? current : nextPhase,
      );
    };

    const onScroll = () => {
      if (frame) return;

      frame = window.requestAnimationFrame(() => {
        frame = 0;
        updatePin();
      });
    };

    // Handle the initial page position and refreshed pages.
    updatePin();

    window.addEventListener('scroll', onScroll, {
      passive: true,
    });

    window.addEventListener('resize', onScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);

      if (frame) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, [scrollStory]);

  // ============================================================
  // NEXT: EXISTING SINGLE SCROLL CONTROLLER
  // ============================================================


  // 0 = initial Hero
  // 1 = end of the pinned Hero sequence
  //
  // Future greetings, portrait transitions and cards will
  // all use this exact MotionValue.

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end end'],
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



const [professionSignal, setProfessionSignal] = useState(false);

const igniteProfessionSignal = useCallback(() => {
  if (reduceMotion) return;

  setProfessionSignal(true);
}, [reduceMotion]);

useEffect(() => {
  if (!professionSignal) return;

  const timer = window.setTimeout(() => {
    setProfessionSignal(false);
  }, 1100);

  return () => window.clearTimeout(timer);
}, [professionSignal]);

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
      data-portfolio-hero
      className={
        scrollStory
          ? `
              relative
              isolate
              min-h-screen
              bg-nocturne-ivory
              text-nocturne-midnight
              lg:h-[480svh]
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
      {/* ======================================================== */}
      {/* CINEMATIC HERO — EXPLICITLY PINNED SCROLL STAGE            */}
      {/* ======================================================== */}

      <div
        ref={heroStageRef}
        className={
          scrollStory
            ? `
                h-svh
                min-h-0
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
        style={
          scrollStory
            ? pinPhase === 'pinned'
              ? {
                  position: 'fixed',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100svh',
                  zIndex: 1,
                }
              : pinPhase === 'after'
                ? {
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    width: '100%',
                    height: '100svh',
                  }
                : {
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100svh',
                  }
            : undefined
        }
      >
        {/* ====================================================== */}
        {/* ORIGINAL HERO BACKGROUND CONTINUES BELOW               */}
        {/* ====================================================== */}


    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
    >

{/* -------------------------------------------------------------- */}
{/* LIVING NOCTURNE — CINEMATIC EDITORIAL ATMOSPHERE                */}
{/* -------------------------------------------------------------- */}

{/* Rich blush, lavender, and restrained plum depth */}
<div
  className="absolute inset-0"
  style={{
    background: `
      radial-gradient(
        ellipse 72% 66% at 86% 27%,
        rgba(164, 139, 200, 0.34) 0%,
        rgba(164, 139, 200, 0.10) 48%,
        transparent 78%
      ),
      radial-gradient(
        ellipse 57% 65% at 12% 78%,
        rgba(166, 76, 97, 0.11) 0%,
        transparent 77%
      ),
      linear-gradient(
        116deg,
        #F2DEE3 0%,
        #EBDCEB 43%,
        #DED1E8 74%,
        #D9CAE5 100%
      )
    `,
  }}
/>

{/* Slow-moving orchid atmosphere */}
<motion.div
  className="
    absolute
    -right-[18%]
    -top-[23%]
    h-[90%]
    w-[82%]
    rounded-full
    will-change-transform
  "
  style={{
    background:
      'radial-gradient(ellipse, rgba(139,105,188,0.24) 0%, rgba(172,148,207,0.12) 35%, transparent 72%)',
    filter: 'blur(76px)',
  }}
  animate={
    reduceMotion
      ? undefined
      : {
          x: [0, -38, 12, 0],
          y: [0, 22, -17, 0],
          scale: [1, 1.09, 0.97, 1],
        }
  }
  transition={{
    duration: 24,
    repeat: Infinity,
    ease: 'easeInOut',
  }}
/>

{/* Soft rose diffusion */}
<motion.div
  className="
    absolute
    -bottom-[34%]
    -left-[20%]
    h-[90%]
    w-[85%]
    rounded-full
    will-change-transform
  "
  style={{
    background:
      'radial-gradient(ellipse, rgba(169,91,118,0.16) 0%, rgba(196,133,153,0.08) 42%, transparent 74%)',
    filter: 'blur(86px)',
  }}
  animate={
    reduceMotion
      ? undefined
      : {
          x: [0, 32, -16, 0],
          y: [0, -18, 12, 0],
          scale: [1, 1.06, 0.98, 1],
        }
  }
  transition={{
    duration: 29,
    repeat: Infinity,
    ease: 'easeInOut',
  }}
/>

{/* Gentle pearl illumination */}
<div
  className="absolute inset-0"
  style={{
    background:
      'radial-gradient(ellipse 48% 48% at 41% 9%, rgba(255,250,252,0.40), transparent 78%)',
  }}
/>

{/* Very subtle editorial vignette */}
<div
  className="absolute inset-0"
  style={{
    background:
      'radial-gradient(ellipse 85% 90% at 51% 45%, transparent 50%, rgba(80,49,105,0.075) 100%)',
  }}
/>


      {/* -------------------------------------------------------------- */}
      {/* POINTER ENERGY                                                 */}
      {/* -------------------------------------------------------------- */}

      <motion.div
        animate={{
          opacity:
            signalPointer.active && !reduceMotion
              ? 1
              : 0,
        }}
        transition={{
          opacity: {
            duration: reduceMotion ? 0 : 0.45,
            ease: "easeOut",
          },
        }}
        className="
          absolute
          h-[25rem] w-[25rem]
          -translate-x-1/2
          -translate-y-1/2
          rounded-full
        "

style={{
  left: `${signalPointer.x}%`,
  top: `${signalPointer.y}%`,
  background:
    'radial-gradient(circle, rgba(155,111,211,0.18) 0%, rgba(139,98,190,0.095) 30%, rgba(166,76,97,0.035) 53%, transparent 74%)',
  filter: 'blur(38px)',
}}

      />



  {/* -------------------------------------------------------------- */}
  {/* GLOBAL SIGNAL ROUTE                                             */}
  {/* -------------------------------------------------------------- */}

  <svg
    viewBox="0 0 1440 760"
    preserveAspectRatio="none"
    className="absolute inset-0 hidden h-full w-full lg:block"
  >
    <defs>


<linearGradient
  id="hero-global-route"
  x1="0%"
  y1="0%"
  x2="100%"
  y2="100%"
>
  <stop
    offset="0%"
    stopColor="#5A3B8C"
    stopOpacity="0"
  />

  <stop
    offset="34%"
    stopColor="#5A3B8C"
    stopOpacity="0.12"
  />

  <stop
    offset="68%"
    stopColor="#854F6C"
    stopOpacity="0.22"
  />

  <stop
    offset="100%"
    stopColor="#5A3B8C"
    stopOpacity="0"
  />
</linearGradient>

<linearGradient
  id="hero-global-pulse"
  x1="0%"
  y1="0%"
  x2="100%"
  y2="0%"
>
  <stop
    offset="0%"
    stopColor="#5A3B8C"
    stopOpacity="0"
  />

  <stop
    offset="42%"
    stopColor="#5A3B8C"
    stopOpacity="0.42"
  />

  <stop
    offset="56%"
    stopColor="#9D71E8"
    stopOpacity="0.85"
  />

  <stop
    offset="70%"
    stopColor="#5A3B8C"
    stopOpacity="0.42"
  />

  <stop
    offset="100%"
    stopColor="#5A3B8C"
    stopOpacity="0"
  />
</linearGradient>



      <filter
        id="hero-global-glow"
        x="-50%"
        y="-50%"
        width="200%"
        height="200%"
      >
        <feGaussianBlur
          stdDeviation="2"
          result="blur"
        />

        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    {/* quiet line entering the spatial system */}

    {/* Upper identity-to-system connection */}
    <motion.path
      d="M 570 280 C 690 265, 760 220, 870 235 C 945 245, 1010 275, 1090 250"
      fill="none"
      stroke="url(#hero-global-route)"
      strokeWidth="0.85"
      strokeLinecap="round"
      strokeDasharray="3 9"
      initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }}
animate={{
  pathLength: 1,
  opacity: professionSignal
    ? 0.95
    : activeLayer !== null
      ? 0.65
      : 0.38,
  strokeWidth: professionSignal ? 1.8 : 0.85,
}}
      transition={{
        pathLength: {
          duration: reduceMotion ? 0 : 1.8,
          delay: reduceMotion ? 0 : 0.7,
          ease: [0.22, 1, 0.36, 1],
        },
        opacity: { duration: 0.4 },
      }}
    />
    {/* Violet signal released by the completed typography */}
<motion.circle
  cx="0"
  cy="0"
  r="3"
  fill="#c5adff"
  style={{
    offsetPath:
      'path("M 570 280 C 690 265, 760 220, 870 235 C 945 245, 1010 275, 1090 250")',
    offsetRotate: '0deg',
    filter: 'drop-shadow(0 0 6px rgba(143,102,255,0.95))',
  }}
  initial={false}
  animate={{
    offsetDistance: professionSignal ? '100%' : '0%',
    opacity: professionSignal && !reduceMotion ? [0, 1, 1, 0] : 0,
  }}
  transition={{
    duration: 1.05,
    ease: 'easeInOut',
  }}
/>

    <motion.circle
      cx="870"
      cy="235"
      r="2.5"
      fill="#7c6cf2"
      animate={{
        opacity: reduceMotion ? 0.3 : [0.15, 0.5, 0.15],
        scale: reduceMotion ? 1 : [1, 1.3, 1],
      }}
      transition={{
        duration: 3.6,
        repeat: reduceMotion ? 0 : Infinity,
        ease: 'easeInOut',
      }}
      style={{ transformOrigin: '870px 235px' }}
    />

    <motion.path
      d="
        M80 570
        C285 540 390 470 560 485
        C700 498 775 565 900 545
        C1010 528 1090 465 1170 420
      "
      fill="none"
      stroke="url(#hero-global-route)"
      strokeLinecap="round"
      animate={{
        strokeWidth:
          signalPointer.active &&
          !reduceMotion
            ? 1.35
            : 0.9,
        opacity:
          activeLayer !== null
            ? 0.95
            : 0.58,
      }}
      transition={{
        duration: 0.45,
        ease: 'easeOut',
      }}
    />

    {!reduceMotion && (
      <motion.path
        d="
          M80 570
          C285 540 390 470 560 485
          C700 498 775 565 900 545
          C1010 528 1090 465 1170 420
        "
        fill="none"
        stroke="url(#hero-global-pulse)"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeDasharray="42 520"
        filter="url(#hero-global-glow)"
        animate={{
          strokeDashoffset: [
            560,
            -560,
          ],
        }}
        transition={{
          duration:
            activeLayer !== null
              ? 4.8
              : 7.2,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
    )}


    {/* hand-off node into the portrait system */}

    {/* soft receiver bloom */}

<motion.circle
  cx="1170"
  cy="420"
  r="16"
  fill="#7c6cf2"
  filter="url(#hero-global-glow)"
  animate={
    reduceMotion
      ? {
          opacity: 0.05,
          scale: 1,
        }
      : {
          opacity:
            activeLayer !== null
              ? [0.03, 0.13, 0.03]
              : [0.015, 0.07, 0.015],

          scale:
            activeLayer !== null
              ? [0.82, 1.2, 0.82]
              : [0.9, 1.08, 0.9],
        }
  }
  transition={{
    duration:
      activeLayer !== null
        ? 2.4
        : 4.2,
    repeat: Infinity,
    ease: 'easeInOut',
  }}
  style={{
    transformOrigin: '1170px 420px',
  }}
/>

{/* receiver ripple */}

<motion.circle
  cx="1170"
  cy="420"
  r="7"
  fill="none"
  stroke="#7c6cf2"
  strokeWidth="1"
  animate={
    reduceMotion
      ? {
          opacity: 0.12,
          scale: 1,
        }
      : {
          opacity:
            activeLayer !== null
              ? [0, 0.32, 0]
              : [0, 0.16, 0],

          scale:
            activeLayer !== null
              ? [0.65, 1.75, 2.1]
              : [0.72, 1.4, 1.7],
        }
  }
  transition={{
    duration:
      activeLayer !== null
        ? 2.4
        : 4.2,
    repeat: Infinity,
    ease: 'easeOut',
  }}
  style={{
    transformOrigin: '1170px 420px',
  }}
/>

{/* tiny inner receiver */}

<motion.circle
  cx="1170"
  cy="420"
  r="5"
  fill="none"
  stroke="#8b7cff"
  strokeWidth="0.75"
  animate={{
    opacity:
      activeLayer !== null
        ? 0.36
        : 0.16,

    scale:
      activeLayer !== null
        ? 1.08
        : 1,
  }}
  transition={{
    duration: 0.45,
    ease: 'easeOut',
  }}
  style={{
    transformOrigin: '1170px 420px',
  }}
/>

    <motion.circle
      cx="1170"
      cy="420"
      r="3"
      fill="#7c6cf2"
      animate={
        reduceMotion
          ? {
              opacity: 0.42,
            }
          : {
              opacity:
                activeLayer !== null
                  ? [0.35, 0.95, 0.35]
                  : [0.18, 0.45, 0.18],
              scale:
                activeLayer !== null
                  ? [1, 1.35, 1]
                  : [1, 1.15, 1],
            }
      }
      transition={{
        duration: 2.4,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      style={{
        transformOrigin:
          '1170px 420px',
      }}
    />

  </svg>
  </div>

{/* ================================================================ */}
{/* SCROLL-DRIVEN EDITORIAL THEATRE                                  */}
{/* ================================================================ */}

{cinematicMotion && (
  <HeroScrollTheatre progress={scrollYProgress} />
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


<ProfessionTypography
  visible={heroVisible}
  reduceMotion={Boolean(reduceMotion)}
  driftX={professionDriftX}
  driftY={professionDriftY}
  progress={scrollYProgress}
  onIgnite={igniteProfessionSignal}
  onHumanPreviewChange={setHumanPreview}
  onHumanToggle={() => {
    setHumanLocked((current) => !current);
  }}
  humanLocked={humanLocked}
/>


{/* ============================================================ */}
{/* LEFT-SIDE TAROT SHOWCASE — SHARED SCROLL TIMELINE             */}
{/* ============================================================ */}

{scrollStory && (
  <HeroScrollTarotShowcase
    progress={scrollYProgress}
  />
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
  className="relative lg:translate-y-35"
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
        progress={scrollYProgress}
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
    reduceMotion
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
        className="
          absolute
          inset-0
          z-20
          h-full
          w-full
          overflow-visible
        "
      >
        <HeroScrollPortraitStory
          progress={scrollYProgress}
        />
      </div>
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
                  'radial-gradient(ellipse, rgba(153,111,194,0.25) 0%, rgba(184,143,198,0.13) 38%, transparent 75%)',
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
                  'radial-gradient(ellipse, rgba(171,91,127,0.11), transparent 72%)',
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
