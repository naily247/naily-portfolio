'use client';

import {
  useEffect,
  useRef,
} from 'react';

import type { RefObject } from 'react';

import type { MotionValue } from 'motion/react';

import * as THREE from 'three';

import {
  FontLoader,
  type Font,
} from 'three/examples/jsm/loaders/FontLoader.js';

import {
  createActuator,
  updateActuator,
} from './AboutRoboticActuator';

/* ============================================================
   AETHER & ALLOY — THE ALLOY EXTRACTION

   Original typography reconstructed as physical metal.

   Precision telescopic actuators engage the outer letters
   and retract with the original scroll choreography.

   No external images.
   No autonomous animation.
   ============================================================ */

type Props = {
  progress: MotionValue<number>;

  aboutRef: RefObject<HTMLSpanElement | null>;
  meRef: RefObject<HTMLSpanElement | null>;

  enabled: boolean;
};

type Metal = THREE.MeshPhysicalMaterial;

type Side = 'left' | 'right';


type PhysicalWord = {
  group: THREE.Group;

  bounds: THREE.Box3;

  contours: THREE.Vector2[][];
  gripContours: THREE.Vector2[][];

  face: Metal;

  edge: Metal;
};

const FONT_URL =
  '/fonts/belyga/belyga-about.typeface.json';

const NOMINAL_SIZE = 100;

/* ============================================================
   MOTION UTILITIES
   ============================================================ */

function clamp(value: number) {
  return Math.min(
    1,
    Math.max(0, value),
  );
}

function smoothstep(value: number) {
  const t = clamp(value);

  return t * t * (3 - 2 * t);
}

function interval(
  value: number,
  start: number,
  end: number,
) {
  return smoothstep(
    (value - start) / (end - start),
  );
}

/* ============================================================
   ORIGINAL FONT LOADING

   The Belyga font is converted locally into
   Three.js typeface JSON.

   No runtime OTF conversion.
   No external module loading.
   No CDN dependencies.
   ============================================================ */

let fontPromise: Promise<Font> | null = null;

function loadFont() {
  if (!fontPromise) {
    const loader = new FontLoader();

    fontPromise = loader
      .loadAsync(FONT_URL)
      .catch((error) => {
        fontPromise = null;

        throw error;
      });
  }

  return fontPromise;
}

/* ============================================================
   PHYSICALLY BASED METALLIC MATERIALS
   ============================================================ */

function metal(
  color: string,
  roughness = 0.21,
) {
  return new THREE.MeshPhysicalMaterial({
    color,

    metalness: 1,
    roughness,

    clearcoat: 0.95,

    clearcoatRoughness: 0.15,

    envMapIntensity: 1.55,
  });
}

/* ============================================================
   PROCEDURAL STUDIO ENVIRONMENT

   Real environment reflections on the metallic surfaces.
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
      'Unable to create alloy reflections.',
    );
  }

  const ctx: CanvasRenderingContext2D =
    context;

  const base =
    ctx.createLinearGradient(0, 0, 0, 512);

  base.addColorStop(0, '#DED3C5');
  base.addColorStop(0.25, '#76665A');
  base.addColorStop(0.48, '#181719');
  base.addColorStop(0.73, '#655042');
  base.addColorStop(1, '#292321');

  ctx.fillStyle = base;

  ctx.fillRect(0, 0, 1024, 512);

  function softbox(
    x: number,
    y: number,
    width: number,
    height: number,
    color: string,
    blur = 10,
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

  softbox(
    65,
    24,
    260,
    170,
    '#FFF7E8',
    15,
  );

  softbox(
    420,
    70,
    125,
    300,
    '#FFFFFF',
    12,
  );

  softbox(
    675,
    30,
    220,
    115,
    '#F1F5FF',
    13,
  );

  softbox(
    225,
    285,
    130,
    190,
    '#C88A61',
    16,
  );

  softbox(
    840,
    220,
    95,
    210,
    '#E8C7A0',
    9,
  );

  const texture =
    new THREE.CanvasTexture(canvas);

  texture.mapping =
    THREE.EquirectangularReflectionMapping;

  texture.colorSpace =
    THREE.SRGBColorSpace;

  const pmrem =
    new THREE.PMREMGenerator(renderer);

  try {
    return pmrem.fromEquirectangular(
      texture,
    );
  } finally {
    texture.dispose();

    pmrem.dispose();
  }
}

/* ============================================================
   PHYSICAL TYPOGRAPHY

   Preserve the original Belyga glyphs.

   Subtle extrusion and carefully limited bevels preserve
   the thin editorial serifs.
   ============================================================ */

   /* ============================================================
   AETHER & ALLOY — PRECISION METALLIC FACE REFLECTIONS

   Controlled studio reflection bands for the original
   Belyga typography.

   The texture is generated procedurally.
   No image assets.
   ============================================================ */

function createTypographyReflection() {
  const canvas =
    document.createElement('canvas');

  canvas.width = 1024;
  canvas.height = 256;

  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error(
      'Unable to create typography reflections.',
    );
  }

  const gradient =
    ctx.createLinearGradient(
      80,
      0,
      920,
      256,
    );

  gradient.addColorStop(
    0,
    '#101010',
  );

  gradient.addColorStop(
    0.08,
    '#242424',
  );

  gradient.addColorStop(
    0.18,
    '#515151',
  );

  gradient.addColorStop(
    0.24,
    '#EEEEEE',
  );

  gradient.addColorStop(
    0.28,
    '#FFFFFF',
  );

  gradient.addColorStop(
    0.33,
    '#929292',
  );

  gradient.addColorStop(
    0.39,
    '#303030',
  );

  gradient.addColorStop(
    0.47,
    '#080808',
  );

  gradient.addColorStop(
    0.58,
    '#242424',
  );

  gradient.addColorStop(
    0.66,
    '#9A9A9A',
  );

  gradient.addColorStop(
    0.71,
    '#F7F7F7',
  );

  gradient.addColorStop(
    0.75,
    '#D2D2D2',
  );

  gradient.addColorStop(
    0.82,
    '#424242',
  );

  gradient.addColorStop(
    0.90,
    '#181818',
  );

  gradient.addColorStop(
    1,
    '#353535',
  );

  ctx.fillStyle = gradient;

  ctx.fillRect(
    0,
    0,
    canvas.width,
    canvas.height,
  );

  /* Soft vertical studio reflection. */

  const vertical =
    ctx.createLinearGradient(
      0,
      0,
      0,
      256,
    );

  vertical.addColorStop(
    0,
    'rgba(255,255,255,0.24)',
  );

  vertical.addColorStop(
    0.22,
    'rgba(255,255,255,0.04)',
  );

  vertical.addColorStop(
    0.50,
    'rgba(0,0,0,0.16)',
  );

  vertical.addColorStop(
    0.85,
    'rgba(255,255,255,0.08)',
  );

  vertical.addColorStop(
    1,
    'rgba(0,0,0,0.12)',
  );

  ctx.fillStyle = vertical;

  ctx.fillRect(
    0,
    0,
    canvas.width,
    canvas.height,
  );

  const texture =
    new THREE.CanvasTexture(canvas);

  texture.colorSpace =
    THREE.SRGBColorSpace;

  texture.anisotropy = 4;

  texture.needsUpdate = true;

  return texture;
}

/* ============================================================
   AETHER & ALLOY — FORGED BELYGA TYPOGRAPHY

   Polished metallic faces.
   Precision-bevelled edges.
   Visible extrusion depth.

   Original Belyga letter silhouettes retained.
   ============================================================ */

function createWord(
  font: Font,
  text: string,
  side: Side,
): PhysicalWord {
  const group = new THREE.Group();

  const face = metal(
    side === 'left'
      ? '#A39A90'
      : '#D7976B',
    0.17,
  );

  face.envMapIntensity = 2.0;

  face.clearcoat = 1;

  face.clearcoatRoughness = 0.12;

  face.emissiveMap =
    createTypographyReflection();

  face.emissive.copy(
    face.color,
  );

  face.emissiveIntensity = 1.18;

  const edge = metal(
    side === 'left'
      ? '#C2B7A6'
      : '#C28153',
    0.19,
  );

  edge.envMapIntensity = 2.2;

  const contours:
    THREE.Vector2[][] = [];
  const gripContours: THREE.Vector2[][] = [];

  const data = font.data as {
    resolution: number;

    glyphs: Record<
      string,
      { ha: number }
    >;
  };

  let cursor = 0;

  const DEPTH = 5.4;

  for (const character of text) {
    const shapes =
      font.generateShapes(
        character,
        NOMINAL_SIZE,
      );

    if (shapes.length) {
      const geometry =
        new THREE.ExtrudeGeometry(
          shapes,
          {
            depth: DEPTH,

            bevelEnabled: true,

            bevelThickness: 0.46,

            bevelSize: 0.32,

            bevelSegments: 5,

            curveSegments: 28,

            steps: 1,
          },
        );

      /* ======================================================
         OBLIQUE PHYSICAL DEPTH

         Keep the front-facing typography intact.

         Offset the rear portion slightly so that the
         extrusion is visible from our original camera angle.
         ====================================================== */

      const positions =
        geometry.getAttribute(
          'position',
        );

      for (
        let i = 0;
        i < positions.count;
        i++
      ) {
        const x =
          positions.getX(i);

        const y =
          positions.getY(i);

        const z =
          positions.getZ(i);

        const rearDepth =
          Math.max(
            0,
            DEPTH - z,
          );

        positions.setXYZ(
          i,

          x + rearDepth * 0.44,

          y - rearDepth * 0.28,

          z,
        );
      }

      positions.needsUpdate = true;

      geometry.translate(
        cursor,
        0,
        0,
      );

      geometry.computeVertexNormals();

      geometry.computeBoundingBox();

      const mesh = new THREE.Mesh(
        geometry,
        [face, edge],
      );

      group.add(mesh);

      for (const shape of shapes) {
        contours.push(
          shape
            .getPoints(32)
            .map(
              (point) =>
                new THREE.Vector2(
                  point.x + cursor,

                  point.y,
                ),
            ),
        );

        // Use the physical O in ABOUT and E in ME.
        if (character === (side === 'left' ? 'O' : 'E')) {
          gripContours.push(
            contours[contours.length - 1]
          );
        }
      }
    }

    const glyph =
      data.glyphs[character] ??
      data.glyphs['?'];

    if (glyph) {
      cursor +=
        (glyph.ha /
          data.resolution) *
        NOMINAL_SIZE;
    }

    cursor -=
      NOMINAL_SIZE * 0.035;
  }

  group.updateMatrixWorld(true);

  const bounds =
    new THREE.Box3()
      .setFromObject(group);

  const width = Math.max(
    1,
    bounds.max.x -
      bounds.min.x,
  );

  const height = Math.max(
    1,
    bounds.max.y -
      bounds.min.y,
  );

  /* ==========================================================
     CONTINUOUS REFLECTION ACROSS THE ENTIRE WORD

     All letters share one consistent reflection field.

     No repeating reflection on each individual character.
     ========================================================== */

  group.traverse((object) => {
    if (
      !(object instanceof THREE.Mesh)
    ) {
      return;
    }

    const position =
      object.geometry.getAttribute(
        'position',
      );

    const uv =
      object.geometry.getAttribute(
        'uv',
      );

    if (!position || !uv) {
      return;
    }

    for (
      let index = 0;
      index < position.count;
      index++
    ) {
      uv.setXY(
        index,

        (
          position.getX(index) -
          bounds.min.x
        ) / width,

        (
          position.getY(index) -
          bounds.min.y
        ) / height,
      );
    }

    uv.needsUpdate = true;
  });

  return {
    group,

    bounds,

    contours,
    gripContours,

    face,

    edge,
  };
}

/* ============================================================
   DOM → PHYSICAL TYPOGRAPHY ALIGNMENT

   Synchronizes the original animated Belyga typography
   with its Three.js metallic reconstruction.

   Preserves:
   - Original scroll-driven positioning
   - Responsive typography dimensions
   - Independent ABOUT and ME movement
   - Robotic gripper attachment coordinates
   ============================================================ */

function alignWord(
  word: PhysicalWord,
  element: HTMLSpanElement,
  hostRect: DOMRect,
  measure: CanvasRenderingContext2D,
) {
  const rect = element.getBoundingClientRect();

  const computed = window.getComputedStyle(element);

  const text = element.textContent?.trim() ?? '';

  /* ==========================================================
     ORIGINAL FONT METRICS
     ========================================================== */

  const fontSize =
    parseFloat(computed.fontSize) || NOMINAL_SIZE;

  measure.font = [
    computed.fontStyle || 'normal',
    computed.fontWeight || '400',
    `${fontSize}px`,
    computed.fontFamily || 'Belyga',
  ].join(' ');

  measure.textAlign = 'left';

  measure.textBaseline = 'alphabetic';

  const metrics = measure.measureText(text);

  const ascent =
    metrics.actualBoundingBoxAscent ||
    fontSize * 0.75;

  const descent =
    metrics.actualBoundingBoxDescent || 0;

  const measuredHeight = Math.max(
    1,
    ascent + descent,
  );

  const measuredWidth = Math.max(
    1,
    metrics.width,
  );

  /* ==========================================================
     ACCOUNT FOR EXISTING MOTION TRANSFORMS
     ========================================================== */

  const layoutWidth =
    element.offsetWidth || measuredWidth;

  const lineHeight =
    parseFloat(computed.lineHeight) ||
    fontSize;

  const layoutHeight =
    element.offsetHeight || lineHeight;

  const transformScaleX =
    rect.width / Math.max(1, layoutWidth);

  const transformScaleY =
    rect.height / Math.max(1, layoutHeight);

  const leftBearing =
    -(metrics.actualBoundingBoxLeft || 0);

  const rightBearing =
    metrics.actualBoundingBoxRight ||
    measuredWidth;

  const letterSpacing =
    parseFloat(computed.letterSpacing) || 0;

  const tracking =
    letterSpacing *
    Math.max(0, text.length - 1);

  const visibleWidth = Math.max(
    1,
    rightBearing - leftBearing + tracking,
  );

  const targetWidth =
    visibleWidth * transformScaleX;

  const targetHeight =
    measuredHeight * transformScaleY;

  /* ==========================================================
     ORIGINAL TYPOGRAPHY BASELINE
     ========================================================== */

  const fontAscent =
    metrics.fontBoundingBoxAscent ||
    fontSize * 0.8;

  const fontDescent =
    metrics.fontBoundingBoxDescent ||
    fontSize * 0.2;

  const fontHeight =
    fontAscent + fontDescent;

  const leading =
    (layoutHeight - fontHeight) / 2;

  const baseline =
    leading + fontAscent;

  const glyphTop =
    (baseline - ascent) * transformScaleY;

  /* ==========================================================
     THREE.JS WORLD COORDINATES

     DOM coordinates increase downwards.
     Orthographic world coordinates increase upwards.
     ========================================================== */

  const targetLeft =
    rect.left -
    hostRect.left +
    leftBearing * transformScaleX;

  const targetTop =
    hostRect.height -
    (
      rect.top -
      hostRect.top +
      glyphTop
    );

  /* ==========================================================
     PHYSICAL GLYPH DIMENSIONS
     ========================================================== */

  const boundsWidth = Math.max(
    0.001,
    word.bounds.max.x -
      word.bounds.min.x,
  );

  const boundsHeight = Math.max(
    0.001,
    word.bounds.max.y -
      word.bounds.min.y,
  );

  const sx =
    targetWidth / boundsWidth;

  const sy =
    targetHeight / boundsHeight;

  /* Preserve extrusion depth proportionally. */

  const sz =
    Math.min(sx, sy);

  word.group.scale.set(
    sx,
    sy,
    sz,
  );

  word.group.position.set(
    targetLeft -
      word.bounds.min.x * sx,

    targetTop -
      word.bounds.max.y * sy,

    0,
  );

  word.group.updateMatrixWorld(true);

  /* ==========================================================
     SHARED ROBOTIC ATTACHMENT METRICS

     Both robotic mechanisms consume these exact values.
     ========================================================== */

  return {
    width: targetWidth,

    height: targetHeight,

    sx,

    sy,
  };
}

/* ============================================================
   RESOURCE CLEANUP
   ============================================================ */

function makeVerticalGrip(word: PhysicalWord) {
  const source = word.gripContours.length
    ? word.gripContours
    : word.contours;

  const contours = source.map((outline) =>
    outline.map(
      (p) => new THREE.Vector2(-p.y, p.x)
    ),
  );

  const bounds = new THREE.Box3();

  for (const outline of contours) {
    for (const point of outline) {
      bounds.expandByPoint(
        new THREE.Vector3(point.x, point.y, 0),
      );
    }
  }

  return {
    group: new THREE.Group(),
    bounds,
    contours,
  };
}

function updateVerticalActuator(
  actuator: ReturnType<typeof createActuator>,
  grip: ReturnType<typeof makeVerticalGrip>,
  word: PhysicalWord,
  side: Side,
  value: number,
  viewportHeight: number,
  alignment: { sx: number; sy: number },
) {
  grip.group.position.set(
    viewportHeight - word.group.position.y,
    word.group.position.x,
    0,
  );

  actuator.group.position.set(
    0,
    viewportHeight,
    0,
  );

  actuator.group.rotation.set(
    0,
    0,
    -Math.PI / 2,
  );

  const gripWidth = Math.max(
    34,
    (grip.bounds.max.y - grip.bounds.min.y)
      * alignment.sx,
  );

  updateActuator(
    actuator,
    grip,
    side,
    value,
    viewportHeight,
    gripWidth,
    alignment.sy,
    alignment.sx,
  );
}

function disposeScene(
  scene: THREE.Scene,
) {
  const geometries =
    new Set<THREE.BufferGeometry>();

  const materials =
    new Set<THREE.Material>();

  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) {
      return;
    }

    geometries.add(
      object.geometry,
    );

    if (Array.isArray(object.material)) {
      object.material.forEach(
        (material) =>
          materials.add(material),
      );
    } else {
      materials.add(
        object.material,
      );
    }
  });

  geometries.forEach(
    (geometry) => geometry.dispose(),
  );

materials.forEach((material) => {
  if (
    material instanceof
      THREE.MeshPhysicalMaterial
  ) {
    material.emissiveMap?.dispose();
  }

  material.dispose();
});
}

/* ============================================================
   MAIN COMPONENT
   ============================================================ */

export function MobileAboutAlloyExtraction({
  progress,
  aboutRef,
  meRef,
  enabled,
}: Props) {
  const hostRef =
    useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;

    if (!enabled || !host) {
      return;
    }

    const media = window.matchMedia(
      '(prefers-reduced-motion: no-preference)',
    );

    if (!media.matches) {
      return;
    }

    let disposed = false;

    let contextLost = false;

    let raf: number | null = null;

    let renderer:
      | THREE.WebGLRenderer
      | undefined;

    let scene:
      | THREE.Scene
      | undefined;

    let environment:
      | THREE.WebGLRenderTarget
      | undefined;

    let unsubscribe:
      | (() => void)
      | undefined;

    let observer:
      | ResizeObserver
      | undefined;

    let removeContextListener:
      | (() => void)
      | undefined;

    const originalAbout =
      aboutRef.current;

    const originalMe =
      meRef.current;

    if (!originalAbout || !originalMe) {
      return;
    }

    const originalAboutVisibility =
      originalAbout.style.visibility;

    const originalMeVisibility =
      originalMe.style.visibility;

    function restoreOriginal() {
      if (originalAbout) {
        originalAbout.style.visibility =
          originalAboutVisibility;
      }

      if (originalMe) {
        originalMe.style.visibility =
          originalMeVisibility;
      }

      if (host) {
        host.style.opacity = '0';
      }
    }

    async function initialize() {
      try {
        const font = await loadFont();

        await document.fonts.ready;

        if (disposed) {
          return;
        }

        const aboutElement =
          aboutRef.current;

        const meElement =
          meRef.current;

        if (
          !aboutElement ||
          !meElement
        ) {
          return;
        }

        const activeHost =
          hostRef.current;

        if (!activeHost) {
          return;
        }

        const measureCanvas =
          document.createElement('canvas');

        const measure =
          measureCanvas.getContext('2d');

        if (!measure) {
          return;
        }

        const gl =
          new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,

            powerPreference:
              'low-power',
          });

        renderer = gl;

        gl.setPixelRatio(
          Math.min(
            window.devicePixelRatio,
            1.5,
          ),
        );

        gl.setClearColor(
          0x000000,
          0,
        );

        gl.outputColorSpace =
          THREE.SRGBColorSpace;

        gl.toneMapping =
          THREE.ACESFilmicToneMapping;

        gl.toneMappingExposure = 1.25;

        gl.domElement.style.display =
          'block';

        gl.domElement.style.width =
          '100%';

        gl.domElement.style.height =
          '100%';

        activeHost.appendChild(
          gl.domElement,
        );

        function handleContextLost(
          event: Event,
        ) {
          event.preventDefault();

          contextLost = true;

          restoreOriginal();
        }

        gl.domElement.addEventListener(
          'webglcontextlost',
          handleContextLost,
        );

        removeContextListener = () => {
          gl.domElement.removeEventListener(
            'webglcontextlost',
            handleContextLost,
          );
        };

        const world =
          new THREE.Scene();

        scene = world;

        environment =
          createEnvironment(gl);

        world.environment =
          environment.texture;

        /* Studio lighting. */

        const key =
          new THREE.DirectionalLight(
            '#FFF0DC',
            2.5,
          );

        key.position.set(
          -2,
          5,
          8,
        );

        world.add(key);

        const fill =
          new THREE.DirectionalLight(
            '#E4ECF8',
            1.4,
          );

        fill.position.set(
          4,
          1,
          5,
        );

        world.add(fill);

        const camera =
          new THREE.OrthographicCamera(
            0,
            1,
            1,
            0,
            0.1,
            2000,
          );

        camera.position.z = 600;

        /* Actual Belyga metallic lettering. */

        const about = createWord(
          font,
          'ABOUT',
          'left',
        );

        const me = createWord(
          font,
          'ME.',
          'right',
        );

        world.add(about.group);

        world.add(me.group);

        const aboutGrip = makeVerticalGrip(about);
        const meGrip = makeVerticalGrip(me);

        /* Left and right mechanical assemblies. */

        const left =
          createActuator('left');

        const right =
          createActuator('right');

        world.add(left.group);

        world.add(right.group);

        const lightGraphite =
          new THREE.Color('#A39A90');

        const darkChampagne =
          new THREE.Color('#D7976B');

        const lightCopper =
          new THREE.Color('#BE7953');

        const darkCopper =
          new THREE.Color('#E3AA7D');

        let lastWidth = 0;

        let lastHeight = 0;

        /* ==================================================
           SCROLL-DRIVEN RENDER

           Only renders when scroll progress or size changes.
           No permanent frame loop.
           ================================================== */

        function render() {
          raf = null;

          if (
            disposed ||
            contextLost
          ) {
            return;
          }

          const value = progress.get();

          if (
            !media.matches ||
            value < 0.025 ||
            value > 0.585
          ) {
            restoreOriginal();

            return;
          }

          const rect =
            activeHost!.getBoundingClientRect();

          const width = rect.width;

          const height = rect.height;

          if (
            width < 1 ||
            height < 1
          ) {
            restoreOriginal();

            return;
          }

          if (
            width !== lastWidth ||
            height !== lastHeight
          ) {
            lastWidth = width;

            lastHeight = height;

            gl.setSize(
              width,
              height,
              false,
            );

            camera.left = 0;

            camera.right = width;

            camera.top = height;

            camera.bottom = 0;

            camera.updateProjectionMatrix();
          }

          const aboutAlignment =
            alignWord(
              about,
              aboutElement!,
              rect,
              measure!,
            );

          const meAlignment =
            alignWord(
              me,
              meElement!,
              rect,
              measure!,
            );

          /* Dark phase → original light phase. */

          const darkness =
            1 -
            interval(
              value,
              0.19,
              0.36,
            );

          about.face.color
            .copy(lightGraphite)
            .lerp(
              darkChampagne,
              darkness,
            );

          me.face.color
            .copy(lightCopper)
            .lerp(
              darkCopper,
              darkness,
            );

            /* Synchronize the reflected surface tint
   with the original dark-to-light transition. */

about.face.emissive.copy(
  about.face.color,
);

me.face.emissive.copy(
  me.face.color,
);

          /* The real attachment silhouettes. */

          updateVerticalActuator(
            left,
            aboutGrip,
            about,
            'left',
            value,
            height,
            aboutAlignment,
          );

          updateVerticalActuator(
            right,
            meGrip,
            me,
            'right',
            value,
            height,
            meAlignment,
          );

          try {
            gl.render(
              world,
              camera,
            );

            aboutElement!.style.visibility =
              'hidden';

            meElement!.style.visibility =
              'hidden';

            activeHost!.style.opacity =
              '1';
          } catch {
            restoreOriginal();
          }
        }

        function scheduleRender() {
          if (
            disposed ||
            contextLost ||
            raf !== null
          ) {
            return;
          }

          raf =
            requestAnimationFrame(render);
        }

        unsubscribe = progress.on(
          'change',
          scheduleRender,
        );

        observer =
          new ResizeObserver(
            scheduleRender,
          );

        observer.observe(activeHost);

        media.addEventListener(
          'change',
          scheduleRender,
        );

        unsubscribe = (() => {
          const stopProgress =
            unsubscribe;

          return () => {
            stopProgress?.();

            media.removeEventListener(
              'change',
              scheduleRender,
            );
          };
        })();

        scheduleRender();
      } catch (error) {
        restoreOriginal();

        console.warn(
          'About alloy extraction fallback:',
          error,
        );
      }
    }

    void initialize();

    return () => {
      disposed = true;

      if (raf !== null) {
        cancelAnimationFrame(raf);
      }

      unsubscribe?.();

      observer?.disconnect();

      removeContextListener?.();

      restoreOriginal();

      if (scene) {
        disposeScene(scene);
      }

      environment?.dispose();

      renderer?.dispose();

      renderer?.domElement.remove();

      renderer?.forceContextLoss();
    };
  }, [
    enabled,
    progress,
    aboutRef,
    meRef,
  ]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="
        pointer-events-none
        absolute inset-0
        z-10
      "
      style={{
        opacity: 0,

        filter: `
          drop-shadow(
            0 5px 4px
            rgba(47, 33, 24, 0.12)
          )
        `,
      }}
    />
  );
}