'use client';

import {
  useEffect,
  useState,
} from 'react';

import type {
  RefObject,
} from 'react';

import Image from 'next/image';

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
    start: 0.275,
    end: 0.365,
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
}: {
  sheet: Sheet;
  progress: MotionValue<number>;
  bounds: Bounds | null;
}) {
  const duration =
    sheet.end - sheet.start;

  const release =
    sheet.start + duration * 0.2;

  const descent =
    sheet.start + duration * 0.74;

  const timeline = [
    sheet.start,
    release,
    descent,
    sheet.end,
  ];

  /* ==========================================================
     PHYSICAL DESCENT

     The surface releases slowly before acquiring momentum.

     Negative X = movement towards the center / left.
     Positive Y = descent below the viewport.

     Portrait and material share the same transform.
     ========================================================== */

  const x = useTransform(
    progress,
    timeline,
    ['0%', '-1.2%', '-12%', '-24%'],
  );

  const y = useTransform(
    progress,
    timeline,
    ['0%', '3%', '70%', '145%'],
  );

  const rotate = useTransform(
    progress,
    timeline,
    [0, -2, -11, -19],
  );

  const rotateX = useTransform(
    progress,
    timeline,
    [0, 2, 9, 16],
  );

  const rotateY = useTransform(
    progress,
    timeline,
    [0, -3, -8, -13],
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
      sheet.start + duration * 0.94,
      sheet.end,
    ],
    [1, 1, 0],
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

          {/* ================================================
              EXISTING PORTRAIT

              Uses the approved Hero portrait position.

              The portrait moves only because its parent
              metal sheet moves.
              ================================================ */}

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
}: Props) {
  const [bounds, setBounds] =
    useState<Bounds | null>(null);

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
      className="hero-alloy-descent"
    >
      {SHEETS.map((sheet) => (
        <AlloySheet
          key={sheet.id}
          sheet={sheet}
          progress={progress}
          bounds={bounds}
        />
      ))}
    </div>
  );
}