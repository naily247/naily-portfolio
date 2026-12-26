'use client';
import './hero-prism-refinement.css';
import {
  useEffect,
  useState,
} from 'react';

import type {
  RefObject,
} from 'react';

import Image from 'next/image';
import { HeroPhysicalAlloy } from './hero-physical-alloy';

import {
  CHAMPAGNE,
  SHEET_X,
  SHEET_Y,
  SHEET_ROTATE,
  getSheetTimeline,
  HeroPenDock,
} from './hero-pen-dock';

import {
  motion,
  useTransform,
} from 'motion/react';

import type {
  MotionValue,
} from 'motion/react';

/* ============================================================
   AETHER & ALLOY — HERO ALLOY DESCENT

   Three overlapping architectural metal surfaces.

   Each portrait belongs to its own physical surface.

   No independently animated portrait transitions.
   No horizontal carousel.
   No framed portrait containers.

   All movement follows the existing Hero scroll timeline.
   ============================================================ */

type Bounds = {
  left: number;
  top: number;
  width: number;
  height: number;
};

type Props = {
  progress: MotionValue<number>;
  stageRef: RefObject<HTMLDivElement | null>;
  portraitRef: RefObject<HTMLDivElement | null>;
  hidePortraits?: boolean;
};

/* ============================================================
   ORIGINAL PORTRAITS + APPROVED RESTING SCALES
   ============================================================ */

const SHEETS = [
  {
    id: 'champagne',
    src: '/images/naily-signature-salute.png',
    scale: 1,
    depth: 3,
    start: CHAMPAGNE.start,
    end: CHAMPAGNE.end,
  },

  {
    id: 'copper',
    src: '/images/naily-signature-peek.png',
    scale: 0.925,
    depth: 2,
    start: 0.605,
    end: 0.685,
  },

  {
    id: 'espresso',
    src: '/images/naily-signature-scroll.png',
    scale: 1,
    depth: 1,

    // The final surface remains in place.
    // Existing Hero → About handles the departure.

    start: 2,
    end: 3,
  },
] as const;

type Sheet = (typeof SHEETS)[number];

/* ============================================================
   INDIVIDUAL ARCHITECTURAL SURFACE
   ============================================================ */

function AlloySheet({
  sheet,
  progress,
  bounds,
  showPenDock,
  showInsigniaFallback,
}: {
  sheet: Sheet;
  progress: MotionValue<number>;
  bounds: Bounds | null;
  showPenDock: boolean;
  showInsigniaFallback: boolean;
}) {
  const duration =
    sheet.end - sheet.start;

  const timeline = getSheetTimeline(
    sheet.start,
    sheet.end,
  );

/* ==========================================================
   CONTROLLED ARCHITECTURAL DESCENT

   Restrained lateral movement.
   No uncontrolled multi-axis folding.
   ========================================================== */

const x = useTransform(
  progress,
  timeline,
  SHEET_X.map(value => value + '%'),
);

const y = useTransform(
  progress,
  timeline,
  SHEET_Y.map(value => value + '%'),
);

const rotate = useTransform(
  progress,
  timeline,
  SHEET_ROTATE,
);

const rotateX = useTransform(
  progress,
  timeline,
  [0, 0, 0, 0],
);

const rotateY = useTransform(
  progress,
  timeline,
  [0, 0, 0, 0],
);

  /* ==========================================================
     EXIT SAFETY

     The surface remains opaque during the physical reveal.

     Fade only when it is almost entirely below the viewport.
     ========================================================== */

const opacity = useTransform(
  progress,
  [
    sheet.start,
    sheet.start + duration * 0.70,
    sheet.start + duration * 0.88,
    sheet.end,
  ],
  [1, 1, 0.35, 0],
);

  /* ==========================================================
   AETHER PRISM — DIRECTIONAL STUDIO REFLECTION

   The highlight responds to the physical movement
   of the metal sheet rather than running independently.
   ========================================================== */

const prismX = useTransform(
  progress,
  timeline,
  [
    '-115%',
    '-65%',
    '42%',
    '115%',
  ],
);

const prismOpacity = useTransform(
  progress,
  timeline,
  [
    0,
    0.34,
    0.24,
    0,
  ],
);

const prismEdgeOpacity = useTransform(
  progress,
  timeline,
  [
    0,
    0.68,
    0.38,
    0,
  ],
);

  return (
    <motion.div
      className={`
        hero-alloy-sheet
        hero-alloy-sheet--${sheet.id}
      `}
      style={{
        x,
        y,
        rotate,
        rotateX,
        rotateY,
        opacity,

        zIndex: sheet.depth,

        transformOrigin: '78% 72%',
      }}
    >
      {/* ====================================================
          ONE CONTINUOUS METAL SURFACE

          The cut-out geometry belongs to the architecture,
          not to an individual portrait card.
          ==================================================== */}

      <div className="hero-alloy-sheet-material">

        <div className="hero-alloy-sheet-face">

          {/* Directional metallic surface reflection */}

<motion.div
  aria-hidden="true"
  className="hero-prism-reflection"
  style={{
    x: prismX,
    opacity: prismOpacity,
  }}
/>

{/* Precision-polished diagonal edge */}

<motion.div
  aria-hidden="true"
  className="hero-prism-edge"
  style={{
    opacity: prismEdgeOpacity,
  }}
/>

          {/* ================================================
              EXISTING PORTRAIT

              Uses the approved Hero portrait position.

              The portrait moves only because its parent
              metal sheet moves.
              ================================================ */}

          {showPenDock && <HeroPenDock />}

                    {showInsigniaFallback && (
            <div className="hero-copper-insignia-fallback font-belyga">
              <span>SOFTWARE</span>
              <span>ENGINEER</span>
            </div>
          )}

          {bounds && (
            <div
              className="hero-alloy-portrait-anchor"
              style={{
                left: bounds.left,
                top: bounds.top,
                width: bounds.width,
                height: bounds.height,
              }}
            >
              <motion.div
                className="absolute inset-0"
                initial={{
                  opacity: 0,
                  x: 20,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                }}
                transition={{
                  delay: 0.3,
                  duration: 0.9,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <div
                  className="
                    absolute inset-0
                    origin-bottom
                  "
                  style={{
                    transform: `scale(${sheet.scale})`,
                  }}
                >
                  <Image
                    src={sheet.src}
                    alt=""
                    fill
                    priority={
                      sheet.id === 'champagne'
                    }
                    loading={
                      sheet.id === 'champagne'
                        ? undefined
                        : 'eager'
                    }
                    sizes="(max-width: 1024px) 80vw, 620px"
                    draggable={false}
                    className="
                      pointer-events-none
                      select-none
                      object-contain
                      object-bottom
                    "
                  />
                </div>
              </motion.div>
            </div>
          )}

        </div>
      </div>
    </motion.div>
  );
}

/* ============================================================
   MAIN FULL-VIEWPORT ARCHITECTURE
   ============================================================ */

export function HeroAlloyDescent({
  progress,
  stageRef,
  portraitRef,
  hidePortraits = false,
}: Props) {
const [bounds, setBounds] =
  useState<Bounds | null>(null);

const [metalReady, setMetalReady] = useState(false);

const fallbackCardOpacity = useTransform(
    progress,

    [0, 0.540, 0.580, 1],

    [0, 0, 1, 1],
);

/* Architectural displacement follows the existing story. */

const architectureX = useTransform(
  progress,
  [0, 1],
  ['0vw', '0vw'],
);

  /* ==========================================================
     PRESERVE THE ORIGINAL PORTRAIT PLACEMENT

     Measure the existing portrait footprint relative to the
     pinned Hero stage.

     The original layout remains responsible for alignment.
     No new guessed portrait positioning.
     ========================================================== */

  useEffect(() => {
    const stage = stageRef.current;
    const portrait = portraitRef.current;

    if (!stage || !portrait) return;

    let disposed = false;
    let frame = 0;

    const measure = () => {
      if (disposed) return;

      const stageBounds =
        stage.getBoundingClientRect();

      const portraitBounds =
        portrait.getBoundingClientRect();

      const nextBounds: Bounds = {
        left:
          portraitBounds.left -
          stageBounds.left,

        top:
          portraitBounds.top -
          stageBounds.top,

        width: portraitBounds.width,

        height: portraitBounds.height,
      };

      setBounds((previous) => {
        if (
          previous &&
          Math.abs(
            previous.left - nextBounds.left,
          ) < 0.25 &&
          Math.abs(
            previous.top - nextBounds.top,
          ) < 0.25 &&
          Math.abs(
            previous.width - nextBounds.width,
          ) < 0.25 &&
          Math.abs(
            previous.height - nextBounds.height,
          ) < 0.25
        ) {
          return previous;
        }

        return nextBounds;
      });
    };

    const scheduleMeasure = () => {
      cancelAnimationFrame(frame);

      frame =
        requestAnimationFrame(measure);
    };

    scheduleMeasure();

    /* Keep the architecture aligned on viewport changes */

    const observer =
      new ResizeObserver(scheduleMeasure);

    observer.observe(stage);
    observer.observe(portrait);

    if (portrait.parentElement) {
      observer.observe(
        portrait.parentElement,
      );
    }

    window.addEventListener(
      'resize',
      scheduleMeasure,
    );

    /* Recalculate after local fonts finish loading */

    document.fonts.ready.then(() => {
      if (!disposed) {
        scheduleMeasure();
      }
    });

    return () => {
      disposed = true;

      cancelAnimationFrame(frame);

      observer.disconnect();

      window.removeEventListener(
        'resize',
        scheduleMeasure,
      );
    };
  }, [stageRef, portraitRef]);

  return (
  <div
    aria-hidden="true"
    className={
      'hero-alloy-descent'
      + (
          hidePortraits && metalReady
            ? ' hero-alloy-descent--physical'
            : ''
        )
    }
  >
{hidePortraits && (
    <HeroPhysicalAlloy
        progress={progress}

        sheets={SHEETS}

        onReady={setMetalReady}
    />
)}

{hidePortraits && !metalReady && (
    <motion.div
        className="
            absolute
            left-[5vw]
            top-[52%]
            w-[38vw]
            max-w-[640px]
            space-y-3
            z-10
        "

        style={{
            opacity: fallbackCardOpacity,
        }}
    >
        <article
            className="
                rounded-md
                border
                border-[#B6A28A]
                bg-[#DED0BC]
                px-6
                py-4
                text-[#392D24]
            "
        >
            <p className="font-pogonia text-[11px]">
                ENGINEERING INTERESTS
            </p>

            <h3 className="font-belyga text-2xl">
                Software &amp; Systems
            </h3>

            <p className="font-pogonia text-sm">
                Full-stack Development ·
                Software Architecture · AI &amp; ML
            </p>
        </article>

        <article
            className="
                rounded-md
                border
                border-[#A28C76]
                bg-[#59473E]
                px-6
                py-4
                text-[#F4E7D6]
            "
        >
            <p className="font-pogonia text-[11px]">
                CREATIVE INTERESTS
            </p>

            <h3 className="font-belyga text-2xl">
                Design &amp; Interaction
            </h3>

            <p className="font-pogonia text-sm">
                Digital Experiences · Creative Development ·
                Interface Design
            </p>
        </article>
    </motion.div>
)}

    <motion.div
      className="absolute inset-0"
      style={{
        x: architectureX,
        transformStyle: 'preserve-3d',
      }}
    >
      {SHEETS.map((sheet) => (
        <AlloySheet
          key={sheet.id}
          sheet={sheet}
          progress={progress}
          bounds={hidePortraits ? null : bounds}

          showPenDock={
            hidePortraits
            && sheet.id === 'champagne'
          }

          showInsigniaFallback={
            hidePortraits
            && !metalReady
            && sheet.id === 'espresso'
          }
        />
      ))}
    </motion.div>
  </div>
);
}