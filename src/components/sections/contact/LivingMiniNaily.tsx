
'use client';

import {
  Suspense,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  Canvas,
  useFrame,
  useThree,
} from '@react-three/fiber';

import { useTexture } from '@react-three/drei';

import {
  useReducedMotion,
  type MotionValue,
} from 'motion/react';

import * as THREE from 'three';

/* ============================================================
   LIVING MINI-NAILY
   WebGL Interaction Prototype

   - Cursor-responsive portrait
   - Soft mesh deformation
   - Drag and spring-back
   - Contact-triggered double nod
   - Gentle idle motion
   - Reduced-motion support
   - Static fallback when WebGL is unavailable

   Uses the existing portrait image.
   Does not implement independent facial animation yet.
   ============================================================ */

type Props = {
  activeChannel: string | null;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
};

type Interaction = {
  dragging: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
};

const IMAGE = '/images/mini-naily-contact.png';

const WIDTH = 3.54;
const HEIGHT = 4.42;

const clamp = (
  n: number,
  min: number,
  max: number,
) => Math.min(max, Math.max(min, n));

const ease = (
  current: number,
  target: number,
  speed: number,
  dt: number,
) =>
  THREE.MathUtils.lerp(
    current,
    target,
    1 - Math.exp(-speed * dt),
  );

/* ============================================================
   01 — WEBGL PORTRAIT SURFACE
   ============================================================ */

function LivingSurface({
  activeChannel,
  pointerX,
  pointerY,
  drag,
  reducedMotion,
}: Props & {
  drag: React.RefObject<Interaction>;
  reducedMotion: boolean;
}) {
  const texture = useTexture(IMAGE);

  const mesh = useRef<THREE.Mesh>(null);
  const group = useRef<THREE.Group>(null);

  const { viewport } = useThree();

  const baseline = useRef<Float32Array | null>(null);

  const phase = useRef(0);

  const approvalStarted = useRef<number | null>(null);

  const lastChannel = useRef<string | null>(null);

  const tilt = useRef({
    x: 0,
    y: 0,
    z: 0,
    px: 0,
    py: 0,
  });

  const deflection = useRef({
    x: 0,
    y: 0,
  });

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
  }, [texture]);

  /* ==========================================================
     02 — FRAME-BY-FRAME INTERACTION
     ========================================================== */

  useFrame((_, rawDelta) => {
    if (!mesh.current || !group.current) return;

    const dt = Math.min(rawDelta, 0.05);

    const px = clamp(pointerX.get(), -1, 1);
    const py = clamp(pointerY.get(), -1, 1);

    const d = drag.current;

    phase.current += dt;

    /* --------------------------------------------------------
       Detect contact selection changes
       -------------------------------------------------------- */

    if (lastChannel.current !== activeChannel) {
      lastChannel.current = activeChannel;

      approvalStarted.current = activeChannel
        ? phase.current
        : null;
    }

    /* --------------------------------------------------------
       Two approving nods
       -------------------------------------------------------- */

    let nod = 0;

    if (approvalStarted.current !== null) {
      const t =
        phase.current - approvalStarted.current;

      if (t < 1.08) {
        nod =
          Math.pow(
            Math.sin(
              (2 * Math.PI * t) / 1.08,
            ),
            2,
          ) *
          Math.sin(
            Math.PI *
              Math.min(1, t / 1.08),
          ) *
          0.065;
      } else {
        approvalStarted.current = null;
      }
    }

    /* --------------------------------------------------------
       Drag spring-back
       -------------------------------------------------------- */

    if (!d.dragging) {
      d.vx = ease(
        d.vx,
        -d.x * 5.2,
        6,
        dt,
      );

      d.vy = ease(
        d.vy,
        -d.y * 5.2,
        6,
        dt,
      );

      d.x += d.vx * dt;
      d.y += d.vy * dt;

      if (
        Math.abs(d.x) < 0.0005 &&
        Math.abs(d.vx) < 0.005
      ) {
        d.x = 0;
      }

      if (
        Math.abs(d.y) < 0.0005 &&
        Math.abs(d.vy) < 0.005
      ) {
        d.y = 0;
      }
    }

    /* --------------------------------------------------------
       Idle movement and cursor response
       -------------------------------------------------------- */

    const idle = reducedMotion
      ? 0
      : Math.sin(phase.current * 1.13) * 0.012;

    const approval = Boolean(activeChannel);

    const xTarget = reducedMotion
      ? 0
      : (approval ? 0 : py * 0.033) + nod;

    const yTarget = reducedMotion
      ? 0
      : approval
        ? 0
        : px * 0.051;

    tilt.current.x = ease(
      tilt.current.x,
      xTarget,
      5,
      dt,
    );

    tilt.current.y = ease(
      tilt.current.y,
      yTarget,
      5,
      dt,
    );

    tilt.current.z = ease(
      tilt.current.z,
      reducedMotion ? 0 : d.x * -0.1,
      7,
      dt,
    );

    tilt.current.px = ease(
      tilt.current.px,
      reducedMotion ? 0 : d.x * 0.18,
      7,
      dt,
    );

    tilt.current.py = ease(
      tilt.current.py,
      reducedMotion
        ? 0
        : d.y * -0.14 + idle,
      7,
      dt,
    );

    group.current.rotation.set(
      tilt.current.x,
      tilt.current.y,
      tilt.current.z,
    );

    group.current.position.set(
      tilt.current.px,
      tilt.current.py,
      0,
    );

    /* --------------------------------------------------------
       Preserve neutral geometry for reduced motion
       -------------------------------------------------------- */

    if (reducedMotion) return;

    /* --------------------------------------------------------
       Edge-weighted mesh deformation

       Keep the center relatively stable so facial features
       are not excessively stretched.
       -------------------------------------------------------- */

    const geometry =
      mesh.current.geometry as THREE.PlaneGeometry;

    const position =
      geometry.attributes.position as THREE.BufferAttribute;

    if (!baseline.current) {
      baseline.current = Float32Array.from(
        position.array as ArrayLike<number>,
      );
    }

    const base = baseline.current;

    deflection.current.x = ease(
      deflection.current.x,
      d.x,
      9,
      dt,
    );

    deflection.current.y = ease(
      deflection.current.y,
      d.y,
      9,
      dt,
    );

    for (let i = 0; i < position.count; i++) {
      const j = i * 3;

      const bx = base[j];
      const by = base[j + 1];

      const nx = bx / (WIDTH * 0.5);
      const ny = by / (HEIGHT * 0.5);

      const edge = Math.pow(
        clamp(Math.abs(nx), 0, 1),
        2.1,
      );

      const lower = clamp(
        (0.42 - ny) / 1.42,
        0,
        1,
      );

      const influence =
        edge * 0.72 + lower * 0.28;

      position.setXYZ(
        i,
        bx +
          deflection.current.x *
            influence *
            0.11,
        by -
          deflection.current.y *
            influence *
            0.085,
        Math.sin(nx * Math.PI) *
          Math.sin(ny * Math.PI) *
          0.025 +
          influence *
            Math.hypot(
              deflection.current.x,
              deflection.current.y,
            ) *
            0.055,
      );
    }

    position.needsUpdate = true;
  });

  /* ==========================================================
     03 — RESPONSIVE PORTRAIT SCALE
     ========================================================== */

  const scale =
    Math.min(
      viewport.width / (WIDTH + 0.25),
      viewport.height / (HEIGHT + 0.16),
    ) * 0.97;

  return (
    <group ref={group} scale={scale}>
      <mesh ref={mesh}>
        <planeGeometry
          args={[WIDTH, HEIGHT, 32, 40]}
        />

        <meshBasicMaterial
          map={texture}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

/* ============================================================
   04 — EXPORTED MINI-NAILY COMPONENT
   ============================================================ */

export function LivingMiniNaily({
  activeChannel,
  pointerX,
  pointerY,
}: Props) {
  const reduceMotion = Boolean(
    useReducedMotion(),
  );

  const drag = useRef<Interaction>({
    dragging: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
  });

  const start = useRef({
    x: 0,
    y: 0,
    initialX: 0,
    initialY: 0,
  });

  const [
    webglAvailable,
    setWebglAvailable,
  ] = useState(true);

  /* ==========================================================
     05 — WEBGL SUPPORT CHECK
     ========================================================== */

  useEffect(() => {
    try {
      const canvas =
        document.createElement('canvas');

      const supported = Boolean(
        canvas.getContext('webgl2') ||
          canvas.getContext('webgl'),
      );

      setWebglAvailable(supported);
    } catch {
      setWebglAvailable(false);
    }
  }, []);

  return (
    <div
      role="img"
      aria-label="Interactive portrait of Naily Ashvitha"
      className="
        relative isolate mx-auto
        h-[430px] w-full
        max-w-[540px]
        touch-pan-y
        sm:h-[540px]
        lg:h-[min(76vh,680px)]
      "
      /* ======================================================
         06 — DRAG START
         ====================================================== */
      onPointerDown={(event) => {
        if (
          reduceMotion ||
          event.pointerType === 'touch'
        ) {
          return;
        }

        const rect =
          event.currentTarget.getBoundingClientRect();

        start.current = {
          x: event.clientX,
          y: event.clientY,
          initialX: drag.current.x,
          initialY: drag.current.y,
        };

        drag.current.dragging = true;

        event.currentTarget.setPointerCapture(
          event.pointerId,
        );

        if (!rect.width || !rect.height) {
          drag.current.dragging = false;
        }
      }}
      /* ======================================================
         07 — DRAG MOVE
         ====================================================== */
      onPointerMove={(event) => {
        if (
          !drag.current.dragging ||
          reduceMotion
        ) {
          return;
        }

        const rect =
          event.currentTarget.getBoundingClientRect();

        drag.current.x = clamp(
          start.current.initialX +
            (event.clientX - start.current.x) /
              rect.width,
          -0.65,
          0.65,
        );

        drag.current.y = clamp(
          start.current.initialY +
            (event.clientY - start.current.y) /
              rect.height,
          -0.65,
          0.65,
        );

        drag.current.vx = 0;
        drag.current.vy = 0;
      }}
      /* ======================================================
         08 — DRAG END
         ====================================================== */
      onPointerUp={(event) => {
        drag.current.dragging = false;

        if (
          event.currentTarget.hasPointerCapture(
            event.pointerId,
          )
        ) {
          event.currentTarget.releasePointerCapture(
            event.pointerId,
          );
        }
      }}
      onPointerCancel={() => {
        drag.current.dragging = false;
      }}
      onLostPointerCapture={() => {
        drag.current.dragging = false;
      }}
    >
      {/* Ambient glow behind the portrait */}

      <div
        className="
          pointer-events-none
          absolute inset-[13%_7%_12%]
          rounded-full
          bg-[radial-gradient(ellipse,rgba(201,194,227,0.15),rgba(166,76,97,0.08)_50%,transparent_76%)]
          blur-[55px]
        "
      />

      {/* WebGL character */}

      {webglAvailable ? (
        <Canvas
          orthographic
          camera={{
            position: [0, 0, 8],
            zoom: 100,
            near: 0.1,
            far: 100,
          }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: 'low-power',
          }}
          dpr={[1, 1.75]}
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
          }}
        >
          <Suspense fallback={null}>
            <LivingSurface
              activeChannel={activeChannel}
              pointerX={pointerX}
              pointerY={pointerY}
              drag={drag}
              reducedMotion={reduceMotion}
            />
          </Suspense>
        </Canvas>
      ) : (
        /* Static fallback */
        <img
          alt=""
          src={IMAGE}
          draggable={false}
          className="
            pointer-events-none
            absolute inset-0
            h-full w-full
            select-none
            object-contain object-center
          "
        />
      )}

      {/* Bottom fade */}

      <div
        className="
          pointer-events-none
          absolute inset-x-0 bottom-0
          h-[18%]
          bg-gradient-to-t
          from-[#0E0B1D]/35
          to-transparent
        "
      />

      {/* Closing signature */}

      <div
        className="
          pointer-events-none
          absolute bottom-2 left-1/2
          -translate-x-1/2
          whitespace-nowrap
          text-[10px]
          uppercase
          tracking-[0.22em]
          text-[#D8B7C6]/60
        "
      >
        A little hello, one last time.
      </div>
    </div>
  );
}
