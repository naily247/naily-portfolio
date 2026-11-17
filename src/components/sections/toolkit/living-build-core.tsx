
'use client';

import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

import type { MotionValue } from 'motion/react';

/* ============================================================ */
/* ORIGINAL GEOMETRIC LANGUAGE                                  */
/* Four technical layers, connected by one moving architecture.  */
/* ============================================================ */

const LAYERS = [
  { color: '#C9C2E3', edge: '#F1DDE0' },
  { color: '#A64C61', edge: '#D8C7A1' },
  { color: '#5A3B8C', edge: '#C9C2E3' },
  { color: '#8270B9', edge: '#F1DDE0' },
] as const;

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function ease(value: number) {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

/* ============================================================ */
/* ONE FLOATING TECHNICAL LAYER                                 */
/* ============================================================ */

function CapabilityLayer({
  index,
}: {
  index: number;
}) {
  const layer = LAYERS[index];

  return (
    <group>
      {/* Translucent structural slab */}

      <mesh>
        <boxGeometry args={[2.05, 2.45, 0.085]} />
        <meshPhysicalMaterial
          color={layer.color}
          transparent
          opacity={0.43}
          metalness={0.35}
          roughness={0.25}
          clearcoat={1}
          clearcoatRoughness={0.2}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* The precise metallic perimeter */}

      <lineSegments>
        <edgesGeometry
          args={[
            new THREE.BoxGeometry(2.05, 2.45, 0.085),
          ]}
        />
        <lineBasicMaterial
          color={layer.edge}
          transparent
          opacity={0.76}
        />
      </lineSegments>

      {/* Architectural internal grid */}

      {[-0.57, 0, 0.57].map((x) => (
        <mesh
          key={`v-${x}`}
          position={[x, 0, 0.054]}
        >
          <boxGeometry args={[0.009, 2.15, 0.009]} />
          <meshBasicMaterial
            color="#F1DDE0"
            transparent
            opacity={0.22}
          />
        </mesh>
      ))}

      {[-0.78, -0.26, 0.26, 0.78].map((y) => (
        <mesh
          key={`h-${y}`}
          position={[0, y, 0.054]}
        >
          <boxGeometry args={[1.78, 0.009, 0.009]} />
          <meshBasicMaterial
            color="#F1DDE0"
            transparent
            opacity={0.2}
          />
        </mesh>
      ))}

      {/* A recognisable technical junction */}

      <mesh position={[0.58, 0.78, 0.085]}>
        <torusGeometry args={[0.15, 0.014, 8, 40]} />
        <meshBasicMaterial color="#D8C7A1" />
      </mesh>

      <mesh position={[0.58, 0.78, 0.09]}>
        <sphereGeometry args={[0.048, 16, 12]} />
        <meshBasicMaterial color="#F1DDE0" />
      </mesh>

      {/* Smaller asymmetric details keep it from
          looking like four identical generic cards. */}

      <mesh position={[-0.62, -0.68, 0.075]}>
        <boxGeometry
          args={[0.13 + index * 0.06, 0.13, 0.018]}
        />
        <meshBasicMaterial color="#D8C7A1" />
      </mesh>
    </group>
  );
}

/* ============================================================ */
/* CONNECTIONS — ONE CONTINUOUS TECHNICAL STRUCTURE              */
/* ============================================================ */

function StructuralOrbit() {
  return (
    <group rotation={[0.42, 0.2, -0.38]}>
      <mesh>
        <torusGeometry args={[2.72, 0.009, 6, 120]} />
        <meshBasicMaterial
          color="#C9C2E3"
          transparent
          opacity={0.45}
        />
      </mesh>

      <mesh rotation={[0.7, 0.45, 0.1]}>
        <torusGeometry args={[2.25, 0.007, 6, 120]} />
        <meshBasicMaterial
          color="#D8C7A1"
          transparent
          opacity={0.4}
        />
      </mesh>
    </group>
  );
}

/* ============================================================ */
/* MAIN SCROLL-DRIVEN SCULPTURE                                 */
/* ============================================================ */

function BuildArchitecture({
  progress,
}: {
  progress: MotionValue<number>;
}) {
  const structureRef = useRef<THREE.Group>(null);
  const orbitRef = useRef<THREE.Group>(null);

  const layerRefs = useRef<(THREE.Group | null)[]>([]);

  const energyRef = useRef<THREE.Mesh>(null);

  const connectionGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.3, -0.8, 0.6),
      new THREE.Vector3(-0.45, -0.15, 1.0),
      new THREE.Vector3(0.4, 0.3, 0.5),
      new THREE.Vector3(1.3, 0.8, -0.4),
    ]);

    return new THREE.TubeGeometry(
      curve,
      80,
      0.018,
      8,
      false,
    );
  }, []);

  useFrame((state, delta) => {
    const structure = structureRef.current;
    const orbit = orbitRef.current;
    const energy = energyRef.current;

    if (!structure || !orbit) return;

    const p = progress.get();
    const time = state.clock.elapsedTime;

    /*
     * PHASE A: The closed cover is alive.
     * Gentle motion happens even without scrolling.
     *
     * PHASE B: Scrolling opens the layered architecture.
     *
     * PHASE C: The structure moves toward the viewer,
     * then fades through its parent as Toolkit appears.
     */

    const awaken = ease((p - 0.1) / 0.22);
    const unfold = ease((p - 0.29) / 0.43);

    structure.rotation.y = THREE.MathUtils.damp(
      structure.rotation.y,
      -0.28 + Math.sin(time * 0.27) * 0.07 +
        unfold * 0.72,
      4,
      delta,
    );

    structure.rotation.x = THREE.MathUtils.damp(
      structure.rotation.x,
      -0.14 + Math.cos(time * 0.31) * 0.045 -
        unfold * 0.2,
      4,
      delta,
    );

    structure.rotation.z = THREE.MathUtils.damp(
      structure.rotation.z,
      -0.13 + unfold * 0.16,
      4,
      delta,
    );

    structure.position.y =
      Math.sin(time * 0.47) * 0.075 +
      unfold * 0.16;

    const layerPositions = [
      [-0.34, 0.3, 0.75],
      [0.2, -0.23, 0.35],
      [-0.17, 0.15, -0.3],
      [0.38, -0.12, -0.8],
    ];

    const expandedPositions = [
      [-2.0, 0.75, 0.2],
      [-0.62, -0.82, 1.1],
      [0.83, 0.85, -0.2],
      [2.15, -0.42, 0.7],
    ];

    layerRefs.current.forEach((layer, index) => {
      if (!layer) return;

      const start = layerPositions[index];
      const end = expandedPositions[index];

      layer.position.set(
        THREE.MathUtils.lerp(start[0], end[0], unfold),
        THREE.MathUtils.lerp(start[1], end[1], unfold) +
          Math.sin(time * 0.5 + index) * 0.025,
        THREE.MathUtils.lerp(start[2], end[2], unfold),
      );

      layer.rotation.y =
        unfold * (index % 2 === 0 ? -0.31 : 0.36);

      layer.rotation.z =
        unfold * (index - 1.5) * 0.075;
    });

    orbit.rotation.z += delta * (0.035 + awaken * 0.07);
    orbit.rotation.y += delta * 0.018;

    orbit.scale.setScalar(1 + unfold * 0.2);

    if (energy) {
      const pulse =
        1 + Math.sin(time * (1.2 + awaken)) * 0.12;

      energy.scale.setScalar(
        pulse * (1 + awaken * 0.65),
      );
    }
  });

  return (
    <group position={[1.35, -0.05, 0]}>
      <group ref={structureRef}>
        {/* Sculptural technical layers */}

        {LAYERS.map((_, index) => (
          <group
            key={index}
            ref={(node) => {
              layerRefs.current[index] = node;
            }}
          >
            <CapabilityLayer index={index} />
          </group>
        ))}

        {/* Connecting energy path */}

        <mesh geometry={connectionGeometry}>
          <meshBasicMaterial
            color="#D8C7A1"
            transparent
            opacity={0.72}
          />
        </mesh>

        {/* Center energy — restrained warm glow */}

        <mesh ref={energyRef}>
          <sphereGeometry args={[0.16, 24, 16]} />
          <meshBasicMaterial
            color="#F1DDE0"
            transparent
            opacity={0.9}
          />
        </mesh>
      </group>

      <group ref={orbitRef}>
        <StructuralOrbit />
      </group>
    </group>
  );
}

/* ============================================================ */
/* RENDERED WEBGL LAYER                                         */
/* ============================================================ */

export default function LivingBuildCore({
  progress,
}: {
  progress: MotionValue<number>;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{
        position: [0, 0, 10],
        fov: 44,
        near: 0.1,
        far: 100,
      }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      }}
      style={{
        width: '100%',
        height: '100%',
        background: 'transparent',
        pointerEvents: 'none',
      }}
    >
      <ambientLight intensity={1.8} />

      <pointLight
        position={[3, 4, 6]}
        color="#F1DDE0"
        intensity={26}
      />

      <pointLight
        position={[-4, -2, 4]}
        color="#A64C61"
        intensity={15}
      />

      <BuildArchitecture progress={progress} />
    </Canvas>
  );
}
