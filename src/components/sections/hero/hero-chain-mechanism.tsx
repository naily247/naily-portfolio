'use client';

import {
  Component,
  useEffect,
  useMemo,
  useRef,
} from 'react';

import type { ReactNode } from 'react';

import {
  Canvas,
  useFrame,
  useThree,
} from '@react-three/fiber';

import {
  motion,
  useTransform,
} from 'motion/react';

import type {
  MotionValue,
} from 'motion/react';

import * as THREE from 'three';

import {
  CHAIN_POSITIONS,
  EYELET_OFFSET,
  getChainPose,
} from './hero-chain-motion';

import type {
  ChainSide,
} from './hero-chain-motion';

/* ============================================================
   AETHER & ALLOY — FORGED CHAIN ASCENSION

   Real three-dimensional alloy chains.

   Rendered with physically based materials and
   the Toolkit's custom studio lighting recipe.

   No image assets.
   No independent animation loops.
   No autonomous movement.
   ============================================================ */

type Props = {
  progress: MotionValue<number>;
};

type ChainProps = Props & {
  side: ChainSide;
  resources: ChainResources;
};

const MAX_LINKS = 128;

const LINK_PITCH = 27;

const FIRST_LINK_Y = 54;

/* ============================================================
   MATERIAL PALETTE
   ============================================================ */

const PALETTE = {
  copper: '#AC6944',
  champagne: '#E7D2B2',
  espresso: '#514038',
};

/* ============================================================
   TUBULAR INDUSTRIAL LINK

   Rounded capsule geometry, rather than a
   stretched torus or flat elliptical outline.

   The pipe cross-section remains consistent.
   ============================================================ */

function createLinkGeometry() {
  const radius = 8;

  const halfStraight = 9;

  const points: THREE.Vector3[] = [];

  const segments = 18;

  // Upper curved end.

  for (let i = 0; i <= segments; i++) {
    const angle =
      (i / segments) * Math.PI;

    points.push(
      new THREE.Vector3(
        Math.cos(angle) * radius,
        halfStraight +
          Math.sin(angle) * radius,
        0,
      ),
    );
  }

  // Lower curved end.

  for (let i = 0; i <= segments; i++) {
    const angle =
      Math.PI +
      (i / segments) * Math.PI;

    points.push(
      new THREE.Vector3(
        Math.cos(angle) * radius,
        -halfStraight +
          Math.sin(angle) * radius,
        0,
      ),
    );
  }

  const curve =
    new THREE.CatmullRomCurve3(
      points,
      true,
      'centripetal',
    );

  return new THREE.TubeGeometry(
    curve,
    64,
    3.5,
    16,
    true,
  );
}

/* ============================================================
   FORGED LOAD-BEARING HOOK

   The local origin of the hook is the eyelet's
   connection point.

   This is important: the hook's attachment point
   does not drift during rotation or lifting.
   ============================================================ */

function createHookGeometry() {
  const points = [
    [0, 32, 0],
    [-3, 26, 0],
    [-9, 19, 0],
    [-13, 9, 0],
    [-13, 0, 0],
    [-9, -8, 0],
    [-2, -12, 0],
    [6, -10, 0],
    [12, -4, 0],
    [13, 3, 0],
    [10, 8, 0],
  ].map(
    ([x, y, z]) =>
      new THREE.Vector3(x, y, z),
  );

  const curve =
    new THREE.CatmullRomCurve3(
      points,
      false,
      'centripetal',
    );

  return new THREE.TubeGeometry(
    curve,
    64,
    4.2,
    18,
    false,
  );
}

/* ============================================================
   TOOLKIT MATERIAL RECIPE

   Specular highlights come from real reflections,
   not glow overlays or painted CSS gradients.
   ============================================================ */

function createAlloyMaterial(
  color: string,
  roughness: number,
) {
  return new THREE.MeshPhysicalMaterial({
    color,

    metalness: 0.96,

    roughness,

    envMapIntensity: 2.1,

    clearcoat: 0.38,

    clearcoatRoughness: 0.18,
  });
}

/* ============================================================
   SHARED GPU RESOURCES

   Geometry and materials are reused across both
   chain assemblies.
   ============================================================ */

function createChainResources() {
  return {
    link: createLinkGeometry(),

    hook: createHookGeometry(),

    hookTip: new THREE.SphereGeometry(
      4.2,
      18,
      12,
    ),

    eyelet: new THREE.TorusGeometry(
      8,
      2.8,
      16,
      48,
    ),

    connectorRing: new THREE.TorusGeometry(
      6,
      2.5,
      12,
      32,
    ),

    connector: new THREE.CylinderGeometry(
      5.5,
      5.5,
      12,
      20,
    ),

    mountStem: new THREE.CylinderGeometry(
      3.5,
      5,
      30,
      20,
    ),

    mountBase: new THREE.CylinderGeometry(
      7,
      7,
      5,
      24,
    ),

    copper: createAlloyMaterial(
      PALETTE.copper,
      0.21,
    ),

    champagne: createAlloyMaterial(
      PALETTE.champagne,
      0.24,
    ),

    espresso: createAlloyMaterial(
      PALETTE.espresso,
      0.26,
    ),
  };
}

type ChainResources =
  ReturnType<typeof createChainResources>;

/* ============================================================
   STUDIO REFLECTION ENVIRONMENT

   Matches the reflection environment used
   by AlloySculpture in the Toolkit.
   ============================================================ */

function ChainEnvironment() {
  const {
    scene,
    invalidate,
  } = useThree();

  useEffect(() => {
    const canvas =
      document.createElement('canvas');

    canvas.width = 1024;
    canvas.height = 512;

    const ctx =
      canvas.getContext('2d');

    if (!ctx) return;

    const background =
      ctx.createLinearGradient(
        0,
        0,
        1024,
        512,
      );

    background.addColorStop(
      0,
      '#1A1514',
    );

    background.addColorStop(
      0.3,
      '#49342B',
    );

    background.addColorStop(
      0.65,
      '#332B2B',
    );

    background.addColorStop(
      1,
      '#151313',
    );

    ctx.fillStyle = background;

    ctx.fillRect(
      0,
      0,
      1024,
      512,
    );

    const strip = (
      x: number,
      width: number,
      color: string,
    ) => {
      const gradient =
        ctx.createLinearGradient(
          x - width,
          0,
          x + width,
          0,
        );

      gradient.addColorStop(
        0,
        'transparent',
      );

      gradient.addColorStop(
        0.36,
        color,
      );

      gradient.addColorStop(
        0.64,
        color,
      );

      gradient.addColorStop(
        1,
        'transparent',
      );

      ctx.fillStyle = gradient;

      ctx.fillRect(
        x - width,
        0,
        width * 2,
        512,
      );
    };

    // Broad pale champagne reflection.

    strip(
      130,
      82,
      '#FFF3DC',
    );

    // Warm copper reflection.

    strip(
      415,
      65,
      '#E2A381',
    );

    // Narrow polished specular highlight.

    strip(
      610,
      24,
      '#FFFFFF',
    );

    // Neutral studio fill.

    strip(
      820,
      70,
      '#C7CED9',
    );

    const texture =
      new THREE.CanvasTexture(canvas);

    texture.mapping =
      THREE.EquirectangularReflectionMapping;

    texture.colorSpace =
      THREE.SRGBColorSpace;

    const previous =
      scene.environment;

    scene.environment = texture;

    invalidate();

    return () => {
      scene.environment = previous;

      texture.dispose();
    };
  }, [
    scene,
    invalidate,
  ]);

  return null;
}
/* ============================================================
   INTERACTIVE CHAIN PHYSICS

   Independent damped oscillation for each chain.
   No external physics engine.
   No permanent animation loop.
   ============================================================ */

type ChainOscillation = {
  displacement: number;
  velocity: number;
};

const CHAIN_INTERACTION = {
  stiffness: 24,
  damping: 3.2,

  impulse: 145,

  maxVelocity: 230,
  maxDisplacement: 36,

  settleThreshold: 0.08,

  minimumVisibleLength: 85,

  dockingClearance: 110,
} as const;

function getInteractionWeight(
  progress: number,
  side: ChainSide,
  height: number,
) {
  const pose = getChainPose(
    progress,
    side,
  );

  if (!pose.visible || pose.engaged) {
    return 0;
  }

  const hookY =
    height * (pose.hookY / 100) -
    EYELET_OFFSET;

  const eyeletY =
    height * (pose.edge / 100) -
    EYELET_OFFSET;

  if (
    hookY <
    CHAIN_INTERACTION.minimumVisibleLength
  ) {
    return 0;
  }

  const distance =
    Math.max(0, eyeletY - hookY);

  const amount = Math.min(
    1,
    distance /
      CHAIN_INTERACTION.dockingClearance,
  );

  return (
    amount *
    amount *
    (3 - 2 * amount)
  );
}
/* ============================================================
   INDIVIDUAL CHAIN ASSEMBLY
   ============================================================ */

function ForgedChain({
  progress,
  side,
  resources,
}: ChainProps) {
  const chainRef =
    useRef<THREE.Group>(null);

  const hookRef =
    useRef<THREE.Group>(null);

  const eyeletRef =
    useRef<THREE.Group>(null);

  const linksRef =
    useRef<THREE.InstancedMesh>(null);

  const dummy = useMemo(
    () => new THREE.Object3D(),
    [],
  );

  /* ==========================================================
   INDEPENDENT INTERACTION STATE
   ========================================================== */

const oscillation = useRef<ChainOscillation>({
  displacement: 0,
  velocity: 0,
});


const {
  gl,
  invalidate,
} = useThree();

const reducedMotion = useRef(false);

/* Respect the user's system motion preference. */

useEffect(() => {
  const preference =
    window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    );

  const update = () => {
    reducedMotion.current =
      preference.matches;

    if (preference.matches) {
      oscillation.current.displacement = 0;
      oscillation.current.velocity = 0;

      invalidate();
    }
  };

  update();

  preference.addEventListener(
    'change',
    update,
  );

  return () => {
    preference.removeEventListener(
      'change',
      update,
    );
  };
}, [invalidate]);

/* ==========================================================
   NON-BLOCKING POINTER INTERACTION

   The WebGL canvas remains pointer-events-none.

   Only clicks near a freely hanging chain are accepted.
   Other portfolio interactions remain unaffected.
   ========================================================== */

useEffect(() => {
  const canvas = gl.domElement;

  const host =
    canvas.parentElement;

  if (!host) return;

  const hitTest = (
    event: PointerEvent,
  ) => {
    if (reducedMotion.current) {
      return false;
    }

    const rect =
      canvas.getBoundingClientRect();

    const p = progress.get();

    const pose =
      getChainPose(p, side);

    const weight =
      getInteractionWeight(
        p,
        side,
        rect.height,
      );

    if (weight < 0.20) {
      return false;
    }

    const pointerX =
      event.clientX - rect.left;

    const pointerY =
      event.clientY - rect.top;

    const hookY =
      rect.height *
        (pose.hookY / 100) -
      EYELET_OFFSET;

    if (
      pointerY < 0 ||
      pointerY > hookY + 18 ||
      pointerX < 0 ||
      pointerX > rect.width
    ) {
      return false;
    }

    const chainX =
      rect.width *
        (pose.x / 100) +
      pose.sway;

    const fraction =
      Math.min(
        1,
        Math.max(
          0,
          pointerY /
            Math.max(1, hookY),
        ),
      );

    const bend =
      Math.pow(fraction, 1.45);

    const currentX =
      chainX +
      oscillation.current.displacement *
        weight *
        bend;

    return (
      Math.abs(
        pointerX - currentX,
      ) <= 20
    );
  };

  const onPointerDown = (
    event: PointerEvent,
  ) => {
    if (
      event.button !== 0 ||
      !hitTest(event)
    ) {
      return;
    }

    const direction =
      side === 'left'
        ? 1
        : -1;

    const state =
      oscillation.current;

    state.velocity =
      THREE.MathUtils.clamp(
        state.velocity +
          direction *
          CHAIN_INTERACTION.impulse,

        -CHAIN_INTERACTION.maxVelocity,

        CHAIN_INTERACTION.maxVelocity,
      );

    invalidate();
  };

  window.addEventListener(
    'pointerdown',
    onPointerDown,
    { passive: true },
  );

  return () => {
    window.removeEventListener(
      'pointerdown',
      onPointerDown,
    );

  };
}, [
  gl,
  progress,
  side,
  invalidate,
]);

  /*
   * One chain is predominantly champagne alloy,
   * the other burnished copper.
   *
   * Their reinforced connectors use the alternate
   * material for visual consistency with Toolkit.
   */

  const mainMaterial =
    side === 'left'
      ? resources.champagne
      : resources.copper;

  const secondaryMaterial =
    side === 'left'
      ? resources.copper
      : resources.champagne;

  /* ==========================================================
     SCROLL-DRIVEN PLACEMENT

     Orthographic camera:
     One world unit corresponds to approximately
     one CSS pixel.

     Screen coordinates and panel coordinates can
     therefore share the same attachment geometry.
     ========================================================== */

 useFrame(({ size }, delta) => {
    const p = progress.get();

    const pose = getChainPose(
      p,
      side,
    );

    const chain =
      chainRef.current;

    const hook =
      hookRef.current;

    const eyelet =
      eyeletRef.current;

    const links =
      linksRef.current;

    if (
      !chain ||
      !hook ||
      !eyelet ||
      !links
    ) {
      return;
    }

    const width = size.width;

    const height = size.height;

    /* ======================================================
   DAMPED CHAIN OSCILLATION
   ====================================================== */

const interactionWeight =
  getInteractionWeight(
    p,
    side,
    height,
  );

const physics =
  oscillation.current;

if (
  reducedMotion.current ||
  interactionWeight <= 0
) {
  physics.displacement = 0;
  physics.velocity = 0;
} else {
  const dt = Math.min(
    Math.max(delta, 0),
    1 / 30,
  );

  const acceleration =
    -CHAIN_INTERACTION.stiffness *
      physics.displacement -
    CHAIN_INTERACTION.damping *
      physics.velocity;

  physics.velocity +=
    acceleration * dt;

  physics.displacement +=
    physics.velocity * dt;

  physics.displacement =
    THREE.MathUtils.clamp(
      physics.displacement,

      -CHAIN_INTERACTION.maxDisplacement,

      CHAIN_INTERACTION.maxDisplacement,
    );

  const moving =
    Math.abs(physics.displacement) >
      CHAIN_INTERACTION.settleThreshold ||
    Math.abs(physics.velocity) >
      CHAIN_INTERACTION.settleThreshold;

  if (moving) {
    invalidate();
  } else {
    physics.displacement = 0;
    physics.velocity = 0;
  }
}

const swing =
  physics.displacement *
  interactionWeight;

    const x =
      width *
        (pose.x / 100) -
      width / 2;

    const hookScreenY =
      height *
        (pose.hookY / 100) -
      EYELET_OFFSET;

    const eyeletScreenY =
      height *
        (pose.edge / 100) -
      EYELET_OFFSET;

    const hookWorldY =
      height / 2 -
      hookScreenY;

    const eyeletWorldY =
      height / 2 -
      eyeletScreenY;

    /* ======================================================
       MOUNTED EYELET

       The eyelet remains physically attached to
       the surface rather than independently animated.
       ====================================================== */

    eyelet.position.set(
      x,
      eyeletWorldY,
      -4,
    );

    eyelet.visible =
      p >= 0.22 &&
      p < 0.97;


/* ======================================================
   SUSPENDED ENDPOINT

   The free hook receives the largest displacement.
   The upper chain remains anchored.
   ====================================================== */

const suspendedLength =
  Math.max(
    1,
    hookScreenY,
  );

const swingLift =
  (swing * swing) /
  (2 * suspendedLength);

chain.position.set(
  x + pose.sway + swing,

  hookWorldY + swingLift,

  4,
);

    chain.visible =
      pose.visible &&
      hookScreenY > -30 &&
      p < 0.97;

    /* ======================================================
       HOOK ENGAGEMENT

       Rotation occurs before attachment.

       Once attached, both the hook and eyelet
       follow the same surface coordinates.
       ====================================================== */

hook.rotation.y =
  pose.hookRotation;

hook.rotation.z =
  Math.atan2(
    swing * 1.45,
    suspendedLength,
  );

    /* ======================================================
       INTERLOCKING LINKS

       Adjacent links alternate by 90 degrees
       around the vertical axis.

       Real tubular geometry, not flat overlapping
       circles.
       ====================================================== */

    const count = Math.min(
      MAX_LINKS,
      Math.max(
        0,
        Math.ceil(
          (
            Math.max(0, hookScreenY) +
            80
          ) / LINK_PITCH,
        ),
      ),
    );

    links.count = count;

/* ======================================================
   FLEXIBLE INTERLOCKING CHAIN LINKS

   Each link receives a different displacement
   according to its distance from the suspension point.

   The upper links remain nearly stationary.
   The lower links carry the visible oscillation.
   ====================================================== */

for (
  let index = 0;
  index < count;
  index++
) {
  const linkY =
    FIRST_LINK_Y +
    index * LINK_PITCH;

  const fraction =
    THREE.MathUtils.clamp(
      1 -
        linkY /
          suspendedLength,

      0,
      1,
    );

  const bend =
    Math.pow(
      fraction,
      1.45,
    );

  const linkSwing =
    swing * bend;

  const linkLift =
    (
      linkSwing *
      linkSwing
    ) /
    (
      2 *
      suspendedLength
    );

  const tangent =
    Math.atan2(
      swing *
        1.45 *
        Math.pow(
          fraction,
          0.45,
        ),

      suspendedLength,
    );

  dummy.position.set(
    linkSwing - swing,

    linkY +
      linkLift -
      swingLift,

    0,
  );

  dummy.rotation.set(
    0,

    0.23 +
      (
        index % 2 === 0
          ? 0
          : Math.PI / 2
      ),

    tangent,

    'ZXY',
  );

  dummy.scale.setScalar(1);

  dummy.updateMatrix();

  links.setMatrixAt(
    index,
    dummy.matrix,
  );
}

    links.instanceMatrix.needsUpdate =
      true;
  });

  return (
    <>
      {/* ====================================================
          FORGED LIFTING EYELET

          Replaces the previous rectangular socket.
          ==================================================== */}

      <group
        ref={eyeletRef}
        visible={false}
        dispose={null}
      >
        <mesh
          geometry={resources.eyelet}
          material={secondaryMaterial}
        />

        <mesh
          geometry={resources.mountStem}
          material={mainMaterial}
          position={[0, -21, 0]}
        />

        <mesh
          geometry={resources.mountBase}
          material={resources.espresso}
          position={[0, -36, 0]}
        />
      </group>

      {/* ====================================================
          COMPLETE SUSPENDED ASSEMBLY
          ==================================================== */}

      <group
        ref={chainRef}
        visible={false}
        dispose={null}
      >
        <instancedMesh
          ref={linksRef}
          args={[
            resources.link,
            mainMaterial,
            MAX_LINKS,
          ]}
          frustumCulled={false}
        />

        {/* Reinforced terminal connector. */}

        <mesh
          geometry={resources.connector}
          material={secondaryMaterial}
          position={[0, 34, 0]}
        />

        <mesh
          geometry={resources.connectorRing}
          material={mainMaterial}
          position={[0, 42, 0]}
          rotation={[
            0,
            Math.PI / 2,
            0,
          ]}
        />

        {/* Forged hook and rounded tip. */}

        <group ref={hookRef}>
          <mesh
            geometry={resources.hook}
            material={mainMaterial}
          />

          <mesh
            geometry={resources.hookTip}
            material={mainMaterial}
            position={[10, 8, 0]}
          />
        </group>
      </group>
    </>
  );
}

/* ============================================================
   COMPLETE 3D SCENE

   One canvas.
   Two load-bearing assemblies.
   Shared materials and geometry.
   ============================================================ */

function ChainScene({
  progress,
}: Props) {
  const resources = useMemo(
    createChainResources,
    [],
  );

  const invalidate = useThree(
    (state) => state.invalidate,
  );

  useEffect(() => {
    invalidate();

    return progress.on(
      'change',
      () => invalidate(),
    );
  }, [
    progress,
    invalidate,
  ]);

  useEffect(() => {
    return () => {
      Object.values(resources).forEach(
        (resource) => resource.dispose(),
      );
    };
  }, [resources]);

  return (
    <>
      <ChainEnvironment />

      {/* Toolkit-style studio lighting. */}

      <ambientLight intensity={0.75} />

      <directionalLight
        position={[400, 500, 500]}
        intensity={3.5}
        color="#FFF1DC"
      />

      <directionalLight
        position={[-500, 200, 400]}
        intensity={2.4}
        color="#D1D7E2"
      />

      <directionalLight
        position={[250, -350, 300]}
        intensity={0.7}
        color="#D99A76"
      />

      <ForgedChain
        progress={progress}
        side="left"
        resources={resources}
      />

      <ForgedChain
        progress={progress}
        side="right"
        resources={resources}
      />
    </>
  );
}

/* ============================================================
   WEBGL FALLBACK

   Retains the mechanical timeline if WebGL is
   unavailable. This is intentionally simpler
   than the full physically rendered version.
   ============================================================ */

function FallbackChain({
  progress,
  side,
}: Props & {
  side: ChainSide;
}) {
  const hookY = useTransform(
    progress,
    (p) =>
      `calc(${
        getChainPose(p, side).hookY
      }% - ${EYELET_OFFSET}px)`,
  );

  const eyeletY = useTransform(
    progress,
    (p) =>
      `calc(${
        getChainPose(p, side).edge
      }% - ${EYELET_OFFSET}px)`,
  );

  const eyeletOpacity = useTransform(
    progress,
    (p) =>
      p >= 0.22 && p < 0.97
        ? 1
        : 0,
  );

  const metallicFinish =
    side === 'left'
      ? '#CDB79B'
      : '#B77B53';

  return (
    <>
      <motion.div
        className="absolute"
        style={{
          left: `${CHAIN_POSITIONS[side]}%`,
          top: eyeletY,
          opacity: eyeletOpacity,
          width: 20,
          height: 20,
          border: `5px solid ${metallicFinish}`,
          borderRadius: '50%',
          transform: 'translate(-50%, -50%)',
          boxShadow:
            'inset 1px 1px 2px #FFF5E3, 1px 2px 3px #33251F',
        }}
      />

      <motion.div
        className="absolute"
        style={{
          left: `${CHAIN_POSITIONS[side]}%`,
          top: hookY,
          width: 0,
          height: 0,
        }}
      >
        <div
          className="
            absolute
            bottom-[28px]
            left-1/2
            flex
            -translate-x-1/2
            flex-col
            items-center
          "
        >
          {Array.from(
            { length: 96 },
            (_, index) => (
              <span
                key={index}
                style={{
                  display: 'block',

                  width:
                    index % 2 === 0
                      ? 22
                      : 10,

                  height: 34,

                  marginTop: -7,

                  border: `5px solid ${metallicFinish}`,

                  borderRadius: 16,

                  boxShadow:
                    'inset 1px 1px 2px #FFF5E3, 1px 2px 3px #382A23',
                }}
              />
            ),
          )}
        </div>

        <div
          className="absolute"
          style={{
            left: -14,
            top: -17,
            width: 28,
            height: 32,
            border: `6px solid ${metallicFinish}`,
            borderRightColor: 'transparent',
            borderRadius: '45% 50% 50% 45%',
            boxShadow:
              'inset 1px 1px 2px #FFF5E3',
            transform: 'rotate(-22deg)',
          }}
        />
      </motion.div>
    </>
  );
}

function ChainFallback({
  progress,
}: Props) {
  return (
    <div className="absolute inset-0">
      <FallbackChain
        progress={progress}
        side="left"
      />

      <FallbackChain
        progress={progress}
        side="right"
      />
    </div>
  );
}

class ChainBoundary extends Component<
  {
    children: ReactNode;
    fallback: ReactNode;
  },
  {
    failed: boolean;
  }
> {
  state = {
    failed: false,
  };

  static getDerivedStateFromError() {
    return {
      failed: true,
    };
  }

  render() {
    return this.state.failed
      ? this.props.fallback
      : this.props.children;
  }
}

/* ============================================================
   EXPORTED MECHANISM
   ============================================================ */

export function HeroChainMechanism({
  progress,
}: Props) {
  const fallback = (
    <ChainFallback progress={progress} />
  );

  return (
    <div
      aria-hidden="true"
      className="
        pointer-events-none
        absolute
        inset-0
        overflow-hidden
      "
    >
      <ChainBoundary fallback={fallback}>
        <Canvas
          orthographic
          frameloop="demand"
          dpr={[1, 1.5]}
          camera={{
            position: [0, 0, 1000],
            zoom: 1,
            near: 0.1,
            far: 3000,
          }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference:
              'high-performance',
          }}
          fallback={fallback}
        >
          <ChainScene
            progress={progress}
          />
        </Canvas>
      </ChainBoundary>
    </div>
  );
}