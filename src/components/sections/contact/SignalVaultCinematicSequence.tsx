
'use client';

import { useEffect, useRef } from 'react';
import { useMotionValueEvent } from 'motion/react';
import type { MotionValue } from 'motion/react';

type Props = {
  progress: MotionValue<number>;
  className?: string;
};

const FRAME_COUNT = 180;
const BASE_PATH = '/images/signal-vault-cinematic/frames';

const framePath = (index: number) =>
  `${BASE_PATH}/frame_${String(index).padStart(4, '0')}.webp`;

export function SignalVaultCinematicSequence({
  progress,
  className = '',
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const progressRef = useRef(progress.get());
  const drawRef = useRef<() => void>(() => {});

  useMotionValueEvent(progress, 'change', (value) => {
    progressRef.current = value;
    drawRef.current();
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext('2d', {
      alpha: false,
    });

    if (!context) return;

    let cancelled = false;
    let raf = 0;

    const images: (HTMLImageElement | null)[] =
      Array(FRAME_COUNT).fill(null);

    imagesRef.current = images;

    const draw = () => {
      if (cancelled) return;

      const bounds = canvas.getBoundingClientRect();

      const cssWidth = Math.max(1, bounds.width);
      const cssHeight = Math.max(1, bounds.height);

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        2,
      );

      const pixelWidth = Math.round(cssWidth * dpr);
      const pixelHeight = Math.round(cssHeight * dpr);

      if (
        canvas.width !== pixelWidth ||
        canvas.height !== pixelHeight
      ) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }

      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      context.fillStyle = '#F1DDE0';

      context.fillRect(
        0,
        0,
        cssWidth,
        cssHeight,
      );

      const index = Math.min(
        FRAME_COUNT - 1,
        Math.max(
          0,
          Math.round(
            progressRef.current * (FRAME_COUNT - 1),
          ),
        ),
      );

      /*
       * During image loading, draw the nearest
       * available frame to avoid an empty canvas.
       */
      let closest = -1;

      for (let gap = 0; gap < FRAME_COUNT; gap++) {
        if (
          index - gap >= 0 &&
          images[index - gap]?.complete &&
          images[index - gap]?.naturalWidth
        ) {
          closest = index - gap;
          break;
        }

        if (
          index + gap < FRAME_COUNT &&
          images[index + gap]?.complete &&
          images[index + gap]?.naturalWidth
        ) {
          closest = index + gap;
          break;
        }
      }

      if (closest < 0) return;

      const image = images[closest]!;

      const scale = Math.max(
        cssWidth / image.naturalWidth,
        cssHeight / image.naturalHeight,
      );

      const width = image.naturalWidth * scale;
      const height = image.naturalHeight * scale;

      context.drawImage(
        image,
        (cssWidth - width) / 2,
        (cssHeight - height) / 2,
        width,
        height,
      );
    };

    drawRef.current = () => {
      if (raf) {
        cancelAnimationFrame(raf);
      }

      raf = requestAnimationFrame(draw);
    };

    const observer = new ResizeObserver(
      drawRef.current,
    );

    observer.observe(canvas);

    /*
     * Load first and last frames first,
     * then preload the remaining frames.
     */
    const order = [
      0,
      FRAME_COUNT - 1,
      ...Array.from(
        { length: FRAME_COUNT - 2 },
        (_, i) => i + 1,
      ),
    ];

    for (const index of order) {
      const img = new Image();

      img.onload = drawRef.current;

      img.onerror = () => {
        // Missing frames remain skipped.
      };

      img.src = framePath(index + 1);

      images[index] = img;
    }

    drawRef.current();

    return () => {
      cancelled = true;

      if (raf) {
        cancelAnimationFrame(raf);
      }

      observer.disconnect();

      drawRef.current = () => {};
      imagesRef.current = [];
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{
        display: 'block',
        width: '100%',
        height: '100%',
      }}
    />
  );
}
