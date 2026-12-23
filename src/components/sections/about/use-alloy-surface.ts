'use client';

import { useEffect } from 'react';

export function useAlloySurface() {
  useEffect(() => {
    const canvas = document.createElement('canvas');

    const WIDTH = 1440;
    const HEIGHT = 900;

    canvas.width = WIDTH;
    canvas.height = HEIGHT;

    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    let seed = 8163;

    const random = () => {
      seed = (seed * 16807) % 2147483647;

      return (seed - 1) / 2147483646;
    };

    ctx.lineCap = 'round';

    /* ========================================================
       Directional machining

       Alternating engraved shadows and reflected edges
       create shallow physical-looking grooves.
       ======================================================== */

    for (let i = 0; i < 11500; i++) {
      const x = random() * WIDTH;
      const y = random() * HEIGHT;

      const length = 12 + random() * 290;

      const thickness = 0.35 + random() * 0.7;

      const darkness = 0.045 + random() * 0.21;

      const brightness = 0.08 + random() * 0.35;

      // Engraved darker edge

      ctx.lineWidth = thickness;

      ctx.strokeStyle =
        `rgba(49,58,68,${darkness})`;

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + length, y);
      ctx.stroke();

      // Immediately adjacent reflected metal edge

      ctx.lineWidth = thickness * 0.7;

      ctx.strokeStyle =
        `rgba(255,255,255,${brightness})`;

      ctx.beginPath();
      ctx.moveTo(x, y + 0.75);
      ctx.lineTo(x + length, y + 0.75);
      ctx.stroke();
    }

    /* ========================================================
       Longer hairline reflections
       ======================================================== */

    for (let i = 0; i < 850; i++) {
      const x = random() * WIDTH;
      const y = random() * HEIGHT;

      const length = 70 + random() * 570;

      ctx.lineWidth = 0.4 + random() * 0.5;

      ctx.strokeStyle =
        `rgba(255,255,255,${0.07 + random() * 0.22})`;

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + length, y);
      ctx.stroke();
    }

    const root = document.documentElement;

    const property = '--alloy-brushed-texture';

    const previous = root.style.getPropertyValue(
      property,
    );

    root.style.setProperty(
      property,
      `url("${canvas.toDataURL('image/png')}")`,
    );

    return () => {
      if (previous) {
        root.style.setProperty(property, previous);
      } else {
        root.style.removeProperty(property);
      }
    };
  }, []);
}