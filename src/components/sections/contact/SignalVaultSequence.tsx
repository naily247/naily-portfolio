
'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  useMotionValueEvent,
} from 'motion/react';

import type { MotionValue } from 'motion/react';

type SignalVaultSequenceProps = {
  progress: MotionValue<number>;
  className?: string;
};

const FRAME_COUNT = 288;

const FRAME_PATH =
  '/images/signal-vault/frames';

const BACKGROUND = '#0E0B1D';

function frameSource(frame: number): string {
  const number = String(frame).padStart(4, '0');

  return `${FRAME_PATH}/frame_${number}.webp`;
}

function clamp(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function SignalVaultSequence({
  progress,
  className = '',
}: SignalVaultSequenceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const imagesRef = useRef<
    (HTMLImageElement | null)[]
  >(Array(FRAME_COUNT).fill(null));

  const desiredFrameRef = useRef(0);
  const displayedFrameRef = useRef(0);

  const animationRef = useRef<number | null>(null);
  const mountedRef = useRef(false);

  const [firstFrameReady, setFirstFrameReady] =
    useState(false);

  const [loadedCount, setLoadedCount] =
    useState(0);

  const drawFrame = useCallback(
    (frameIndex: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return false;

      const context = canvas.getContext('2d');
      if (!context) return false;

      const index = Math.min(
        FRAME_COUNT - 1,
        Math.max(0, Math.round(frameIndex)),
      );

      /*
       * Find the nearest successfully loaded frame.
       * This prevents blank frames during initial loading.
       */
      let image = imagesRef.current[index];

      if (!image?.complete || !image.naturalWidth) {
        for (let distance = 1; distance < FRAME_COUNT; distance++) {
          const before = imagesRef.current[index - distance];
          const after = imagesRef.current[index + distance];

          if (before?.complete && before.naturalWidth) {
            image = before;
            break;
          }

          if (after?.complete && after.naturalWidth) {
            image = after;
            break;
          }
        }
      }

      const rect = canvas.getBoundingClientRect();

      const width = rect.width;
      const height = rect.height;

      if (width <= 0 || height <= 0) return false;

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        2,
      );

      const pixelWidth = Math.round(width * dpr);
      const pixelHeight = Math.round(height * dpr);

      if (
        canvas.width !== pixelWidth ||
        canvas.height !== pixelHeight
      ) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }

      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);

      context.fillStyle = BACKGROUND;
      context.fillRect(0, 0, width, height);

      if (!image?.naturalWidth || !image.naturalHeight) {
        return false;
      }

      /*
       * CONTAIN preserves the entire artifact and
       * prevents cropping on different screen sizes.
       */
      const scale = Math.min(
        width / image.naturalWidth,
        height / image.naturalHeight,
      );

      const drawWidth = image.naturalWidth * scale;
      const drawHeight = image.naturalHeight * scale;

      const x = (width - drawWidth) / 2;
      const y = (height - drawHeight) / 2;

      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';

      context.drawImage(
        image,
        x,
        y,
        drawWidth,
        drawHeight,
      );

      return true;
    },
    [],
  );

  /*
   * Smooth numerical frame progression.
   * This works in both scroll directions.
   */
  const animate = useCallback(() => {
    if (!mountedRef.current) return;

    const difference =
      desiredFrameRef.current -
      displayedFrameRef.current;

    if (Math.abs(difference) < 0.08) {
      displayedFrameRef.current =
        desiredFrameRef.current;
    } else {
      displayedFrameRef.current +=
        difference * 0.22;
    }

    drawFrame(displayedFrameRef.current);

    animationRef.current =
      requestAnimationFrame(animate);
  }, [drawFrame]);

  /*
   * Load frames in sequence.
   * The first frame is prioritized.
   */
  useEffect(() => {
    mountedRef.current = true;

    const images: HTMLImageElement[] = [];
    let completed = 0;
    let cancelled = false;

    const onComplete = () => {
      if (cancelled) return;

      completed += 1;
      setLoadedCount(completed);
    };

    const loadFrame = (index: number) => {
      const image = new Image();
      images.push(image);

      image.decoding = 'async';

      imagesRef.current[index] = image;

      image.onload = () => {
        if (cancelled) return;

        if (index === 0) {
          setFirstFrameReady(true);
        }

        onComplete();
      };

      image.onerror = onComplete;

      image.src = frameSource(index + 1);
    };

    loadFrame(0);

    /*
     * Load other frames without requiring
     * an external animation/video service.
     */
    for (let index = 1; index < FRAME_COUNT; index++) {
      loadFrame(index);
    }

    desiredFrameRef.current =
      clamp(progress.get()) * (FRAME_COUNT - 1);

    displayedFrameRef.current =
      desiredFrameRef.current;

    animationRef.current =
      requestAnimationFrame(animate);

    return () => {
      cancelled = true;
      mountedRef.current = false;

      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }

      images.forEach((image) => {
        image.onload = null;
        image.onerror = null;
      });

      imagesRef.current =
        Array(FRAME_COUNT).fill(null);
    };
  }, [animate, progress]);

  useMotionValueEvent(
    progress,
    'change',
    (value) => {
      desiredFrameRef.current =
        clamp(value) * (FRAME_COUNT - 1);
    },
  );

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const observer = new ResizeObserver(() => {
      drawFrame(displayedFrameRef.current);
    });

    observer.observe(canvas);

    return () => observer.disconnect();
  }, [drawFrame]);

  return (
    <div
      className={[
        'relative h-full w-full overflow-hidden',
        'bg-[#0E0B1D]',
        className,
      ].join(' ')}
    >
      <canvas
        ref={canvasRef}
        aria-label="Celestial Signal Vault transforming as you scroll"
        role="img"
        className="block h-full w-full"
      />

      {!firstFrameReady && (
        <div
          className="
            absolute inset-0
            flex items-center justify-center
            bg-[#0E0B1D]
          "
        >
          <span
            className="
              font-pogonia text-[11px]
              uppercase tracking-[0.18em]
              text-[#C9C2E3]
            "
          >
            Awakening the Signal Vault
          </span>
        </div>
      )}

      {process.env.NODE_ENV === 'development' && (
        <div
          className="
            pointer-events-none
            absolute bottom-4 right-4
            rounded-full
            border border-[#D8C7A1]/20
            bg-[#0E0B1D]/70
            px-3 py-1.5
            font-mono text-[10px]
            text-[#D8C7A1]/75
          "
        >
          {loadedCount}/{FRAME_COUNT} frames
        </div>
      )}
    </div>
  );
}
