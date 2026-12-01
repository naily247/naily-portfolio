
'use client';

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import Image from 'next/image';

import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react';

import {
  ArrowUp,
  ArrowUpRight,
  Mail,
  Sparkles,
} from 'lucide-react';

import { SiGithub } from 'react-icons/si';
import { FaLinkedinIn } from 'react-icons/fa';
import { createPortal } from 'react-dom';
import { siteConfig } from '@/data/site';

/* ============================================================
   SIGNAL VAULT — THE LIVING INVITATION

   01 — 180 original cinematic frames
   02 — Final parchment settles
   03 — Real HTML invitation emerges from the parchment
   04 — Contact stays interactive
   05 — Minimal closing footer

   No GSAP.
   No duplicate Contact chapter.
   No artificial envelope recreation.
   No wheel interception.
   ============================================================ */

const FRAME_COUNT = 180;
const FRAME_WIDTH = 1672;
const FRAME_HEIGHT = 941;

const FRAME_BASE =
  '/images/signal-vault-cinematic/frames';

const FRAME_END = 0.70;

const MAX_CACHE = 36;
const MAX_CONCURRENT = 3;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const getFrameUrl = (frame: number) =>
  `${FRAME_BASE}/frame_${String(frame).padStart(4, '0')}.webp`;

const getFrameNumber = (progress: number) =>
  clamp(
    Math.round(
      1 +
        clamp(progress / FRAME_END, 0, 1) *
          (FRAME_COUNT - 1),
    ),
    1,
    FRAME_COUNT,
  );

/* ============================================================
   CANVAS — EXISTING 180-FRAME SEQUENCE
   ============================================================ */

function FramePlayer({
  progress,
}: {
  progress: MotionValue<number>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext('2d', {
      alpha: true,
    });

    if (!context) return;

    let disposed = false;
    let raf = 0;

    let target = getFrameNumber(progress.get());
    let previous = target;
    let direction = 1;
    let activeLoads = 0;

    const loaded = new Map<number, HTMLImageElement>();
    const pending = new Set<number>();
    const failed = new Set<number>();

    /* ========================================================
       DRAW — PRESERVE SOURCE ASPECT RATIO
       ======================================================== */

    const draw = () => {
      raf = 0;
      if (disposed) return;

      const rect = canvas.getBoundingClientRect();

      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        2,
      );

      const pixelWidth = Math.round(width * dpr);
      const pixelHeight = Math.round(height * dpr);

      if (
        canvas.width !== pixelWidth ||
        canvas.height !== pixelHeight
      ) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }

      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);

      let nearest: number | undefined;

      for (const index of loaded.keys()) {
        if (
          nearest === undefined ||
          Math.abs(index - target) <
            Math.abs(nearest - target)
        ) {
          nearest = index;
        }
      }

      if (nearest === undefined) return;

      const image = loaded.get(nearest);
      if (!image) return;

      const scale = Math.min(
        width / FRAME_WIDTH,
        height / FRAME_HEIGHT,
      );

      const renderedWidth = FRAME_WIDTH * scale;
      const renderedHeight = FRAME_HEIGHT * scale;

      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';

      context.drawImage(
        image,
        (width - renderedWidth) / 2,
        (height - renderedHeight) / 2,
        renderedWidth,
        renderedHeight,
      );
    };

    const requestDraw = () => {
      if (disposed || raf) return;
      raf = requestAnimationFrame(draw);
    };

    /* ========================================================
       SMALL DECODED FRAME CACHE
       ======================================================== */

    const trimCache = () => {
      if (loaded.size <= MAX_CACHE) return;

      const indices = [...loaded.keys()].sort(
        (a, b) =>
          Math.abs(b - target) -
          Math.abs(a - target),
      );

      while (loaded.size > MAX_CACHE) {
        const remove = indices.shift();
        if (remove === undefined) break;
        loaded.delete(remove);
      }
    };

    /* ========================================================
       LOAD THE CURRENT FRAME FIRST
       ======================================================== */

    const candidates = () => {
      const result: number[] = [];

      const add = (frame: number) => {
        if (
          frame >= 1 &&
          frame <= FRAME_COUNT &&
          !result.includes(frame)
        ) {
          result.push(frame);
        }
      };

      add(target);

      if (target >= 165) add(FRAME_COUNT);
      if (target <= 10) add(1);

      for (let step = 1; step <= 12; step++) {
        add(target + step * direction);

        if (step <= 7) {
          add(target - step * direction);
        }
      }

      return result;
    };

    const pump = () => {
      if (disposed) return;

      const wanted = candidates();

      while (activeLoads < MAX_CONCURRENT) {
        const next = wanted.find(
          (frame) =>
            !loaded.has(frame) &&
            !pending.has(frame) &&
            !failed.has(frame),
        );

        if (next === undefined) break;

        pending.add(next);
        activeLoads++;

        const image = new window.Image();
        image.decoding = 'async';

        image.onload = () => {
          activeLoads--;
          pending.delete(next);

          if (disposed) return;

          loaded.set(next, image);
          trimCache();
          requestDraw();
          pump();
        };

        image.onerror = () => {
          activeLoads--;
          pending.delete(next);

          if (disposed) return;

          failed.add(next);
          console.warn(
            '[Signal Vault] Frame failed:',
            getFrameUrl(next),
          );

          pump();
        };

        image.src = getFrameUrl(next);
      }
    };

    const update = (value: number) => {
      if (disposed) return;

      const next = getFrameNumber(value);

      if (next > previous) direction = 1;
      if (next < previous) direction = -1;

      previous = next;
      target = next;

      requestDraw();
      pump();
    };

    const observer = new ResizeObserver(requestDraw);
    observer.observe(canvas);

    const unsubscribe = progress.on('change', update);

    update(progress.get());

    const initialFrame = requestAnimationFrame(() => {
      update(progress.get());
    });

    return () => {
      disposed = true;

      unsubscribe();
      observer.disconnect();

      cancelAnimationFrame(initialFrame);
      if (raf) cancelAnimationFrame(raf);

      loaded.clear();
      pending.clear();
      failed.clear();
    };
  }, [progress]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="
        pointer-events-none absolute inset-0
        h-full w-full
      "
    />
  );
}

/* ============================================================
   CONTACT LINK — REAL INTERACTIVE HTML
   ============================================================ */


/* ============================================================
   SIGNAL VAULT — LIVING DIGITAL CORRESPONDENCE

   REPLACEMENT STARTS HERE

   The original 180-frame canvas player above stays intact.

   Final state:
   - HTML emerges from frame 180
   - HTML remains on-screen at the page's end
   - Reverse scrolling retracts the HTML
   - No separate footer below the cinematic stage
   ============================================================ */

type ContactDestination = {
  index: string;
  title: string;
  subtitle: string;
  href: string;
  icon: ReactNode;
  external?: boolean;
};

/* ============================================================
   CONTACT ROUTE — INTERACTIVE SIGNAL ROW
   ============================================================ */

/* ============================================================
   DIGITAL CONTACT ROUTE
   DUSTY ROSE × BURGUNDY × TERRACOTTA

   - Editorial hover treatment
   - Active route signal
   - Accessible keyboard focus
   - No artificial cards or extra buttons
   ============================================================ */

function DigitalContactRoute({
  index,
  title,
  subtitle,
  href,
  icon,
  external = false,
  onActive,
}: ContactDestination & {
  onActive?: (title: string | null) => void;
}) {
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      onMouseEnter={() => onActive?.(title)}
      onMouseLeave={() => onActive?.(null)}
      onFocus={() => onActive?.(title)}
      onBlur={() => onActive?.(null)}
      className="
        group relative flex min-w-0
        items-center gap-4
        overflow-hidden
        border-b border-[#BC8995]/20
        px-3 py-[14px]
        outline-none
        transition-[padding,background-color,border-color]
        duration-300
        hover:pl-5
        hover:border-[#C17A60]/45
        hover:bg-[#BC8995]/[0.07]
        focus-visible:pl-5
        focus-visible:bg-[#BC8995]/[0.09]
        focus-visible:outline-2
        focus-visible:outline-offset-[-2px]
        focus-visible:outline-[#C17A60]
        motion-reduce:transition-none
      "
    >
      {/* The active route draws a single warm line */}

      <span
        aria-hidden="true"
        className="
          pointer-events-none
          absolute bottom-0 left-0
          h-px w-full
          origin-left scale-x-0
          bg-gradient-to-r
          from-[#C17A60]
          via-[#BC8995]
          to-transparent
          transition-transform duration-500
          ease-out
          group-hover:scale-x-100
          group-focus-visible:scale-x-100
          motion-reduce:transition-none
        "
      />

      <span
        className="
          w-5 shrink-0
          font-pogonia text-[10px]
          tracking-[0.13em]
          text-[#CFA7AB]/65
        "
      >
        {index}
      </span>

      {/* Interactive icon medallion */}

      <span
        className="
          relative flex h-11 w-11 shrink-0
          items-center justify-center
          rounded-full
          border border-[#BC8995]/25
          bg-[#783447]/20
          text-[#E9C5C7]
          transition-[transform,border-color,background-color,box-shadow]
          duration-300
          group-hover:-rotate-12
          group-hover:border-[#C17A60]/65
          group-hover:bg-[#783447]/45
          group-hover:shadow-[0_0_24px_rgba(193,122,96,0.19)]
          group-focus-visible:border-[#C17A60]/65
          motion-reduce:transition-none
        "
      >
        {icon}
      </span>

      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span
          className="
            font-belyga
            text-[clamp(1.55rem,2.15vw,2.1rem)]
            leading-[1.05]
            tracking-[-0.015em]
            text-[#F1DDE0]
            transition-colors duration-300
            group-hover:text-[#E9B5AC]
            group-focus-visible:text-[#E9B5AC]
          "
        >
          {title}
        </span>

        <span
          className="
            truncate font-pogonia
            text-[11px] text-[#D8BBC7]/75
            sm:text-[12px]
          "
        >
          {subtitle}
        </span>
      </span>

      <ArrowUpRight
        aria-hidden="true"
        size={20}
        strokeWidth={1.5}
        className="
          shrink-0 text-[#C17A60]
          transition-transform duration-300
          group-hover:-translate-y-1
          group-hover:translate-x-1
          group-focus-visible:-translate-y-1
          group-focus-visible:translate-x-1
          motion-reduce:transition-none
        "
      />
    </a>
  );
}

/* ============================================================
   END — DIGITAL CONTACT ROUTE
   ============================================================ */


/* ============================================================
   MULTILINGUAL DIGITAL SIGN-OFF
   ============================================================ */

const FAREWELLS = [
  { id: 'en', label: 'ENGLISH', text: 'Thank you' },
  { id: 'ta', label: 'TAMIL', text: 'நன்றி' },
  { id: 'si', label: 'SINHALA', text: 'ස්තූතියි' },
] as const;


/* ============================================================
   DIGITAL FAREWELL — THREE LANGUAGES

   Hover / focus awakens the language cycle.
   Warm, atmospheric and editorial.
   ============================================================ */

function DigitalFarewell() {
  const reduceMotion = Boolean(useReducedMotion());

  const [active, setActive] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active || reduceMotion) return;

    const interval = window.setInterval(() => {
      setIndex(
        (previous) => (previous + 1) % FAREWELLS.length,
      );
    }, 1700);

    return () => window.clearInterval(interval);
  }, [active, reduceMotion]);

  const reset = () => {
    setActive(false);
    setIndex(0);
  };

  return (
    <div
      role="group"
      tabIndex={0}
      aria-label="A farewell in English, Tamil and Sinhala"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') {
          setActive(true);
        }
      }}
      onPointerLeave={reset}
      onFocus={() => setActive(true)}
      onBlur={reset}
      className="
        group relative isolate
        flex min-h-[125px]
        flex-col justify-center
        overflow-hidden
        rounded-[13px]
        border border-[#BC8995]/20
        bg-[linear-gradient(125deg,rgba(120,52,71,0.26),rgba(43,24,40,0.25))]
        px-5 py-4
        outline-none
        transition-colors duration-500
        hover:border-[#C17A60]/40
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-[#C17A60]
      "
    >
      {/* Warm, quiet response to interaction */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-0
          opacity-0
          transition-opacity duration-700
          group-hover:opacity-100
          group-focus-visible:opacity-100
          bg-[radial-gradient(ellipse_at_75%_40%,rgba(193,122,96,0.18),transparent_62%)]
        "
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-3">
          <span
            className="
              font-pogonia
              text-[9px] uppercase
              tracking-[0.17em]
              text-[#D8C7A1]/80
            "
          >
            A little note before you go
          </span>

          <span
            className="
              font-pogonia
              text-[9px]
              uppercase tracking-[0.13em]
              text-[#CFA7AB]/65
            "
          >
            {active ? FAREWELLS[index].label : '01 / 03'}
          </span>
        </div>

        <div className="relative mt-3 h-[44px] overflow-hidden">
          {FAREWELLS.map((language, itemIndex) => (
            <motion.span
              key={language.id}
              lang={language.id}
              aria-hidden={itemIndex !== index}
              animate={{
                opacity: itemIndex === index ? 1 : 0,
                y: itemIndex === index ? 0 : 7,
                filter:
                  itemIndex === index
                    ? 'blur(0px)'
                    : 'blur(5px)',
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.38,
              }}
              className="
                pointer-events-none
                absolute inset-0
                flex items-center
                font-belyga
                text-[clamp(2rem,2.9vw,3rem)]
                leading-none
                text-[#E9C5C7]
              "
            >
              {language.text}
            </motion.span>
          ))}
        </div>

        <div className="mt-1 flex items-center gap-3">
          <span
            className="
              font-belyga
              text-[17px] italic
              text-[#CFA7AB]
            "
          >
            for stopping by.
          </span>

          <span
            aria-hidden="true"
            className="
              h-px w-9
              bg-gradient-to-r
              from-[#C17A60]/70
              to-transparent
            "
          />
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   END — DIGITAL FAREWELL
   ============================================================ */


/* ============================================================
   FINAL INVITATION — THE ACTUAL DIGITAL INTERFACE

   This is the page's real Contact + Footer.

   No secondary invitation.
   No repeated social links below it.
   ============================================================ */


/* ============================================================
   CORRESPONDENCE CONSTELLATION

   Tiny edge lights inspired by the original
   golden orbital artwork.

   - Fixed positions (no hydration randomness)
   - Awakens on hover / keyboard focus
   - Restrained champagne, dusty rose & terracotta
   - Does not intercept mouse interactions
   ============================================================ */

const CORRESPONDENCE_SPARKS = [
  { x: '3%', y: '7%', size: 3, delay: 0.1 },
  { x: '15%', y: '3%', size: 2, delay: 0.8 },
  { x: '36%', y: '2%', size: 2, delay: 1.3 },
  { x: '68%', y: '4%', size: 3, delay: 0.4 },
  { x: '91%', y: '6%', size: 2, delay: 1.6 },
  { x: '97%', y: '19%', size: 3, delay: 0.7 },
  { x: '98%', y: '48%', size: 2, delay: 1.9 },
  { x: '96%', y: '79%', size: 3, delay: 1.1 },
  { x: '87%', y: '96%', size: 2, delay: 0.3 },
  { x: '59%', y: '98%', size: 3, delay: 1.5 },
  { x: '28%', y: '97%', size: 2, delay: 0.9 },
  { x: '5%', y: '93%', size: 3, delay: 1.8 },
  { x: '2%', y: '66%', size: 2, delay: 0.5 },
  { x: '2%', y: '35%', size: 3, delay: 1.2 },
] as const;

function CorrespondenceConstellation() {
  const reduceMotion = Boolean(useReducedMotion());

  return (
    <div
      aria-hidden="true"
      className="
        pointer-events-none
        absolute inset-0 z-20
        overflow-hidden
        rounded-[22px]
        opacity-0
        transition-opacity duration-700
        group-hover/invitation:opacity-100
        group-focus-within/invitation:opacity-100
        motion-reduce:transition-none
      "
    >
      {CORRESPONDENCE_SPARKS.map((spark, index) => (
        <motion.span
          key={index}
          className="
            absolute block
            rounded-full
            shadow-[0_0_12px_rgba(216,199,161,0.65)]
          "
          style={{
            left: spark.x,
            top: spark.y,
            width: spark.size,
            height: spark.size,
            backgroundColor:
              index % 3 === 0
                ? '#C17A60'
                : index % 3 === 1
                  ? '#BC8995'
                  : '#D8C7A1',
          }}
          animate={
            reduceMotion
              ? { opacity: 0.65, scale: 1 }
              : {
                  opacity: [0.25, 0.9, 0.35],
                  scale: [0.65, 1.6, 0.8],
                }
          }
          transition={{
            duration: 2.5 + (index % 4) * 0.35,
            delay: spark.delay,
            repeat: reduceMotion ? 0 : Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* A few fine cross-shaped glints */}

      <span
        className="
          absolute left-[12%] top-[8%]
          font-belyga text-[19px]
          text-[#D8C7A1]/65
        "
      >
        ✧
      </span>

      <span
        className="
          absolute right-[8%] top-[35%]
          font-belyga text-[15px]
          text-[#C17A60]/75
        "
      >
        ✦
      </span>

      <span
        className="
          absolute bottom-[9%] left-[48%]
          font-belyga text-[13px]
          text-[#BC8995]/70
        "
      >
        ✧
      </span>
    </div>
  );
}

/* ============================================================
   END — CORRESPONDENCE CONSTELLATION
   ============================================================ */

/* ============================================================
   THE LIVING DIGITAL INVITATION
   DARK AUBERGINE × DUSTY ROSE × BURGUNDY × TERRACOTTA

   - One cohesive editorial interface
   - Active contact-route feedback
   - Warm atmospheric depth
   - Responsive two-column composition
   - Compact footer within the invitation
   ============================================================ */

function DigitalInvitation() {
  const reduceMotion = Boolean(useReducedMotion());
  const [activeChannel, setActiveChannel] =
    useState<string | null>(null);

  return (
    
<article
  onPointerMove={(event) => {
    if (event.pointerType !== 'mouse') return;

    const rect =
      event.currentTarget.getBoundingClientRect();

    const x = (
      ((event.clientX - rect.left) / rect.width) *
      100
    ).toFixed(2);

    const y = (
      ((event.clientY - rect.top) / rect.height) *
      100
    ).toFixed(2);

    event.currentTarget.style.setProperty(
      '--glow-x',
      `${x}%`,
    );

    event.currentTarget.style.setProperty(
      '--glow-y',
      `${y}%`,
    );
  }}
  onPointerLeave={(event) => {
    event.currentTarget.style.removeProperty(
      '--glow-x',
    );

    event.currentTarget.style.removeProperty(
      '--glow-y',
    );
  }}
  className="
    group/invitation
    relative isolate w-full
    overflow-hidden
    rounded-[22px]
    border border-[#BC8995]/40
    bg-[#2B1828]/[0.98]
    text-[#F1DDE0]
    shadow-[0_28px_95px_rgba(21,9,21,0.65),0_0_45px_rgba(120,52,71,0.18)]
    backdrop-blur-xl
  "
>

{/* ========================================================
    POINTER-REACTIVE ILLUMINATION

    Uses CSS custom properties.
    Pointer movement does not cause React rerenders.
   ======================================================== */}

<div
  aria-hidden="true"
  style={{
    background:
      'radial-gradient(460px circle at var(--glow-x, 50%) var(--glow-y, 50%), rgba(188,137,149,0.19) 0%, rgba(193,122,96,0.075) 35%, transparent 74%)',
  }}
  className="
    pointer-events-none
    absolute inset-0 z-0
    opacity-0
    transition-opacity duration-500
    group-hover/invitation:opacity-100
    group-focus-within/invitation:opacity-70
    motion-reduce:transition-none
  "
/>

{/* Decorative sparkles use their own overlay.
    All links remain clickable above them. */}

<CorrespondenceConstellation />

      {/* ====================================================
          ATMOSPHERE
         ==================================================== */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0
          bg-[radial-gradient(ellipse_at_4%_12%,rgba(120,52,71,0.36),transparent_52%),radial-gradient(ellipse_at_100%_95%,rgba(193,122,96,0.14),transparent_48%),radial-gradient(ellipse_at_52%_45%,rgba(188,137,149,0.07),transparent_65%)]
        "
      />

      {/* Subtle inner engraving */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-[7px]
          rounded-[15px]
          border border-[#BC8995]/15
        "
      />

      {/* Top accent */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-x-[15%] top-0
          h-px
          bg-gradient-to-r
          from-transparent
          via-[#C17A60]/65
          to-transparent
        "
      />

      <div
        className="
          relative z-10
          px-5 py-5
          sm:px-8 sm:py-6
          xl:px-10
        "
      >
        {/* ==================================================
            EDITORIAL STATUS HEADER
           ================================================== */}

        <div
          className="
            flex flex-wrap
            items-center justify-between
            gap-3
            border-b border-[#BC8995]/25
            pb-4
          "
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="
                h-[7px] w-[7px]
                rounded-full
                bg-[#C17A60]
                shadow-[0_0_13px_rgba(193,122,96,0.5)]
              "
            />

            <span
              className="
                font-pogonia
                text-[10px]
                uppercase tracking-[0.18em]
                text-[#E9C5C7]
              "
            >
              A correspondence from me to you
            </span>
          </div>

          <span
            className="
              font-pogonia
              text-[9px]
              uppercase tracking-[0.17em]
              text-[#D8C7A1]/75
            "
          >
            06 / The final chapter
          </span>
        </div>

        {/* ==================================================
            TWO-COLUMN MAIN COMPOSITION
           ================================================== */}

        <div
          className="
            grid grid-cols-1
            gap-8 py-6
            lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)]
            lg:items-center
            lg:gap-[7%]
          "
        >
          {/* ================================================
              LEFT — THE PERSONAL INVITATION
             ================================================ */}

          <div className="min-w-0">
            <div className="mb-5 flex items-center gap-3">
              <span
                aria-hidden="true"
                className="
                  font-belyga text-[25px]
                  leading-none text-[#C17A60]
                "
              >
                ✧
              </span>

              <span
                className="
                  font-pogonia text-[10px]
                  uppercase tracking-[0.17em]
                  text-[#CFA7AB]
                "
              >
                Before we part ways
              </span>
            </div>

            <h2
              className="
                font-belyga
                text-[clamp(3.65rem,5.6vw,6.45rem)]
                leading-[0.92]
                tracking-[-0.05em]
                text-[#F1DDE0]
              "
            >
              Your move,
              <span
                className="
                  mt-2 block italic
                  text-[#BC8995]
                "
              >
                lovely human.
              </span>
            </h2>

            <p
              className="
                mt-6 max-w-[440px]
                font-pogonia
                text-[13px]
                leading-[1.85]
                text-[#E9C5C7]/80
                sm:text-[14px]
              "
            >
              Have an idea, an opportunity, or a
              beautifully random conversation in mind?
              I&apos;d love to hear where it could lead.
            </p>

            {/* ============================================
                INTERACTIVE CORRESPONDENCE SIGNAL

                Responds to the active contact route.
                No fabricated connection status.
               ============================================ */}

            <div
              className="
                mt-8 flex max-w-[400px]
                items-center gap-5
                border-t border-[#BC8995]/20
                pt-5
              "
            >
              <div
                aria-hidden="true"
                className="
                  flex h-10 shrink-0
                  items-center gap-[4px]
                "
              >
                {[10, 17, 12, 25, 17, 30, 13, 21, 9].map(
                  (height, index) => (
                    <motion.span
                      key={index}
                      className="
                        block w-[3px]
                        rounded-full
                        bg-[#C17A60]
                      "
                      animate={
                        reduceMotion || !activeChannel
                          ? {
                              height,
                              opacity: 0.5,
                            }
                          : {
                              height: [
                                height,
                                height * 1.5,
                                height,
                              ],
                              opacity: [0.5, 1, 0.5],
                            }
                      }
                      transition={{
                        duration: 1.1 + index * 0.08,
                        repeat:
                          reduceMotion || !activeChannel
                            ? 0
                            : Infinity,
                        ease: 'easeInOut',
                        delay: index * 0.055,
                      }}
                    />
                  ),
                )}
              </div>

              <div
                className="
                  flex min-w-0
                  flex-col gap-1
                "
              >
                <span
                  className="
                    font-pogonia
                    text-[9px]
                    uppercase tracking-[0.17em]
                    text-[#CFA7AB]/75
                  "
                >
                  Your next connection
                </span>


<div
  className="
    relative flex min-h-[35px]
    items-center overflow-hidden
  "
  aria-live="polite"
  aria-atomic="true"
>
  <motion.span
    key={activeChannel ?? 'idle'}
    initial={
      reduceMotion
        ? false
        : {
            opacity: 0,
            y: 8,
            filter: 'blur(4px)',
          }
    }
    animate={{
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
    }}
    transition={{
      duration: reduceMotion ? 0 : 0.28,
      ease: 'easeOut',
    }}
    className="
      block font-belyga
      text-[clamp(1.35rem,1.8vw,1.85rem)]
      leading-tight
      text-[#F1DDE0]
    "
  >
    {activeChannel === 'Email'
      ? 'A letter, perhaps?'
      : activeChannel === 'LinkedIn'
        ? 'A new connection.'
        : activeChannel === 'GitHub'
          ? 'Come see my world.'
          : 'A hello away.'}
  </motion.span>
</div>

              </div>
            </div>
          </div>

          {/* ================================================
              RIGHT — CONTACT METHODS & PERSONAL FAREWELL
             ================================================ */}

          <div className="min-w-0">
            <div className="flex items-center justify-between gap-3 pb-2">
              <span
                className="
                  font-pogonia text-[10px]
                  uppercase tracking-[0.16em]
                  text-[#D8C7A1]/80
                "
              >
                Choose a way to reach me
              </span>

              <span
                aria-hidden="true"
                className="
                  font-belyga
                  text-[20px]
                  text-[#C17A60]/80
                "
              >
                ✧
              </span>
            </div>

            <div className="border-t border-[#BC8995]/25">
              <DigitalContactRoute
                index="01"
                title="Email"
                subtitle={siteConfig.email}
                href={`mailto:${siteConfig.email}`}
                icon={<Mail size={20} strokeWidth={1.5} />}
                onActive={setActiveChannel}
              />

              <DigitalContactRoute
                index="02"
                title="LinkedIn"
                subtitle="Let's connect professionally"
                href={siteConfig.links.linkedin}
                external
                icon={<FaLinkedinIn size={19} />}
                onActive={setActiveChannel}
              />

              <DigitalContactRoute
                index="03"
                title="GitHub"
                subtitle="Explore what I've created"
                href={siteConfig.links.github}
                external
                icon={<SiGithub size={20} />}
                onActive={setActiveChannel}
              />
            </div>

            <div className="mt-5">
              <DigitalFarewell />
            </div>
          </div>
        </div>

        {/* ==================================================
            FOOTER — INTEGRATED INTO THE SAME INVITATION
           ================================================== */}

        <div
          className="
            flex flex-col gap-3
            border-t border-[#BC8995]/25
            pt-4
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >
          <div
            className="
              flex flex-wrap items-center
              gap-x-3 gap-y-1
              font-pogonia
              text-[10px]
              text-[#CFA7AB]/75
            "
          >
            <span>© {new Date().getFullYear()}</span>
            <span aria-hidden="true">·</span>
            <span>Naily Ashvitha</span>
            <span aria-hidden="true">·</span>
            <span>Designed &amp; developed by me</span>
          </div>

          <a
            href="#top"
            onClick={(event) => {
              event.preventDefault();

              const reduced = window.matchMedia(
                '(prefers-reduced-motion: reduce)',
              ).matches;

              window.scrollTo({
                top: 0,
                behavior: reduced ? 'auto' : 'smooth',
              });
            }}
            className="
              group inline-flex w-fit
              items-center gap-2
              font-pogonia
              text-[10px]
              uppercase tracking-[0.14em]
              text-[#E9C5C7]
              outline-none
              transition-colors duration-300
              hover:text-[#C17A60]
              focus-visible:outline-2
              focus-visible:outline-offset-4
              focus-visible:outline-[#C17A60]
            "
          >
            Back to top

            <span
              className="
                flex h-9 w-9
                items-center justify-center
                rounded-full
                border border-[#BC8995]/35
                transition-[transform,border-color,background-color]
                duration-300
                group-hover:-translate-y-1
                group-hover:border-[#C17A60]
                group-hover:bg-[#783447]/30
              "
            >
              <ArrowUp
                size={17}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </span>
          </a>
        </div>
      </div>
    </article>
  );
}

/* ============================================================
   END — LIVING DIGITAL INVITATION
   ============================================================ */


/* ============================================================
   DESKTOP CINEMATIC SCENE — PERSISTENT FINAL INVITATION

   FIX:
   The 180-frame artwork uses the normal sticky stage.

   The HTML invitation uses a React portal into document.body
   so it is NOT constrained by the sticky parent.

   00–70%  : Existing cinematic frames
   72–90%  : Invitation emerges
   90–100% : Invitation stays fixed and interactive
   Reverse : Invitation retracts into the artwork

   The final invitation remains mounted and fixed even
   when the sticky section reaches the document bottom.
   ============================================================ */

function CinematicScene() {
  const sceneRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: sceneRef,
    offset: ['start start', 'end end'],
  });

  const [mounted, setMounted] = useState(false);
  const [showInvitation, setShowInvitation] = useState(false);
  const [interactive, setInteractive] = useState(false);

  /* ========================================================
     PORTAL MOUNTING — CLIENT ONLY
     ======================================================== */

  useEffect(() => {
    setMounted(true);

    return () => {
      setMounted(false);
    };
  }, []);

  /* ========================================================
     FRAME BACKGROUND
     ======================================================== */

  const artworkShade = useTransform(
    scrollYProgress,
    [0.69, 0.78, 0.9],
    [0, 0.24, 0.5],
  );

  /* ========================================================
     FIXED BACKDROP

     The final artwork gradually replaces the scrolling
     canvas backdrop during the HTML transformation.

     At 90%, the fixed backdrop is complete.

     This prevents the background from disappearing
     when the sticky stage reaches its boundary.
     ======================================================== */

  const fixedBackdropOpacity = useTransform(
    scrollYProgress,
    [0.76, 0.84, 0.9],
    [0, 0.45, 1],
  );

  /* ========================================================
     HTML INVITATION — SAME SCROLL TIMELINE
     ======================================================== */

  const panelOpacity = useTransform(
    scrollYProgress,
    [0.72, 0.79, 0.88],
    [0, 0.45, 1],
  );

  const panelScale = useTransform(
    scrollYProgress,
    [0.72, 0.82, 0.9],
    [0.16, 0.77, 1],
  );

  const panelY = useTransform(
    scrollYProgress,
    [0.72, 0.82, 0.9],
    [55, 14, 0],
  );

  const panelRotate = useTransform(
    scrollYProgress,
    [0.72, 0.82, 0.9],
    [-5, -2, 0],
  );

  const panelBlur = useTransform(
    scrollYProgress,
    [0.73, 0.83, 0.9],
    ['blur(14px)', 'blur(3px)', 'blur(0px)'],
  );

  const portalGlow = useTransform(
    scrollYProgress,
    [0.7, 0.84, 0.94],
    [0, 0.5, 0.9],
  );

  /* ========================================================
     VISIBILITY AND INTERACTION

     At 72%, mount the fixed overlay.
     At 90%, enable its interactive links.

     Scrolling backward automatically reverses both.

     MotionValues continue updating after the stage ends,
     so the final state does not depend on CSS sticky.
     ======================================================== */

  useMotionValueEvent(
    scrollYProgress,
    'change',
    (value) => {
      const visible = value >= 0.72;
      const ready = value >= 0.9;

      setShowInvitation((previous) =>
        previous === visible ? previous : visible,
      );

      setInteractive((previous) =>
        previous === ready ? previous : ready,
      );
    },
  );

  useEffect(() => {
    const value = scrollYProgress.get();

    setShowInvitation(value >= 0.72);
    setInteractive(value >= 0.9);
  }, [scrollYProgress]);

  /* ========================================================
     RENDER
     ======================================================== */

  return (
    <>
      {/* ======================================================
          ORIGINAL 180-FRAME SCROLL STAGE
          ====================================================== */}

      <div
        ref={sceneRef}
        className="
          relative hidden
          lg:block
          lg:h-[400svh]
        "
      >
        <div
          className="
            sticky top-0 isolate
            h-svh w-full
            overflow-hidden
            bg-[#351D38]
          "
        >
          {/* Initial frame shown while canvas loads */}

          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute inset-0
              bg-[#351D38]
              bg-[url('/images/signal-vault-cinematic/frames/frame_0001.webp')]
              bg-contain
              bg-center
              bg-no-repeat
            "
          />

          {/* Original scroll-controlled frame player */}

          <FramePlayer progress={scrollYProgress} />

          {/* Artwork darkens as invitation approaches */}

          <motion.div
            aria-hidden="true"
            style={{ opacity: artworkShade }}
            className="
              pointer-events-none
              absolute inset-0 z-10
              bg-[#0E0B1D]
            "
          />
        </div>
      </div>

      {/* ======================================================
          VIEWPORT-FIXED HTML INVITATION

          IMPORTANT:
          createPortal renders this into document.body.

          It is NOT inside the sticky section.
          It cannot be released by the section ending.

          It disappears only when scroll progress
          returns below the reveal threshold.
          ====================================================== */}

      {mounted &&
        showInvitation &&
        createPortal(
          <div
            className="
              pointer-events-none
              fixed inset-0
              z-[9999]
              isolate
            "
          >
            {/* ==============================================
                FIXED CINEMATIC BACKDROP

                Appears gradually during the invitation
                transformation and stays at frame 180.
               ============================================== */}

            <motion.div
              aria-hidden="true"
              style={{
                opacity: fixedBackdropOpacity,
              }}
              className="
                pointer-events-none
                absolute inset-0
                bg-[#351D38]
              "
            >
              <div
                className="
                  absolute inset-0
                  bg-[url('/images/signal-vault-cinematic/frames/frame_0180.webp')]
                  bg-contain
                  bg-center
                  bg-no-repeat
                "
              />

              <div
                className="
                  absolute inset-0
                  bg-[#0E0B1D]/55
                "
              />
            </motion.div>

            {/* ==============================================
                DIGITAL GLOW
               ============================================== */}

            <motion.div
              aria-hidden="true"
              style={{
                opacity: portalGlow,
              }}
              className="
                pointer-events-none
                absolute inset-0
                bg-[radial-gradient(ellipse_at_50%_50%,rgba(157,113,232,0.18),rgba(166,76,97,0.07)_37%,transparent_70%)]
              "
            />

            {/* ==============================================
                PERSISTENT HTML INVITATION

                The panel is fixed within the viewport.
                No sticky release. No extra Contact area.
               ============================================== */}

            <div
              className="
                absolute inset-0
                flex items-center
                justify-center
                px-5 py-4
                [perspective:1400px]
              "
            >
              <motion.div
                aria-hidden={!interactive}
                inert={!interactive}
                style={{
                  opacity: panelOpacity,
                  scale: panelScale,
                  y: panelY,
                  rotate: panelRotate,
                  filter: panelBlur,
                  pointerEvents: interactive
                    ? 'auto'
                    : 'none',
                }}
                className="
                  relative
                  w-full
                  max-w-[1180px]
                  origin-center
                  will-change-transform
                  max-[1250px]:max-w-[1020px]
                  max-[1080px]:max-w-[920px]
                "
              >
                <DigitalInvitation />
              </motion.div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

/* ============================================================
   END — PERSISTENT CINEMATIC SCENE
   ============================================================ */


/* ============================================================
   MOBILE / REDUCED MOTION

   Natural scrolling, no forced long cinematic stage.
   The actual invitation remains fully accessible.
   ============================================================ */

function StaticScene() {
  return (
    <div
      className="
        relative w-full bg-[#351D38]
      "
    >
      <Image
        src={getFrameUrl(FRAME_COUNT)}
        alt="The final illustrated correspondence parchment."
        width={FRAME_WIDTH}
        height={FRAME_HEIGHT}
        sizes="100vw"
        className="block h-auto w-full"
      />

      <div
        className="
          relative z-10 mx-auto
          -mt-4 max-w-[800px]
          px-4 pb-6
          sm:-mt-10
        "
      >
        <DigitalInvitation />
      </div>
    </div>
  );
}

/* ============================================================
   PUBLIC FINALE

   The entire Contact and Footer experience ends here.
   No additional Contact section or footer is rendered.
   ============================================================ */

export function SignalVaultCinematicFinale() {
  const reduceMotion = Boolean(useReducedMotion());

  return (
    <section
      id="contact"
      aria-label="Contact and final correspondence"
      className="
        relative isolate w-full
        bg-[#351D38]
      "
    >
      {!reduceMotion && <CinematicScene />}

      <div className={reduceMotion ? 'block' : 'lg:hidden'}>
        <StaticScene />
      </div>
    </section>
  );
}

/* ============================================================
   END — SIGNAL VAULT LIVING DIGITAL CORRESPONDENCE
   ============================================================ */
