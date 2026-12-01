
'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import type { PointerEvent } from 'react';

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  useTransform,
} from 'motion/react';

import type { MotionValue } from 'motion/react';

import {
  BriefcaseBusiness,
  CalendarDays,
  GraduationCap,
} from 'lucide-react';

type HumanRevealProps = {
  reduceMotion: boolean;
};

const EASE = [0.22, 1, 0.36, 1] as const;

const COLORS = {
  midnight: '#0E0B1D',
  orchid: '#5A3B8C',
  rose: '#A64C61',
  lilac: '#C9C2E3',
  ivory: '#F1DDE0',
} as const;

const facts = [
  {
    id: 'education',
    number: '01',
    label: 'THE JOURNEY',
    title: 'Software Engineering',
    detail: 'BSc (Hons) IT · SLIIT',
    icon: GraduationCap,
    phase: Math.PI,
    surface:'linear-gradient(145deg, rgba(248,245,255,0.98) 0%, rgba(228,218,245,0.94) 100%)',
  },
  {
    id: 'internship',
    number: '02',
    label: 'RIGHT NOW',
    title: 'SE Intern',
    detail: 'Source Code Limited',
    icon: BriefcaseBusiness,
    phase: Math.PI / 3,
    surface:'linear-gradient(145deg, rgba(255,246,247,0.98) 0%, rgba(241,219,228,0.94) 100%)',
  },
  {
    id: 'graduation',
    number: '03',
    label: 'NEXT CHAPTER',
    title: 'Class of 2027',
    detail: 'Expected graduation',
    icon: CalendarDays,
    phase: (Math.PI * 5) / 3,
    surface:'linear-gradient(145deg, rgba(245,242,255,0.98) 0%, rgba(217,210,242,0.94) 100%)',
  },
] as const;

type Fact = (typeof facts)[number];

/* ================================================================
   ORBIT CARD
   ================================================================ */

function OrbitCard({
  fact,
  reduceMotion,
  orbitTime,
}: {
  fact: Fact;
  reduceMotion: boolean;
  orbitTime: MotionValue<number>;
}) {
  const [hovered, setHovered] = useState(false);

  const initialX = Math.cos(fact.phase) * 190;
  const initialY =
    Math.sin(fact.phase) * 57 -
    Math.cos(fact.phase) * 10;

  const x = useMotionValue(initialX);
  const y = useMotionValue(initialY);

  const depthScale = useMotionValue(1);
  const depthOpacity = useMotionValue(1);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const smoothX = useSpring(pointerX, {
    stiffness: 150,
    damping: 24,
  });

  const smoothY = useSpring(pointerY, {
    stiffness: 150,
    damping: 24,
  });

  const rotateY = useTransform(
    smoothX,
    [-1, 1],
    [-4, 4],
  );

  const rotateX = useTransform(
    smoothY,
    [-1, 1],
    [4, -4],
  );

  useMotionValueEvent(orbitTime, 'change', (time) => {
    if (reduceMotion) return;

    // One complete orbit takes approximately 52 seconds.
    const angle =
      fact.phase + (time / 52) * Math.PI * 2;

    const orbitX = Math.cos(angle) * 190;

    const orbitY =
      Math.sin(angle) * 57 -
      Math.cos(angle) * 10;

    const depth = (Math.sin(angle) + 1) / 2;

    x.set(orbitX);
    y.set(orbitY);

    // Subtle depth changes, not dramatic shrinking.
    depthScale.set(0.96 + depth * 0.04);
    depthOpacity.set(0.94 + depth * 0.06);
  });

  function handlePointerMove(
    event: PointerEvent<HTMLDivElement>,
  ) {
    if (reduceMotion) return;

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
    setHovered(false);
    pointerX.set(0);
    pointerY.set(0);
  }

  const Icon = fact.icon;

  return (
    <motion.div
      style={{
        x,
        y,
        scale: depthScale,
        opacity: depthOpacity,
      }}
      className="
        absolute
        left-1/2
        top-1/2
        z-10
        w-[180px]
        sm:w-[192px]
      "
    >
      <div
        className="
          -translate-x-1/2
          -translate-y-1/2
        "
      >

<motion.div
  initial={
    reduceMotion
      ? false
      : {
          opacity: 0,
          y: 16,
          scale: 0.94,
        }
  }
  animate={{
    opacity: 1,
    y: hovered && !reduceMotion ? -4 : 0,
    scale: 1,
  }}
  transition={{
    duration: reduceMotion ? 0 : 0.6,
    ease: EASE,
  }}
  onPointerEnter={() => {
    setHovered(true);
  }}
  onPointerMove={handlePointerMove}
  onPointerLeave={resetPointer}
  style={{
    rotateX: reduceMotion ? 0 : rotateX,
    rotateY: reduceMotion ? 0 : rotateY,
    transformStyle: 'preserve-3d',
    background: fact.surface,
  }}
  className="
    relative
    isolate
    overflow-hidden
    rounded-[19px]
    border
    border-[#5A3B8C]/25
    px-4
    py-3.5
    shadow-[0_12px_30px_rgba(48,30,85,0.11)]
    backdrop-blur-lg
    transition-[border-color,box-shadow]
    duration-300
    hover:border-[#5A3B8C]/50
    hover:shadow-[0_18px_38px_rgba(48,30,85,0.17)]
  "
>

{/* ================================================== */}
{/* SOFT CHAMPAGNE + LILAC CORNER LIGHTING            */}
{/* ================================================== */}

<div
  aria-hidden="true"
  className="
    pointer-events-none
    absolute
    inset-0
    z-0
    overflow-hidden
    rounded-[inherit]
  "
>
  {/* Upper-right champagne illumination */}
  <div
    className="
      absolute
      -right-5
      -top-6
      h-[90px]
      w-[90px]
      rounded-full
      bg-[#E8D4A5]/55
      blur-[25px]
    "
  />

  {/* Lower-left lilac illumination */}
  <div
    className="
      absolute
      -bottom-8
      -left-7
      h-[90px]
      w-[90px]
      rounded-full
      bg-[#B7A1DD]/35
      blur-[27px]
    "
  />

  {/* Small reflective corner highlight */}
  <div
    className="
      absolute
      right-[13px]
      top-[11px]
      h-[18px]
      w-[18px]
      rounded-full
      bg-[#F5E9C8]/45
      blur-[10px]
    "
  />

  {/* Very fine inner border */}
  <div
    className="
      absolute
      inset-[4px]
      rounded-[15px]
      border
      border-white/45
    "
  />
</div>

          {/* Fine accent across the top */}

          <div
            aria-hidden="true"
            className="
              absolute
              left-4
              right-4
              top-0
              h-px
              bg-gradient-to-r
              from-transparent
              via-[#5A3B8C]/35
              to-transparent
            "
          />

          {/* Card label */}

          <div
            className="
              flex
              items-center
              justify-between
              gap-2
            "
          >
            <span
              className="
                font-pogonia
                text-[10px]
                uppercase
                leading-[1.35]
                tracking-[0.06em]
                text-[#5A3B8C]
              "
            >
              {fact.number} · {fact.label}
            </span>

            <Icon
              aria-hidden="true"
              size={16}
              strokeWidth={1.6}
              className="
                shrink-0
                text-[#A64C61]
              "
            />
          </div>

          {/* Card title */}

          <p
            className="
              mt-2.5
              font-qadone
              text-[18px]
              leading-[1.12]
              tracking-[-0.02em]
              text-[#0E0B1D]
              sm:text-[19px]
            "
          >
            {fact.title}
          </p>

          {/* Card supporting information */}

          <p
            className="
              mt-2
              font-pogonia
              text-[12px]
              leading-[1.45]
              text-[#0E0B1D]/75
              sm:text-[13px]
            "
          >
            {fact.detail}
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}

/* ================================================================
   REFINED ORBIT SYSTEM
   ================================================================ */

function OrbitSystem({
  reduceMotion,
}: {
  reduceMotion: boolean;
}) {
  const orbitTime = useMotionValue(0);
  const elapsed = useRef(0);
  const pausedRef = useRef(false);

  useAnimationFrame((_time, delta) => {
    if (reduceMotion || pausedRef.current) return;

    elapsed.current += Math.min(delta, 50) / 1000;
    orbitTime.set(elapsed.current);
  });

  return (
    <motion.div
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: -15,
            }
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      exit={{
        opacity: 0,
        y: -10,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.7,
        ease: EASE,
      }}
      onPointerEnter={() => {
        pausedRef.current = true;
      }}
      onPointerLeave={() => {
        pausedRef.current = false;
      }}
      className="
        absolute
        left-1/2
        top-[5%]
        z-30
        h-[260px]
        w-[620px]
        -translate-x-1/2
        -translate-y-1/2
        origin-center
        scale-[0.72]
        sm:scale-[0.88]
        lg:scale-[0.94]
        xl:scale-100
      "
      aria-label="Animated highlights of Naily's education and professional journey"
    >

{/* Orbit paths — delicate celestial detailing */}

<svg
  aria-hidden="true"
  viewBox="0 0 620 260"
  fill="none"
  className="
    pointer-events-none
    absolute
    inset-0
    h-full
    w-full
    overflow-visible
  "
>
  <defs>
    <linearGradient
      id="naily-orbit-gradient"
      x1="0%"
      y1="0%"
      x2="100%"
      y2="35%"
    >
      <stop
        offset="0%"
        stopColor="#5A3B8C"
        stopOpacity="0.12"
      />
      <stop
        offset="35%"
        stopColor="#9D71E8"
        stopOpacity="0.58"
      />
      <stop
        offset="72%"
        stopColor="#A64C61"
        stopOpacity="0.33"
      />
      <stop
        offset="100%"
        stopColor="#5A3B8C"
        stopOpacity="0.18"
      />
    </linearGradient>

    <linearGradient
      id="naily-orbit-glint"
      x1="0%"
      y1="0%"
      x2="100%"
      y2="0%"
    >
      <stop offset="0%" stopColor="#C9C2E3" stopOpacity="0" />
      <stop offset="50%" stopColor="#E7D6AD" stopOpacity="0.9" />
      <stop offset="100%" stopColor="#C9C2E3" stopOpacity="0" />
    </linearGradient>

    <filter
      id="naily-orbit-glow"
      x="-100%"
      y="-100%"
      width="300%"
      height="300%"
    >
      <feGaussianBlur stdDeviation="3" />
    </filter>
  </defs>

  {/* Main elliptical path */}

  <motion.ellipse
    cx="310"
    cy="130"
    rx="190"
    ry="57"
    transform="rotate(-3 310 130)"
    stroke="url(#naily-orbit-gradient)"
    strokeWidth="1.6"
    initial={reduceMotion ? false : { pathLength: 0 }}
    animate={{ pathLength: 1 }}
    transition={{
      duration: reduceMotion ? 0 : 1.6,
      ease: EASE,
    }}
  />

  {/* Secondary hairline orbit */}

  <motion.ellipse
    cx="310"
    cy="130"
    rx="205"
    ry="69"
    transform="rotate(-3 310 130)"
    stroke="#5A3B8C"
    strokeOpacity="0.18"
    strokeWidth="0.75"
    initial={reduceMotion ? false : { pathLength: 0 }}
    animate={{ pathLength: 1 }}
    transition={{
      delay: reduceMotion ? 0 : 0.15,
      duration: reduceMotion ? 0 : 1.9,
      ease: EASE,
    }}
  />

  {/* Broken decorative arc:
      sits over the main orbit without forming another ring */}

  <motion.ellipse
    cx="310"
    cy="130"
    rx="190"
    ry="57"
    transform="rotate(-3 310 130)"
    stroke="#A64C61"
    strokeOpacity="0.48"
    strokeWidth="1.1"
    strokeDasharray="37 1200"
    strokeLinecap="round"
    initial={reduceMotion ? false : { opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{
      delay: reduceMotion ? 0 : 0.9,
      duration: reduceMotion ? 0 : 0.7,
    }}
  />

  {/* Fine intermittent star-dust accents */}

  {[
    [117, 126, 1.6],
    [145, 102, 1.1],
    [218, 76, 1.3],
    [390, 77, 1.4],
    [481, 103, 1.1],
    [501, 146, 1.6],
    [401, 182, 1.2],
    [232, 184, 1.1],
  ].map(([cx, cy, radius], index) => (
    <motion.circle
      key={index}
      cx={cx}
      cy={cy}
      r={radius}
      fill={
        index % 3 === 0
          ? '#D5B986'
          : index % 3 === 1
            ? '#A64C61'
            : '#9D71E8'
      }
      initial={
        reduceMotion
          ? false
          : { opacity: 0 }
      }
      animate={{
        opacity: reduceMotion
          ? 0.55
          : [0.15, 0.7, 0.25],
      }}
      transition={{
        duration: reduceMotion ? 0 : 4 + index * 0.3,
        delay: reduceMotion ? 0 : index * 0.2,
        repeat: reduceMotion ? 0 : Infinity,
        repeatType: 'mirror',
        ease: 'easeInOut',
      }}
    />
  ))}

  {/* Tiny moving glint on the main orbit */}

  {!reduceMotion && (
    <>
      <ellipse
        cx="310"
        cy="130"
        rx="190"
        ry="57"
        transform="rotate(-3 310 130)"
        stroke="url(#naily-orbit-glint)"
        strokeWidth="3.5"
        strokeDasharray="22 1200"
        strokeLinecap="round"
        opacity="0.35"
        filter="url(#naily-orbit-glow)"
      >
        <animate
          attributeName="stroke-dashoffset"
          from="0"
          to="-1194"
          dur="22s"
          repeatCount="indefinite"
        />
      </ellipse>

      <ellipse
        cx="310"
        cy="130"
        rx="190"
        ry="57"
        transform="rotate(-3 310 130)"
        stroke="#E7D6AD"
        strokeWidth="1.6"
        strokeDasharray="12 1200"
        strokeLinecap="round"
        opacity="0.75"
      >
        <animate
          attributeName="stroke-dashoffset"
          from="0"
          to="-1194"
          dur="22s"
          repeatCount="indefinite"
        />
      </ellipse>
    </>
  )}

  {/* A few quiet anchor points */}

  <circle cx="310" cy="130" r="2" fill="#A64C61" opacity="0.4" />
  <circle cx="108" cy="130" r="2" fill="#5A3B8C" opacity="0.45" />
  <circle cx="511" cy="130" r="1.5" fill="#5A3B8C" opacity="0.4" />
</svg>


      {facts.map((fact) => (
        <OrbitCard
          key={fact.id}
          fact={fact}
          reduceMotion={reduceMotion}
          orbitTime={orbitTime}
        />
      ))}
    </motion.div>
  );
}

/* ================================================================
   PERSONAL CAPTION
   ================================================================ */

function PersonalCaption({
  reduceMotion,
}: {
  reduceMotion: boolean;
}) {
  return (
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
      exit={{
        opacity: 0,
        y: 8,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.6,
        delay: reduceMotion ? 0 : 0.55,
        ease: EASE,
      }}
      className="
        absolute
        bottom-[-1%]
        right-[2%]
        z-40
        w-[66%]
        text-center
      "
    >
      <p
        className="
          font-pogonia
          text-[clamp(15px,1.2vw,18px)]
          leading-[1.3]
          tracking-[-0.025em]
          text-[#0E0B1D]
        "
      >
        I take the work seriously.
      </p>

      <p
        className="
          mt-1
          font-belyga
          text-[clamp(21px,1.9vw,28px)]
          leading-[1.15]
          text-[#5A3B8C]
        "
      >
        Myself? Not so much.
      </p>

      <motion.div
        aria-hidden="true"
        initial={
          reduceMotion
            ? false
            : { scaleX: 0 }
        }
        animate={{
          scaleX: 1,
        }}
        transition={{
          delay: reduceMotion ? 0 : 1.15,
          duration: reduceMotion ? 0 : 0.65,
          ease: EASE,
        }}
        className="
          mx-auto
          mt-2.5
          h-[1.5px]
          w-[78px]
          origin-left
          rounded-full
          bg-[#A64C61]/65
        "
      />
    </motion.div>
  );
}

/* ================================================================
   HUMAN REVEAL
   ================================================================ */

export function HumanReveal({
  reduceMotion,
}: HumanRevealProps) {
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const smoothX = useSpring(pointerX, {
    stiffness: 55,
    damping: 22,
  });

  const smoothY = useSpring(pointerY, {
    stiffness: 55,
    damping: 22,
  });

  const portraitX = useTransform(
    smoothX,
    [-0.5, 0.5],
    [-6, 6],
  );

  const portraitY = useTransform(
    smoothY,
    [-0.5, 0.5],
    [-4, 4],
  );

  function handlePointerMove(
    event: PointerEvent<HTMLDivElement>,
  ) {
    if (reduceMotion) return;

    const bounds =
      event.currentTarget.getBoundingClientRect();

    pointerX.set(
      (event.clientX - bounds.left) / bounds.width - 0.5,
    );

    pointerY.set(
      (event.clientY - bounds.top) /
        bounds.height -
        0.5,
    );
  }

  function resetPointer() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      className="
        relative
        mx-auto
        h-[450px]
        w-full
        max-w-[640px]
        overflow-visible
        sm:h-[510px]
        lg:h-[540px]
      "
    >
      {/* ==================================================== */}
      {/* EXISTING WINKING PORTRAIT — PRESERVED                  */}
      {/* ==================================================== */}

      <motion.div
        initial={
          reduceMotion
            ? false
            : {
                opacity: 0,
                y: 70,
                scale: 0.92,
              }
        }
        animate={{
          opacity: 1,
          y: 0,
          scale: 1,
        }}
        exit={{
          opacity: 0,
          y: 40,
          scale: 0.96,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.85,
          ease: EASE,
        }}
        className="
          pointer-events-none
          absolute
          bottom-[15%]
          right-[-4%]
          z-10
          h-[78%]
          w-[73%]
          origin-bottom
          sm:h-[82%]
          sm:w-[74%]
          lg:h-[85%]
          lg:w-[76%]
        "
      >
        <motion.div
          style={{
            x: reduceMotion ? 0 : portraitX,
            y: reduceMotion ? 0 : portraitY,
          }}
          className="relative h-full w-full"
        >
          <Image
            src="/images/naily-signature-peek.png"
            alt="Naily Ashvitha winking playfully"
            fill
            priority
            sizes="(max-width: 768px) 80vw, 520px"
            className="
              object-contain
              object-bottom
              drop-shadow-[0_25px_35px_rgba(48,30,85,0.12)]
            "
          />
        </motion.div>
      </motion.div>

      {/* REFINED ORBIT */}
      <OrbitSystem reduceMotion={reduceMotion} />

      {/* PERSONAL CAPTION */}
      <PersonalCaption reduceMotion={reduceMotion} />
    </div>
  );
}
