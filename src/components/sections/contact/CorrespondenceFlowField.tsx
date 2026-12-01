
'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react';

import {
  Canvas,
  useFrame,
} from '@react-three/fiber';

import {
  useReducedMotion,
} from 'motion/react';

import * as THREE from 'three';

/* ============================================================
   CORRESPONDENCE FLOW FIELD

   Adapted from the Flow Wave concept.

   - Procedural Three.js points
   - Two layers of animated noise
   - Cursor-based particle displacement
   - Contact-hover responsiveness
   - No scroll hijacking
   - No postprocessing dependencies
   - Reduced-motion support
   - Rendering pauses outside the viewport

   All colors belong to Naily's portfolio palette.
   ============================================================ */

type Props = {
  activeChannel?: string | null;
};

type PointerTarget = {
  x: number;
  z: number;
  active: number;
};

type FieldProps = {
  pointer: RefObject<PointerTarget>;
  activeChannel: string | null;
  reducedMotion: boolean;
};

const FIELD = {
  columns: 108,
  rows: 64,

  width: 15,
  depth: 11,

  // Restrained rather than neon-bright.
  lowColor: '#5A3B8C',
  highColor: '#C9C2E3',
  accentColor: '#A64C61',

  opacity: 0.47,
  pointSize: 2.75,

  waveHeight: 0.72,
  speed: 0.42,

  pointerRadius: 1.8,
  pointerStrength: 0.38,
};

const clamp = (
  value: number,
  minimum: number,
  maximum: number,
) => Math.min(maximum, Math.max(minimum, value));

/* ============================================================
   SHADERS
   ============================================================ */

const VERTEX_SHADER = `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uPointSize;
  uniform float uWaveHeight;
  uniform float uSpeed;
  uniform float uFocus;

  uniform vec2 uPointer;
  uniform float uPointerActivity;
  uniform float uPointerRadius;
  uniform float uPointerStrength;

  varying float vElevation;
  varying float vEdgeFade;
  varying float vAccent;

  /* ---------------------------------------------------------
     Lightweight 2D gradient/value noise.

     Two different frequencies are combined in the vertex
     shader to produce the moving particle landscape.
     --------------------------------------------------------- */

  vec2 hash22(vec2 p) {
    p = vec2(
      dot(p, vec2(127.1, 311.7)),
      dot(p, vec2(269.5, 183.3))
    );

    return -1.0 + 2.0 *
      fract(sin(p) * 43758.5453123);
  }

  float noise2D(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);

    vec2 u = f * f * (3.0 - 2.0 * f);

    float a = dot(
      hash22(i + vec2(0.0, 0.0)),
      f - vec2(0.0, 0.0)
    );

    float b = dot(
      hash22(i + vec2(1.0, 0.0)),
      f - vec2(1.0, 0.0)
    );

    float c = dot(
      hash22(i + vec2(0.0, 1.0)),
      f - vec2(0.0, 1.0)
    );

    float d = dot(
      hash22(i + vec2(1.0, 1.0)),
      f - vec2(1.0, 1.0)
    );

    return mix(
      mix(a, b, u.x),
      mix(c, d, u.x),
      u.y
    );
  }

  void main() {
    vec3 p = position;

    float t = uTime * uSpeed;

    /* First noise octave: large, gentle swells */

    float broad = noise2D(
      vec2(
        p.x * 0.25 + t * 0.16,
        p.z * 0.32 - t * 0.24
      )
    );

    /* Second octave: smaller surface detail */

    float detail = noise2D(
      vec2(
        p.x * 0.64 - t * 0.22,
        p.z * 0.78 + t * 0.18
      )
    );

    float wave = broad * 0.82 +
                 detail * 0.22;

    /* Hovering a Contact destination
       subtly increases wave intensity. */

    float activity = 1.0 +
                     uFocus * 0.25;

    p.y += wave *
           uWaveHeight *
           activity;

    /* ---------------------------------------------------------
       CURSOR DISPLACEMENT

       Repels nearby particles on the surface.
       Smoothly returns to normal when pointer leaves.
       --------------------------------------------------------- */

    vec2 delta = p.xz - uPointer;

    float distanceToPointer =
      length(delta);

    float force =
      1.0 -
      smoothstep(
        0.0,
        uPointerRadius,
        distanceToPointer
      );

    force *= uPointerActivity;

    vec2 direction = normalize(
      delta + vec2(0.0001)
    );

    p.xz += direction *
            force *
            uPointerStrength;

    p.y -= force * 0.22;

    /* ---------------------------------------------------------
       DEPTH AND COLOR INFORMATION
       --------------------------------------------------------- */

    vElevation = clamp(
      0.5 + wave * 1.55,
      0.0,
      1.0
    );

    float fadeX =
      1.0 -
      smoothstep(
        3.8,
        7.5,
        abs(position.x)
      );

    float fadeZ =
      1.0 -
      smoothstep(
        2.9,
        5.5,
        abs(position.z)
      );

    vEdgeFade = fadeX * fadeZ;

    vAccent = clamp(
      0.5 +
      sin(
        position.x * 0.35 +
        position.z * 0.4 +
        t * 0.35
      ) * 0.5,
      0.0,
      1.0
    );

    /* ---------------------------------------------------------
       PROJECT PARTICLES
       --------------------------------------------------------- */

    vec4 viewPosition =
      modelViewMatrix *
      vec4(p, 1.0);

    float depth = max(
      2.0,
      -viewPosition.z
    );

    gl_PointSize = clamp(
      (
        uPointSize +
        vElevation * 1.25 +
        uFocus * 0.45
      ) *
      uPixelRatio *
      (11.0 / depth),
      1.0,
      7.0 * uPixelRatio
    );

    gl_Position =
      projectionMatrix *
      viewPosition;
  }
`;

const FRAGMENT_SHADER = `
  uniform vec3 uLowColor;
  uniform vec3 uHighColor;
  uniform vec3 uAccentColor;

  uniform float uOpacity;
  uniform float uFocus;

  varying float vElevation;
  varying float vEdgeFade;
  varying float vAccent;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;

    float distanceFromCenter =
      length(uv);

    if (distanceFromCenter > 0.5) {
      discard;
    }

    /* Soft circular particles */

    float softPoint =
      1.0 -
      smoothstep(
        0.10,
        0.50,
        distanceFromCenter
      );

    vec3 color = mix(
      uLowColor,
      uHighColor,
      vElevation
    );

    /* Slight dusty-rose variation */

    color = mix(
      color,
      uAccentColor,
      vAccent * 0.18
    );

    color *= 0.78 + uFocus * 0.28;

    float alpha =
      softPoint *
      vEdgeFade *
      uOpacity *
      (0.35 + vElevation * 0.65);

    gl_FragColor = vec4(
      color,
      alpha
    );
  }
`;

/* ============================================================
   FLOW PARTICLE GEOMETRY
   ============================================================ */

function FlowParticles({
  pointer,
  activeChannel,
  reducedMotion,
}: FieldProps) {
  const materialRef =
    useRef<THREE.ShaderMaterial>(null);

  const { gl } = useThreeSafeDpr();

  const pointerCurrent = useRef({
    x: 0,
    z: 0,
    activity: 0,
  });

  const focusCurrent = useRef(0);

  /* ---------------------------------------------------------
     Generate the geometry once.

     The GPU handles all wave deformation.
     No CPU vertex updates on each frame.
     --------------------------------------------------------- */

  const geometry = useMemo(() => {
    const count =
      FIELD.columns * FIELD.rows;

    const positions =
      new Float32Array(count * 3);

    let index = 0;

    for (
      let row = 0;
      row < FIELD.rows;
      row++
    ) {
      for (
        let column = 0;
        column < FIELD.columns;
        column++
      ) {
        const u =
          column / (FIELD.columns - 1);

        const v =
          row / (FIELD.rows - 1);

        const x =
          (u - 0.5) * FIELD.width;

        const z =
          (v - 0.5) * FIELD.depth;

        positions[index++] = x;
        positions[index++] = 0;
        positions[index++] = z;
      }
    }

    const result =
      new THREE.BufferGeometry();

    result.setAttribute(
      'position',
      new THREE.BufferAttribute(
        positions,
        3,
      ),
    );

    result.computeBoundingSphere();

    return result;
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  /* ---------------------------------------------------------
     Shader uniforms
     --------------------------------------------------------- */

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },

      uPixelRatio: {
        value: 1,
      },

      uPointSize: {
        value: FIELD.pointSize,
      },

      uWaveHeight: {
        value: FIELD.waveHeight,
      },

      uSpeed: {
        value: FIELD.speed,
      },

      uFocus: {
        value: 0,
      },

      uPointer: {
        value: new THREE.Vector2(
          1000,
          1000,
        ),
      },

      uPointerActivity: {
        value: 0,
      },

      uPointerRadius: {
        value: FIELD.pointerRadius,
      },

      uPointerStrength: {
        value: FIELD.pointerStrength,
      },

      uLowColor: {
        value: new THREE.Color(
          FIELD.lowColor,
        ),
      },

      uHighColor: {
        value: new THREE.Color(
          FIELD.highColor,
        ),
      },

      uAccentColor: {
        value: new THREE.Color(
          FIELD.accentColor,
        ),
      },

      uOpacity: {
        value: FIELD.opacity,
      },
    }),
    [],
  );

  useFrame((state, delta) => {
    const material = materialRef.current;

    if (!material) return;

    const dt = Math.min(delta, 0.05);

    const smoothing =
      1 - Math.exp(-5 * dt);

    const target = pointer.current;

    pointerCurrent.current.x =
      THREE.MathUtils.lerp(
        pointerCurrent.current.x,
        target.x,
        smoothing,
      );

    pointerCurrent.current.z =
      THREE.MathUtils.lerp(
        pointerCurrent.current.z,
        target.z,
        smoothing,
      );

    pointerCurrent.current.activity =
      THREE.MathUtils.lerp(
        pointerCurrent.current.activity,
        target.active,
        smoothing,
      );

    focusCurrent.current =
      THREE.MathUtils.lerp(
        focusCurrent.current,
        activeChannel ? 1 : 0,
        1 - Math.exp(-2.8 * dt),
      );

    material.uniforms.uTime.value =
      reducedMotion
        ? 0
        : state.clock.elapsedTime;

    material.uniforms.uPixelRatio.value =
      gl.getPixelRatio();

    material.uniforms.uFocus.value =
      reducedMotion
        ? 0
        : focusCurrent.current;

    material.uniforms.uPointer.value.set(
      pointerCurrent.current.x,
      pointerCurrent.current.z,
    );

    material.uniforms.uPointerActivity.value =
      reducedMotion
        ? 0
        : pointerCurrent.current.activity;
  });

  return (
    <points
      geometry={geometry}
      frustumCulled={false}
      rotation={[0, 0, 0]}
    >
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        transparent
        depthWrite={false}
        depthTest={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}

/* ============================================================
   SMALL INTERNAL HOOK

   Keep the renderer access isolated from UI logic.
   ============================================================ */

import { useThree } from '@react-three/fiber';

function useThreeSafeDpr() {
  const gl = useThree((state) => state.gl);

  return { gl };
}

/* ============================================================
   EXPORTED CONTACT BACKGROUND
   ============================================================ */

export function CorrespondenceFlowField({
  activeChannel = null,
}: Props) {
  const reducedMotion =
    Boolean(useReducedMotion());

  const wrapperRef =
    useRef<HTMLDivElement>(null);

  const pointer =
    useRef<PointerTarget>({
      x: 1000,
      z: 1000,
      active: 0,
    });

  const [visible, setVisible] =
    useState(false);

  const [webglAvailable, setWebglAvailable] =
    useState(false);

  /* ---------------------------------------------------------
     Detect WebGL support.
     --------------------------------------------------------- */

  useEffect(() => {
    try {
      const canvas =
        document.createElement('canvas');

      const context =
        canvas.getContext('webgl2') ||
        canvas.getContext('webgl');

      setWebglAvailable(Boolean(context));
    } catch {
      setWebglAvailable(false);
    }
  }, []);

  /* ---------------------------------------------------------
     Pause continuous rendering outside Contact.
     --------------------------------------------------------- */

  useEffect(() => {
    const element = wrapperRef.current;

    if (!element) return;

    const observer =
      new IntersectionObserver(
        ([entry]) => {
          setVisible(
            entry.isIntersecting,
          );
        },
        {
          threshold: 0.02,
        },
      );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

  /* ---------------------------------------------------------
     Track pointer over the Contact section.

     The canvas does not intercept clicks or hover,
     so contact links remain fully interactive.
     --------------------------------------------------------- */

  useEffect(() => {
    if (
      reducedMotion ||
      !visible
    ) {
      pointer.current.active = 0;
      return;
    }

    const handlePointerMove = (
      event: PointerEvent,
    ) => {
      if (
        event.pointerType === 'touch'
      ) {
        pointer.current.active = 0;
        return;
      }

      const rect =
        wrapperRef.current
          ?.getBoundingClientRect();

      if (!rect) return;

      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;

      if (!inside) {
        pointer.current.active = 0;
        return;
      }

      const u =
        (event.clientX - rect.left) /
        rect.width;

      const v =
        (event.clientY - rect.top) /
        rect.height;

      pointer.current.x = clamp(
        (u - 0.5) * FIELD.width,
        -FIELD.width / 2,
        FIELD.width / 2,
      );

      pointer.current.z = clamp(
        (v - 0.5) * FIELD.depth,
        -FIELD.depth / 2,
        FIELD.depth / 2,
      );

      pointer.current.active = 1;
    };

    const handleBlur = () => {
      pointer.current.active = 0;
    };

    window.addEventListener(
      'pointermove',
      handlePointerMove,
      { passive: true },
    );

    window.addEventListener(
      'blur',
      handleBlur,
    );

    return () => {
      window.removeEventListener(
        'pointermove',
        handlePointerMove,
      );

      window.removeEventListener(
        'blur',
        handleBlur,
      );
    };
  }, [
    reducedMotion,
    visible,
  ]);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="
        pointer-events-none
        absolute inset-0
        z-0 overflow-hidden
      "
    >
      {/* CSS fallback is always present */}

      <div
        className="
          absolute inset-0
          bg-[radial-gradient(ellipse_at_23%_70%,rgba(166,76,97,0.10),transparent_52%),radial-gradient(ellipse_at_70%_70%,rgba(90,59,140,0.10),transparent_55%)]
        "
      />

      {webglAvailable && (
        <div
          className="
            absolute inset-0
            opacity-75
            [mask-image:linear-gradient(to_bottom,transparent_2%,black_20%,black_82%,transparent_100%)]
          "
        >
          <Canvas
            camera={{
              position: [0, 6.2, 10],
              fov: 48,
              near: 0.1,
              far: 100,
            }}
            gl={{
              alpha: true,
              antialias: false,
              powerPreference:
                'low-power',
            }}
            dpr={[1, 1.5]}
            frameloop={
              visible && !reducedMotion
                ? 'always'
                : 'demand'
            }
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
            }}
          >
            <FlowParticles
              pointer={pointer}
              activeChannel={activeChannel}
              reducedMotion={reducedMotion}
            />
          </Canvas>
        </div>
      )}
    </div>
  );
}
