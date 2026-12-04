
'use client';

import { useId, type ReactNode } from 'react';

export type ArcaneCategory =
  | 'interface'
  | 'application'
  | 'data'
  | 'workflow';

type CardProps = {
  category: ArcaneCategory;
  number: string;
  title: string;
  compact?: boolean;
  children?: ReactNode;
};

const cardStyles: Record<
  ArcaneCategory,
  {
    glow: string;
    accent: string;
    subtitle: string;
  }
> = {
  interface: {
    glow: 'rgba(201,194,227,0.5)',
    accent: '#E4D9FF',
    subtitle: 'THE EXPERIENCE',
  },
  application: {
    glow: 'rgba(166,76,97,0.52)',
    accent: '#E6B5C6',
    subtitle: 'THE LOGIC',
  },
  data: {
    glow: 'rgba(216,199,161,0.48)',
    accent: '#D8C7A1',
    subtitle: 'THE FOUNDATION',
  },
  workflow: {
    glow: 'rgba(157,113,232,0.48)',
    accent: '#C9B0F0',
    subtitle: 'THE PROCESS',
  },
};

/*
 * Four original engraved sigils.
 *
 * Each has the same ornamental framework, but
 * a different center structure representing its layer.
 */
function CardSigil({
  category,
  color,
}: {
  category: ArcaneCategory;
  color: string;
}) {
  const instanceId = useId();

const gradientId =
  `sigil-${category}-${instanceId}`;
  return (
    <svg
      viewBox="0 0 200 220"
      fill="none"
      aria-hidden="true"
      className="h-full w-full"
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="0"
          y1="0"
          x2="1"
          y2="1"
        >
          <stop stopColor="#F1DDE0" />
          <stop offset=".5" stopColor={color} />
          <stop offset="1" stopColor="#A64C61" />
        </linearGradient>
      </defs>

      {/* Shared celestial engraving */}

      <circle
        cx="100"
        cy="110"
        r="84"
        stroke={color}
        strokeOpacity=".32"
        strokeWidth=".7"
      />

      <circle
        cx="100"
        cy="110"
        r="68"
        stroke={color}
        strokeOpacity=".65"
        strokeWidth=".85"
      />

      <path
        d="M100 12 L113 26 L100 40 L87 26 Z"
        stroke={color}
        strokeWidth="1"
      />

      <path
        d="M100 180 L113 194 L100 208 L87 194 Z"
        stroke={color}
        strokeWidth="1"
      />

      <path
        d="M10 110 H32 M168 110 H190"
        stroke={color}
        strokeOpacity=".65"
      />

      {category === 'interface' && (
        <g
          stroke={`url(#${gradientId})`}
          strokeWidth="1.7"
        >
          <rect
            x="57"
            y="68"
            width="86"
            height="84"
            rx="9"
          />
          <path d="M57 89 H143" />
          <circle cx="70" cy="79" r="2" fill={color} />
          <circle cx="79" cy="79" r="2" fill={color} />
          <path d="M72 106 H128 M72 119 H111 M72 132 H121" />
          <path d="M119 119 L138 140 L124 142 L120 155 Z" />
        </g>
      )}

      {category === 'application' && (
        <g
          stroke={`url(#${gradientId})`}
          strokeWidth="1.7"
          strokeLinejoin="round"
        >
          <path d="M100 58 L144 84 V134 L100 160 L56 134 V84 Z" />
          <path d="M56 84 L100 110 L144 84 M100 110 V160" />
          <circle
            cx="100"
            cy="110"
            r="12"
            fill="#A64C61"
            fillOpacity=".25"
          />
          <path d="M90 110 H110 M100 100 V120" />
        </g>
      )}

      {category === 'data' && (
        <g
          stroke={`url(#${gradientId})`}
          strokeWidth="1.7"
        >
          <ellipse cx="100" cy="79" rx="38" ry="15" />
          <path d="M62 79 V137 C62 157 138 157 138 137 V79" />
          <path d="M62 108 C62 128 138 128 138 108" />
          <path d="M62 137 C62 157 138 157 138 137" />
          <path d="M100 48 V61 M100 157 V171" />
          <circle cx="100" cy="48" r="4" fill={color} />
        </g>
      )}

      {category === 'workflow' && (
        <g
          stroke={`url(#${gradientId})`}
          strokeWidth="1.7"
        >
          <circle cx="100" cy="72" r="15" />
          <circle cx="61" cy="133" r="15" />
          <circle cx="139" cy="133" r="15" />
          <path d="M91 85 L69 119 M109 85 L131 119 M77 133 H123" />
          <path d="M94 72 L100 78 L108 65" />
          <path d="M55 133 L60 138 L68 127" />
          <path d="M133 133 L138 138 L146 127" />
        </g>
      )}

      {/* Four shared connection points */}

      <circle cx="100" cy="42" r="3" fill={color} />
      <circle cx="100" cy="178" r="3" fill={color} />
      <circle cx="32" cy="110" r="3" fill={color} />
      <circle cx="168" cy="110" r="3" fill={color} />
    </svg>
  );
}

export function ArcaneToolkitCard({
  category,
  number,
  title,
  compact = false,
  children,
}: CardProps) {
  const visual = cardStyles[category];

  return (
    <div
      className="
        group/arcane
        relative
        isolate
        h-full
        w-full
        overflow-hidden
        rounded-[18px]
        border
        border-[#D8C7A1]/55
        bg-[#21162F]
        text-[#F1DDE0]
        shadow-[0_18px_50px_rgba(14,11,29,0.3)]
      "
      style={{
        ['--arcane-glow' as string]: visual.glow,
      }}
    >
      {/* Layered reflective surface */}

      <div
        className="
          absolute
          inset-0
          bg-[radial-gradient(ellipse_at_45%_15%,rgba(201,194,227,0.24),transparent_55%),linear-gradient(150deg,#50366C_0%,#21162F_52%,#482B4C_100%)]
        "
      />

      {/* Engraved inner and outer frames */}

      <div
        className="
          pointer-events-none
          absolute
          inset-[7px]
          rounded-[13px]
          border
          border-[#D8C7A1]/35
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          inset-[12px]
          rounded-[9px]
          border
          border-[#C9C2E3]/15
        "
      />

      {/* Moving reflected light when hovered */}

      <div
        className="
          pointer-events-none
          absolute
          -inset-y-16
          -left-2/3
          z-20
          w-1/2
          rotate-[22deg]
          bg-gradient-to-r
          from-transparent
          via-white/20
          to-transparent
          opacity-0
          blur-lg
          transition-[transform,opacity]
          duration-1000
          group-hover/arcane:translate-x-[350%]
          group-hover/arcane:opacity-100
          group-focus-within/arcane:translate-x-[350%]
          group-focus-within/arcane:opacity-100
        "
      />

      {/* Metallic top detailing */}

      <div
        className="
          absolute
          inset-x-6
          top-5
          z-10
          flex
          items-center
          justify-between
          font-pogonia
          text-[10px]
          tracking-[0.13em]
          text-[#D8C7A1]
        "
      >
        <span>{number} / 04</span>
        <span>✧</span>
      </div>

      {/* Main symbol */}

      <div
        className={`
          relative
          z-10
          mx-auto
          flex
          items-center
          justify-center
          ${
            compact
              ? 'mt-9 h-[46%] w-[70%]'
              : 'mt-12 h-[48%] w-[74%]'
          }
        `}
      >
        <div
          className="
            pointer-events-none
            absolute
            inset-[18%]
            rounded-full
            blur-[30px]
            transition-transform
            duration-700
            group-hover/arcane:scale-125
            group-focus-within/arcane:scale-125
          "
          style={{
            backgroundColor: visual.glow,
            opacity: 0.24,
          }}
        />

        <CardSigil
          category={category}
          color={visual.accent}
        />
      </div>

      {/* Bottom card identity */}

      <div
        className="
          relative
          z-10
          px-5
          text-center
        "
      >
        <p
          className="
            font-pogonia
            text-[9px]
            uppercase
            tracking-[0.15em]
            text-[#D8C7A1]/80
          "
        >
          {visual.subtitle}
        </p>

        <h3
          className={`
            mt-2
            font-belyga
            leading-[1.12]
            ${
              compact
                ? 'text-[clamp(1.2rem,1.6vw,1.65rem)]'
                : 'text-[clamp(1.55rem,2vw,2.15rem)]'
            }
          `}
        >
          {title}
        </h3>
      </div>

      {children}

      {/* Premium edge illumination */}

      <div
        className="
          pointer-events-none
          absolute
          inset-0
          rounded-[18px]
          opacity-0
          shadow-[inset_0_0_24px_rgba(216,199,161,0.18),0_0_32px_var(--arcane-glow)]
          transition-opacity
          duration-500
          group-hover/arcane:opacity-100
          group-focus-within/arcane:opacity-100
        "
      />
    </div>
  );
}
