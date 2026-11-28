
'use client';

import {
  useEffect,
  useRef,
} from 'react';

import {
  useMotionValueEvent,
} from 'motion/react';

import type {
  MotionValue,
} from 'motion/react';

type Props = {
  progress: MotionValue<number>;
  frameCount?: number;
  basePath?: string;
  className?: string;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const frameName = (index: number) =>
  `frame_${String(index).padStart(4, '0')}.webp`;

export function HeroPoseSequence({
  progress,
  frameCount = 48,
  basePath = '/images/hero-pose-frames',
  className = '',
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const targetFrameRef = useRef(0);

  const requestFrameRef = useRef<(index: number) => void>(
    () => {},
  );

  useMotionValueEvent(progress, 'change', (value) => {
    const index = clamp(
      Math.round(clamp(value, 0, 1) * (frameCount - 1)),
      0,
      frameCount - 1,
    );

    targetFrameRef.current = index;
    requestFrameRef.current(index);
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext('2d', {
      alpha: true,
    });

    if (!context) return;

    let cancelled = false;
    let animationFrame = 0;

    const cache = new Map<number, HTMLImageElement>();
    const pending = new Set<number>();

    let displayedFrame = -1;

    const drawImage = (index: number) => {
      const image = cache.get(index);

      if (!image || !image.complete || !image.naturalWidth) {
        return false;
      }

      const width = canvas.width;
      const height = canvas.height;

      const scale = Math.min(
        width / image.naturalWidth,
        height / image.naturalHeight,
      );

      const drawWidth = image.naturalWidth * scale;
      const drawHeight = image.naturalHeight * scale;

      const x = (width - drawWidth) / 2;
      const y = height - drawHeight;

      context.clearRect(0, 0, width, height);

      // Equivalent to object-contain + object-bottom.
      context.drawImage(
        image,
        x,
        y,
        drawWidth,
        drawHeight,
      );

      displayedFrame = index;
      return true;
    };

    const requestImage = (index: number) => {
      if (index < 0 || index >= frameCount) return;
      if (cache.has(index) || pending.has(index)) return;

      pending.add(index);

      const image = new window.Image();

      image.decoding = 'async';

      image.onload = () => {
        pending.delete(index);

        if (cancelled) return;

        cache.set(index, image);

        // Draw the newest requested pose, not an old
        // frame that finished downloading late.
        if (index === targetFrameRef.current) {
          drawImage(index);
        }
      };

      image.onerror = () => {
        pending.delete(index);
      };

      image.src = `${basePath}/${frameName(index)}`;
    };

    const trimCache = (center: number) => {
      const maxCachedFrames = 18;

      if (cache.size <= maxCachedFrames) return;

      const indices = [...cache.keys()].sort(
        (a, b) =>
          Math.abs(b - center) -
          Math.abs(a - center),
      );

      for (const index of indices) {
        if (cache.size <= maxCachedFrames) break;

        if (index !== displayedFrame && index !== center) {
          cache.delete(index);
        }
      }
    };

    const requestFrame = (index: number) => {
      const target = clamp(index, 0, frameCount - 1);

      if (!drawImage(target)) {
        requestImage(target);
      }

      // Only preload a small window of nearby poses.
      // Avoid downloading every frame immediately.
      for (let distance = 1; distance <= 4; distance++) {
        requestImage(target + distance);
        requestImage(target - distance);
      }

      trimCache(target);
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();

      if (!bounds.width || !bounds.height) return;

      const pixelRatio = Math.min(
        window.devicePixelRatio || 1,
        2,
      );

      canvas.width = Math.round(bounds.width * pixelRatio);
      canvas.height = Math.round(bounds.height * pixelRatio);

      requestFrame(targetFrameRef.current);

      // If the exact frame hasn't loaded yet, retain
      // the closest cached pose after resizing.
      if (!cache.has(targetFrameRef.current)) {
        const available = [...cache.keys()].sort(
          (a, b) =>
            Math.abs(a - targetFrameRef.current) -
            Math.abs(b - targetFrameRef.current),
        );

        if (available.length > 0) {
          drawImage(available[0]);
        }
      }
    };

    requestFrameRef.current = (index) => {
      cancelAnimationFrame(animationFrame);

      animationFrame = requestAnimationFrame(() => {
        requestFrame(index);
      });
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    targetFrameRef.current = clamp(
      Math.round(
        clamp(progress.get(), 0, 1) * (frameCount - 1),
      ),
      0,
      frameCount - 1,
    );

    resize();

    return () => {
      cancelled = true;
      cancelAnimationFrame(animationFrame);

      observer.disconnect();

      requestFrameRef.current = () => {};

      cache.clear();
      pending.clear();
    };
  }, [basePath, frameCount, progress]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Scroll-controlled portrait changing from salute to wink"
      role="img"
      className={`block h-full w-full ${className}`}
    />
  );
}
