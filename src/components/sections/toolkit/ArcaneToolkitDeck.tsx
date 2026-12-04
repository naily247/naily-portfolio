
'use client';

import { useRef } from 'react';

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react';

import type { MotionValue } from 'motion/react';

import { ArcaneToolkitCard } from './ArcaneToolkitCard';
import { toolkitCategories } from './toolkit.data';

type Props = {
  progress: MotionValue<number>;
};

type Pose = {
  x: number;
  y: number;
  rotate: number;
  scale: number;
  depth: number;
};

const CARD_WIDTH = 194;
const CARD_HEIGHT = 285;

const SHUFFLE_SLOTS: Pose[] = [
  { x: -106, y: -22, rotate: -19, scale: 0.91, depth: 1 },
  { x: -12, y: -61, rotate: -5, scale: 0.95, depth: 2 },
  { x: 101, y: -5, rotate: 19, scale: 0.98, depth: 3 },
  { x: -3, y: 43, rotate: 3, scale: 1.07, depth: 5 },
];

const ARRANGED_SLOTS: Pose[] = [
  { x: -158, y: -95, rotate: -14, scale: 0.88, depth: 1 },
  { x: -52, y: -135, rotate: -5, scale: 0.88, depth: 2 },
  { x: 54, y: -132, rotate: 5, scale: 0.88, depth: 3 },
  { x: 160, y: -95, rotate: 14, scale: 0.88, depth: 4 },
];

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function smooth(value: number) {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function getShufflePose(index: number, time: number): Pose {
  const position = ((time / 1450) + index) % 4;
  const current = Math.floor(position);
  const next = (current + 1) % 4;
  const fraction = smooth(position - current);

  const from = SHUFFLE_SLOTS[current];
  const to = SHUFFLE_SLOTS[next];

  return {
    x: lerp(from.x, to.x, fraction),
    y:
      lerp(from.y, to.y, fraction) -
      Math.sin(fraction * Math.PI) * 23,
    rotate: lerp(from.rotate, to.rotate, fraction),
    scale: lerp(from.scale, to.scale, fraction),
    depth: lerp(from.depth, to.depth, fraction),
  };
}

function DeckCard({
  index,
  progress,
  reduceMotion,
}: {
  index: number;
  progress: MotionValue<number>;
  reduceMotion: boolean;
}) {
  const category = toolkitCategories[index];

  /*
   * This invisible anchor is not transformed.
   * It gives us a stable starting rectangle.
   */
  const anchorRef = useRef<HTMLDivElement>(null);

  /*
   * Save the exact shuffle pose when the
   * visitor begins arranging the cards.
   */

const capturedPose = useRef<Pose | null>(null);
const lastProcessedProgress = useRef<number>(-1);

// Cache the final position of the interactive card.
// Its destination remains fixed during the pinned vault flight.
const landingGeometry = useRef<{
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
} | null>(null);


  const x = useMotionValue<number>(SHUFFLE_SLOTS[index].x);
  const y = useMotionValue<number>(SHUFFLE_SLOTS[index].y);
  const rotate = useMotionValue<number>(
    SHUFFLE_SLOTS[index].rotate,
  );

  const rotateY = useMotionValue<number>(0);
  const scaleX = useMotionValue<number>(1);
  const scaleY = useMotionValue<number>(1);
  const zIndex = useMotionValue<number>(index + 1);

  /*
   * Source remains visible until it has reached
   * the destination. Only then does it crossfade
   * with the interactive card.
   */
  const opacity = useTransform(
    progress,
    [0, 0.91, 0.97, 1],
    [1, 1, 1, 0],
  );


useAnimationFrame((time) => {
  const p = clamp01(progress.get());

  /* ==========================================================
     ADAPTIVE CARD FRAME PROCESSING

     Shuffle: continuous animation.
     Arrangement: continuous animation until ambient tilt ends.
     Flight: update only when scroll progress changes.
     Landed: suspend transform calculations.
     ========================================================== */

  if (p >= 0.999) {
    lastProcessedProgress.current = p;
    return;
  }

  const isTimeDriven = p < 0.52;

  const needsLandingGeometry =
    p >= 0.52 &&
    landingGeometry.current === null;

  if (
    !isTimeDriven &&
    !needsLandingGeometry &&
    lastProcessedProgress.current === p
  ) {
    return;
  }

  lastProcessedProgress.current = p;

  const livePose = reduceMotion

      ? SHUFFLE_SLOTS[index]
      : getShufflePose(index, time);

    /*
     * Reset the captured pose when reversing all
     * the way back to the closed-door shuffle.
     */
if (p < 0.28) {
  capturedPose.current = null;
  landingGeometry.current = null;
}

    if (p >= 0.28 && capturedPose.current === null) {
      capturedPose.current = { ...livePose };
    }

    const start = capturedPose.current ?? livePose;

    const arrange = smooth((p - 0.28) / 0.24);
    const flight = smooth((p - 0.52) / 0.44);

    const arranged = ARRANGED_SLOTS[index];

    const arrangedX = lerp(start.x, arranged.x, arrange);
    const arrangedY = lerp(start.y, arranged.y, arrange);

    const arrangedRotate = lerp(
      start.rotate,
      arranged.rotate,
      arrange,
    );

    const arrangedScale = lerp(
      start.scale,
      arranged.scale,
      arrange,
    );

    let destinationX = arrangedX;
    let destinationY = arrangedY;
    let destinationScaleX = arrangedScale;
    let destinationScaleY = arrangedScale;

    /*
     * Measure the actual interactive destination.
     * Its outer button is deliberately untransformed.
     *
     * The card is inside the pinned Toolkit,
     * so its viewport rectangle remains stationary
     * throughout the door opening.
     */

/*
 * Measure the destination only when the card
 * begins flying toward its final Toolkit position.
 *
 * Previously these DOM measurements ran on
 * every animation frame, even after landing.
 */

if (p >= 0.52) {
  if (!landingGeometry.current) {
    const anchor = anchorRef.current;

    const destination =
      document.querySelector<HTMLElement>(
        `[data-arcane-destination="${category.id}"]`,
      );

    if (anchor && destination) {
      const from = anchor.getBoundingClientRect();
      const to = destination.getBoundingClientRect();

      landingGeometry.current = {
        x:
          to.left +
          to.width / 2 -
          (from.left + from.width / 2),

        y:
          to.top +
          to.height / 2 -
          (from.top + from.height / 2),

        scaleX: to.width / CARD_WIDTH,
        scaleY: to.height / CARD_HEIGHT,
      };
    }
  }

  if (landingGeometry.current) {
    destinationX = landingGeometry.current.x;
    destinationY = landingGeometry.current.y;

    destinationScaleX =
      landingGeometry.current.scaleX;

    destinationScaleY =
      landingGeometry.current.scaleY;
  }
}


    x.set(lerp(arrangedX, destinationX, flight));
    y.set(lerp(arrangedY, destinationY, flight));

    rotate.set(
      lerp(arrangedRotate, 0, flight),
    );

    rotateY.set(
      lerp(
        Math.sin(time / 650 + index) * 4,
        0,
        arrange,
      ),
    );

    scaleX.set(
      lerp(arrangedScale, destinationScaleX, flight),
    );

    scaleY.set(
      lerp(arrangedScale, destinationScaleY, flight),
    );

    zIndex.set(
      arrange < 0.98
        ? Math.max(1, Math.round(start.depth))
        : index + 5,
    );
  });

  return (
    <>
      {/* Untransformed source rectangle */}

      <div
        ref={anchorRef}
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          left-[calc(50%-97px)]
          top-[calc(50%-142.5px)]
          h-[285px]
          w-[194px]
        "
      />

      {/* The actual flying card */}

      <motion.div
        style={{
          x,
          y,
          rotate,
          rotateY,
          scaleX,
          scaleY,
          opacity,
          zIndex,
          transformOrigin: 'center center',
        }}
        className="
          pointer-events-none
          absolute
          left-[calc(50%-97px)]
          top-[calc(50%-142.5px)]
          h-[285px]
          w-[194px]
          will-change-transform
        "
      >
        <ArcaneToolkitCard
          category={category.id as
            | 'interface'
            | 'application'
            | 'data'
            | 'workflow'}
          number={category.number}
          title={category.label}
          compact
        />
      </motion.div>
    </>
  );
}

export function ArcaneToolkitDeck({ progress }: Props) {
  const reduceMotion = Boolean(useReducedMotion());

  const auraOpacity = useTransform(
    progress,
    [0, 0.3, 0.65, 0.95],
    [0.3, 0.35, 0.2, 0],
  );

  const auraScale = useTransform(
    progress,
    [0, 0.4, 0.85],
    [0.92, 1.12, 1.35],
  );

  return (
    <div
      aria-hidden="true"
      className="
        pointer-events-none
        absolute
        inset-y-0
        right-[4%]
        z-[15]
        hidden
        w-[44%]
        overflow-visible
        [perspective:1100px]
        xl:block
      "
    >
      <motion.div
        style={{
          opacity: auraOpacity,
          scale: auraScale,
        }}
        className="
          pointer-events-none
          absolute
          left-1/2
          top-1/2
          h-[430px]
          w-[430px]
          -translate-x-1/2
          -translate-y-1/2
          rounded-full
          bg-[#C9C2E3]/35
          blur-[95px]
        "
      />

      {toolkitCategories.map((category, index) => (
        <DeckCard
          key={category.id}
          index={index}
          progress={progress}
          reduceMotion={reduceMotion}
        />
      ))}
    </div>
  );
}
