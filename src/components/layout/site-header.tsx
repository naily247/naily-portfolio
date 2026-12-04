'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import {
  Canvas,
  useFrame,
  useThree,
} from '@react-three/fiber';
import { motion } from 'motion/react';
import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { HeroHeaderHandoff } from '@/components/layout/hero-header-handoff';
import { Container } from '@/components/ui/container';
import {
  navigation,
  siteConfig,
} from '@/data/site';
import { MorphingHeaderNavigation } from '@/components/layout/morphing-header-navigation';
/* -------------------------------------------------------------------------- */
/* TYPES                                                                      */
/* -------------------------------------------------------------------------- */

type PointerState = {
  x: number;
  y: number;
};

type SceneProps = {
  pointer: PointerState;
  activeTarget: number;
  engaged: boolean;
};

/* -------------------------------------------------------------------------- */
/* FIBRE ROUTE                                                                */
/* -------------------------------------------------------------------------- */

function FibreRoute({
  start,
  end,
  bend,
  z,
  active,
  phase,
  variant,
}: {
  start: THREE.Vector3;
  end: THREE.Vector3;
  bend: number;
  z: number;
  active: boolean;
  phase: number;
  variant: 'violet' | 'blue';
}) {
  const packetARef =
    useRef<THREE.Mesh>(null);

  const packetBRef =
    useRef<THREE.Mesh>(null);

  const curve = useMemo(() => {
    const middleX =
      (start.x + end.x) / 2;

    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(
        start.x,
        start.y,
        z,
      ),

      new THREE.Vector3(
        middleX -
          Math.abs(
            end.x - start.x,
          ) *
            0.22,
        start.y + bend,
        z + 0.04,
      ),

      new THREE.Vector3(
        middleX +
          Math.abs(
            end.x - start.x,
          ) *
            0.18,
        end.y - bend * 0.6,
        z - 0.015,
      ),

      new THREE.Vector3(
        end.x,
        end.y,
        z,
      ),
    ]);
  }, [
    start,
    end,
    bend,
    z,
  ]);

  const tubeGeometry =
    useMemo(
      () =>
        new THREE.TubeGeometry(
          curve,
          80,
          active
            ? 0.0065
            : 0.004,
          5,
          false,
        ),
      [curve, active],
    );

  useEffect(() => {
    return () => {
      tubeGeometry.dispose();
    };
  }, [tubeGeometry]);

  useFrame((state) => {
    const time =
      state.clock.elapsedTime;

    if (packetARef.current) {
      const progress =
        (time *
          (active
            ? 0.16
            : 0.075) +
          phase) %
        1;

curve.getPoint(
  progress,
  packetARef.current.position,
);

      const pulse =
        0.82 +
        Math.sin(time * 5) *
          0.14;

      packetARef.current.scale.setScalar(
        pulse *
          (active ? 1.35 : 0.82),
      );
    }

    if (packetBRef.current) {
      const progress =
        (time *
          (active
            ? 0.115
            : 0.052) +
          phase +
          0.48) %
        1;

curve.getPoint(
  progress,
  packetBRef.current.position,
);
    }
  });

  const color =
    variant === 'violet'
      ? '#8f7cf7'
      : '#8fcfff';

  return (
    <group>
      {/* FIBRE */}

      <mesh geometry={tubeGeometry}>
        <meshBasicMaterial
          color={color}
          transparent
          opacity={
            active ? 0.38 : 0.105
          }
          depthWrite={false}
        />
      </mesh>

      {/* PRIMARY PACKET */}

      <mesh ref={packetARef}>
        <sphereGeometry
          args={[0.022, 10, 10]}
        />

        <meshBasicMaterial
          color={color}
          transparent
          opacity={
            active ? 1 : 0.66
          }
          depthWrite={false}
        />
      </mesh>

      {/* SECONDARY PACKET */}

      <mesh ref={packetBRef}>
        <sphereGeometry
          args={[0.012, 8, 8]}
        />

        <meshBasicMaterial
          color={
            variant === 'violet'
              ? '#c9c0ff'
              : '#c5e7ff'
          }
          transparent
          opacity={
            active ? 0.8 : 0.38
          }
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* DEPTH NODE                                                                 */
/* -------------------------------------------------------------------------- */

function DepthNode({
  position,
  active = false,
  size = 0.025,
  blue = false,
}: {
  position: THREE.Vector3;
  active?: boolean;
  size?: number;
  blue?: boolean;
}) {
  const ref =
    useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!ref.current) {
      return;
    }

    const pulse =
      1 +
      Math.sin(
        state.clock.elapsedTime *
          2.3 +
          position.x,
      ) *
        0.12;

    ref.current.scale.setScalar(
      pulse *
        (active ? 1.35 : 1),
    );
  });

  return (
    <mesh
      ref={ref}
      position={position}
    >
      <sphereGeometry
        args={[size, 10, 10]}
      />

      <meshBasicMaterial
        color={
          blue
            ? '#8fcfff'
            : '#927eff'
        }
        transparent
        opacity={
          active ? 0.95 : 0.34
        }
        depthWrite={false}
      />
    </mesh>
  );
}

/* -------------------------------------------------------------------------- */
/* CONTACT RECEIVER                                                           */
/* -------------------------------------------------------------------------- */

function Receiver({
  position,
  active,
}: {
  position: THREE.Vector3;
  active: boolean;
}) {
  const groupRef =
    useRef<THREE.Group>(null);

  const ringRef =
    useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (
      !groupRef.current ||
      !ringRef.current
    ) {
      return;
    }

    ringRef.current.rotation.z +=
      delta *
      (active ? 0.8 : 0.2);

    const targetScale = active
      ? 1.24
      : 1;

    groupRef.current.scale.x =
      THREE.MathUtils.damp(
        groupRef.current.scale.x,
        targetScale,
        5,
        delta,
      );

    groupRef.current.scale.y =
      THREE.MathUtils.damp(
        groupRef.current.scale.y,
        targetScale,
        5,
        delta,
      );

    groupRef.current.scale.z =
      THREE.MathUtils.damp(
        groupRef.current.scale.z,
        targetScale,
        5,
        delta,
      );
  });

  return (
    <group
      ref={groupRef}
      position={position}
    >
      <mesh ref={ringRef}>
        <torusGeometry
          args={[
            0.095,
            0.005,
            8,
            36,
          ]}
        />

        <meshBasicMaterial
          color="#8f7cf7"
          transparent
          opacity={
            active ? 0.72 : 0.2
          }
          depthWrite={false}
        />
      </mesh>

      <mesh>
        <sphereGeometry
          args={[0.026, 12, 12]}
        />

        <meshStandardMaterial
          color="#8f7cf7"
          emissive="#8f7cf7"
          emissiveIntensity={
            active ? 3 : 1.4
          }
        />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* THREE.JS HEADER FIELD                                                      */
/* -------------------------------------------------------------------------- */

function HeaderField({
  pointer,
  activeTarget,
  engaged,
}: SceneProps) {
  const groupRef =
    useRef<THREE.Group>(null);

  const { viewport } =
    useThree();

  const left =
    -viewport.width / 2;

  const right =
    viewport.width / 2;

  const corePosition = useMemo(
    () =>
      new THREE.Vector3(
        left + 0.43,
        0,
        0.18,
      ),
    [left],
  );

  const receiverPosition =
    useMemo(
      () =>
        new THREE.Vector3(
          right - 0.42,
          0,
          0.12,
        ),
      [right],
    );

  const navPositions =
    useMemo(() => {
      const spread =
        Math.min(
          viewport.width * 0.095,
          0.88,
        );

      return [
        new THREE.Vector3(
          -spread * 1.5,
          0.02,
          0.05,
        ),
        new THREE.Vector3(
          -spread * 0.5,
          -0.055,
          0.09,
        ),
        new THREE.Vector3(
          spread * 0.5,
          0.045,
          0.02,
        ),
        new THREE.Vector3(
          spread * 1.5,
          -0.025,
          0.075,
        ),
      ];
    }, [viewport.width]);

  useFrame((state, delta) => {
    if (!groupRef.current) {
      return;
    }

    groupRef.current.position.x =
      THREE.MathUtils.damp(
        groupRef.current.position.x,
        pointer.x * 0.07,
        3.5,
        delta,
      );

    groupRef.current.position.y =
      THREE.MathUtils.damp(
        groupRef.current.position.y,
        pointer.y * 0.035,
        3.5,
        delta,
      );

    groupRef.current.rotation.y =
      THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        pointer.x * 0.018,
        3.5,
        delta,
      );

    groupRef.current.rotation.x =
      THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        -pointer.y * 0.012,
        3.5,
        delta,
      );

    state.camera.position.x =
      THREE.MathUtils.damp(
        state.camera.position.x,
        pointer.x * 0.035,
        3,
        delta,
      );

    state.camera.position.y =
      THREE.MathUtils.damp(
        state.camera.position.y,
        pointer.y * 0.018,
        3,
        delta,
      );

    state.camera.lookAt(0, 0, 0);
  });

  const allPoints = useMemo(
    () => [
      corePosition,
      ...navPositions,
      receiverPosition,
    ],
    [
      corePosition,
      navPositions,
      receiverPosition,
    ],
  );

  /* Stable background fibre coordinates */

  const blueFibreStart = useMemo(
    () => new THREE.Vector3(
      left + 0.55,
      -0.16,
      -0.16,
    ),
    [left],
  );

  const blueFibreEnd = useMemo(
    () => new THREE.Vector3(
      right - 0.62,
      0.17,
      -0.16,
    ),
    [right],
  );

  const violetFibreStart = useMemo(
    () => new THREE.Vector3(
      left + 1.45,
      0.18,
      -0.11,
    ),
    [left],
  );

  const violetFibreEnd = useMemo(
    () => new THREE.Vector3(
      right - 1.55,
      -0.18,
      -0.11,
    ),
    [right],
  );

  const depthGlintPositions = useMemo(
    () => [
      new THREE.Vector3(
        -viewport.width * 0.34,
        -0.2,
        -0.2,
      ),

      new THREE.Vector3(
        viewport.width * 0.29,
        0.19,
        -0.18,
      ),

      new THREE.Vector3(
        viewport.width * 0.39,
        -0.12,
        -0.22,
      ),
    ],
    [viewport.width],
  );

  return (
    <>
      <ambientLight
        intensity={1.2}
      />

      <pointLight
        position={[
          -2.6,
          1.4,
          2.8,
        ]}
        color="#9d88ff"
        intensity={7}
        distance={8}
      />

      <pointLight
        position={[
          2.8,
          -0.8,
          2.5,
        ]}
        color="#86caff"
        intensity={4.5}
        distance={7}
      />

      <group ref={groupRef}>
          {/* SIGNAL ORIGIN */}

        <DepthNode
          position={corePosition}
          active={engaged}
          size={0.018}
        />

        {/* MAIN ARCHITECTURE ROUTE */}

        {allPoints
          .slice(0, -1)
          .map(
            (
              point,
              index,
            ) => (
              <FibreRoute
                key={`main-${index}`}
                start={point}
                end={
                  allPoints[
                    index + 1
                  ]
                }
                bend={
                  index % 2 === 0
                    ? 0.09
                    : -0.075
                }
                z={0.015}
                active={
                  activeTarget ===
                    index + 1 ||
                  activeTarget ===
                    index
                }
                phase={
                  index * 0.14
                }
                variant="violet"
              />
            ),
          )}
        {/* BACKGROUND BLUE FIBRE */}

        <FibreRoute
          start={blueFibreStart}
          end={blueFibreEnd}
          bend={0.22}
          z={-0.16}
          active={activeTarget === 5}
          phase={0.32}
          variant="blue"
        />

        {/* LOWER VIOLET FIBRE */}

        <FibreRoute
          start={violetFibreStart}
          end={violetFibreEnd}
          bend={-0.2}
          z={-0.11}
          active={activeTarget > 0}
          phase={0.72}
          variant="violet"
        />

        {/* NAV DEPTH ANCHORS */}

        {navPositions.map(
          (position, index) => (
            <DepthNode
              key={`node-${index}`}
              position={position}
              active={
                activeTarget ===
                index + 1
              }
              size={
                index % 2 === 0
                  ? 0.025
                  : 0.02
              }
              blue={index === 2}
            />
          ),
        )}

        {/* QUIET DEPTH GLINTS */}

        <DepthNode
          position={depthGlintPositions[0]}
          size={0.013}
          blue
        />

        <DepthNode
          position={depthGlintPositions[1]}
          size={0.011}
        />

        <DepthNode
          position={depthGlintPositions[2]}
          size={0.008}
          blue
        />

        {/* CONTACT RECEIVER */}

        <Receiver
          position={
            receiverPosition
          }
          active={
            activeTarget === 5
          }
        />
      </group>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* SITE HEADER                                                                */
/* -------------------------------------------------------------------------- */

export function SiteHeader() {
  const [pointer, setPointer] =
    useState<PointerState>({
      x: 0,
      y: 0,
    });

  const [engaged, setEngaged] =
    useState(false);

  const [
    activeTarget,
    setActiveTarget,
  ] = useState(0);

  const [
    reducedMotion,
    setReducedMotion,
  ] = useState(false);

  useEffect(() => {
    const query =
      window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      );

    const update = () =>
      setReducedMotion(
        query.matches,
      );

    update();

    query.addEventListener(
      'change',
      update,
    );

    return () =>
      query.removeEventListener(
        'change',
        update,
      );
  }, []);

  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    let frame = 0;

    let hero = document.querySelector<HTMLElement>(
      '[data-portfolio-hero]',
    );

    let previousPastHero: boolean | null = null;

    const desktopQuery = window.matchMedia(
      '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
    );

    const update = () => {
      frame = 0;

      if (!hero || !hero.isConnected) {
        hero = document.querySelector<HTMLElement>(
          '[data-portfolio-hero]',
        );
      }

      if (!hero) return;

      const heroRect = hero.getBoundingClientRect();

      let nextPastHero: boolean;

      if (desktopQuery.matches) {
        const scrollDistance = Math.max(
          1,
          hero.offsetHeight - window.innerHeight,
        );

        const progress =
          -heroRect.top / scrollDistance;

        nextPastHero = progress >= 0.78;
      } else {
        nextPastHero = heroRect.bottom <= 110;
      }

      if (previousPastHero === nextPastHero) {
        return;
      }

      previousPastHero = nextPastHero;
      setPastHero(nextPastHero);
    };

    const schedule = () => {
      if (frame !== 0) return;

      frame = window.requestAnimationFrame(update);
    };

    update();

    window.addEventListener(
      'scroll',
      schedule,
      { passive: true },
    );

    window.addEventListener(
      'resize',
      schedule,
      { passive: true },
    );

    desktopQuery.addEventListener(
      'change',
      schedule,
    );

    return () => {
      window.removeEventListener(
        'scroll',
        schedule,
      );

      window.removeEventListener(
        'resize',
        schedule,
      );

      desktopQuery.removeEventListener(
        'change',
        schedule,
      );

      if (frame !== 0) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, []);

  /* ============================================================ */
  /* END SIGNATURE HANDOFF                                         */
  /* ============================================================ */


  const handleSectionNavigation = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    const hashIndex =
      href.indexOf('#');

    if (hashIndex === -1) {
      return;
    }

    const hash =
      href.slice(hashIndex);

    const target =
      document.querySelector(hash);

    if (!target) {
      return;
    }

    event.preventDefault();

    target.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });

    window.history.replaceState(
      null,
      '',
      window.location.pathname,
    );
  };

  const handlePointerMove = (
    event: React.PointerEvent<HTMLElement>,
  ) => {
    const rect =
      event.currentTarget.getBoundingClientRect();

    const x =
      ((event.clientX -
        rect.left) /
        rect.width) *
        2 -
      1;

    const y =
      -(
        ((event.clientY -
          rect.top) /
          rect.height) *
          2 -
        1
      );

    setPointer({
      x: THREE.MathUtils.clamp(
        x,
        -1,
        1,
      ),
      y: THREE.MathUtils.clamp(
        y,
        -1,
        1,
      ),
    });
  };

  const resetHeader = () => {
    setPointer({
      x: 0,
      y: 0,
    });

    setEngaged(false);
    setActiveTarget(0);
  };

  return (
    <motion.header
      initial={{
        opacity: 0,
        y: -12,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.55,
        ease: [
          0.22,
          1,
          0.36,
          1,
        ],
      }}
      onPointerEnter={() =>
        setEngaged(true)
      }
      onPointerMove={
        handlePointerMove
      }
      onPointerLeave={
        resetHeader
      }


className={`
  fixed inset-x-0 top-0 z-50
  h-[94px] overflow-visible
  border-b
  transition-[background-color,border-color,box-shadow]
  duration-700
  ${
    pastHero
      ? `
        border-[#B77D92]/20
        bg-[#D6B9CF]
        shadow-[0_12px_36px_rgba(14,11,29,0.22)]
      `
      : `
        border-[#B77D92]/20
        bg-[#D6B9CF]
        shadow-[0_9px_30px_rgba(50,32,63,0.15)]
      `
  }
`}

    >

{/* ============================================================ */}
{/* EDITORIAL PEARL GLASS ATMOSPHERE                              */}
{/* ============================================================ */}

<div
  aria-hidden="true"
  className="pointer-events-none absolute inset-0"
>
  {/* NOCTURNE BLOOM — LIGHT EDGES / DARK CENTER */}

  <div
    className="absolute inset-0"
    style={{
      background: `
        radial-gradient(
          ellipse 48% 160% at 0% 35%,
          rgba(241,221,224,0.26) 0%,
          transparent 78%
        ),
        radial-gradient(
          ellipse 48% 160% at 100% 35%,
          rgba(214,175,195,0.22) 0%,
          transparent 78%
        ),
        radial-gradient(
          ellipse 42% 140% at 50% 60%,
          rgba(28,16,42,0.35) 0%,
          transparent 82%
        ),
        linear-gradient(
          90deg,
          #D6B9CF 0%,
          #A584AE 13%,
          #624467 31%,
          #34243F 50%,
          #624467 69%,
          #A584AE 87%,
          #D6B9CF 100%
        )
      `,
    }}
  />

  {/* Delicate top reflection */}
  <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />

  {/* Refined lower edge */}
  <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-[#5A3B8C]/[0.05] via-[#A64C61]/25 to-[#5A3B8C]/[0.05]" />

  {/* Extremely subtle lower shadow */}
  <div className="absolute inset-x-[8%] bottom-[-5px] h-[7px] rounded-full bg-[#5A3B8C]/[0.045] blur-md" />
</div>


      {/* ================================================================ */}
      {/* LIVE THREE.JS FIELD                                              */}
      {/* ================================================================ */}

      {false && !reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] opacity-100"
        >
          <Canvas
            orthographic
            dpr={1}
            camera={{
              position: [
                0,
                0,
                5,
              ],
              zoom: 104,
            }}
            gl={{
              alpha: true,
              antialias: true,
              powerPreference:
                'high-performance',
            }}
          >
            <Suspense fallback={null}>
              <HeaderField
                pointer={pointer}
                activeTarget={
                  activeTarget
                }
                engaged={engaged}
              />
            </Suspense>
          </Canvas>
        </div>
      )}

      {/* ================================================================ */}
      {/* POINTER ILLUMINATION                                             */}
      {/* ================================================================ */}

      <motion.div
        aria-hidden="true"
        animate={{
          left: `${
            ((pointer.x + 1) /
              2) *
            100
          }%`,
          opacity:
            engaged ? 1 : 0,
        }}
        transition={{
          left: {
            type: 'spring',
            stiffness: 65,
            damping: 22,
          },
          opacity: {
            duration: 0.35,
          },
        }}
        className="pointer-events-none absolute top-1/2 z-[2] h-[80px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-soft-violet/[0.075] blur-[30px]"
      />

      {/* ================================================================ */}
      {/* DOM INTERFACE                                                    */}
      {/* ================================================================ */}

{/* ============================================================ */}
{/* NOCTURNE BLOOM — LIVING HEADER                               */}
{/* ============================================================ */}


{/* ============================================================ */}
{/* THE EDITORIAL CONTROL DESK                                    */}
{/* ============================================================ */}

<Container className="relative z-10">
  <MorphingHeaderNavigation />
</Container>

{/* ============================================================ */}
{/* RETAIN THE EXISTING HERO → HEADER TRAVELING ARTWORK            */}
{/* ============================================================ */}

      <HeroHeaderHandoff />
    </motion.header>
  );
}