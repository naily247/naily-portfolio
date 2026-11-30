
'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Canvas,
  useFrame,
  useThree,
} from '@react-three/fiber';
import {
  useReducedMotion,
  type MotionValue,
} from 'motion/react';
import * as THREE from 'three';

/* ============================================================
   LIQUID NOCTURNE

   Section-contained, procedural liquid-satin background.

   Inspired by the liquid wave shader in Bronze and Time.

   - No 3D model or external asset
   - No scroll locking
   - No layout height changes
   - Gentle pointer parallax
   - Slow animated folds
   - Section-relative scroll response
   - Reduced-motion support
   - CSS fallback
   ============================================================ */

type Props = {
  progress: MotionValue<number>;
};

type PointerState = {
  x: number;
  y: number;
};

const VERTEX_SHADER = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform float uScroll;
  uniform float uAspect;
  uniform vec2 uPointer;

  float curve(float x, float centre, float width) {
    return exp(
      -pow((x - centre) / max(width, 0.001), 2.0)
    );
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = uv - 0.5;
    p.x *= uAspect;

    float t = uTime * 0.095;
    float s = uScroll;

    /* ----------------------------------------------
       Organic coordinate distortion.

       Scroll changes the shape, not the speed.
       ---------------------------------------------- */

    vec2 q = p;

    q.x += 0.115 * sin(
      p.y * 3.2 + t * 0.65 + s * 1.5
    );

    q.y += 0.125 * cos(
      p.x * 2.6 - t * 0.55 - s * 1.1
    );

    q.x += 0.055 * sin(
      p.y * 5.1 - t * 0.32
    );

    q += uPointer * vec2(0.026, 0.018);

    /* ----------------------------------------------
       Three flowing directions.

       Broad folds rather than tight neon lines.
       ---------------------------------------------- */

    float w1 = sin(
      dot(q, vec2(0.82, 0.57)) * 5.6
      + t * 0.75
    );

    float w2 = cos(
      dot(q, vec2(-0.64, 0.77)) * 6.4
      - t * 0.6
      + w1 * 0.36
    );

    float w3 = sin(
      dot(q, vec2(0.34, 0.94)) * 7.0
      + t * 0.48
      + w2 * 0.28
    );

    float field =
      w1 * 0.53 +
      w2 * 0.32 +
      w3 * 0.15;

    /* ----------------------------------------------
       Satin highlights.

       Smooth folds with a narrow reflected edge.
       Not a glowing wireframe.
       ---------------------------------------------- */

    float body = smoothstep(
      -0.66,
      0.67,
      field
    );

    float broadSheen = curve(
      field,
      0.20,
      0.43
    );

    float fineSheen = curve(
      field,
      0.31,
      0.13
    );

    /* ----------------------------------------------
       Naily's Nocturne Bloom palette.
       ---------------------------------------------- */

    vec3 shadow = vec3(
      0.155, 0.082, 0.183
    );

    vec3 aubergine = vec3(
      0.260, 0.144, 0.306
    );

    vec3 burgundy = vec3(
      0.410, 0.190, 0.290
    );

    vec3 dustyRose = vec3(
      0.620, 0.315, 0.455
    );

    vec3 lilac = vec3(
      0.540, 0.400, 0.690
    );

    /* Base gradient that already looks attractive
       even when the animation is paused. */

    vec3 color = mix(
      burgundy,
      aubergine,
      smoothstep(0.0, 1.0, uv.x)
    );

    color = mix(
      color,
      shadow,
      0.18 + 0.14 * (1.0 - uv.y)
    );

    /* Rose-colored flowing body */

    color = mix(
      color,
      dustyRose,
      body * 0.23
    );

    /* Lilac folds on the right */

    float rightWeight = smoothstep(
      0.25,
      1.0,
      uv.x
    );

    color = mix(
      color,
      lilac,
      broadSheen * rightWeight * 0.23
    );

    /* Defined satin reflections */

    vec3 roseLight = vec3(
      0.95, 0.64, 0.73
    );

    vec3 violetLight = vec3(
      0.72, 0.59, 0.91
    );

    vec3 highlight = mix(
      roseLight,
      violetLight,
      smoothstep(0.36, 0.85, uv.x)
    );

    float sheen =
      broadSheen * 0.055 +
      fineSheen * 0.085;

    color += highlight * sheen;

    /* Large soft pools of light */

    float rosePool = exp(
      -dot(
        (uv - vec2(0.10, 0.54))
        * vec2(1.9, 1.5),
        (uv - vec2(0.10, 0.54))
        * vec2(1.9, 1.5)
      ) * 1.7
    );

    float violetPool = exp(
      -dot(
        (uv - vec2(0.91, 0.67))
        * vec2(1.7, 1.8),
        (uv - vec2(0.91, 0.67))
        * vec2(1.7, 1.8)
      ) * 1.7
    );

    color += dustyRose * rosePool * 0.12;
    color += lilac * violetPool * 0.10;

    /* Moderate shading behind lower card text */

    float lowerShade =
      1.0 - smoothstep(
        0.0,
        0.78,
        uv.y
      );

    color *= 1.0 - lowerShade * 0.085;

    /* Gentle perimeter vignette */

    vec2 edge = (uv - 0.5) * vec2(1.2, 1.0);

    float vignette = 1.0 -
      dot(edge, edge) * 0.16;

    color *= vignette;

    gl_FragColor = vec4(color, 1.0);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/* ============================================================
   THE SHADER SURFACE
   ============================================================ */

function LiquidSurface({
  progress,
  pointer,
  reducedMotion,
}: {
  progress: MotionValue<number>;
  pointer: React.RefObject<PointerState>;
  reducedMotion: boolean;
}) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const size = useThree((state) => state.size);

  const mouse = useRef(new THREE.Vector2(0, 0));

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uAspect: { value: 1 },
      uPointer: {
        value: new THREE.Vector2(0, 0),
      },
    }),
    [],
  );

  useEffect(() => {
    uniforms.uAspect.value =
      size.width / Math.max(size.height, 1);
  }, [size.width, size.height, uniforms]);

  useFrame((state, rawDelta) => {
    const material = materialRef.current;
    if (!material) return;

    const dt = Math.min(rawDelta, 0.05);
    const easing = 1 - Math.exp(-3.5 * dt);

    mouse.current.lerp(
      new THREE.Vector2(
        pointer.current.x,
        pointer.current.y,
      ),
      easing,
    );

    material.uniforms.uTime.value =
      reducedMotion ? 0 : state.clock.elapsedTime;

    material.uniforms.uScroll.value =
      reducedMotion ? 0.5 : progress.get();

    material.uniforms.uPointer.value.copy(
      reducedMotion
        ? new THREE.Vector2(0, 0)
        : mouse.current,
    );
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />

      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        depthWrite={false}
        depthTest={false}
        toneMapped={false}
      />
    </mesh>
  );
}

/* ============================================================
   SECTION BACKGROUND

   Pointer listeners belong to the Contact section.
   Canvas never intercepts the actual links.
   ============================================================ */

export function LiquidNocturneBackground({
  progress,
}: Props) {
  const reducedMotion = Boolean(useReducedMotion());

  const wrapperRef = useRef<HTMLDivElement>(null);

  const pointer = useRef<PointerState>({
    x: 0,
    y: 0,
  });

  const [visible, setVisible] = useState(false);
  const [webglAvailable, setWebglAvailable] =
    useState(false);

  useEffect(() => {
    let context: WebGLRenderingContext |
      WebGL2RenderingContext | null = null;

    try {
      const canvas = document.createElement('canvas');

      context =
        canvas.getContext('webgl2') ||
        canvas.getContext('webgl');

      setWebglAvailable(Boolean(context));
    } catch {
      setWebglAvailable(false);
    }
  }, []);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
      },
      { threshold: 0.01 },
    );

    observer.observe(wrapper);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = wrapperRef.current?.parentElement;
    if (!section) return;

    const handlePointer = (event: PointerEvent) => {
      if (
        reducedMotion ||
        event.pointerType === 'touch'
      ) {
        return;
      }

      const rect = section.getBoundingClientRect();

      const x =
        (event.clientX - rect.left) /
        Math.max(rect.width, 1);

      const y =
        (event.clientY - rect.top) /
        Math.max(rect.height, 1);

      pointer.current.x = (x - 0.5) * 2;
      pointer.current.y = (0.5 - y) * 2;
    };

    const resetPointer = () => {
      pointer.current.x = 0;
      pointer.current.y = 0;
    };

    section.addEventListener(
      'pointermove',
      handlePointer,
      { passive: true },
    );

    section.addEventListener(
      'pointerleave',
      resetPointer,
    );

    return () => {
      section.removeEventListener(
        'pointermove',
        handlePointer,
      );
      section.removeEventListener(
        'pointerleave',
        resetPointer,
      );
    };
  }, [reducedMotion]);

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
      {/* Fallback background for reduced motion,
          WebGL failure, and initial loading. */}

      <div
        className="
          absolute inset-0
          bg-[linear-gradient(115deg,#683D58_0%,#4B305E_55%,#644061_100%)]
        "
      />

      {webglAvailable && (
        <Canvas
          orthographic
          camera={{
            position: [0, 0, 2],
            near: 0.1,
            far: 10,
          }}
          gl={{
            alpha: false,
            antialias: false,
            powerPreference: 'low-power',
          }}
          dpr={[1, 1.5]}
          frameloop={
            reducedMotion || !visible
              ? 'demand'
              : 'always'
          }
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
          }}
        >
          <LiquidSurface
            progress={progress}
            pointer={pointer}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      )}
    </div>
  );
}
