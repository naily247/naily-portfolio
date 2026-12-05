
'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

type ArchitectureLayer =
  | 'interface'
  | 'backend'
  | 'systems'
  | null;

type LivingEditorialProps = {
  activeLayer: ArchitectureLayer;
  reduceMotion: boolean;
};

const EASE = [0.22, 1, 0.36, 1] as const;

const dust = [
  { x: 0, y: 0, size: 2.2, delay: 0 },
  { x: 24, y: -16, size: 1.5, delay: 0.09 },
  { x: 43, y: 8, size: 1.2, delay: 0.17 },
  { x: -19, y: -26, size: 1.4, delay: 0.13 },
  { x: 62, y: -25, size: 1.8, delay: 0.24 },
  { x: 10, y: 28, size: 1.1, delay: 0.19 },
  { x: -33, y: 11, size: 1.5, delay: 0.28 },
  { x: 37, y: -43, size: 1.2, delay: 0.32 },
] as const;

export function LivingEditorial({
  reduceMotion,
}: LivingEditorialProps) {
  const [greetingStep, setGreetingStep] = useState(0);

useEffect(() => {
  if (reduceMotion) return;

  const second = window.setTimeout(() => {
    setGreetingStep(1);
  }, 3400);

  const third = window.setTimeout(() => {
    setGreetingStep(2);
  }, 5900);

  return () => {
    window.clearTimeout(second);
    window.clearTimeout(third);
  };
}, [reduceMotion]);

const greetingScenes = [
  {
    title: 'Oh, hello!',
    subtitle: 'Fancy finding you here.',
  },
  {
    title: "Didn't see you there.",
    subtitle: 'Or did I?',
  },
  {
    title: 'Okay, maybe I did.',
    subtitle: 'Welcome to my little corner.',
  },
] as const;

const currentGreeting = greetingScenes[greetingStep];
  return (
    <div
      className="
        relative
        h-full
        min-h-[460px]
        w-full
        overflow-visible
        sm:min-h-[520px]
        lg:min-h-0
      "
      aria-label="Naily giving a playful two-finger salute"
    >
      {/* ================================================== */}
      {/* SALUTING NAILY — BOTTOM-ANCHORED VISUAL             */}
      {/* ================================================== */}

      <motion.div
        initial={
          reduceMotion
            ? false
            : {
                opacity: 0,
                y: 90,
                scale: 0.96,
              }
        }
        animate={{
          opacity: 1,
          y: 0,
          scale: 1,
        }}
        transition={{
          duration: reduceMotion ? 0 : 1.15,
          delay: reduceMotion ? 0 : 0.35,
          ease: EASE,
        }}
        className="
          pointer-events-none
          absolute
          bottom-0
          right-[-7%]
          z-10
          h-[96%]
          w-[96%]
          sm:right-[-9%]
          sm:h-[105%]
          sm:w-[100%]
          lg:right-[-12%]
          lg:h-[112%]
          lg:w-[108%]
        "
      >
        <Image
          src="/images/naily-signature-salute.png"
          alt="Naily with a cheeky expression, greeting visitors with a two-finger salute"
          fill
          priority
          sizes="(max-width: 640px) 96vw, (max-width: 1024px) 80vw, 620px"
          className="
            object-contain
            object-bottom
            drop-shadow-[0_16px_30px_rgba(48,30,85,0.07)]
          "
        />
      </motion.div>


{/* ================================================== */}
{/* CINEMATIC GREETING — ABOVE THE SALUTING PORTRAIT    */}
{/* ================================================== */}

<div
  className="
    pointer-events-none
    absolute
    left-[2%]
    top-[0%]
    z-20
    w-[94%]
    max-w-[440px]
    sm:left-[4%]
    sm:-top-[55px]
    lg:left-[4%]
    lg:-top-[125px]
  "
  aria-live="polite"
  aria-atomic="true"
>
  <AnimatePresence mode="wait" initial={false}>
    <motion.div
      key={greetingStep}
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: 22,
              rotate: -2,
              scale: 0.94,
            }
      }
      animate={{
        opacity: 1,
        y: 0,
        rotate: 0,
        scale: 1,
      }}
      exit={
        reduceMotion
          ? undefined
          : {
              opacity: 0,
              y: -16,
              rotate: 1,
              scale: 0.97,
            }
      }
      transition={{
        duration: reduceMotion ? 0 : 0.52,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <h2
        className="
          max-w-[440px]
          font-belyga
          text-[clamp(2.6rem,3.8vw,4.25rem)]
          leading-[1.03]
          tracking-[-0.045em]
          text-[#5A3B8C]
        "
      >
        {currentGreeting.title}
      </h2>

      <p
        className="
          mt-3
          font-pogonia
          text-[clamp(16px,1.3vw,19px)]
          leading-[1.5]
          tracking-[-0.01em]
          text-[#0E0B1D]/85
        "
      >
        {currentGreeting.subtitle}
      </p>
    </motion.div>
  </AnimatePresence>

  {/* Delicate editorial underline */}

  <motion.div
    aria-hidden="true"
    className="
      mt-5
      h-px
      w-[125px]
      origin-left
      bg-[#A64C61]/60
    "
    initial={
      reduceMotion
        ? false
        : { scaleX: 0, opacity: 0 }
    }
    animate={{
      scaleX: 1,
      opacity: 1,
    }}
    transition={{
      duration: reduceMotion ? 0 : 0.7,
      delay: reduceMotion ? 0 : 0.6,
    }}
  />
</div>


      {/* ================================================== */}
      {/* FINE GLITTER POWDER — ONE BRIEF REVEAL             */}
      {/* ================================================== */}

      {!reduceMotion && (
        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            left-[32%]
            top-[15%]
            z-30
            h-1
            w-1
            sm:left-[33%]
            lg:left-[27%]
          "
        >
          {dust.map((particle, index) => (
            <motion.span
              key={index}
              className="
                absolute
                rounded-full
              "
              style={{
                width: particle.size,
                height: particle.size,
                backgroundColor:
                  index % 3 === 0
                    ? '#E6D6AB'
                    : index % 3 === 1
                      ? '#D8C8ED'
                      : '#FFFFFF',
                boxShadow:
                  '0 0 4px rgba(216,200,237,0.55)',
              }}
              initial={{
                opacity: 0,
                x: 0,
                y: 0,
                scale: 0.4,
              }}
              animate={{
                opacity: [0, 0.8, 0.5, 0],
                x: particle.x,
                y: particle.y,
                scale: [0.4, 1.1, 0.8, 0],
              }}
              transition={{
                duration: 0.95,
                delay: 1.65 + particle.delay,
                ease: 'easeOut',
                times: [0, 0.3, 0.7, 1],
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
