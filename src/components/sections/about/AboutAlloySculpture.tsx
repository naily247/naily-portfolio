'use client';

import {
  useEffect,
  useRef,
  useState,
} from 'react';

import type { ReactNode } from 'react';

import * as THREE from 'three';

/* ============================================================
   AETHER & ALLOY
   ABOUT — MINIATURE ENGINEERING SCULPTURES

   Real procedural 3D geometry.
   Physically based metallic surfaces.
   Transparent rendering.

   No external images.
   No continuous animation loop.
   No permanent WebGL renderer.
   ============================================================ */

type Emblem =
  | 'stack'
  | 'processor'
  | 'interface';

type Props = {
  emblem: Emblem;
  fallback: ReactNode;
};

type Point = [number, number, number];

const RESOLUTION = 320;

/* ============================================================
   METALLIC MATERIALS
   ============================================================ */

function createMaterial(
  color: string,
  roughness = 0.23,
) {
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness: 1,
    roughness,

    clearcoat: 0.85,
    clearcoatRoughness: 0.16,

    envMapIntensity: 1.25,
  });
}

/* ============================================================
   ROUNDED RECTANGULAR PROFILE
   ============================================================ */

function roundedRectangle(
  path: THREE.Path,
  width: number,
  height: number,
  radius: number,
) {
  const x = -width / 2;
  const y = -height / 2;

  const r = Math.min(
    radius,
    width / 2,
    height / 2,
  );

  path.moveTo(x + r, y);

  path.lineTo(x + width - r, y);

  path.quadraticCurveTo(
    x + width,
    y,
    x + width,
    y + r,
  );

  path.lineTo(
    x + width,
    y + height - r,
  );

  path.quadraticCurveTo(
    x + width,
    y + height,
    x + width - r,
    y + height,
  );

  path.lineTo(
    x + r,
    y + height,
  );

  path.quadraticCurveTo(
    x,
    y + height,
    x,
    y + height - r,
  );

  path.lineTo(x, y + r);

  path.quadraticCurveTo(
    x,
    y,
    x + r,
    y,
  );

  path.closePath();
}

/* ============================================================
   FORGED HOLLOW METAL FRAME

   Actual extruded geometry with rounded bevels.
   Not an outlined rectangle.
   ============================================================ */

function frame(
  width: number,
  height: number,
  border: number,
  radius: number,
  depth: number,
  material: THREE.Material,
) {
  const shape = new THREE.Shape();

  roundedRectangle(
    shape,
    width,
    height,
    radius,
  );

  const hole = new THREE.Path();

  roundedRectangle(
    hole,
    width - border * 2,
    height - border * 2,
    Math.max(0.025, radius - border),
  );

  shape.holes.push(hole);

  const bevel = Math.min(
    border * 0.24,
    depth * 0.35,
  );

  const geometry = new THREE.ExtrudeGeometry(
    shape,
    {
      depth,
      bevelEnabled: true,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 5,
      curveSegments: 18,
      steps: 1,
    },
  );

  geometry.translate(0, 0, -depth / 2);

  geometry.computeVertexNormals();

  return new THREE.Mesh(
    geometry,
    material,
  );
}

/* ============================================================
   ROUNDED METALLIC ROD
   ============================================================ */

function rod(
  parent: THREE.Group,
  from: Point,
  to: Point,
  radius: number,
  material: THREE.Material,
) {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);

  const direction = b.clone().sub(a);
  const distance = direction.length();

  const geometry = new THREE.CapsuleGeometry(
    radius,
    Math.max(0, distance - radius * 2),
    8,
    16,
  );

  const mesh = new THREE.Mesh(
    geometry,
    material,
  );

  mesh.position.copy(
    a.clone().add(b).multiplyScalar(0.5),
  );

  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.normalize(),
  );

  parent.add(mesh);

  return mesh;
}

/* ============================================================
   CURVED CIRCUIT PATH
   ============================================================ */

function tube(
  parent: THREE.Group,
  points: Point[],
  radius: number,
  material: THREE.Material,
) {
  const curve = new THREE.CatmullRomCurve3(
    points.map(
      (point) => new THREE.Vector3(...point),
    ),
    false,
    'centripetal',
  );

  const geometry = new THREE.TubeGeometry(
    curve,
    48,
    radius,
    12,
    false,
  );

  const mesh = new THREE.Mesh(
    geometry,
    material,
  );

  parent.add(mesh);
}

/* ============================================================
   METALLIC TERMINAL
   ============================================================ */

function terminal(
  parent: THREE.Group,
  point: Point,
  radius: number,
  material: THREE.Material,
) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(
      radius,
      20,
      16,
    ),
    material,
  );

  mesh.position.set(...point);

  parent.add(mesh);
}

/* ============================================================
   01 — FULL-STACK

   Three structural champagne-gold layers.
   Copper connectors physically join all three layers.

   Architecture rather than disconnected icons.
   ============================================================ */

function createStack() {
  const group = new THREE.Group();

  const champagne =
    createMaterial('#E1C38E', 0.23);

  const copper =
    createMaterial('#BC7549', 0.25);

  const levels = [
    -0.63,
    0,
    0.63,
  ];

  // Three forged horizontal structural layers.

  levels.forEach((height) => {
    const layer = frame(
      1.70,
      1.70,
      0.19,
      0.28,
      0.13,
      champagne,
    );

    layer.rotation.x = -Math.PI / 2;

    layer.position.y = height;

    group.add(layer);
  });

  // Structural copper connectors.

  const corners = [
    [-0.57, -0.57],
    [0.57, -0.57],
    [-0.57, 0.57],
    [0.57, 0.57],
  ];

  corners.forEach(([x, z]) => {
    rod(
      group,
      [x, -0.63, z],
      [x, 0.63, z],
      0.075,
      copper,
    );
  });

  return group;
}

/* ============================================================
   02 — BACKEND

   Copper processor.
   Forged hardware terminals.
   Code brackets around a central circuit.
   ============================================================ */

function createProcessor() {
  const group = new THREE.Group();

  const copper =
    createMaterial('#C98257', 0.22);

  const polishedCopper =
    createMaterial('#E5A47C', 0.19);

  const core = frame(
    1.67,
    1.67,
    0.23,
    0.32,
    0.18,
    copper,
  );

  group.add(core);

  /* Processor terminals */

  const positions = [
    -0.43,
    0.43,
  ];

  positions.forEach((position) => {
    // Top terminals

    rod(
      group,
      [position, 0.76, 0],
      [position, 1.15, 0],
      0.105,
      copper,
    );

    // Bottom terminals

    rod(
      group,
      [position, -0.76, 0],
      [position, -1.15, 0],
      0.105,
      copper,
    );

    // Left terminals

    rod(
      group,
      [-0.76, position, 0],
      [-1.15, position, 0],
      0.105,
      copper,
    );

    // Right terminals

    rod(
      group,
      [0.76, position, 0],
      [1.15, position, 0],
      0.105,
      copper,
    );
  });

  /* Left code bracket */

  const leftTop: Point =
    [-0.26, 0.34, 0.13];

  const leftMiddle: Point =
    [-0.52, 0, 0.13];

  const leftBottom: Point =
    [-0.26, -0.34, 0.13];

  rod(
    group,
    leftTop,
    leftMiddle,
    0.058,
    polishedCopper,
  );

  rod(
    group,
    leftMiddle,
    leftBottom,
    0.058,
    polishedCopper,
  );

  terminal(
    group,
    leftMiddle,
    0.058,
    polishedCopper,
  );

  /* Right code bracket */

  const rightTop: Point =
    [0.26, 0.34, 0.13];

  const rightMiddle: Point =
    [0.52, 0, 0.13];

  const rightBottom: Point =
    [0.26, -0.34, 0.13];

  rod(
    group,
    rightTop,
    rightMiddle,
    0.058,
    polishedCopper,
  );

  rod(
    group,
    rightMiddle,
    rightBottom,
    0.058,
    polishedCopper,
  );

  terminal(
    group,
    rightMiddle,
    0.058,
    polishedCopper,
  );

  /* Central circuit trace */

  const circuit: Point[] = [
    [-0.10, -0.37, 0.17],
    [-0.10, -0.16, 0.17],
    [-0.06, -0.04, 0.17],
    [0.08, 0.05, 0.17],
    [0.13, 0.17, 0.17],
    [0.13, 0.37, 0.17],
  ];

  tube(
    group,
    circuit,
    0.038,
    polishedCopper,
  );

  terminal(
    group,
    circuit[0],
    0.082,
    polishedCopper,
  );

  terminal(
    group,
    circuit[circuit.length - 1],
    0.082,
    polishedCopper,
  );

  return group;
}

/* ============================================================
   03 — UI DEVELOPMENT

   Desktop browser + smartphone.

   Both devices share a miniature interface system,
   communicating responsive web and mobile development.
   ============================================================ */

function createInterface() {
  const group = new THREE.Group();

  const titanium =
    createMaterial('#C4CDD5', 0.22);

  const polishedSilver =
    createMaterial('#DDE3E8', 0.18);

  /* ==========================================================
     DESKTOP BROWSER
     ========================================================== */

  const desktop = new THREE.Group();

  const desktopFrame = frame(
    1.93,
    1.68,
    0.12,
    0.20,
    0.11,
    titanium,
  );

  desktop.add(desktopFrame);

  // Browser toolbar divider.

  rod(
    desktop,
    [-0.86, 0.48, 0.05],
    [0.86, 0.48, 0.05],
    0.039,
    polishedSilver,
  );

  // Browser controls.

  [
    -0.72,
    -0.54,
    -0.36,
  ].forEach((x) => {
    terminal(
      desktop,
      [x, 0.65, 0.09],
      0.052,
      titanium,
    );
  });

  // Content / image tile.

  const imageTile = frame(
    0.79,
    0.58,
    0.055,
    0.10,
    0.045,
    polishedSilver,
  );

  imageTile.position.set(
    -0.40,
    0.035,
    0.08,
  );

  desktop.add(imageTile);

  // Stylised content within the image tile.

  rod(
    desktop,
    [-0.68, -0.12, 0.1],
    [-0.49, 0.10, 0.1],
    0.029,
    titanium,
  );

  rod(
    desktop,
    [-0.49, 0.10, 0.1],
    [-0.30, -0.07, 0.1],
    0.029,
    titanium,
  );

  rod(
    desktop,
    [-0.30, -0.07, 0.1],
    [-0.13, 0.08, 0.1],
    0.029,
    titanium,
  );

  // Content text beside image.

  [0.20, 0.02, -0.16].forEach((y) => {
    rod(
      desktop,
      [0.12, y, 0.07],
      [0.74, y, 0.07],
      0.031,
      titanium,
    );
  });

  // Lower content area.

  rod(
    desktop,
    [-0.81, -0.42, 0.07],
    [0.60, -0.42, 0.07],
    0.034,
    polishedSilver,
  );

  rod(
    desktop,
    [-0.81, -0.61, 0.07],
    [-0.11, -0.61, 0.07],
    0.034,
    titanium,
  );

  desktop.position.set(
    -0.33,
    0.13,
    0,
  );

  group.add(desktop);

  /* ==========================================================
     MOBILE DEVICE
     ========================================================== */

  const mobile = new THREE.Group();

  const mobileFrame = frame(
    0.78,
    1.49,
    0.095,
    0.20,
    0.13,
    polishedSilver,
  );

  mobile.add(mobileFrame);

  // Earpiece.

  rod(
    mobile,
    [-0.105, 0.58, 0.08],
    [0.105, 0.58, 0.08],
    0.025,
    titanium,
  );

  // Mobile header.

  rod(
    mobile,
    [-0.24, 0.38, 0.08],
    [0.24, 0.38, 0.08],
    0.035,
    polishedSilver,
  );

  // Responsive mobile content tile.

  const mobileTile = frame(
    0.49,
    0.38,
    0.043,
    0.07,
    0.04,
    titanium,
  );

  mobileTile.position.set(
    0,
    0.05,
    0.07,
  );

  mobile.add(mobileTile);

  // Mobile text lines.

  rod(
    mobile,
    [-0.23, -0.24, 0.08],
    [0.23, -0.24, 0.08],
    0.03,
    titanium,
  );

  rod(
    mobile,
    [-0.23, -0.38, 0.08],
    [0.14, -0.38, 0.08],
    0.03,
    titanium,
  );

  // Lower gesture indicator.

  rod(
    mobile,
    [-0.12, -0.59, 0.08],
    [0.12, -0.59, 0.08],
    0.025,
    polishedSilver,
  );

  /* Phone positioned in front of the browser. */

  mobile.position.set(
    0.88,
    -0.24,
    0.42,
  );

  group.add(mobile);

  return group;
}

/* ============================================================
   PROCEDURAL METALLIC REFLECTION ENVIRONMENT

   Simulated professional studio lighting.

   Bright softboxes and dark reflection bands
   create the polished alloy appearance.
   ============================================================ */

function createEnvironment(
  renderer: THREE.WebGLRenderer,
) {
  const canvas =
    document.createElement('canvas');

  canvas.width = 1024;
  canvas.height = 512;

const context = canvas.getContext('2d');

if (!context) {
  throw new Error(
    'Unable to create alloy environment.',
  );
}

const ctx: CanvasRenderingContext2D = context;

  const background =
    ctx.createLinearGradient(0, 0, 0, 512);

  background.addColorStop(0, '#D6C9BC');
  background.addColorStop(0.25, '#74695E');
  background.addColorStop(0.48, '#292728');
  background.addColorStop(0.72, '#514238');
  background.addColorStop(1, '#221F20');

  ctx.fillStyle = background;

  ctx.fillRect(
    0,
    0,
    canvas.width,
    canvas.height,
  );

  function softbox(
    x: number,
    y: number,
    width: number,
    height: number,
    color: string,
    blur: number,
  ) {
    ctx.save();

    ctx.filter = `blur(${blur}px)`;

    ctx.fillStyle = color;

    ctx.fillRect(
      x,
      y,
      width,
      height,
    );

    ctx.restore();
  }

  // Main warm studio reflection.

  softbox(
    80,
    40,
    260,
    180,
    '#FFF3DF',
    15,
  );

  // Cool titanium reflection.

  softbox(
    560,
    65,
    150,
    260,
    '#F2F7FF',
    12,
  );

  // Narrow upper edge highlight.

  softbox(
    745,
    25,
    215,
    55,
    '#FFFFFF',
    7,
  );

  // Warm copper rim light.

  softbox(
    365,
    240,
    80,
    220,
    '#D8A17B',
    11,
  );

  const texture =
    new THREE.CanvasTexture(canvas);

  texture.mapping =
    THREE.EquirectangularReflectionMapping;

  texture.colorSpace =
    THREE.SRGBColorSpace;

  const generator =
    new THREE.PMREMGenerator(renderer);

  try {
    return generator.fromEquirectangular(
      texture,
    );
  } finally {
    texture.dispose();
    generator.dispose();
  }
}

/* ============================================================
   GEOMETRY CLEANUP
   ============================================================ */

function disposeSculpture(
  root: THREE.Object3D,
) {
  const materials =
    new Set<THREE.Material>();

  root.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.geometry.dispose();

      if (Array.isArray(object.material)) {
        object.material.forEach(
          (material) => materials.add(material),
        );
      } else {
        materials.add(object.material);
      }
    }
  });

  materials.forEach(
    (material) => material.dispose(),
  );
}

/* ============================================================
   CAMERA COMPOSITION

   Each capability receives an intentional angle.
   ============================================================ */

function createCamera(
  emblem: Emblem,
  sculpture: THREE.Group,
) {
  const camera =
    new THREE.OrthographicCamera(
      -1.52,
      1.52,
      1.52,
      -1.52,
      0.1,
      100,
    );

  const center = new THREE.Box3()
    .setFromObject(sculpture)
    .getCenter(new THREE.Vector3());

  switch (emblem) {
    case 'stack':
      camera.position.set(
        4.2,
        3.1,
        5.0,
      );
      break;

    case 'processor':
      camera.position.set(
        -0.85,
        0.55,
        7,
      );
      break;

    case 'interface':
      camera.position.set(
        -2.05,
        0.90,
        7,
      );
      break;
  }

  camera.position.add(center);
  camera.lookAt(center);
  camera.updateProjectionMatrix();

  return camera;
}

/* ============================================================
   SHARED RENDER QUEUE

   The three sculptures share a single temporary renderer.

   Each sculpture is rendered into its own transparent canvas.

   After rendering, GPU resources are released.
   ============================================================ */

type RenderJob = {
  emblem: Emblem;
  canvas: HTMLCanvasElement;
  onReady: () => void;
};

const pendingJobs =
  new Set<RenderJob>();

let renderFrame: number | null = null;

function renderSculptures() {
  renderFrame = null;

  const jobs = Array.from(pendingJobs);

  pendingJobs.clear();

  if (!jobs.length) {
    return;
  }

  let renderer:
    | THREE.WebGLRenderer
    | undefined;

  let environment:
    | THREE.WebGLRenderTarget
    | undefined;

  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    });

    renderer.setPixelRatio(1);

    renderer.setSize(
      RESOLUTION,
      RESOLUTION,
      false,
    );

    renderer.setClearColor(
      0x000000,
      0,
    );

    renderer.outputColorSpace =
      THREE.SRGBColorSpace;

    renderer.toneMapping =
      THREE.ACESFilmicToneMapping;

    renderer.toneMappingExposure = 1.12;

    environment = createEnvironment(
      renderer,
    );

    for (const job of jobs) {
      let sculpture:
        | THREE.Group
        | undefined;

      try {
        const scene =
          new THREE.Scene();

        scene.environment =
          environment.texture;

        scene.add(
          new THREE.HemisphereLight(
            '#FFF5E8',
            '#6D5A50',
            0.9,
          ),
        );

        const key =
          new THREE.DirectionalLight(
            '#FFF1DB',
            2.4,
          );

        key.position.set(
          -3,
          5,
          6,
        );

        scene.add(key);

        const rim =
          new THREE.DirectionalLight(
            '#E0E9F8',
            1.7,
          );

        rim.position.set(
          4,
          2,
          -3,
        );

        scene.add(rim);

        switch (job.emblem) {
          case 'stack':
            sculpture = createStack();
            break;

          case 'processor':
            sculpture = createProcessor();
            break;

          case 'interface':
            sculpture = createInterface();
            break;
        }

        scene.add(sculpture);

        const camera = createCamera(
          job.emblem,
          sculpture,
        );

        renderer.render(
          scene,
          camera,
        );

        const ctx =
          job.canvas.getContext('2d');

        if (!ctx) {
          continue;
        }

        ctx.clearRect(
          0,
          0,
          RESOLUTION,
          RESOLUTION,
        );

        ctx.drawImage(
          renderer.domElement,
          0,
          0,
          RESOLUTION,
          RESOLUTION,
        );

        job.onReady();
      } catch {
        // Preserve the original SVG fallback.
      } finally {
        if (sculpture) {
          disposeSculpture(sculpture);
        }
      }
    }
  } catch {
    // WebGL unavailable.
    // Original SVG emblems remain visible.
  } finally {
    environment?.dispose();

    renderer?.dispose();

    renderer?.forceContextLoss();
  }
}

function enqueueRender(
  job: RenderJob,
) {
  pendingJobs.add(job);

  if (renderFrame === null) {
    renderFrame = requestAnimationFrame(
      renderSculptures,
    );
  }

  return () => {
    pendingJobs.delete(job);

    if (
      !pendingJobs.size &&
      renderFrame !== null
    ) {
      cancelAnimationFrame(renderFrame);

      renderFrame = null;
    }
  };
}

/* ============================================================
   PUBLIC COMPONENT
   ============================================================ */

export function AboutAlloySculpture({
  emblem,
  fallback,
}: Props) {
  const canvasRef =
    useRef<HTMLCanvasElement>(null);

  const [ready, setReady] =
    useState(false);

  useEffect(() => {
    const canvas =
      canvasRef.current;

    if (!canvas) {
      return;
    }

    return enqueueRender({
      emblem,
      canvas,

      onReady: () => {
        setReady(true);
      },
    });
  }, [emblem]);

  return (
    <div
      aria-hidden="true"
      className="aether-about-emblem"
      style={{
        position: 'relative',
      }}
    >
      {!ready && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
          }}
        >
          {fallback}
        </div>
      )}

      <canvas
        ref={canvasRef}
        width={RESOLUTION}
        height={RESOLUTION}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          opacity: ready ? 1 : 0,
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}