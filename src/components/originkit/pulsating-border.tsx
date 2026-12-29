"use client";

// Pulsating Border — Originkit
// Adapted for the Aether & Alloy project exhibition.

import {
  useEffect,
  useRef,
  useState,
} from "react";

import type { CSSProperties } from "react";

import { PulsingBorder as PaperPulsingBorder } from "@paper-design/shaders-react";

interface PulsatingBorderProps {
  colors?: string[];
  colorBack?: string;
  speed?: number;
  radius?: number;
  thickness?: number;
  softness?: number;
  intensity?: number;
  bloom?: number;
  spotSize?: number;
  spread?: number;
  style?: CSSProperties;
}

// ============================================================
// APPROVED AETHER & ALLOY CONFIGURATION
// ============================================================

const DEFAULT_COLORS = [
  "#AC6944",
  "#A7ADB5",
  "#873C48",
];

const DEFAULTS = {
  colorBack: "rgba(0, 0, 0, 0)",
  speed: 1,
  radius: 35,
  thickness: 6,
  softness: 75,
  intensity: 50,
  bloom: 60,
  spotSize: 70,
  spread: 30,
};

const SPOTS = 3;
const PULSE = 0;
const SMOKE = 0.35;
const SMOKE_SIZE = 0.63;

const GLOW_ROOM = 0.4;
const MAX_ROOM = 480;

// ============================================================
// PERSISTENT SHADER FRAME
// ============================================================

export default function PulsatingBorder({
  colors = DEFAULT_COLORS,
  colorBack = DEFAULTS.colorBack,
  speed = DEFAULTS.speed,
  radius = DEFAULTS.radius,
  thickness = DEFAULTS.thickness,
  softness = DEFAULTS.softness,
  intensity = DEFAULTS.intensity,
  bloom = DEFAULTS.bloom,
  spotSize = DEFAULTS.spotSize,
  spread = DEFAULTS.spread,
  style,
}: PulsatingBorderProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  const [size, setSize] = useState({
    w: 0,
    h: 0,
  });

  const [visible, setVisible] = useState(false);
  const [shaderMounted, setShaderMounted] = useState(false);

  // ==========================================================
  // RESPONSIVE FRAME MEASUREMENT
  // ==========================================================

  useEffect(() => {
    const host = hostRef.current;

    if (!host) return;

    let raf = 0;

    const read = () => {
      raf = 0;

      const w = host.clientWidth;
      const h = host.clientHeight;

      setSize((previous) =>
        previous.w === w && previous.h === h
          ? previous
          : { w, h }
      );
    };

    const schedule = () => {
      if (!raf) {
        raf = requestAnimationFrame(read);
      }
    };

    read();

    const observer = new ResizeObserver(schedule);

    observer.observe(host);

    return () => {
      if (raf) cancelAnimationFrame(raf);

      observer.disconnect();
    };
  }, []);

  // ==========================================================
  // ONLY RUN WEBGL WHILE THE EXHIBITION IS VISIBLE
  // ==========================================================

  useEffect(() => {
    const host = hostRef.current;

    if (!host) return;

    let near = false;
    let warm = false;
    let releaseTimer: number | undefined;

    const cancelRelease = () => {
      if (releaseTimer !== undefined) {
        window.clearTimeout(releaseTimer);
        releaseTimer = undefined;
      }
    };

    const scheduleRelease = () => {
      cancelRelease();

      if (near || warm) return;

      releaseTimer = window.setTimeout(() => {
        releaseTimer = undefined;

        if (!near && !warm) {
          setShaderMounted(false);
        }
      }, 900);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        setVisible(near);

        if (near) {
          cancelRelease();
          setShaderMounted(true);
        } else if (!warm) {
          scheduleRelease();
        }
      },
      {
        rootMargin: "100px",
        threshold: 0,
      }
    );

    const warmObserver = new IntersectionObserver(
      ([entry]) => {
        warm = entry.isIntersecting;

        if (warm) {
          cancelRelease();
          setShaderMounted(true);
        } else {
          scheduleRelease();
        }
      },
      {
        rootMargin: "360px",
        threshold: 0,
      }
    );

    const onScroll = () => {
      if (releaseTimer !== undefined) {
        scheduleRelease();
      }
    };

    observer.observe(host);
    warmObserver.observe(host);

    window.addEventListener(
      "scroll",
      onScroll,
      { passive: true }
    );

    return () => {
      observer.disconnect();
      warmObserver.disconnect();

      window.removeEventListener("scroll", onScroll);

      cancelRelease();
    };
  }, []);

  // ==========================================================
  // ORIGINAL ORIGINKIT WORLD GEOMETRY
  // ==========================================================

  const worldW = size.w + spread * 2;
  const worldH = size.h + spread * 2;

  const marginX =
    worldW > 0 ? spread / worldW : 0;

  const marginY =
    worldH > 0 ? spread / worldH : 0;

  const room = Math.min(
    MAX_ROOM,
    Math.ceil(
      GLOW_ROOM * Math.min(worldW, worldH)
    )
  );

  const bleed = spread + room;

  const canvasW = size.w + bleed * 2;
  const canvasH = size.h + bleed * 2;

  const measured = size.w > 0 && size.h > 0;

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "visible",
        ...style,
        visibility: visible ? "visible" : "hidden",
      }}
    >
      {measured && shaderMounted && (
        <PaperPulsingBorder
          minPixelRatio={0.75}
          maxPixelCount={1800000}
          colors={colors}
          colorBack={colorBack}
          speed={visible ? speed : 0}
          roundness={radius / 100}
          thickness={thickness / 100}
          softness={softness / 100}
          intensity={intensity / 100}
          bloom={bloom / 100}
          spots={SPOTS}
          spotSize={(spotSize / 100) * 0.5}
          pulse={PULSE}
          smoke={SMOKE}
          smokeSize={SMOKE_SIZE}
          worldWidth={worldW}
          worldHeight={worldH}
          fit="none"
          marginLeft={marginX}
          marginRight={marginX}
          marginTop={marginY}
          marginBottom={marginY}
          scale={1}
          rotation={0}
          offsetX={0}
          offsetY={0}
          originX={0.5}
          originY={0.5}
          frame={0}
          style={{
            position: "absolute",
            left: -bleed,
            top: -bleed,
            width: canvasW,
            height: canvasH,
            pointerEvents: "none",
          }}
        />
      )}
    </div>
  );
}
