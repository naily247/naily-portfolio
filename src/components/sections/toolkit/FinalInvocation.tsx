
'use client';

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react';

import type { MotionValue } from 'motion/react';

type Props = {
  progress?: MotionValue<number>;
};

const STARS = Array.from({ length: 34 }, (_, i) => ({
  x: 35 + ((i * 127) % 630),
  y: 22 + ((i * 83) % 390),
  r: i % 5 === 0 ? 2 : 1,
}));

function CelestialArtifact({
  progress,
  reduceMotion,
}: {
  progress: MotionValue<number>;
  reduceMotion: boolean;
}) {
  const phases = [0, 0.12, 0.42, 0.67, 0.88, 1];

  // Four pieces separate, then reunite.
  const haloX = useTransform(
    progress,
    phases,
    [0, 0, -140, -18, 0, 0],
  );
  const haloY = useTransform(
    progress,
    phases,
    [0, 0, -75, -12, 0, 0],
  );

  const latticeX = useTransform(
    progress,
    phases,
    [0, 0, 132, 12, 0, 0],
  );
  const latticeY = useTransform(
    progress,
    phases,
    [0, 0, -57, -10, 0, 0],
  );

  const coreY = useTransform(
    progress,
    phases,
    [0, 0, 105, 14, 0, 0],
  );

  const orbitX = useTransform(
    progress,
    phases,
    [0, 0, -30, 0, 0, 0],
  );
  const orbitY = useTransform(
    progress,
    phases,
    [0, 0, 125, 18, 0, 0],
  );

  const ringOpacity = useTransform(
    progress,
    [0, 0.12, 0.42, 0.61, 0.8, 1],
    [1, 1, 1, 0.65, 0, 0],
  );

  const envelopeOpacity = useTransform(
    progress,
    [0, 0.49, 0.65, 0.77, 0.94],
    [0, 0, 1, 1, 0],
  );

  const envelopeScale = useTransform(
    progress,
    [0.49, 0.65, 0.84, 1],
    [0.65, 1, 1.07, 1.2],
  );

  const flapScaleY = useTransform(
    progress,
    [0.63, 0.73, 0.86, 1],
    [1, 1, -0.92, -0.92],
  );

const sealOpacity = useTransform(
  progress,
  [0.6, 0.72, 0.85],
  [1, 1, 0],
);

  const letterY = useTransform(
    progress,
    [0.67, 0.77, 0.91, 1],
    [0, 0, -76, -76],
  );

  const letterOpacity = useTransform(
    progress,
    [0.66, 0.78, 0.91, 1],
    [0, 0.35, 1, 0],
  );

  const centralBloom = useTransform(
    progress,
    [0, 0.28, 0.58, 0.82, 1],
    [0.22, 0.55, 0.38, 0.85, 0],
  );

  const bloomScale = useTransform(
    progress,
    [0, 0.6, 0.86, 1],
    [0.8, 1, 1.5, 3.8],
  );

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto w-full max-w-[540px]"
    >
      {/* Atmospheric radiance */}

      <motion.div
        style={{
          opacity: centralBloom,
          scale: bloomScale,
        }}
        className="
          pointer-events-none
          absolute left-1/2 top-1/2
          h-[45%] w-[45%]
          -translate-x-1/2 -translate-y-1/2
          rounded-full
          bg-[#C9C2E3]/40
          blur-[85px]
        "
      />

      <svg
        viewBox="0 0 700 440"
        fill="none"
        className="
          relative z-10
          h-auto w-full
          overflow-visible
          drop-shadow-[0_16px_28px_rgba(14,11,29,0.12)]
        "
      >
        <defs>
          <linearGradient
            id="finaleGold"
            x1="0"
            y1="0"
            x2="1"
            y2="1"
          >
            <stop stopColor="#FFF2D6" />
            <stop offset=".45" stopColor="#D8C7A1" />
            <stop offset="1" stopColor="#A64C61" />
          </linearGradient>

          <linearGradient
            id="finalePearl"
            x1="0"
            y1="0"
            x2="1"
            y2="1"
          >
            <stop stopColor="#F1DDE0" />
            <stop offset=".5" stopColor="#C9C2E3" />
            <stop offset="1" stopColor="#5A3B8C" />
          </linearGradient>

          <radialGradient id="finaleCrystal">
            <stop stopColor="#FFF8E8" />
            <stop offset=".36" stopColor="#C9C2E3" />
            <stop offset="1" stopColor="#5A3B8C" />
          </radialGradient>
        </defs>

        {/* Background stars */}

        {STARS.map((star, i) => (
          <motion.circle
            key={i}
            cx={star.x}
            cy={star.y}
            r={star.r}
            fill={i % 3 === 0 ? '#D8C7A1' : '#C9C2E3'}
            animate={
              reduceMotion
                ? undefined
                : {
                    opacity: [0.2, 0.72, 0.2],
                  }
            }
            transition={{
              duration: 3 + (i % 6) * 0.35,
              delay: i * 0.09,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}

        {/* Ring I — Interface */}

        <motion.g
          style={{
            x: haloX,
            y: haloY,
            opacity: ringOpacity,
            transformOrigin: '350px 220px',
          }}
        >
          <circle
            cx="350"
            cy="220"
            r="103"
            stroke="url(#finaleGold)"
            strokeWidth="2"
          />
          <circle
            cx="350"
            cy="220"
            r="94"
            stroke="#C9C2E3"
            strokeOpacity=".65"
            strokeWidth=".8"
          />
          <circle
            cx="350"
            cy="220"
            r="110"
            stroke="#D8C7A1"
            strokeOpacity=".28"
            strokeDasharray="3 9"
          />
          {[0, 90, 180, 270].map((angle) => {
            const radians = (angle * Math.PI) / 180;
            return (
              <circle
                key={angle}
                cx={350 + Math.cos(radians) * 103}
                cy={220 + Math.sin(radians) * 103}
                r="4"
                fill="#C9C2E3"
                stroke="#D8C7A1"
                strokeWidth="1"
              />
            );
          })}
        </motion.g>

        {/* Ring II — Application */}

        <motion.g
          style={{
            x: latticeX,
            y: latticeY,
            opacity: ringOpacity,
            transformOrigin: '350px 220px',
          }}
        >
          <circle
            cx="350"
            cy="220"
            r="76"
            stroke="#A64C61"
            strokeWidth="1.4"
            strokeDasharray="8 5"
          />
          <path
            d="
              M350 144 L416 182 L416 258
              L350 296 L284 258 L284 182 Z
              M350 144 V296
              M284 182 L416 258
              M416 182 L284 258
            "
            stroke="url(#finaleGold)"
            strokeWidth="1.15"
            strokeOpacity=".85"
          />
        </motion.g>

        {/* Ring III — Data & Services */}

        <motion.g
          style={{
            y: coreY,
            opacity: ringOpacity,
            transformOrigin: '350px 220px',
          }}
        >
          <circle
            cx="350"
            cy="220"
            r="40"
            stroke="#D8C7A1"
            strokeOpacity=".75"
          />
          <path
            d="
              M350 176 L382 207 L371 252
              L350 266 L329 252 L318 207 Z
            "
            fill="url(#finaleCrystal)"
            fillOpacity=".85"
            stroke="#FFF2D6"
            strokeWidth="1.5"
          />
          <path
            d="M350 176 L350 266 M318 207 H382 M318 207 L371 252 M382 207 L329 252"
            stroke="#F1DDE0"
            strokeOpacity=".5"
          />
        </motion.g>

        {/* Ring IV — Tools & Workflow */}

        <motion.g
          style={{
            x: orbitX,
            y: orbitY,
            opacity: ringOpacity,
            transformOrigin: '350px 220px',
          }}
        >
          <ellipse
            cx="350"
            cy="220"
            rx="142"
            ry="57"
            stroke="url(#finalePearl)"
            strokeWidth="1.7"
            transform="rotate(-28 350 220)"
          />
          <ellipse
            cx="350"
            cy="220"
            rx="142"
            ry="57"
            stroke="#D8C7A1"
            strokeOpacity=".5"
            strokeWidth=".9"
            transform="rotate(28 350 220)"
          />
          <circle
            cx="230"
            cy="286"
            r="5"
            fill="#9D71E8"
          />
          <circle
            cx="470"
            cy="154"
            r="5"
            fill="#D8C7A1"
          />
        </motion.g>

        {/* The correspondence artifact */}

        <motion.g
          style={{
            opacity: envelopeOpacity,
            scale: envelopeScale,
            transformOrigin: '350px 220px',
          }}
        >
          {/* Envelope body */}

          <rect
            x="224"
            y="151"
            width="252"
            height="157"
            rx="9"
            fill="#342442"
            stroke="#D8C7A1"
            strokeWidth="2"
          />

          <path
            d="M224 158 L350 245 L476 158"
            stroke="#D8C7A1"
            strokeOpacity=".65"
          />

          <path
            d="M224 307 L323 224 M476 307 L377 224"
            stroke="#C9C2E3"
            strokeOpacity=".5"
          />

          {/* Letter rising from envelope */}

          <motion.g
            style={{
              y: letterY,
              opacity: letterOpacity,
            }}
          >
            <rect
              x="257"
              y="168"
              width="186"
              height="119"
              rx="4"
              fill="#F1DDE0"
              stroke="#D8C7A1"
              strokeWidth="1.3"
            />
            <path
              d="M283 205 H417 M294 222 H406 M310 239 H390"
              stroke="#5A3B8C"
              strokeOpacity=".5"
            />
            <path
              d="M350 184 L356 192 L350 200 L344 192 Z"
              fill="#A64C61"
            />
          </motion.g>

          {/* Folding celestial flap */}

          <motion.path
            d="M224 153 L350 243 L476 153 Z"
            fill="#5A3B8C"
            stroke="#D8C7A1"
            strokeWidth="1.6"
            style={{
              scaleY: flapScaleY,
              transformOrigin: '350px 153px',
            }}
          />

          {/* The gold correspondence seal */}

          <motion.g
  style={{ opacity: sealOpacity }}
>
            <circle
              cx="350"
              cy="243"
              r="20"
              fill="#A64C61"
              stroke="#D8C7A1"
              strokeWidth="2"
            />
            <path
              d="M350 229 L355 239 L366 243 L355 247 L350 258 L345 247 L334 243 L345 239 Z"
              fill="#F1DDE0"
            />
          </motion.g>
        </motion.g>
      </svg>
    </div>
  );
}

/* ============================================================ */
/* THE FINAL INVOCATION                                        */
/* ============================================================ */

export function FinalInvocation({ progress }: Props) {
  const fallback = useMotionValue(0);
  const scroll = progress ?? fallback;
  const reduceMotion = Boolean(useReducedMotion());

  const firstLine = useTransform(
    scroll,
    [0, 0.13, 0.26, 0.36],
    [1, 1, 0.6, 0],
  );

  const secondLine = useTransform(
    scroll,
    [0.19, 0.32, 0.48, 0.62],
    [0, 1, 1, 0],
  );

  const thirdLine = useTransform(
    scroll,
    [0.51, 0.66, 0.84, 1],
    [0, 1, 1, 0],
  );

  const contentOpacity = useTransform(
    scroll,
    [0, 0.74, 0.95, 1],
    [1, 1, 0.35, 0],
  );

  return (
<section
  aria-label="The final invocation"
  className="
    relative isolate
    flex flex-col
    items-center justify-center
    overflow-hidden
    px-5 py-8
    sm:py-10
    lg:py-12
  "
>
      {/* A gentle change of atmosphere, not a hard cut */}

      <div
        aria-hidden="true"
        className="
          absolute inset-0
          bg-[radial-gradient(ellipse_at_center,rgba(201,194,227,0.24)_0%,rgba(90,59,140,0.06)_42%,transparent_75%)]
        "
      />

      <motion.div
        style={{ opacity: contentOpacity }}
        className="
          relative z-10
          mx-auto flex w-full max-w-[1100px]
          flex-col items-center text-center
        "
      >
        <p
          className="
            font-pogonia
            text-[10px]
            uppercase tracking-[0.22em]
            text-[#A64C61]
          "
        >
          06 / The Final Invocation
        </p>

        <div className="relative mt-4 w-full">
          <CelestialArtifact
            progress={scroll}
            reduceMotion={reduceMotion}
          />
        </div>

        {/* Real HTML copy, independent of the artwork */}

<div
  className="
    relative -mt-3
    h-[82px] w-full
    sm:-mt-5
    lg:-mt-7
  "
>
          <motion.h3
            style={{ opacity: firstLine }}
            className="
              absolute inset-x-0 top-0
              font-belyga
              text-[clamp(1.8rem,3.9vw,3.8rem)]
              leading-[1.12]
              text-[#0E0B1D]
            "
          >
            Every creation begins with a spark.
          </motion.h3>

          <motion.h3
            style={{ opacity: secondLine }}
            className="
              absolute inset-x-0 top-0
              font-belyga
              text-[clamp(1.8rem,3.9vw,3.8rem)]
              leading-[1.12]
              text-[#5A3B8C]
            "
          >
            Ideas become something extraordinary.
          </motion.h3>

          <motion.h3
            style={{ opacity: thirdLine }}
            className="
              absolute inset-x-0 top-0
              font-belyga
              text-[clamp(1.8rem,3.9vw,3.8rem)]
              leading-[1.12]
              text-[#0E0B1D]
            "
          >
            What shall we create next?
          </motion.h3>
        </div>

        <p
          className="
            mt-2 font-pogonia
            text-[12px] uppercase
            tracking-[0.13em]
            text-[#5A3B8C]/65
          "
        >
          Scroll to open the invitation
        </p>
      </motion.div>
    </section>
  );
}
