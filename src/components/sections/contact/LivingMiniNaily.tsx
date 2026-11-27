
'use client';

import Image from 'next/image';

import {
  motion,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';

/* ============================================================
   LIVING MINI-NAILY
   CONTACT CHARACTER — INTERACTIVE PROTOTYPE

   - Preserves the original portrait image
   - Gentle pointer-responsive portrait movement
   - Two approving nods on contact-link hover
   - Returns to neutral when the hover ends
   - No automatic winks
   - No facial overlays or fake eye animation
   - No interaction with page scroll controllers
   ============================================================ */

type LivingMiniNailyProps = {
  activeChannel: string | null;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
};

const EASE = [0.22, 1, 0.36, 1] as const;

export function LivingMiniNaily({
  activeChannel,
  pointerX,
  pointerY,
}: LivingMiniNailyProps) {
  const reduceMotion = Boolean(useReducedMotion());

  const targetRotateY = useTransform(
    pointerX,
    [-1, 1],
    [-3, 3],
  );

  const targetRotateX = useTransform(
    pointerY,
    [-1, 1],
    [2, -2],
  );

  const targetX = useTransform(
    pointerX,
    [-1, 1],
    [-7, 7],
  );

  const rotateY = useSpring(targetRotateY, {
    stiffness: 65,
    damping: 22,
    mass: 0.85,
  });

  const rotateX = useSpring(targetRotateX, {
    stiffness: 65,
    damping: 22,
    mass: 0.85,
  });

  const x = useSpring(targetX, {
    stiffness: 65,
    damping: 22,
    mass: 0.85,
  });

  const isNodding = activeChannel !== null;

  return (
    <div
      aria-label="An interactive portrait of Naily Ashvitha"
      role="img"
      className="
        relative isolate mx-auto
        flex h-[430px] w-full
        max-w-[540px]
        items-center justify-center
        sm:h-[540px]
        lg:h-[min(76vh,680px)]
        [perspective:1200px]
      "
    >
      {/* ----------------------------------------------
          SOFT PORTRAIT ATMOSPHERE
          ---------------------------------------------- */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          left-1/2 top-[46%]
          h-[72%] w-[82%]
          -translate-x-1/2 -translate-y-1/2
          rounded-full
          bg-[radial-gradient(ellipse,rgba(201,194,227,0.27)_0%,rgba(166,76,97,0.11)_45%,transparent_74%)]
          blur-[55px]
        "
      />

      <motion.div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          left-1/2 top-[49%]
          h-[67%] w-[67%]
          -translate-x-1/2 -translate-y-1/2
          rounded-full
          border border-[#C9C2E3]/15
        "
        animate={
          reduceMotion
            ? undefined
            : {
                scale: [1, 1.035, 1],
                opacity: [0.45, 0.8, 0.45],
              }
        }
        transition={{
          duration: 7,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* ----------------------------------------------
          POINTER-RESPONSIVE PORTRAIT
          ---------------------------------------------- */}

      <motion.div
        className="
          relative z-10 h-full w-full
          [transform-style:preserve-3d]
        "
        style={
          reduceMotion
            ? undefined
            : {
                x,
                rotateX,
                rotateY,
              }
        }
      >
        {/* --------------------------------------------
            CONTACT APPROVAL GESTURE

            Key changes on each new contact destination,
            restarting the two-nod sequence.

            The nod is intentionally temporary.
            It does not loop continuously on hover.
            -------------------------------------------- */}

        <motion.div
          key={activeChannel ?? 'rest'}
          initial={false}
          animate={
            reduceMotion || !isNodding
              ? {
                  rotateX: 0,
                  y: 0,
                }
              : {
                  rotateX: [0, 7, -1, 6, 0],
                  y: [0, 4, 0, 3, 0],
                }
          }
          transition={{
            duration: reduceMotion ? 0 : 0.9,
            ease: 'easeInOut',
            times: [0, 0.22, 0.45, 0.68, 1],
          }}
          className="
            relative h-full w-full
            [transform-style:preserve-3d]
            [transform-origin:50%_38%]
          "
        >
          <motion.div
            className="relative h-full w-full"
            animate={
              reduceMotion || isNodding
                ? { y: 0 }
                : { y: [0, -5, 0] }
            }
            transition={{
              duration: 6,
              repeat:
                reduceMotion || isNodding
                  ? 0
                  : Infinity,
              ease: 'easeInOut',
            }}
          >
            <Image
              src="/images/mini-naily-contact.png"
              alt=""
              fill
              sizes="
                (max-width: 640px) 90vw,
                (max-width: 1024px) 540px,
                540px
              "
              draggable={false}
              className="
                pointer-events-none
                select-none
                object-contain object-top
                [mask-image:linear-gradient(to_bottom,black_0%,black_58%,transparent_91%)]
              "
            />
          </motion.div>
        </motion.div>
      </motion.div>

      {/* ----------------------------------------------
          SMALL EDITORIAL SIGNATURE
          ---------------------------------------------- */}

      <motion.div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute bottom-[1%] left-1/2
          z-20 -translate-x-1/2
          whitespace-nowrap
          font-pogonia text-[10px]
          uppercase tracking-[0.22em]
          text-[#D8B7C6]/60
        "
        initial={
          reduceMotion
            ? false
            : { opacity: 0, y: 10 }
        }
        whileInView={{
          opacity: 1,
          y: 0,
        }}
        viewport={{ once: false, amount: 0.5 }}
        transition={{
          duration: 0.8,
          ease: EASE,
        }}
      >
        A little hello, one last time.
      </motion.div>
    </div>
  );
}
