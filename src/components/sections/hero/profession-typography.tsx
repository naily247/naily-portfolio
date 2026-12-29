
'use client';

import { useEffect, useRef } from 'react';
import { motion, useSpring, useTransform } from 'motion/react';
import type { MotionValue } from 'motion/react';

type ProfessionTypographyProps = {
  visible: boolean;
  reduceMotion: boolean;
  driftX: number;
  driftY: number;
  progress: MotionValue<number>;
  onIgnite?: () => void;
  onHumanPreviewChange?: (active: boolean) => void;
  onHumanToggle?: () => void;
  humanLocked?: boolean;
};

type Glyph = {
  col: number;
  row: number;
  char: string;
  brightness: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
};

const WORDS = ['SOFTWARE', 'ENGINEER'];

const CHARACTERS = '.:+*#KEXSIO';

// Kexsio-style presence-based scattering.
const PUSH_RADIUS = 10;
const PUSH_FORCE = 8.5;
const TURBULENCE = 0.65;
const SPRING = 0.16;
const DAMPING = 0.68;

const COLORS = {
  orchid: [59, 41, 35],
  burgundy: [88, 38, 48],
  violet: [172, 105, 68],
  pearl: [235, 225, 211],
} as const;

function interpolate(
  start: number,
  end: number,
  amount: number
) {
  return start + (end - start) * amount;
}

function colorAt(
  rowRatio: number,
  disturbance: number
) {
  const upper = COLORS.orchid;
  const lower = COLORS.burgundy;
  const accent = COLORS.violet;

  const baseMix = Math.min(
    1,
    Math.max(0, rowRatio)
  );

  const base = [
    interpolate(upper[0], lower[0], baseMix),
    interpolate(upper[1], lower[1], baseMix),
    interpolate(upper[2], lower[2], baseMix),
  ];

  const glow = Math.min(1, disturbance / 5);

  return [
    Math.round(interpolate(base[0], accent[0], glow)),
    Math.round(interpolate(base[1], accent[1], glow)),
    Math.round(interpolate(base[2], accent[2], glow)),
  ];
}

export function ProfessionTypography({
  visible,
  reduceMotion,
  driftX,
  driftY,
  progress,
  onIgnite,
  onHumanPreviewChange,
  onHumanToggle,
  humanLocked,
}: ProfessionTypographyProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const ignitionRef = useRef(onIgnite);
  const hasIgnitedRef = useRef(false);

  // Keep the Hero component's public interface intact.
  // The ASCII area is reserved for pointer scattering,
  // rather than triggering portrait changes on hover.
  void onHumanPreviewChange;
  void onHumanToggle;
  void humanLocked;

  const smoothProgress = useSpring(progress, {
    stiffness: 180,
    damping: 36,
    mass: 0.3,
  });

  const subtitleProgress = useTransform(
    smoothProgress,
    [0, 0.27, 0.37, 1],
    [0, 0, 1, 1]
  );

  const subtitleX = useTransform(
    smoothProgress,
    [0, 0.27, 0.37, 0.78, 0.96, 1],
    ['0vw', '0vw', '28vw', '28vw', '8vw', '8vw']
  );

  const subtitleY = useTransform(
    subtitleProgress,
    [0, 1],
    ['0vh', '-27vh']
  );

  // Two-line text needs a little more space when reduced
  // to the smaller signature-adjacent scroll state.
  const subtitleScale = useTransform(
    smoothProgress,
    [0, 0.27, 0.37, 0.78, 0.96, 1],
    [1, 1, 0.39, 0.39, 0.75, 0.75]
  );

  // Do not apply the old brightness(0) filter:
  // it would turn the new glyphs completely black.
  const subtitleFilter = useTransform(
    subtitleProgress,
    [0, 1],
    ['brightness(1)', 'brightness(0.66)']
  );

  useEffect(() => {
    ignitionRef.current = onIgnite;
  }, [onIgnite]);

  useEffect(() => {
    if (
      !visible ||
      reduceMotion ||
      hasIgnitedRef.current
    ) {
      return;
    }

    hasIgnitedRef.current = true;

    const timer = window.setTimeout(() => {
      ignitionRef.current?.();
    }, 1800);

    return () => window.clearTimeout(timer);
  }, [visible, reduceMotion]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;

    if (!root || !canvas) return;

    const ctx = canvas.getContext('2d', {
      alpha: true,
    });

    if (!ctx) return;

    const motionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    let width = 0;
    let height = 0;
    let step = 6;
    let columns = 0;
    let rows = 0;

    let cells: Glyph[] = [];
    let frame = 0;
    let alive = true;
    let inView = false;

    let lastFrame = -Infinity;
    let lastPhysics = 0;
    let revealStart = performance.now();

    const FABRICATION_DURATION = 1650;

    let fabricationProgress = smoothProgress.get();

    const clamp01 = (value: number) =>
      Math.max(0, Math.min(1, value));

    const smoothstep = (value: number) => {
      const t = clamp01(value);
      return t * t * (3 - 2 * t);
    };

/* ==========================================================
   KINETIC ATELIER — DIRECTED MATERIAL FLOW
   ========================================================== */

const transitionPhase = (
  value: number,
  start: number,
  end: number,
) => {
  return clamp01(
    (value - start) / (end - start),
  );
};

const materialWave = (
  phase: number,
  position: number,
  direction: 1 | -1,
) => {
  const orderedPosition =
    direction === 1
      ? position
      : 1 - position;

  const delay = orderedPosition * 0.34;

  const localPhase = clamp01(
    (phase - delay) / 0.66,
  );

  const release = smoothstep(
    localPhase / 0.36,
  );

  const recovery = 1 - smoothstep(
    (localPhase - 0.46) / 0.54,
  );

  const envelope = release * recovery;

  return {
    phase: localPhase,
    envelope,
  };
};

    function tileSeed(
      col: number,
      row: number,
      salt = 0,
    ) {
      const value =
        Math.sin(
          col * 127.1 +
          row * 311.7 +
          salt * 74.7,
        ) * 43758.5453;

      return value - Math.floor(value);
    }


    const ACTIVE_FRAME_INTERVAL = 1000 / 60;
    const PHYSICS_INTERVAL = 1000 / 60;

    const pointer = {
      col: -9999,
      row: -9999,
      active: false,
    };

    const isReduced = () =>
      reduceMotion || motionQuery.matches;

    function randomCharacter() {
      return CHARACTERS[
        Math.floor(Math.random() * CHARACTERS.length)
      ];
    }

    function rebuildWordmark() {
      const mask = document.createElement('canvas');

      mask.width = Math.max(1, Math.round(width));
      mask.height = Math.max(1, Math.round(height));

      const maskCtx = mask.getContext('2d');
      if (!maskCtx) return;

      maskCtx.clearRect(0, 0, width, height);

      maskCtx.fillStyle = '#ffffff';
      maskCtx.textAlign = 'center';
      maskCtx.textBaseline = 'middle';

      // Tall, condensed letterforms for clearer ASCII sampling.
      let fontSize = height * 0.42;

      function setFont() {
        maskCtx!.font =
          `900 ${fontSize}px ` +
          '"Arial Black", "Helvetica Neue", Arial, sans-serif';
      }

      setFont();

      // Keep both words safely inside the drawing area.
      while (
        maskCtx.measureText(WORDS[0]).width > width * 0.86 &&
        fontSize > 12
      ) {
        fontSize -= 1;
        setFont();
      }

      maskCtx.fillText(
        WORDS[0],
        width / 2,
        height * 0.275
      );

      maskCtx.fillText(
        WORDS[1],
        width / 2,
        height * 0.735
      );

      const sample = document.createElement('canvas');

      sample.width = columns;
      sample.height = rows;

      const sampleCtx = sample.getContext('2d');
      if (!sampleCtx) return;

      sampleCtx.clearRect(
        0,
        0,
        columns,
        rows
      );

      sampleCtx.drawImage(
        mask,
        0,
        0,
        columns,
        rows
      );

      const pixels = sampleCtx.getImageData(
        0,
        0,
        columns,
        rows
      ).data;

      const result: Glyph[] = [];

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < columns; col++) {
          const pixelIndex =
            (row * columns + col) * 4;

          // The source mask has transparent background,
          // so alpha is the correct coverage channel.
          const brightness =
            pixels[pixelIndex + 3] / 255;

          if (brightness < 0.24) continue;

          result.push({
            col,
            row,
            char: randomCharacter(),
            brightness,
            ox: 0,
            oy: 0,
            vx: 0,
            vy: 0,
          });
        }
      }

      cells = result;
    }

    function paint(time: number) {
      ctx!.clearRect(0, 0, width, height);

      if (!width || !height) return;

      const reduced = isReduced();

      const elapsed = Math.max(
        0,
        time - revealStart,
      );

      const fabrication = reduced
        ? 1
        : clamp01(
          elapsed / FABRICATION_DURATION,
        );

      /* ========================================================
         REVERSIBLE SCROLL-DRIVEN RECONSTRUCTION
         ======================================================== */

/* ==========================================================
   TWO DISTINCT MATERIAL TRANSFORMATIONS
   ========================================================== */

const firstPhase = reduced
  ? 0
  : transitionPhase(
      fabricationProgress,
      0.27,
      0.37,
    );

const secondPhase = reduced
  ? 0
  : transitionPhase(
      fabricationProgress,
      0.78,
      0.96,
    );

const firstActive =
  !reduced &&
  fabricationProgress > 0.27 &&
  fabricationProgress < 0.37;

const secondActive =
  !reduced &&
  fabricationProgress > 0.78 &&
  fabricationProgress < 0.96;

      const size = step * 0.82;
      const half = size / 2;

      ctx!.shadowBlur = 0;

      for (const cell of cells) {
        const homeX =
          (cell.col + 0.5) * step;

        const homeY =
          (cell.row + 0.5) * step;

        const seedA = tileSeed(
          cell.col,
          cell.row,
          1,
        );

        const seedB = tileSeed(
          cell.col,
          cell.row,
          2,
        );

        const seedC = tileSeed(
          cell.col,
          cell.row,
          3,
        );

        /* ======================================================
           INDIVIDUAL FABRICATION DELAY
    
           A controlled wave travels through the letterforms.
           ====================================================== */

        const delay =
          (homeX / width) * 0.28 +
          seedA * 0.16;

        const localProgress = reduced
          ? 1
          : clamp01(
            (fabrication - delay) /
            (1 - delay),
          );

        const assembly =
          smoothstep(localProgress);

        const unassembled = 1 - assembly;

        const angle =
          seedB * Math.PI * 2;

        const travel =
          step * (5 + seedC * 10);

        const assemblyX =
          Math.cos(angle) *
          travel *
          unassembled;

        const assemblyY =
          Math.sin(angle) *
          travel *
          unassembled *
          0.65;

/* ======================================================
   KINETIC ATELIER
   DIRECTIONAL ALLOY RECONSTRUCTION

   Frame 01 -> Frame 02:
   Material contracts towards its upper-right destination.

   Frame 02 -> Frame 03:
   Material releases towards the left and reconstructs
   into the expanded closing wordmark.
   ====================================================== */

const horizontalPosition =
  homeX / Math.max(1, width);

const verticalPosition =
  homeY / Math.max(1, height);

const firstWave = firstActive
  ? materialWave(
      firstPhase,
      horizontalPosition,
      1,
    )
  : { phase: 0, envelope: 0 };

const secondWave = secondActive
  ? materialWave(
      secondPhase,
      horizontalPosition,
      -1,
    )
  : { phase: 0, envelope: 0 };

const reconstruction = Math.max(
  firstWave.envelope,
  secondWave.envelope,
);

/* ======================================================
   ARCHITECTURAL MATERIAL STREAM

   Each row travels along a slightly different curved
   trajectory while retaining its original home position.
   ====================================================== */

const rowBand =
  Math.floor(verticalPosition * 12);

const bandPhase =
  rowBand * 0.38;

const firstCurve =
  Math.sin(
    firstWave.phase * Math.PI +
    bandPhase,
  );

const secondCurve =
  Math.sin(
    secondWave.phase * Math.PI +
    bandPhase,
  );

/* First transformation:
   directional contraction and upward flow. */

const firstTravelX =
  firstWave.envelope *
  (
    width * 0.085 *
    (1 - horizontalPosition) +
    step * 4 * seedA
  );

const firstTravelY =
  firstWave.envelope *
  (
    -height * 0.12 *
    verticalPosition +
    firstCurve * step * 2.8
  );

/* Second transformation:
   leftward release and controlled expansion. */

const secondTravelX =
  secondWave.envelope *
  (
    -width * 0.085 *
    horizontalPosition -
    step * 3 * seedB
  );

const secondTravelY =
  secondWave.envelope *
  (
    (verticalPosition - 0.5) *
    height * 0.14 +
    secondCurve * step * 3
  );

/* Micro-separation between neighbouring tiles. */

const microX =
  (seedA - 0.5) *
  step *
  2.5 *
  reconstruction;

const microY =
  (seedC - 0.5) *
  step *
  2.5 *
  reconstruction;

const reconstructionX =
  firstTravelX +
  secondTravelX +
  microX;

const reconstructionY =
  firstTravelY +
  secondTravelY +
  microY;

/* Keep pointer interaction independent of the
   scroll-driven material transformation. */

const x =
  homeX +
  cell.ox * step +
  assemblyX +
  reconstructionX;

const y =
  homeY +
  cell.oy * step +
  assemblyY +
  reconstructionY;

        /* ======================================================
           MATERIAL RESPONSE
           ====================================================== */

        const displacement = Math.hypot(
          cell.ox,
          cell.oy,
        );

        const rowRatio =
          cell.row / Math.max(1, rows);

        const variation =
          Math.sin(
            cell.col * 12.9898 +
            cell.row * 78.233,
          ) *
          0.5 +
          0.5;

        const distance = Math.hypot(
          cell.col - pointer.col,
          cell.row - pointer.row,
        );

        const illumination = pointer.active
          ? Math.max(
            0,
            1 - distance / 22,
          )
          : 0;

        const reactive = Math.min(
          1,
          displacement / 6,
        );

        /* A short metallic highlight follows assembly. */

        const fabricationGlint = reduced
          ? 0
          : Math.pow(
            Math.sin(
              localProgress * Math.PI,
            ),
            3,
          ) * 0.42;

/* ======================================================
   TRAVELLING MACHINED-METAL HIGHLIGHT

   Illumination follows the material release wave,
   rather than brightening the entire wordmark.
   ====================================================== */

const activeWavePhase = firstActive
  ? firstWave.phase
  : secondActive
    ? secondWave.phase
    : 0;

const travellingHighlight =
  Math.exp(
    -Math.pow(
      (activeWavePhase - 0.36) / 0.15,
      2,
    ),
  ) * reconstruction;

const reflection = Math.min(
  1,
  illumination * 0.8 +
  reactive * 0.35 +
  fabricationGlint +
  reconstruction * 0.12 +
  travellingHighlight * 0.62,
);

        const copper =
          rowRatio > 0.48 ||
          variation > 0.78;

        const [r, g, b] = copper
          ? [113, 66, 43]
          : [53, 42, 35];

        const light =
          0.78 + variation * 0.32;

        const red = Math.min(
          255,
          Math.round(
            r * light +
            reflection * 100,
          ),
        );

        const green = Math.min(
          255,
          Math.round(
            g * light +
            reflection * 82,
          ),
        );

        const blue = Math.min(
          255,
          Math.round(
            b * light +
            reflection * 60,
          ),
        );

        /* ======================================================
           TILE APPEARANCE
           ====================================================== */

        const visibility = reduced
          ? 1
          : smoothstep(
            localProgress * 3.5,
          );

        if (visibility <= 0.001) {
          continue;
        }

        ctx!.globalAlpha =
          (0.72 +
            cell.brightness * 0.28) *
          visibility;

        // Lower machined edge.

        ctx!.fillStyle =
          'rgba(34, 24, 19, 0.42)';

        ctx!.fillRect(
          x - half + 0.35,
          y - half + 0.7,
          size,
          size,
        );

        // Solid alloy face.

        ctx!.fillStyle =
          `rgb(${red}, ${green}, ${blue})`;

        ctx!.fillRect(
          x - half,
          y - half,
          size,
          size,
        );

        // Upper reflective bevel.

        ctx!.fillStyle = `rgba(
      250, 229, 198,
      ${0.34 + reflection * 0.58}
    )`;

        ctx!.fillRect(
          x - half,
          y - half,
          size,
          0.65,
        );

        // Left polished edge.

        ctx!.fillStyle = `rgba(
      223, 190, 151,
      ${0.18 + reflection * 0.45}
    )`;

        ctx!.fillRect(
          x - half,
          y - half + 0.65,
          0.55,
          size - 0.65,
        );

        // Lower recessed edge.

        ctx!.fillStyle =
          'rgba(25, 16, 13, 0.40)';

        ctx!.fillRect(
          x - half,
          y + half - 0.65,
          size,
          0.65,
        );
      }

      ctx!.globalAlpha = 1;
    }

    function updatePhysics() {
      for (const cell of cells) {
        if (pointer.active) {
          const dx =
            cell.col + cell.ox - pointer.col;

          const dy =
            cell.row + cell.oy - pointer.row;

          const distance = Math.hypot(dx, dy);

          if (
            distance > 0.001 &&
            distance < PUSH_RADIUS
          ) {
            const weight =
              1 - distance / PUSH_RADIUS;

            const force =
              weight * weight * PUSH_FORCE;

            // Presence-based force: even if the pointer
            // stops, nearby glyphs keep moving.
            cell.vx +=
              (dx / distance) * force;

            cell.vy +=
              (dy / distance) * force;

            cell.vx +=
              (Math.random() - 0.5) *
              TURBULENCE *
              weight;

            cell.vy +=
              (Math.random() - 0.5) *
              TURBULENCE *
              weight;
          }
        }

        // Stronger, well-damped return when no longer hovering.
        const restoringSpring = pointer.active ? SPRING : 0.24;
        const restoringDamping = pointer.active ? DAMPING : 0.48;

        cell.vx -= cell.ox * restoringSpring;
        cell.vy -= cell.oy * restoringSpring;

        cell.vx *= restoringDamping;
        cell.vy *= restoringDamping;

        cell.ox += cell.vx;
        cell.oy += cell.vy;

        if (
          Math.abs(cell.ox) < 0.01 &&
          Math.abs(cell.vx) < 0.01
        ) {
          cell.ox = 0;
          cell.vx = 0;
        }

        if (
          Math.abs(cell.oy) < 0.01 &&
          Math.abs(cell.vy) < 0.01
        ) {
          cell.oy = 0;
          cell.vy = 0;
        }
      }
    }

    function resize() {
      width = root!.clientWidth;
      height = root!.clientHeight;

      if (width < 1 || height < 1) return;

      // Dense enough to visibly form each letter,
      // without the original full-screen particle count.
      step = width < 640 ? 4 : 5;

      columns = Math.max(
        1,
        Math.floor(width / step)
      );

      rows = Math.max(
        1,
        Math.floor(height / step)
      );

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        2
      );

      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);

      ctx!.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0
      );

      rebuildWordmark();
      paint(performance.now());
    }

    function updatePointer(event: PointerEvent) {
      if (
        isReduced() ||
        event.pointerType === 'touch'
      ) {
        return;
      }

      const bounds = root!.getBoundingClientRect();

      if (!bounds.width || !bounds.height) {
        return;
      }

      // Convert viewport coordinates to the original
      // unscaled canvas coordinate system. This is
      // essential during the Hero's scroll scale changes.
      pointer.col =
        ((event.clientX - bounds.left) /
          bounds.width) *
        (width / step);

      pointer.row =
        ((event.clientY - bounds.top) /
          bounds.height) *
        (height / step);

      pointer.active = true;
      startLoop();
    }

    function resetPointer() {
      pointer.col = -9999;
      pointer.row = -9999;
      pointer.active = false;
    }

    function handlePointerLeave() {
      resetPointer();
      paint(performance.now());
      startLoop();
    }

    function resetMotion() {
      resetPointer();

      for (const cell of cells) {
        cell.ox = 0;
        cell.oy = 0;
        cell.vx = 0;
        cell.vy = 0;
      }

      paint(performance.now());
    }

    /* ========================================================
       ADAPTIVE CANVAS RENDERING
       ======================================================== */

    function canAnimate() {
      return (
        alive &&
        visible &&
        inView &&
        !document.hidden &&
        !isReduced() &&
        width > 0 &&
        height > 0
      );
    }

    function stopLoop() {
      if (frame !== 0) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    }

    function startLoop() {
      if (frame !== 0 || !canAnimate()) return;

      lastFrame = -Infinity;
      lastPhysics = performance.now();

      frame = requestAnimationFrame(animate);
    }

    function animate(time: number) {
      frame = 0;

      if (!canAnimate()) return;

      const isRevealing =
        time - revealStart <
        FABRICATION_DURATION;

      const hasMovingGlyphs = cells.some(
        (cell) =>
          cell.ox !== 0 ||
          cell.oy !== 0 ||
          cell.vx !== 0 ||
          cell.vy !== 0
      );

      if (
        time - lastPhysics >= PHYSICS_INTERVAL - 1
      ) {
        lastPhysics = time;

        if (pointer.active || hasMovingGlyphs) {
          updatePhysics();
        }
      }

      if (
        time - lastFrame >= ACTIVE_FRAME_INTERVAL - 1
      ) {
        lastFrame = time;
        paint(time);
      }

      const stillMoving = cells.some(
        (cell) =>
          cell.ox !== 0 ||
          cell.oy !== 0 ||
          cell.vx !== 0 ||
          cell.vy !== 0
      );

      if (
        canAnimate() &&
        (
          isRevealing ||
          pointer.active ||
          stillMoving ||
          lastFrame <
          revealStart + FABRICATION_DURATION
        )
      ) {
        frame = requestAnimationFrame(animate);
      }
    }

    const unsubscribeFabrication =
      smoothProgress.on(
        'change',
        (value) => {
          const previous =
            fabricationProgress;

          fabricationProgress = value;

          const affectsFabrication = (
            position: number,
          ) =>
            (
              position >= 0.27 &&
              position <= 0.37
            ) ||
            (
              position >= 0.78 &&
              position <= 0.96
            );

          if (
            affectsFabrication(previous) ||
            affectsFabrication(value)
          ) {
            startLoop();
          }
        },
      );

    function handleVisibilityChange() {
      if (document.hidden) {
        resetPointer();
        stopLoop();
        return;
      }

      startLoop();
    }

    function handleMotionChange() {
      stopLoop();
      resetMotion();
      startLoop();
    }

    const intersectionObserver =
      new IntersectionObserver(
        ([entry]) => {
          inView = entry.isIntersecting;

          if (inView) {
            startLoop();
          } else {
            resetPointer();
            stopLoop();
          }
        },
        { threshold: 0.01 }
      );

    const resizeObserver =
      new ResizeObserver(() => {
        resize();
        startLoop();
      });

    intersectionObserver.observe(root);
    resizeObserver.observe(root);

    root.addEventListener(
      'pointerenter',
      updatePointer
    );

root.addEventListener(
  'pointermove',
  updatePointer
);

root.addEventListener(
  'pointerleave',
  handlePointerLeave
);

motionQuery.addEventListener(
  'change',
  handleMotionChange
);

    document.addEventListener(
      'visibilitychange',
      handleVisibilityChange
    );

    revealStart = performance.now();

    resize();
    startLoop();

    return () => {
      alive = false;
      unsubscribeFabrication();
      stopLoop();
      resetPointer();

      intersectionObserver.disconnect();
      resizeObserver.disconnect();

      root.removeEventListener(
        'pointerenter',
        updatePointer
      );

root.removeEventListener(
  'pointermove',
  updatePointer
);

root.removeEventListener(
  'pointerleave',
  handlePointerLeave
);

motionQuery.removeEventListener(
  'change',
  handleMotionChange
);

      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange
      );
    };
  }, [
  visible,
  reduceMotion,
  smoothProgress,
]);

  return (
    <motion.div
      aria-label="Software Engineer"
      role="img"
      className="
        absolute
        left-[calc((100vw-100%)/-2+5vw)]
        top-[56%]
        z-[30]
        hidden
        -translate-y-1/2
        lg:block
      "
      animate={{
        x: driftX,
        y: driftY,
      }}
      transition={{
        type: 'spring',
        stiffness: 55,
        damping: 24,
      }}
    >
      <motion.div
        style={{
          x: reduceMotion ? 0 : subtitleX,
          y: reduceMotion ? 0 : subtitleY,
          scale: reduceMotion ? 1 : subtitleScale,
          filter: reduceMotion
            ? 'none'
            : subtitleFilter,
          transformOrigin: 'left center',
        }}
      >
        <div
          ref={rootRef}
          className="naily-ascii-profession-v2"
        >
          <canvas
            ref={canvasRef}
            aria-hidden="true"
          />
        </div>
      </motion.div>

      <style>{`
        .naily-ascii-profession-v2 {
          position: relative;
          width: clamp(572px, 56vw, 869px);
          height: clamp(160px, 15.4vw, 231px);
          overflow: visible;
          isolation: isolate;
          background: transparent;
          cursor: crosshair;
          user-select: none;
          touch-action: pan-y;
        }

        .naily-ascii-profession-v2 canvas {
          display: block;
          width: 100%;
          height: 100%;
          pointer-events: none;
        }

        @media (prefers-reduced-motion: reduce) {
          .naily-ascii-profession-v2 {
            cursor: auto;
          }
        }
      `}</style>
    </motion.div>
  );
}
