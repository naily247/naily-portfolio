'use client';

import { useId } from 'react';

import {
  motion,
  useTransform,
} from 'motion/react';

import type { MotionValue } from 'motion/react';

import {
  AboutAlloySculpture,
} from './AboutAlloySculpture';

type Material = 'champagne' | 'copper' | 'titanium';

type Emblem = 'stack' | 'processor' | 'interface';

type Capability = {
  title: string;
  description: string;
  material: Material;
  emblem: Emblem;
  start: number;
  end: number;
  rotation: number;
};

const CAPABILITIES: readonly Capability[] = [
  {
    title: 'Full-Stack',
    description: 'End-to-end applications',
    material: 'champagne',
    emblem: 'stack',
    start: 0.8,
    end: 0.86,
    rotation: -3,
  },
  {
    title: 'Backend',
    description: 'APIs, logic & databases',
    material: 'copper',
    emblem: 'processor',
    start: 0.84,
    end: 0.9,
    rotation: 3,
  },
  {
    title: 'UI Development',
    description: 'Interfaces & interactions',
    material: 'titanium',
    emblem: 'interface',
    start: 0.88,
    end: 0.94,
    rotation: -2,
  },
];

const METALS: Record<Material, readonly string[]> = {
  champagne: [
    '#6D5C43',
    '#C7AF88',
    '#FFF2D7',
    '#A38B65',
    '#F5DDB4',
    '#726046',
  ],
  copper: [
    '#713F28',
    '#C58B65',
    '#FFE0B9',
    '#985B39',
    '#DCAA83',
    '#643722',
  ],
  titanium: [
    '#51565D',
    '#9AA2AA',
    '#F4F6F7',
    '#717A85',
    '#C8D0D6',
    '#4D535B',
  ],
};

/* ============================================================
   ORIGINAL SCULPTURAL METAL GEOMETRY
   ============================================================ */

function EmblemGeometry({
  emblem,
}: {
  emblem: Emblem;
}) {
  switch (emblem) {
    case 'stack':
      return (
        <>
          <path d="M64 16 108 39 64 62 20 39Z" />
          <path d="M20 39V62L64 85 108 62V39" />
          <path d="M64 62V85" />

          <path d="M20 76 64 99 108 76" />
          <path d="M20 92 64 115 108 92" />
        </>
      );

    case 'processor':
      return (
        <>
          <rect
            x="33"
            y="33"
            width="62"
            height="62"
            rx="12"
          />

          <rect
            x="47"
            y="47"
            width="34"
            height="34"
            rx="5"
          />

          <path d="
            M46 33V17
            M64 33V17
            M82 33V17

            M46 95V111
            M64 95V111
            M82 95V111

            M33 46H17
            M33 64H17
            M33 82H17

            M95 46H111
            M95 64H111
            M95 82H111
          " />

          <path d="M55 64 61 70 74 55" />
        </>
      );

    case 'interface':
      return (
        <>
          <path d="
            M34 21H106
            Q116 21 116 31
            V82
            Q116 92 106 92
          " />

          <rect
            x="12"
            y="34"
            width="88"
            height="72"
            rx="11"
          />

          <path d="M12 54H100" />

          <path d="M25 44H26 M36 44H37" />

          <path d="M44 70 34 80 44 90" />
          <path d="M67 70 77 80 67 90" />
          <path d="M60 67 51 93" />
        </>
      );
  }
}

/* ============================================================
   METALLIC EMBLEM

   Layered strokes simulate rounded metal geometry,
   edge reflections and material depth.
   ============================================================ */

function MetallicEmblem({
  emblem,
  material,
}: {
  emblem: Emblem;
  material: Material;
}) {
  const uid = useId();

  const colors = METALS[material];

  const metalId = `${uid}-metal`;
  const highlightId = `${uid}-highlight`;
  const shadowId = `${uid}-shadow`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 128 128"
      fill="none"
      className="block h-full w-full"
    >
      <defs>
        <linearGradient
          id={metalId}
          x1="12"
          y1="4"
          x2="104"
          y2="124"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={colors[0]} />
          <stop offset="18%" stopColor={colors[1]} />
          <stop offset="32%" stopColor={colors[2]} />
          <stop offset="45%" stopColor={colors[3]} />
          <stop offset="58%" stopColor={colors[4]} />
          <stop offset="76%" stopColor={colors[2]} />
          <stop offset="100%" stopColor={colors[5]} />
        </linearGradient>

        <linearGradient
          id={highlightId}
          x1="22"
          y1="12"
          x2="105"
          y2="118"
          gradientUnits="userSpaceOnUse"
        >
          <stop
            offset="0%"
            stopColor="#FFFFFF"
            stopOpacity="0.95"
          />

          <stop
            offset="32%"
            stopColor="#FFFFFF"
            stopOpacity="0.65"
          />

          <stop
            offset="48%"
            stopColor="#FFFFFF"
            stopOpacity="0.05"
          />

          <stop
            offset="72%"
            stopColor="#FFFFFF"
            stopOpacity="0.65"
          />

          <stop
            offset="100%"
            stopColor="#FFFFFF"
            stopOpacity="0.08"
          />
        </linearGradient>

        <filter
          id={shadowId}
          x="-30%"
          y="-30%"
          width="160%"
          height="180%"
        >
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="3"
            floodColor={colors[0]}
            floodOpacity="0.25"
          />
        </filter>
      </defs>

      <g
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={`url(#${shadowId})`}
      >
        {/* Dark sculpted edge */}
        <g
          stroke={colors[0]}
          strokeWidth="9"
        >
          <EmblemGeometry emblem={emblem} />
        </g>

        {/* Main reflective material */}
        <g
          stroke={`url(#${metalId})`}
          strokeWidth="6.8"
        >
          <EmblemGeometry emblem={emblem} />
        </g>

        {/* Thin reflected highlight */}
        <g
          transform="translate(-0.7 -0.8)"
          stroke={`url(#${highlightId})`}
          strokeWidth="1.4"
        >
          <EmblemGeometry emblem={emblem} />
        </g>
      </g>
    </svg>
  );
}

/* ============================================================
   CAPABILITY — NO CARD CONTAINER
   ============================================================ */

function CapabilityItem({
  capability,
  progress,
  animated,
}: {
  capability: Capability;
  progress: MotionValue<number>;
  animated: boolean;
}) {
  const opacity = useTransform(
    progress,
    [0, capability.start, capability.end, 1],
    [0, 0, 1, 1],
  );

  const y = useTransform(
    progress,
    [0, capability.start, capability.end, 1],
    [24, 24, 0, 0],
  );

  const rotateZ = useTransform(
    progress,
    [0, capability.start, capability.end, 1],
    [capability.rotation, capability.rotation, 0, 0],
  );

  const scale = useTransform(
    progress,
    [0, capability.start, capability.end, 1],
    [0.96, 0.96, 1, 1],
  );

  return (
    <motion.li
      className="aether-about-capability"
      style={
        animated
          ? {
              opacity,
              y,
              rotateZ,
              scale,
              transformOrigin: 'bottom center',
            }
          : undefined
      }
    >
<div className="aether-about-emblem-stage">
  <AboutAlloySculpture
    emblem={capability.emblem}
    fallback={
      <MetallicEmblem
        emblem={capability.emblem}
        material={capability.material}
      />
    }
  />
</div>

      <div>
        <h4 className="aether-about-capability-title font-belyga">
          {capability.title}
        </h4>

        <p className="aether-about-capability-description font-pogonia">
          {capability.description}
        </p>
      </div>
    </motion.li>
  );
}

/* ============================================================
   ABOUT — EDITORIAL COMPOSITION
   ============================================================ */

export function AboutContent({
  progress,
  animated,
}: {
  progress: MotionValue<number>;
  animated: boolean;
}) {
  return (
    <div className="aether-about-content">

      <p className="aether-about-label font-pogonia">
        About me
      </p>

      <h3 className="aether-about-heading font-belyga">
        <span className="aether-about-metal-graphite">
          I build the logic.
        </span>

        <span className="aether-about-metal-copper">
          And the experience.
        </span>
      </h3>

      <div className="aether-about-biography font-pogonia">
        <p>
          I&apos;m Naily Ashvitha, a software engineering undergraduate. 
          I enjoy building applications from the ground up, working on both the interfaces people use and the system behind them. 
          I like understanding how things work and finding ways to make them work better.
        </p>

        <p>
          For me, how an application feels to use is just as important as how it functions.
        </p>
      </div>

      <ul className="aether-about-capabilities">
        {CAPABILITIES.map((capability) => (
          <CapabilityItem
            key={capability.emblem}
            capability={capability}
            progress={progress}
            animated={animated}
          />
        ))}
      </ul>

    </div>
  );
}