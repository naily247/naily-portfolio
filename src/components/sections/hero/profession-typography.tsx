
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
const PUSH_RADIUS = 12;
const PUSH_FORCE = 46;
const TURBULENCE = 6.5;
const SPRING = 0.12;
const DAMPING = 0.62;

const COLORS = {
  orchid: [80, 43, 129],
  burgundy: [133, 46, 79],
  violet: [157, 113, 232],
  pearl: [241, 221, 224],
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
    let charSize = 7;
    let columns = 0;
    let rows = 0;

    let cells: Glyph[] = [];
let frame = 0;
let alive = true;
let inView = false;

let lastFrame = -Infinity;
let lastFlicker = 0;
let lastPhysics = 0;
let revealStart = performance.now();

const IDLE_FRAME_INTERVAL = 1000 / 30;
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

      const elapsed = time - revealStart;
      const reveal = isReduced()
        ? 1
        : Math.min(1, elapsed / 1000);

      // Keep the background transparent so the original
      // Hero's blush/lavender atmosphere remains visible.
      ctx!.font =
        `700 ${charSize}px ui-monospace, ` +
        'SFMono-Regular, Menlo, monospace';

      ctx!.textAlign = 'center';
      ctx!.textBaseline = 'middle';

      for (const cell of cells) {
        const homeX = (cell.col + 0.5) * step;
        const homeY = (cell.row + 0.5) * step;

        if (homeX / width > reveal) continue;

        const displacement = Math.hypot(
          cell.ox,
          cell.oy
        );

        const [r, g, b] = colorAt(
          cell.row / Math.max(1, rows),
          displacement
        );

        const x = homeX + cell.ox * step;
        const y = homeY + cell.oy * step;

const alpha = Math.min(
  1,
  0.84 + cell.brightness * 0.16
);

const reactive = Math.min(
  1,
  displacement / 4
);

// Soft violet bloom behind the ASCII glyph.
ctx!.shadowColor = `rgba(
  157, 113, 232, ${0.55 + reactive * 0.4}
)`;
ctx!.shadowBlur = 4 + reactive * 12;

ctx!.fillStyle =
  `rgba(${r}, ${g}, ${b}, ${alpha})`;

ctx!.fillText(cell.char, x, y);

// Second pass: crisp foreground.
// This keeps the text readable instead of blurry.
ctx!.shadowBlur = 0;

ctx!.fillStyle =
  `rgba(${r}, ${g}, ${b}, 1)`;

ctx!.fillText(cell.char, x, y);
      }

      ctx!.shadowBlur = 0;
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
charSize = width < 640 ? 5 : 6;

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
    }

    function resetPointer() {
      pointer.col = -9999;
      pointer.row = -9999;
      pointer.active = false;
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
        time - revealStart < 1000;

      let hasMovingGlyphs = false;

      for (const cell of cells) {
        if (
          cell.ox !== 0 ||
          cell.oy !== 0 ||
          cell.vx !== 0 ||
          cell.vy !== 0
        ) {
          hasMovingGlyphs = true;
          break;
        }
      }

      const isInteractive =
        pointer.active ||
        hasMovingGlyphs ||
        isRevealing;

      const frameInterval = isInteractive
        ? ACTIVE_FRAME_INTERVAL
        : IDLE_FRAME_INTERVAL;

      if (
        time - lastPhysics >= PHYSICS_INTERVAL - 1
      ) {
        lastPhysics = time;

        if (pointer.active || hasMovingGlyphs) {
          updatePhysics();
        }
      }

      if (
        time - lastFrame >= frameInterval - 1
      ) {
        lastFrame = time;

        if (time - lastFlicker >= 50) {
          lastFlicker = time;

          for (const cell of cells) {
            if (Math.random() < 0.22) {
              cell.char = randomCharacter();
            }
          }
        }

        paint(time);
      }

      if (canAnimate()) {
        frame = requestAnimationFrame(animate);
      }
    }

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
      resetPointer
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
        resetPointer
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
  }, [visible, reduceMotion]);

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
