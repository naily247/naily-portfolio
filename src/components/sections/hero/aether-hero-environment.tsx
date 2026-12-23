'use client';

import {
  motion,
  useTransform,
} from 'motion/react';

import type { MotionValue } from 'motion/react';

type AetherHeroEnvironmentProps = {
  progress: MotionValue<number>;
  pointer: {
    x: number;
    y: number;
    active: boolean;
  };
  cinematic: boolean;
  reducedMotion: boolean;
};

/*
 * A passive visual stage.
 *
 * Uses the Hero's existing scroll and pointer state.
 * Does not create another scroll controller.
 * Does not introduce an animation-frame loop.
 */

export function AetherHeroEnvironment({
  progress,
  pointer,
  cinematic,
  reducedMotion,
}: AetherHeroEnvironmentProps) {
  const enabled = cinematic && !reducedMotion;

  const architectureX = useTransform(
    progress,
    [0, 0.35, 0.7, 1],
    [0, -20, -55, -95]
  );

  const architectureY = useTransform(
    progress,
    [0, 0.48, 1],
    [0, -24, -65]
  );

  const architectureScale = useTransform(
    progress,
    [0, 0.5, 1],
    [1, 1.04, 1.13]
  );

  const architectureRotation = useTransform(
    progress,
    [0, 0.55, 1],
    [0, -1.7, -3.5]
  );

  const frontTravel = useTransform(
    progress,
    [0, 0.55, 1],
    [0, 28, 96]
  );

  const etchedTravel = useTransform(
    progress,
    [0, 1],
    [0, -55]
  );

  const datumOpacity = useTransform(
    progress,
    [0, 0.65, 1],
    [0.8, 0.6, 0]
  );

  return (
    <div
      aria-hidden="true"
      className="aether-hero-environment"
    >
      <motion.div
        className="aether-hero-architecture"
        style={{
          x: enabled ? architectureX : 0,
          y: enabled ? architectureY : 0,
          scale: enabled ? architectureScale : 1,
          rotate: enabled ? architectureRotation : 0,
        }}
      >
        <div className="aether-hero-plane aether-hero-plane-back" />

        <motion.div
          className="absolute inset-0"
          style={{
            x: enabled ? frontTravel : 0,
          }}
        >
          <div className="aether-hero-plane aether-hero-plane-front" />

          <div className="aether-hero-plane aether-hero-plane-edge" />

          <div className="aether-hero-plane aether-hero-plane-rim" />
        </motion.div>

        <motion.div
          className="aether-hero-etching"
          style={{
            x: enabled ? etchedTravel : 0,
          }}
        />
      </motion.div>

      <motion.div
        className="aether-hero-datum"
        style={{
          opacity: enabled ? datumOpacity : 0.5,
        }}
      />

      {!reducedMotion && (
        <motion.div
          className="aether-hero-pointer"
          style={{
            left: `${pointer.x}%`,
            top: `${pointer.y}%`,
          }}
          animate={{
            opacity: pointer.active ? 1 : 0,
          }}
          transition={{
            duration: 0.4,
          }}
        />
      )}
    </div>
  );
}
