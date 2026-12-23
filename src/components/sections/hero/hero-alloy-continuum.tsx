'use client';

import {
  useEffect,
  useRef,
} from 'react';

import {
  motion,
  useTransform,
} from 'motion/react';

import type {
  MotionValue,
} from 'motion/react';

import * as THREE from 'three';

import {
  RoomEnvironment,
} from 'three/examples/jsm/environments/RoomEnvironment.js';

/* ============================================================
   AETHER & ALLOY — ALLOY CONTINUUM

   A physically thick, continuous metallic sculpture.

   Pale champagne face.
   Satin copper reverse.
   Smoked espresso core.
   Machined bevels.

   No particle systems.
   No neon trails.
   No externally generated assets.

   Controlled by the original Hero scroll timeline.
   ============================================================ */

type Props = {
  progress: MotionValue<number>;
};

const SEGMENTS = 100;
const SIDES = 8;

const HALF_WIDTH = 0.43;
const HALF_DEPTH = 0.105;
const BEVEL = 0.035;

/* ============================================================
   CHAMFERED METALLIC CROSS-SECTION

   The ribbon is a solid, beveled strip.

   Not a tube, line, or flat plane.
   ============================================================ */

const CROSS_SECTION = [
  [-HALF_WIDTH + BEVEL, -HALF_DEPTH],
  [HALF_WIDTH - BEVEL, -HALF_DEPTH],

  [HALF_WIDTH, -HALF_DEPTH + BEVEL],
  [HALF_WIDTH, HALF_DEPTH - BEVEL],

  [HALF_WIDTH - BEVEL, HALF_DEPTH],
  [-HALF_WIDTH + BEVEL, HALF_DEPTH],

  [-HALF_WIDTH, HALF_DEPTH - BEVEL],
  [-HALF_WIDTH, -HALF_DEPTH + BEVEL],
] as const;

/*
   Material indices:

   0 = champagne
   1 = copper
   2 = espresso
*/

const FACE_MATERIALS = [
  1,
  1,
  2,
  0,
  0,
  0,
  2,
  1,
];

/* ============================================================
   SCROLL PHASE HELPER
   ============================================================ */

function phase(
  value: number,
  start: number,
  end: number,
) {
  const t = THREE.MathUtils.clamp(
    (value - start) / (end - start),
    0,
    1,
  );

  // Smooth mechanical acceleration and release.

  return t * t * (3 - 2 * t);
}

/* ============================================================
   PROCEDURAL BRUSHED METAL

   Generate a small material roughness texture in memory.

   No image file is created or required.
   ============================================================ */

function createMetalRoughness() {
  const canvas =
    document.createElement('canvas');

  canvas.width = 256;
  canvas.height = 512;

  const ctx =
    canvas.getContext('2d');

  if (!ctx) return null;

  ctx.fillStyle = '#dedede';

  ctx.fillRect(
    0,
    0,
    canvas.width,
    canvas.height,
  );

  let seed = 4107;

  const random = () => {
    seed =
      (seed * 16807) % 2147483647;

    return seed / 2147483647;
  };

  for (let i = 0; i < 1500; i++) {
    const x =
      random() * canvas.width;

    const y =
      random() * canvas.height;

    const length =
      20 + random() * 240;

    const shade =
      Math.round(
        160 + random() * 85,
      );

    ctx.strokeStyle =
      `rgba(${shade},${shade},${shade},0.32)`;

    ctx.lineWidth =
      0.35 + random() * 0.8;

    ctx.beginPath();

    ctx.moveTo(x, y);

    ctx.lineTo(
      x,
      y + length,
    );

    ctx.stroke();
  }

  const texture =
    new THREE.CanvasTexture(canvas);

  texture.wrapS =
    THREE.RepeatWrapping;

  texture.wrapT =
    THREE.RepeatWrapping;

  texture.repeat.set(1, 2);

  return texture;
}

/* ============================================================
   CONTINUOUS METALLIC GEOMETRY

   Build independent surface strips so the bevels retain
   realistic, crisp reflected edges.
   ============================================================ */

function createRibbonGeometry() {
  const geometry =
    new THREE.BufferGeometry();

  const stripVertices =
    (SEGMENTS + 1) * 2;

  const bodyVertices =
    SIDES * stripVertices;

  const vertexCount =
    bodyVertices + SIDES * 2;

  const positions =
    new Float32Array(vertexCount * 3);

  const uvs =
    new Float32Array(vertexCount * 2);

  const indices: number[] = [];

  for (
    let side = 0;
    side < SIDES;
    side++
  ) {
    const base =
      side * stripVertices;

    const groupStart =
      indices.length;

    for (
      let i = 0;
      i <= SEGMENTS;
      i++
    ) {
      const a = base + i * 2;
      const b = a + 1;

      const t = i / SEGMENTS;

      uvs[a * 2] = 0;
      uvs[a * 2 + 1] = t;

      uvs[b * 2] = 1;
      uvs[b * 2 + 1] = t;

      if (i < SEGMENTS) {
        indices.push(
          a,
          a + 2,
          b,

          b,
          a + 2,
          b + 2,
        );
      }
    }

    geometry.addGroup(
      groupStart,
      indices.length - groupStart,
      FACE_MATERIALS[side],
    );
  }

  /* Close the two physical ends */

  const capStart =
    indices.length;

  const firstCap =
    bodyVertices;

  const lastCap =
    bodyVertices + SIDES;

  for (
    let i = 1;
    i < SIDES - 1;
    i++
  ) {
    indices.push(
      firstCap,
      firstCap + i,
      firstCap + i + 1,

      lastCap,
      lastCap + i + 1,
      lastCap + i,
    );
  }

  geometry.addGroup(
    capStart,
    indices.length - capStart,
    2,
  );

  geometry.setAttribute(
    'position',
    new THREE.BufferAttribute(
      positions,
      3,
    ).setUsage(
      THREE.DynamicDrawUsage,
    ),
  );

  geometry.setAttribute(
    'uv',
    new THREE.BufferAttribute(
      uvs,
      2,
    ),
  );

  geometry.setIndex(indices);

  return geometry;
}

/* ============================================================
   HERO ALLOY CONTINUUM
   ============================================================ */

export function HeroAlloyContinuum({
  progress,
}: Props) {
  const hostRef =
    useRef<HTMLDivElement>(null);

  /* ==========================================================
     PERIMETER PLACEMENT

     More exposed during the greeting.

     Retracts slightly during the tarot showcase to protect
     the existing card layout.

     Returns during the final invitation.
     ========================================================== */

const positionX = useTransform(
  progress,
  [
    0,
    0.275,
    0.365,
    0.605,
    0.685,
    1,
  ],
  [
    '-29%',
    '-29%',

    '-46%',
    '-46%',

    '-31%',
    '-31%',
  ],
);

  const opacity = useTransform(
    progress,
    [
      0,
      0.10,
      0.92,
      1,
    ],
    [
      1,
      1,
      1,
      0,
    ],
  );

  useEffect(() => {
    const host = hostRef.current;

    if (!host) return;

    /* ========================================================
       WEBGL RENDERER
       ======================================================== */

    let renderer: THREE.WebGLRenderer;

    try {
      renderer =
        new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,

          powerPreference:
            'low-power',
        });
    } catch {
      // Hero remains usable if WebGL is unavailable.
      return;
    }

    renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio || 1,
        1.75,
      ),
    );

    renderer.setClearColor(
      0x000000,
      0,
    );

    renderer.outputColorSpace =
      THREE.SRGBColorSpace;

    renderer.toneMapping =
      THREE.ACESFilmicToneMapping;

    renderer.toneMappingExposure =
      1.15;

    host.appendChild(
      renderer.domElement,
    );

    /* ========================================================
       TRANSPARENT STUDIO SCENE
       ======================================================== */

    const scene =
      new THREE.Scene();

    const camera =
      new THREE.OrthographicCamera(
        -2,
        2,
        2.65,
        -2.65,
        0.1,
        100,
      );

    camera.position.set(
      0,
      0,
      9,
    );

    camera.lookAt(0, 0, 0);

    /* ========================================================
       REAL METALLIC ENVIRONMENT REFLECTIONS

       Generated internally using RoomEnvironment.

       No downloaded HDRI.
       No external texture.
       ======================================================== */

    const room =
      new RoomEnvironment();

    const pmrem =
      new THREE.PMREMGenerator(
        renderer,
      );

    const environment =
      pmrem.fromScene(
        room,
        0.04,
      );

    scene.environment =
      environment.texture;

    /* ========================================================
       WARM STUDIO LIGHTING
       ======================================================== */

    const ambient =
      new THREE.AmbientLight(
        '#F6E9D9',
        0.45,
      );

    scene.add(ambient);

    const key =
      new THREE.DirectionalLight(
        '#FFF4E5',
        2.8,
      );

    key.position.set(
      -3,
      4,
      5,
    );

    scene.add(key);

    const copperLight =
      new THREE.DirectionalLight(
        '#D8A88C',
        1.6,
      );

    copperLight.position.set(
      4,
      -1,
      2,
    );

    scene.add(copperLight);

    const rim =
      new THREE.DirectionalLight(
        '#F5E2C9',
        2.4,
      );

    rim.position.set(
      1,
      3,
      -4,
    );

    scene.add(rim);

    /* ========================================================
       THREE PHYSICAL MATERIALS
       ======================================================== */

    const roughnessTexture =
      createMetalRoughness();

    const materials = [
      // Pale champagne face

      new THREE.MeshPhysicalMaterial({
        color: '#DFC8AE',

        metalness: 0.94,
        roughness: 0.30,

        roughnessMap:
          roughnessTexture,

        clearcoat: 0.22,
        clearcoatRoughness: 0.32,

        envMapIntensity: 1.35,
      }),

      // Satin copper reverse

      new THREE.MeshPhysicalMaterial({
        color: '#B78162',

        metalness: 0.93,
        roughness: 0.32,

        roughnessMap:
          roughnessTexture,

        clearcoat: 0.16,
        clearcoatRoughness: 0.36,

        envMapIntensity: 1.25,
      }),

      // Smoked espresso core

      new THREE.MeshPhysicalMaterial({
        color: '#4C382F',

        metalness: 0.88,
        roughness: 0.35,

        roughnessMap:
          roughnessTexture,

        clearcoat: 0.15,

        envMapIntensity: 1.15,
      }),
    ];

    const geometry =
      createRibbonGeometry();

    const mesh =
      new THREE.Mesh(
        geometry,
        materials,
      );

    // Geometry dynamically changes with the scroll.

    mesh.frustumCulled = false;

    scene.add(mesh);

    /* ========================================================
       REUSABLE GEOMETRY VECTORS
       ======================================================== */

    const center =
      new THREE.Vector3();

    const tangent =
      new THREE.Vector3();

    const u =
      new THREE.Vector3();

    const v =
      new THREE.Vector3();

    const rotatedU =
      new THREE.Vector3();

    const rotatedV =
      new THREE.Vector3();

    const ring = Array.from(
      { length: SIDES },
      () => new THREE.Vector3(),
    );

    const positionAttribute =
      geometry.getAttribute(
        'position',
      ) as THREE.BufferAttribute;

    const positions =
  positionAttribute.array as Float32Array;

    const stripVertices =
      (SEGMENTS + 1) * 2;

    const bodyVertices =
      SIDES * stripVertices;

    /* ========================================================
       MATERIAL CHOREOGRAPHY

       Scroll 01:
       Folded champagne face.

       Scroll 02:
       Uncurl and expose copper reverse.

       Scroll 03:
       Rotate towards the darker espresso core.
       ======================================================== */

    function updateSculpture(value: number) {
      const first = phase(
        value,
        0.275,
        0.365,
      );

      const second = phase(
        value,
        0.605,
        0.685,
      );

      const amplitude =
        0.72 -
        first * 0.18 +
        second * 0.10;

      const depthAmplitude =
        0.42 +
        first * 0.12 -
        second * 0.15;

      const turn =
        0.28 +
        first * Math.PI -
        second * Math.PI * 0.47;

      for (
        let i = 0;
        i <= SEGMENTS;
        i++
      ) {
        const t = i / SEGMENTS;

        const angle =
          t * Math.PI * 2 +
          first * 0.55 +
          second * 0.7;

        const x =
          amplitude *
            Math.sin(angle) +

          0.15 *
            Math.sin(angle * 2);

        const y =
          (t - 0.5) * 3.8;

        const z =
          depthAmplitude *
            Math.cos(angle);

        center.set(
          x,
          y,
          z,
        );

        /* Derivative of the continuous centerline */

        tangent.set(
          amplitude *
            Math.cos(angle) *
            Math.PI * 2 +

          0.15 *
            Math.cos(angle * 2) *
            Math.PI * 4,

          3.8,

          -depthAmplitude *
            Math.sin(angle) *
            Math.PI * 2,
        ).normalize();

        /* Construct stable local surface axes */

        u.set(1, 0, 0);

        u.addScaledVector(
          tangent,
          -u.dot(tangent),
        ).normalize();

        v.crossVectors(
          u,
          tangent,
        ).normalize();

        /* Twist the ribbon around its centerline */

        const twist =
          turn +
          (t - 0.5) * 1.25;

        const cos =
          Math.cos(twist);

        const sin =
          Math.sin(twist);

        rotatedU
          .copy(u)
          .multiplyScalar(cos)
          .addScaledVector(v, sin);

        rotatedV
          .copy(v)
          .multiplyScalar(cos)
          .addScaledVector(u, -sin);

        /* Build the beveled cross-section */

        for (
          let side = 0;
          side < SIDES;
          side++
        ) {
          const [a, b] =
            CROSS_SECTION[side];

          ring[side]
            .copy(center)
            .addScaledVector(
              rotatedU,
              a,
            )
            .addScaledVector(
              rotatedV,
              b,
            );
        }

        /* Update each continuous face */

        for (
          let side = 0;
          side < SIDES;
          side++
        ) {
          const next =
            (side + 1) % SIDES;

          const vertex =
            side * stripVertices +
            i * 2;

          const a = ring[side];
          const b = ring[next];

          positions[vertex * 3] = a.x;

          positions[
            vertex * 3 + 1
          ] = a.y;

          positions[
            vertex * 3 + 2
          ] = a.z;

          positions[
            (vertex + 1) * 3
          ] = b.x;

          positions[
            (vertex + 1) * 3 + 1
          ] = b.y;

          positions[
            (vertex + 1) * 3 + 2
          ] = b.z;
        }

        /* Update both closed physical ends */

        if (
          i === 0 ||
          i === SEGMENTS
        ) {
          const capOffset =
            bodyVertices +
            (
              i === SEGMENTS
                ? SIDES
                : 0
            );

          for (
            let side = 0;
            side < SIDES;
            side++
          ) {
            const vertex =
              capOffset + side;

            const p =
              ring[side];

            positions[vertex * 3] = p.x;

            positions[
              vertex * 3 + 1
            ] = p.y;

            positions[
              vertex * 3 + 2
            ] = p.z;
          }
        }
      }

      positionAttribute.needsUpdate =
        true;

      geometry.computeVertexNormals();

      /* Subtle architectural tilt */

      mesh.rotation.z =
        -0.17 +
        first * 0.10 -
        second * 0.13;

      mesh.rotation.y =
        0.12 +
        second * 0.22;
    }

    /* ========================================================
       RENDER ONLY WHEN REQUIRED

       No permanently running animation loop.

       Render on scroll and viewport changes.
       ======================================================== */

    let frame = 0;
    let disposed = false;

    const draw = () => {
      frame = 0;

      if (disposed) return;

      updateSculpture(
        progress.get(),
      );

      renderer.render(
        scene,
        camera,
      );
    };

    const scheduleDraw = () => {
      if (
        disposed ||
        frame !== 0
      ) {
        return;
      }

      frame =
        requestAnimationFrame(draw);
    };

    /* ========================================================
       RESPONSIVE CAMERA
       ======================================================== */

    const resize = () => {
      if (disposed) return;

      const width =
        host.clientWidth;

      const height =
        host.clientHeight;

      if (
        width < 1 ||
        height < 1
      ) {
        return;
      }

      const aspect =
        width / height;

      const halfHeight =
        2.65;

      camera.left =
        -halfHeight * aspect;

      camera.right =
        halfHeight * aspect;

      camera.top =
        halfHeight;

      camera.bottom =
        -halfHeight;

      camera.updateProjectionMatrix();

      renderer.setSize(
        width,
        height,
        false,
      );

      scheduleDraw();
    };

    const observer =
      new ResizeObserver(resize);

    observer.observe(host);

    const unsubscribe =
      progress.on(
        'change',
        scheduleDraw,
      );

    resize();

    scheduleDraw();

    /* ========================================================
       COMPLETE RESOURCE CLEANUP
       ======================================================== */

    return () => {
      disposed = true;

      cancelAnimationFrame(frame);

      observer.disconnect();

      unsubscribe();

      scene.remove(mesh);

      scene.environment = null;

      geometry.dispose();

      materials.forEach(
        (material) =>
          material.dispose(),
      );

      roughnessTexture?.dispose();

      environment.dispose();

      room.dispose();

      pmrem.dispose();

      renderer.dispose();

      renderer.domElement.remove();
    };
  }, [progress]);

  return (
    <motion.div
      aria-hidden="true"
      className="hero-alloy-continuum"
      style={{
        x: positionX,
        opacity,
      }}
    >
      <div
        ref={hostRef}
        className="
          hero-alloy-continuum-canvas
        "
      />
    </motion.div>
  );
}