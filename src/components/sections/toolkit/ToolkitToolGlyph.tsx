
'use client';

import type { CSSProperties } from 'react';

import type { ArcaneCategory } from './ArcaneToolkitCard';

import { getTechnologyVisual } from './toolkit.visuals';

type Props = {
  name: string;
  category: ArcaneCategory;
  primary?: boolean;
  compact?: boolean;
};

const tones: Record<
  ArcaneCategory,
  {
    surface: string;
    glow: string;
    edge: string;
  }
> = {
  interface: {
    surface: 'linear-gradient(145deg,#535459,#3B2923)',
    glow: 'rgba(205,193,180,0.5)',
    edge: '#CDC1B4',
  },
  application: {
    surface: 'linear-gradient(145deg,#582630,#222123)',
    glow: 'rgba(154,77,72,0.5)',
    edge: '#D6A787',
  },
  data: {
    surface: 'linear-gradient(145deg,#535459,#312339)',
    glow: 'rgba(231,210,178,0.48)',
    edge: '#E7D2B2',
  },
  workflow: {
    surface: 'linear-gradient(145deg,#765040,#222123)',
    glow: 'rgba(195,138,96,0.45)',
    edge: '#C5B6A6',
  },
};

export function ToolkitToolGlyph({
  name,
  category,
  primary = false,
  compact = false,
}: Props) {
  const visual = getTechnologyVisual(name);
  const Icon = visual.icon;
  const tone = tones[category];

  const properties = {
    '--glyph-glow': tone.glow,
    '--glyph-edge': tone.edge,
  } as CSSProperties;

  return (
    <div
      title={name}
      style={properties}
      className={`
        group/glyph
        relative
        flex
        flex-col
        items-center
        gap-2
        ${compact ? 'w-[74px]' : 'w-[90px]'}
      `}
    >
      <div
        className={`
          relative
          isolate
          flex
          shrink-0
          items-center
          justify-center
          overflow-hidden
          rounded-[22px]
          border
          border-[#E7D2B2]/55
          shadow-[0_12px_28px_rgba(23,19,17,0.22),0_0_24px_var(--glyph-glow)]
          transition-[transform,box-shadow]
          duration-500
          group-hover/glyph:-translate-y-1
          group-hover/glyph:rotate-[3deg]
          group-hover/glyph:shadow-[0_18px_36px_rgba(23,19,17,0.3),0_0_38px_var(--glyph-glow)]
          ${compact
            ? 'h-[64px] w-[64px]'
            : 'h-[78px] w-[78px]'}
        `}
        style={{
          background: tone.surface,
        }}
      >
        {/* Soft material illumination */}

        <div
          aria-hidden="true"
          className="
            absolute
            inset-0
            bg-[radial-gradient(circle_at_32%_20%,rgba(255,255,255,0.22),transparent_58%)]
          "
        />

        {/* Fine engraved border */}

        <div
          aria-hidden="true"
          className="
            absolute
            inset-[5px]
            rounded-[17px]
            border
            border-white/15
          "
        />

        {/* Highlight glides across the tile */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            -left-full
            top-[-30%]
            h-[160%]
            w-[50%]
            rotate-[24deg]
            bg-gradient-to-r
            from-transparent
            via-white/25
            to-transparent
            blur-md
            transition-transform
            duration-700
            group-hover/glyph:translate-x-[470%]
          "
        />

        <Icon
          aria-hidden="true"
          className={`
            relative
            z-10
            drop-shadow-[0_0_12px_rgba(246,240,231,0.28)]
            ${compact
              ? 'h-[27px] w-[27px]'
              : 'h-[32px] w-[32px]'}
          `}
          style={{
            color:
              visual.color === '#FFFFFF'
                ? '#F6F0E7'
                : visual.color,
          }}
        />

        {primary && (
          <span
            aria-hidden="true"
            className="
              absolute
              right-2
              top-2
              h-1.5
              w-1.5
              rounded-full
              bg-[#F6F0E7]
              shadow-[0_0_10px_#E7D2B2]
            "
          />
        )}
      </div>

      <span
        className="
          max-w-full
          text-center
          font-pogonia
          text-[10px]
          font-medium
          leading-[1.3]
          text-[#171311]
        "
      >
        {name}
      </span>
    </div>
  );
}
