
'use client';

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from 'react';
import type { ReactNode } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from 'motion/react';

import type { MotionValue } from 'motion/react';

import {
  ArrowUpRight,
  Mail,
  Sparkles,
} from 'lucide-react';

import { SiGithub } from 'react-icons/si';
import { FaLinkedinIn } from 'react-icons/fa';

import { siteConfig } from '@/data/site';

type Props = {
  progress: MotionValue<number>;
};

type ChannelProps = {
  label: string;
  subtitle: string;
  href: string;
  icon: ReactNode;
  external?: boolean;
  interactive: boolean;
};


function ContactChannel({
  label,
  subtitle,
  href,
  icon,
  external = false,
  interactive,
}: ChannelProps) {
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      tabIndex={interactive ? 0 : -1}
      className="
        group relative flex min-h-[54px]
        w-full items-center gap-4
        border-b border-[#D8C7A1]/20
        px-2 py-3
        transition-colors duration-300
        hover:border-[#D8C7A1]/65
        focus-visible:rounded-md
        focus-visible:outline
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-[#D8C7A1]
      "
    >
      <span
        className="
          flex h-9 w-9 shrink-0
          items-center justify-center
          text-[#D8C7A1]
          transition-transform duration-300
          group-hover:-translate-y-0.5
        "
      >
        {icon}
      </span>

      <span
        className="
          flex min-w-0 flex-1
          items-center justify-between
          gap-4
        "
      >
        <span
          className="
            font-pogonia text-[13px]
            text-[#F1DDE0]
          "
        >
          {label}
        </span>

        <span
          className="
            hidden truncate
            font-pogonia text-[10px]
            text-[#C9C2E3]/60
            sm:block
          "
        >
          {subtitle}
        </span>
      </span>

      <ArrowUpRight
        size={16}
        aria-hidden="true"
        className="
          shrink-0 text-[#D8C7A1]/65
          transition-transform duration-300
          group-hover:-translate-y-1
          group-hover:translate-x-1
          group-hover:text-[#F1DDE0]
        "
      />
    </a>
  );
}


function InvitationOrnament() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 40"
      width="120"
      height="40"
      fill="none"
    >
      <path
        d="M0 20H41M79 20H120"
        stroke="#D8C7A1"
        strokeOpacity=".45"
      />

      <path
        d="M60 3L67 13L78 20L67 27L60 37L53 27L42 20L53 13Z"
        stroke="#D8C7A1"
        strokeWidth="1.2"
      />

      <path
        d="M60 12L68 20L60 28L52 20Z"
        fill="#C9C2E3"
        fillOpacity=".7"
      />

      <circle
        cx="60"
        cy="20"
        r="2.5"
        fill="#F1DDE0"
      />

      <circle
        cx="32"
        cy="20"
        r="2"
        fill="#D8C7A1"
        fillOpacity=".6"
      />

      <circle
        cx="88"
        cy="20"
        r="2"
        fill="#D8C7A1"
        fillOpacity=".6"
      />
    </svg>
  );
}


const THANK_YOU_LANGUAGES = [
  {
    id: 'en',
    text: 'Thank you',
    label: 'English',
  },
  {
    id: 'ta',
    text: 'நன்றி',
    label: 'Tamil',
  },
  {
    id: 'si',
    text: 'ස්තූතියි',
    label: 'Sinhala',
  },
] as const;


function MultilingualThankYou() {
  const reduceMotion = Boolean(useReducedMotion());

  const areaRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const pointerRef = useRef({
    x: 0,
    y: 0,
    active: false,
  });

  const [hovered, setHovered] = useState(false);
  const [languageIndex, setLanguageIndex] = useState(0);

  /*
   * LANGUAGE CYCLING
   *
   * Only cycle while the visitor hovers.
   * Return to English when the pointer leaves.
   */
  useEffect(() => {
    if (!hovered || reduceMotion) return;

    const interval = window.setInterval(() => {
      setLanguageIndex((current) =>
        (current + 1) % THANK_YOU_LANGUAGES.length,
      );
    }, 2000);

    return () => {
      window.clearInterval(interval);
    };
  }, [hovered, reduceMotion]);

  /*
   * SOLASH FLUID CURSOR
   *
   * Draw soft multicolored light blobs with
   * spring-like pointer tracking.
   *
   * The colors overlap into a fluid trail.
   * No hard SVG star or paint-splatter edges.
   *
   * The canvas is decorative and never
   * receives pointer events or wheel events.
   */
  useEffect(() => {
    if (reduceMotion) return;

    const canvas = canvasRef.current;
    const area = areaRef.current;

    if (!canvas || !area) return;

    const ctx = canvas.getContext('2d', {
      alpha: true,
    });

    if (!ctx) return;

    let width = 1;
    let height = 1;
    let dpr = 1;

    let raf = 0;
    let lastTime = 0;

    let smoothX = 0;
    let smoothY = 0;

    let initialized = false;
    let energy = 0;

    type TrailPoint = {
      x: number;
      y: number;
      age: number;
      size: number;
      hueIndex: number;
    };

    const trail: TrailPoint[] = [];

    const palette = [
      [201, 194, 227], // Lilac
      [166, 76, 97],   // Rose
      [90, 59, 140],   // Orchid
      [216, 199, 161], // Champagne
      [241, 221, 224], // Pearl
    ] as const;

    function resize() {
      if (!canvas || !area || !ctx) return;

      const rect = area.getBoundingClientRect();

      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);

      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawBlob(
      x: number,
      y: number,
      radius: number,
      color: readonly [number, number, number],
      alpha: number,
      stretchX = 1,
      stretchY = 1,
    ) {
      if (!ctx || alpha <= 0) return;

      const [r, g, b] = color;

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(stretchX, stretchY);

      const gradient = ctx.createRadialGradient(
        0,
        0,
        0,
        0,
        0,
        radius,
      );

      gradient.addColorStop(
        0,
        `rgba(${r},${g},${b},${alpha})`,
      );

      gradient.addColorStop(
        0.28,
        `rgba(${r},${g},${b},${alpha * 0.72})`,
      );

      gradient.addColorStop(
        0.65,
        `rgba(${r},${g},${b},${alpha * 0.27})`,
      );

      gradient.addColorStop(
        1,
        `rgba(${r},${g},${b},0)`,
      );

      ctx.fillStyle = gradient;

      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    function animate(time: number) {
      if (!ctx) return;

      const dt = lastTime
        ? Math.min((time - lastTime) / 16.667, 2)
        : 1;

      lastTime = time;

      ctx.clearRect(0, 0, width, height);

      const pointer = pointerRef.current;

      const targetEnergy = pointer.active ? 1 : 0;

      energy +=
        (targetEnergy - energy) *
        (1 - Math.pow(0.86, dt));

      if (pointer.active && !initialized) {
        smoothX = pointer.x;
        smoothY = pointer.y;
        initialized = true;
      }

      if (initialized) {
        const easing = 1 - Math.pow(0.79, dt);

        smoothX += (pointer.x - smoothX) * easing;
        smoothY += (pointer.y - smoothY) * easing;
      }

      const velocityX = pointer.x - smoothX;
      const velocityY = pointer.y - smoothY;

      const velocity = Math.min(
        Math.hypot(velocityX, velocityY),
        100,
      );

      /*
       * Add particles only while moving.
       * They are large, soft pigment blooms,
       * rather than tiny sharp sparkles.
       */
      if (pointer.active && energy > 0.05) {
        const previous = trail[trail.length - 1];

        const shouldAdd =
          !previous ||
          Math.hypot(
            previous.x - smoothX,
            previous.y - smoothY,
          ) > 2.5;

        if (shouldAdd) {
          trail.push({
            x: smoothX,
            y: smoothY,
            age: 0,
            size: 25 + Math.min(velocity * 0.32, 25),
            hueIndex: Math.floor(time / 160) % palette.length,
          });
        }
      }

      while (trail.length > 65) {
        trail.shift();
      }

      ctx.globalCompositeOperation = 'screen';

      /*
       * The older blobs drift and dissolve,
       * creating the liquid trail.
       */
      for (let index = trail.length - 1; index >= 0; index--) {
        const point = trail[index];

        point.age += dt * 0.027;

        if (point.age >= 1) {
          trail.splice(index, 1);
          continue;
        }

        const life = 1 - point.age;

        drawBlob(
          point.x,
          point.y,
          point.size * (1.05 + point.age * 0.65),
          palette[point.hueIndex],
          Math.pow(life, 1.7) * 0.32,
          1.45,
          0.85,
        );
      }

      /*
       * A cluster of overlapping gradients
       * follows the pointer with slight lag.
       * The differing offsets create the
       * organic flowing Solash appearance.
       */
      if (energy > 0.005 && initialized) {
        const t = time / 1000;

        drawBlob(
          smoothX,
          smoothY,
          54 + velocity * 0.12,
          palette[0],
          energy * 0.41,
          1.25,
          0.82,
        );

        drawBlob(
          smoothX - 15 + Math.sin(t * 2.2) * 9,
          smoothY + 7 + Math.cos(t * 1.6) * 8,
          43,
          palette[1],
          energy * 0.34,
          1.1,
          0.95,
        );

        drawBlob(
          smoothX + 18 + Math.cos(t * 1.8) * 8,
          smoothY - 12 + Math.sin(t * 2.4) * 7,
          49,
          palette[2],
          energy * 0.33,
          0.9,
          1.2,
        );

        drawBlob(
          smoothX + 6 + Math.sin(t * 1.4) * 11,
          smoothY + 17,
          35,
          palette[3],
          energy * 0.26,
          1.15,
          0.9,
        );

        drawBlob(
          smoothX - 5,
          smoothY - 4,
          23,
          palette[4],
          energy * 0.42,
        );
      }

      ctx.globalCompositeOperation = 'source-over';

      raf = window.requestAnimationFrame(animate);
    }

    resize();

    const resizeObserver = new ResizeObserver(resize);

    resizeObserver.observe(area);

    raf = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(raf);
      resizeObserver.disconnect();
    };
  }, [reduceMotion]);

  function handlePointerMove(
    event: PointerEvent<HTMLDivElement>,
  ) {
    if (event.pointerType !== 'mouse') return;

    const rect =
      event.currentTarget.getBoundingClientRect();

    pointerRef.current.x = event.clientX - rect.left;
    pointerRef.current.y = event.clientY - rect.top;
    pointerRef.current.active = true;
  }

  function handlePointerEnter(
    event: PointerEvent<HTMLDivElement>,
  ) {
    if (event.pointerType !== 'mouse') return;

    setHovered(true);
    handlePointerMove(event);
  }

  function handlePointerLeave() {
    pointerRef.current.active = false;

    setHovered(false);
    setLanguageIndex(0);
  }

  const language =
    THANK_YOU_LANGUAGES[languageIndex];

  return (
    <div
      ref={areaRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="
        group relative flex w-full
        flex-col items-center justify-center
        overflow-hidden rounded-[16px]
        px-3 py-5 text-center
        sm:py-7
        md:cursor-none
      "
    >
      {/* ============================================== */}
      {/* FLUID SOLASH CANVAS                            */}
      {/* ============================================== */}

      {!reduceMotion && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0 z-0
            h-full w-full
          "
        />
      )}

      {/* Soft ornamental frame */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          relative z-10 mb-3
          flex w-full
          items-center justify-center gap-4
        "
      >
        <span
          className="
            h-px w-[17%]
            bg-gradient-to-r
            from-transparent
            to-[#D8C7A1]/55
          "
        />

        <motion.div
          animate={{
            rotate: hovered && !reduceMotion ? 25 : 0,
            scale: hovered && !reduceMotion ? 1.08 : 1,
          }}
          transition={{
            type: 'spring',
            stiffness: 135,
            damping: 18,
          }}
          className="
            relative flex h-10 w-10
            items-center justify-center
            rounded-full
            border border-[#D8C7A1]/55
            bg-[#D8C7A1]/[0.05]
          "
        >
          <Sparkles
            size={19}
            strokeWidth={1.1}
            className="text-[#D8C7A1]"
          />
        </motion.div>

        <span
          className="
            h-px w-[17%]
            bg-gradient-to-l
            from-transparent
            to-[#D8C7A1]/55
          "
        />
      </div>

      <p
        className="
          pointer-events-none
          relative z-10
          font-pogonia text-[9px]
          uppercase tracking-[0.19em]
          text-[#D8C7A1]/75
        "
      >
        A little note before you go
      </p>


      {/* ============================================== */}
      {/* MULTILINGUAL MESSAGE — SOFT CROSSFADE           */}
      {/* ============================================== */}

      <div
        className="
          pointer-events-none
          relative z-10 mt-3
          flex min-h-[82px] w-full
          flex-col items-center
          justify-center text-center
        "
      >
        {/* Language changes gently in the same position */}

        <div
          className="
            relative flex h-[48px]
            w-full items-center justify-center
            overflow-hidden
          "
        >
          <AnimatePresence
            initial={false}
            mode="sync"
          >
            <motion.span
              key={language.id}
              lang={language.id}
              initial={
                reduceMotion
                  ? false
                  : {
                      opacity: 0,
                      y: 5,
                      filter: 'blur(9px)',
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
              }}
              exit={{
                opacity: 0,
                y: -5,
                filter: 'blur(9px)',
              }}
              transition={{
                duration: 0.65,
                ease: [0.45, 0, 0.25, 1],
              }}
              className="
                absolute inset-0
                flex items-center justify-center
                font-serif
                text-[clamp(1.5rem,2.35vw,2.3rem)]
                leading-[1.35]
                text-[#F1DDE0]
                drop-shadow-[0_2px_8px_rgba(14,11,29,0.8)]
              "
            >
              {language.text}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* This phrase stays still while words change */}

        <span
          className="
            mt-0.5 block
            font-belyga
            text-[clamp(1rem,1.6vw,1.4rem)]
            italic text-[#D8C7A1]
            drop-shadow-[0_2px_8px_rgba(14,11,29,0.8)]
          "
        >
          for stopping by.
        </span>
      </div>

    </div>
  );
}

export function LivingInvitation({
  progress,
}: Props) {
  const reduceMotion = Boolean(useReducedMotion());

  const [interactive, setInteractive] = useState(
    reduceMotion || progress.get() >= 0.985,
  );

  /*
   * Keep the clickable card disabled until
   * the animated letter has settled.
   *
   * We do not create a nested scroll container.
   */
  useMotionValueEvent(
    progress,
    'change',
    (value) => {
      const enabled =
        reduceMotion || value >= 0.985;

      setInteractive((previous) =>
        previous === enabled ? previous : enabled,
      );
    },
  );

  /*
   * V6 parchment → live contact card.
   *
   * First the parchment geometry appears.
   * Then the material shifts from ivory to plum.
   * Finally the real contact channels awaken.
   */

  const layerOpacity = useTransform(
    progress,
    [0.925, 0.958, 0.985],
    [0, 0.8, 1],
  );

  const paperOpacity = useTransform(
    progress,
    [0.925, 0.965, 0.985],
    [0, 0.88, 1],
  );

  const paperColor = useTransform(
    progress,
    [0.945, 0.975, 0.997],
    [
      '#F1DDE0',
      '#70507E',
      '#32203F',
    ],
  );

  const paperBorder = useTransform(
    progress,
    [0.945, 0.985],
    [
      '#D8C7A1',
      '#E1CBA5',
    ],
  );

  const paperShadow = useTransform(
    progress,
    [0.93, 0.985, 1],
    [
      '0 8px 25px rgba(14,11,29,0.1)',
      '0 20px 70px rgba(90,59,140,0.38)',
      '0 24px 90px rgba(201,194,227,0.25)',
    ],
  );

  const paperY = useTransform(
    progress,
    [0.925, 0.98, 1],
    [8, 2, 0],
  );

  const ivoryOpacity = useTransform(
    progress,
    [0.945, 0.975, 0.995],
    [1, 0.5, 0],
  );

  const ornamentOpacity = useTransform(
    progress,
    [0.958, 0.986],
    [0, 1],
  );

  const headingOpacity = useTransform(
    progress,
    [0.965, 0.99],
    [0, 1],
  );

  const headingY = useTransform(
    progress,
    [0.965, 1],
    [10, 0],
  );

  const channelsOpacity = useTransform(
    progress,
    [0.977, 0.997],
    [0, 1],
  );

  const channelsY = useTransform(
    progress,
    [0.977, 1],
    [12, 0],
  );

  const ambientOpacity = useTransform(
    progress,
    [0.93, 0.98, 1],
    [0, 0.4, 0.8],
  );

  return (
    <motion.div
      aria-hidden={!interactive}
      inert={!interactive}
      style={{
        opacity: reduceMotion ? 1 : layerOpacity,
        pointerEvents: interactive ? 'auto' : 'none',
      }}
      className="
        pointer-events-none
        absolute inset-0 z-30
        overflow-hidden
      "
    >
      {/* Background atmosphere */}

      <motion.div
        aria-hidden="true"
        style={{
          opacity: reduceMotion ? 1 : ambientOpacity,
        }}
        className="
          pointer-events-none absolute inset-0
          bg-[radial-gradient(ellipse_at_center,rgba(90,59,140,0.36),transparent_63%)]
        "
      />

      {/* Consistent canvas-aligned placement */}

      <div
        className="
          absolute inset-0
          flex items-center justify-center
          px-3
        "
      >
        <motion.article
          style={
            reduceMotion
              ? undefined
              : {
                  opacity: paperOpacity,
                  backgroundColor: paperColor,
                  borderColor: paperBorder,
                  boxShadow: paperShadow,
                  y: paperY,
                }
          }
          className="
            relative isolate
            w-[min(94vw,600px)]
            overflow-hidden
            rounded-[14px]
            border
            bg-[#32203F]
            text-[#F1DDE0]
            sm:w-[min(55.1vw,97.9svh)]
            sm:aspect-[606/490]
            sm:max-w-none
          "
        >
{/* One quiet engraved inner border */}

<div
  aria-hidden="true"
  className="
    pointer-events-none
    absolute inset-[8px]
    rounded-[9px]
    border border-[#D8C7A1]/35
  "
/>

          {/* Ivory parchment disappears as
              the purple correspondence material
              takes over. */}

          <motion.div
            aria-hidden="true"
            style={{ opacity: ivoryOpacity }}
            className="
              pointer-events-none
              absolute inset-0
              bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.24),transparent_80%)]
            "
          />

          {/* Upper celestial glow */}

          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute left-1/2 top-[-85px]
              h-[180px] w-[240px]
              -translate-x-1/2
              rounded-full
              bg-[#C9C2E3]/20
              blur-[70px]
            "
          />

          {/* Central readable content */}

          <div
            className="
              relative z-10
              flex flex-col
              px-5 py-5
              sm:h-full
              sm:px-[clamp(16px,2.1vw,32px)]
              sm:py-[clamp(15px,2vw,29px)]
            "
          >
            {/* Letter identity */}

            <motion.div
              style={
                reduceMotion
                  ? undefined
                  : { opacity: ornamentOpacity }
              }
              className="
                flex flex-col
                items-center text-center
              "
            >
              <div className="mb-1">
                <Sparkles
                  size={17}
                  strokeWidth={1.1}
                  className="text-[#D8C7A1]"
                />
              </div>

              <p
                className="
                  font-pogonia
                  text-[9px] uppercase
                  tracking-[0.16em]
                  text-[#D8C7A1]/80
                "
              >
                The final correspondence
              </p>
            </motion.div>

            {/* Main invitation */}

            <motion.div
              style={
                reduceMotion
                  ? undefined
                  : {
                      opacity: headingOpacity,
                      y: headingY,
                    }
              }
              className="
                mt-2 flex flex-col
                items-center text-center
              "
            >
              <h2
                className="
                  font-belyga
                  text-[clamp(2.1rem,3vw,3.3rem)]
                  leading-[1.03]
                  text-[#F1DDE0]
                "
              >
                Let&apos;s Connect
              </h2>

              <p
                className="
                  mt-2 font-pogonia
                  text-[11px]
                  italic
                  text-[#C9C2E3]/90
                  sm:text-[12px]
                "
              >
                I&apos;d love to hear from you.
              </p>

              <div className="mt-1">
                <InvitationOrnament />
              </div>
            </motion.div>

            {/* ============================================== */}
            {/* CONTACT — THREE EDITORIAL LINKS                 */}
            {/* ============================================== */}

            <motion.div
              style={
                reduceMotion
                  ? undefined
                  : {
                      opacity: channelsOpacity,
                      y: channelsY,
                    }
              }
              className="
                mx-auto mt-4 w-full
                max-w-[610px]
              "
            >
              <div
                className="
                  border-t border-[#D8C7A1]/20
                "
              >
                <ContactChannel
                  label="Email"
                  subtitle={siteConfig.email}
                  href={`mailto:${siteConfig.email}`}
                  icon={
                    <Mail
                      size={19}
                      strokeWidth={1.5}
                    />
                  }
                  interactive={interactive}
                />

                <ContactChannel
                  label="LinkedIn"
                  subtitle="Connect professionally"
                  href={siteConfig.links.linkedin}
                  icon={<FaLinkedinIn size={18} />}
                  external
                  interactive={interactive}
                />

                <ContactChannel
                  label="GitHub"
                  subtitle="Explore my work"
                  href={siteConfig.links.github}
                  icon={<SiGithub size={19} />}
                  external
                  interactive={interactive}
                />
              </div>
            </motion.div>



            {/* ================================================= */}
            {/* MULTILINGUAL THANK-YOU — HOVER TO AWAKEN           */}
            {/* ================================================= */}

            <motion.div
              style={
                reduceMotion
                  ? undefined
                  : { opacity: channelsOpacity }
              }
              className="
                relative flex min-h-0 flex-1
                items-center justify-center
                pt-3
              "
            >
              <MultilingualThankYou />
            </motion.div>



            {/* ================================================= */}
            {/* QUIET CLOSING SIGNATURE                            */}
            {/* ================================================= */}

            <motion.div
              style={
                reduceMotion
                  ? undefined
                  : { opacity: channelsOpacity }
              }
              className="
                flex shrink-0 flex-col
                items-center justify-end
                gap-1 pt-4 text-center
                sm:pt-3
              "
            >
              <span
                className="
                  h-px w-[66%]
                  bg-gradient-to-r
                  from-transparent
                  via-[#D8C7A1]/50
                  to-transparent
                "
              />

              <p
                className="
                  mt-2 font-belyga
                  text-[clamp(1rem,1.5vw,1.5rem)]
                  text-[#D8C7A1]
                "
              >
                Perhaps the next story begins here.
              </p>

              <p
                className="
                  font-pogonia text-[9px]
                  uppercase tracking-[0.12em]
                  text-[#C9C2E3]/65
                "
              >
                {siteConfig.location} · Nocturne Bloom
              </p>
            </motion.div>

          </div>
        </motion.article>
      </div>
    </motion.div>
  );
}
