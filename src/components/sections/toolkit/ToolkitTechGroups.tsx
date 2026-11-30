
'use client';

import type {
  FocusEvent,
} from 'react';

import type {
  ToolkitEngineLayerId,
} from './ToolkitEngineScene';

import {
  toolkitCategories,
  toolkitCategoryInventory,
  toolkitTechnologies,
} from './toolkit.data';

type ToolkitTechGroupsProps = {
  activeLayer: ToolkitEngineLayerId | null;
  onLayerChange: (
    layer: ToolkitEngineLayerId | null,
  ) => void;
};

/*
 * ============================================================
 * FOUR CAPABILITY GROUPS
 * ============================================================
 *
 * Labels, descriptions and technology names come from the
 * shared Toolkit data source.
 *
 * Each group shows:
 *   - The complete category's technology count
 *   - Its curated 3D architecture technologies
 *
 * The full 52-item inventory belongs to the magical
 * card-reading experience.
 *
 * This avoids overcrowding the 3D scene.
 * ============================================================
 */

const positions = [
  'left-[2%] top-[8%]',
  'right-[1%] top-[22%]',
  'right-[3%] bottom-[13%]',
  'left-[3%] bottom-[8%]',
] as const;

const categoryIds: ToolkitEngineLayerId[] = [
  'interface',
  'application',
  'data',
  'workflow',
];

const capabilityGroups = categoryIds.map((id, index) => {
  const category = toolkitCategories.find(
    (item) => item.id === id,
  );

  const technologies = toolkitTechnologies.filter(
    (technology) => technology.category === id,
  );

  return {
    id,
    number: category?.number ?? String(index + 1).padStart(2, '0'),
    label: category?.label ?? id,
    description: category?.description ?? '',
    technologies,
    totalCount: toolkitCategoryInventory[id].length,
    position: positions[index],
  };
});

/*
 * ============================================================
 * INTERACTIVE CAPABILITY LABELS
 * ============================================================
 */

export function ToolkitTechGroups({
  activeLayer,
  onLayerChange,
}: ToolkitTechGroupsProps) {
  const handleBlur = (
    event: FocusEvent<HTMLElement>,
  ) => {
    /*
     * Do not deactivate if focus is moving to
     * another element inside the same group.
     */
    if (
      !event.currentTarget.contains(
        event.relatedTarget,
      )
    ) {
      onLayerChange(null);
    }
  };

  return (
    <div
      className="
        pointer-events-none
        absolute
        inset-0
        z-20
      "
    >
      <div
        className="
          relative
          mx-auto
          h-full
          w-full
          max-w-[1500px]
        "
      >
        {capabilityGroups.map((group) => {
          const active = activeLayer === group.id;

          const anotherActive =
            activeLayer !== null && !active;

          return (
            <article
              key={group.id}
              tabIndex={0}
              aria-label={`Explore ${group.label}, ${group.totalCount} technologies`}
              className={[
                'pointer-events-auto',
                'absolute',
                'w-[270px]',
                'max-w-[46%]',
                'outline-none',
                'transition-[opacity,transform]',
                'duration-500',
                'ease-[cubic-bezier(0.22,1,0.36,1)]',
                'focus-visible:rounded-lg',
                'focus-visible:outline',
                'focus-visible:outline-2',
                'focus-visible:outline-offset-4',
                'focus-visible:outline-[#5A3B8C]',
                group.position,
                active
                  ? 'scale-[1.025] opacity-100'
                  : anotherActive
                    ? 'opacity-40'
                    : 'opacity-80',
              ].join(' ')}
              onPointerEnter={() => {
                onLayerChange(group.id);
              }}
              onPointerLeave={() => {
                onLayerChange(null);
              }}
              onFocus={() => {
                onLayerChange(group.id);
              }}
              onBlur={handleBlur}
            >
              {/* ======================================== */}
              {/* CATEGORY HEADER                          */}
              {/* ======================================== */}

              <div
                className="
                  border-t
                  border-[#5A3B8C]/25
                  pt-3
                "
              >
                <div
                  className="
                    flex
                    items-center
                    justify-between
                    gap-4
                  "
                >
                  <span
                    className="
                      font-pogonia
                      text-[10px]
                      uppercase
                      tracking-[0.17em]
                      text-[#5A3B8C]/75
                    "
                  >
                    {group.number} / 04
                  </span>

                  <span
                    aria-hidden="true"
                    className={[
                      'h-1.5 w-1.5',
                      'rounded-full',
                      'bg-[#A64C61]',
                      'transition-[transform,opacity,box-shadow]',
                      'duration-500',
                      active
                        ? [
                            'scale-125 opacity-100',
                            'shadow-[0_0_14px_rgba(166,76,97,0.65)]',
                          ].join(' ')
                        : 'opacity-35',
                    ].join(' ')}
                  />
                </div>

                {/* ====================================== */}
                {/* CATEGORY IDENTITY                      */}
                {/* ====================================== */}

                <h3
                  className="
                    mt-3
                    font-belyga
                    text-[clamp(1.4rem,2vw,1.8rem)]
                    leading-[1.08]
                    tracking-[-0.035em]
                    text-[#0E0B1D]
                  "
                >
                  {group.label}
                </h3>

                <p
                  className="
                    mt-3
                    max-w-[245px]
                    font-pogonia
                    text-[11px]
                    leading-[1.65]
                    text-[#5A3B8C]/75
                  "
                >
                  {group.description}
                </p>

                {/* ====================================== */}
                {/* COMPLETE INVENTORY COUNT               */}
                {/* ====================================== */}

                <div
                  className="
                    mt-3
                    flex
                    flex-wrap
                    items-center
                    gap-x-2
                    gap-y-1
                    font-pogonia
                    text-[9px]
                    uppercase
                    tracking-[0.1em]
                    text-[#A64C61]
                  "
                >
                  <span>
                    {group.totalCount} technologies
                  </span>

                  <span
                    aria-hidden="true"
                    className="
                      h-1
                      w-1
                      rounded-full
                      bg-[#D8C7A1]
                    "
                  />

                  <span>
                    {group.technologies.length} mapped
                  </span>
                </div>

                {/* ====================================== */}
                {/* CURATED ARCHITECTURE TECHNOLOGIES      */}
                {/* ====================================== */}

                <div
                  className="
                    mt-4
                    flex
                    flex-wrap
                    gap-x-3
                    gap-y-1.5
                  "
                >
                  {group.technologies.map((technology) => (
                    <span
                      key={technology.id}
                      className={[
                        'font-pogonia',
                        'text-[10px]',
                        'font-medium',
                        'tracking-[0.01em]',
                        'transition-colors',
                        'duration-300',
                        active
                          ? 'text-[#0E0B1D]'
                          : 'text-[#5A3B8C]/65',
                      ].join(' ')}
                    >
                      {technology.name}
                    </span>
                  ))}
                </div>

                {/* ====================================== */}
                {/* CATEGORY ACTIVATION LINE               */}
                {/* ====================================== */}

                <div
                  aria-hidden="true"
                  className={[
                    'mt-4',
                    'h-px',
                    'origin-left',
                    'bg-gradient-to-r',
                    'from-[#A64C61]',
                    'via-[#5A3B8C]',
                    'to-transparent',
                    'transition-transform',
                    'duration-500',
                    active
                      ? 'scale-x-100'
                      : 'scale-x-[0.22]',
                  ].join(' ')}
                />
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
