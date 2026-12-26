'use client';

import {
    Component,
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
} from 'react';

import type { ReactNode } from 'react';

import {
    Canvas,
    useFrame,
    useThree,
} from '@react-three/fiber';

import type { MotionValue } from 'motion/react';

import * as THREE from 'three';

import {
    PEN_DOCK,
    ENVELOPE,
    SHEET_X,
    SHEET_Y,
    SHEET_ROTATE,
    getSheetTimeline,
} from './hero-pen-dock';

import {
    buildCopperInsignia,
    CopperInsigniaMeshes,
    disposeCopperInsignia,
} from './hero-copper-insignia';

import {
    buildPenSculpture,
} from './hero-pen-sculpture';


type Sheet = {
    id: 'champagne' | 'copper' | 'espresso';
    depth: number;
    start: number;
    end: number;
};

type Props = {
    progress: MotionValue<number>;
    sheets: readonly Sheet[];
    onReady: (ready: boolean) => void;
};


const UNIT = 0.01;
const FOV = 40;

const FINISH = {
    champagne: {
        color: '#CEBDA6',
        roughness: 0.34,
        intensity: 1.20,
    },

    copper: {
        color: '#929397',
        roughness: 0.31,
        intensity: 1.30,
    },

    espresso: {
        color: '#AB765B',
        roughness: 0.28,
        intensity: 1.24,
    },
};


/* =========================================================
   SHARED TIMELINE
   ========================================================= */

function sample(
    p: number,
    times: number[],
    values: number[],
) {
    if (p <= times[0]) return values[0];

    for (let i = 1; i < times.length; i++) {
        if (p <= times[i]) {
            const t =
                (p - times[i - 1])
                / (times[i] - times[i - 1]);

            return THREE.MathUtils.lerp(
                values[i - 1],
                values[i],
                t,
            );
        }
    }

    return values[values.length - 1];
}

function cameraDistance(height: number) {
    return (
        Math.max(1, height) * UNIT
        / (
            2 * Math.tan(
                THREE.MathUtils.degToRad(FOV / 2),
            )
        )
    );
}


/* =========================================================
   HIGH DYNAMIC RANGE PHOTOGRAPHIC STUDIO

   Actual environment lighting.

   The bright photographic sources and darker reflected
   surroundings produce contrast across the metal.
   ========================================================= */

function softBand(
    value: number,
    center: number,
    halfWidth: number,
    feather: number,
) {
    const t = THREE.MathUtils.clamp(
        (Math.abs(value - center) - halfWidth)
        / feather,
        0,
        1,
    );

    return 1 - t * t * (3 - 2 * t);
}

function createStudioTexture() {
    const width = 1024;
    const height = 512;

    const data = new Uint16Array(
        width * height * 4,
    );

    function lobe(
        x: number,
        y: number,
        z: number,
        ax: number,
        ay: number,
        az: number,
        spread: number,
    ) {
        const length = Math.hypot(ax, ay, az);

        const dot =
            (x * ax + y * ay + z * az)
            / length;

        return Math.exp(
            (Math.min(1, dot) - 1)
            / (spread * spread),
        );
    }

    for (let row = 0; row < height; row++) {
        const latitude =
            ((row + 0.5) / height - 0.5)
            * Math.PI;

        const y = Math.sin(latitude);
        const horizontal = Math.cos(latitude);

        for (let col = 0; col < width; col++) {
            const longitude =
                ((col + 0.5) / width - 0.5)
                * Math.PI * 2;

            const x =
                Math.cos(longitude)
                * horizontal;

            const z =
                Math.sin(longitude)
                * horizontal;

            /*
             * Reflected studio surroundings.
             * No completely black reflection regions.
             */

            const ambient =
                0.18 + 0.14 * (y * 0.5 + 0.5);

            let r = ambient * 1.06;
            let g = ambient;
            let b = ambient * 0.96;

            const add = (
                strength: number,
                red: number,
                green: number,
                blue: number,
            ) => {
                r += strength * red;
                g += strength * green;
                b += strength * blue;
            };


            /* Large overhead photographic softbox. */

            add(
                lobe(
                    x, y, z,
                    0.1, 0.86, 0.40,
                    0.34,
                ),
                1.5, 1.42, 1.32,
            );


            /* Warm metal reflections from the left. */

            add(
                lobe(
                    x, y, z,
                    -0.85, 0.12, 0.38,
                    0.32,
                ),
                1.45, 1.24, 1.08,
            );


            /* Neutral silver fill on the right. */

            add(
                lobe(
                    x, y, z,
                    0.88, 0.18, 0.40,
                    0.30,
                ),
                1.08, 1.17, 1.33,
            );


            /* Indirect fill for recessed geometry. */

            add(
                lobe(
                    x, y, z,
                    0, -0.52, -0.65,
                    0.45,
                ),
                0.48, 0.42, 0.38,
            );


            if (z > 0.01) {
                const px = x / z;
                const py = y / z;

                const frontFade =
                    THREE.MathUtils.smoothstep(
                        z,
                        0.02,
                        0.35,
                    );

                const heightMask =
                    softBand(
                        py,
                        0.04,
                        0.55,
                        0.36,
                    );

                const diagonal =
                    px + py * 0.19;


                /*
                 * Broad satin reflection.
                 */

                add(
                    softBand(
                        diagonal,
                        0.10,
                        0.13,
                        0.10,
                    ) * heightMask * frontFade,

                    1.42, 1.32, 1.19,
                );


                /*
                 * Focused jewellery-grade reflection.
                 */

                add(
                    softBand(
                        diagonal,
                        0.47,
                        0.037,
                        0.048,
                    ) * heightMask * frontFade,

                    2.65, 2.55, 2.39,
                );


                /*
                 * Secondary cooler source.
                 */

                add(
                    softBand(
                        diagonal,
                        0.75,
                        0.13,
                        0.12,
                    ) * heightMask * frontFade,

                    0.86, 1.01, 1.18,
                );


                /*
                 * Fine reflected highlight separating
                 * the warm and neutral studio light.
                 */

                add(
                    softBand(
                        diagonal,
                        -0.18,
                        0.019,
                        0.025,
                    ) * heightMask * frontFade,

                    1.9, 1.78, 1.62,
                );
            }

            const i =
                (row * width + col) * 4;

            data[i] =
                THREE.DataUtils.toHalfFloat(r);

            data[i + 1] =
                THREE.DataUtils.toHalfFloat(g);

            data[i + 2] =
                THREE.DataUtils.toHalfFloat(b);

            data[i + 3] =
                THREE.DataUtils.toHalfFloat(1);
        }
    }

    const texture = new THREE.DataTexture(
        data,
        width,
        height,
        THREE.RGBAFormat,
        THREE.HalfFloatType,
    );

    texture.mapping =
        THREE.EquirectangularReflectionMapping;

    texture.colorSpace =
        THREE.LinearSRGBColorSpace;

    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;

    texture.generateMipmaps = false;
    texture.needsUpdate = true;

    return texture;
}


function StudioEnvironment() {
    const {
        gl,
        scene,
        invalidate,
    } = useThree();

    useLayoutEffect(() => {
        const texture = createStudioTexture();

        const generator =
            new THREE.PMREMGenerator(gl);

        const environment =
            generator.fromEquirectangular(texture);

        const previous = scene.environment;

        scene.environment =
            environment.texture;

        invalidate();

        texture.dispose();
        generator.dispose();

        return () => {
            if (
                scene.environment
                === environment.texture
            ) {
                scene.environment = previous;
            }

            environment.dispose();
        };
    }, [gl, scene, invalidate]);

    return null;
}


/* =========================================================
   MICROSCOPIC BRUSHED ALLOY

   Very small surface variation.

   The large reflections are produced by the studio,
   rather than painted into the normal map.
   ========================================================= */

function makeBrushing() {
    const width = 512;
    const height = 512;

    const normal = new Uint8Array(
        width * height * 4,
    );

    const rough = new Uint8Array(
        width * height * 4,
    );

    let seed = 48173;

    const random = () => {
        seed = (
            Math.imul(seed, 1664525)
            + 1013904223
        ) >>> 0;

        return seed / 4294967296;
    };

    for (let y = 0; y < height; y++) {
        const grain = random() - 0.5;

        const directional =
            (random() - 0.5) * 0.055;

        for (let x = 0; x < width; x++) {
            const fine = random() - 0.5;

            const nx = fine * 0.009;

            const ny =
                directional
                + fine * 0.015;

            const inv =
                1 / Math.hypot(nx, ny, 1);

            const i =
                (y * width + x) * 4;

            normal[i] = Math.round(
                (nx * inv * 0.5 + 0.5) * 255,
            );

            normal[i + 1] = Math.round(
                (ny * inv * 0.5 + 0.5) * 255,
            );

            normal[i + 2] = Math.round(
                (inv * 0.5 + 0.5) * 255,
            );

            normal[i + 3] = 255;

            const value = Math.round(
                220 + grain * 45 + fine * 12,
            );

            rough[i] = value;
            rough[i + 1] = value;
            rough[i + 2] = value;
            rough[i + 3] = 255;
        }
    }

    const makeTexture = (bytes: Uint8Array) => {
        const texture = new THREE.DataTexture(
            bytes,
            width,
            height,
            THREE.RGBAFormat,
        );

        texture.colorSpace =
            THREE.NoColorSpace;

        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;

        texture.magFilter = THREE.LinearFilter;

        texture.minFilter =
            THREE.LinearMipmapLinearFilter;

        texture.generateMipmaps = true;
        texture.needsUpdate = true;

        return texture;
    };

    return {
        normal: makeTexture(normal),
        rough: makeTexture(rough),
    };
}

type Brushing = ReturnType<typeof makeBrushing>;


/* =========================================================
   GEOMETRIC UTILITIES
   ========================================================= */

function makeShape(
    points: THREE.Vector2[],
    hole = false,
) {
    const ordered = [...points];

    if (
        THREE.ShapeUtils.isClockWise(ordered)
        !== !hole
    ) {
        ordered.reverse();
    }

    const shape = new THREE.Shape(ordered);

    shape.closePath();

    return shape;
}


function offsetPolygon(
    points: THREE.Vector2[],
    amount: number,
) {
    return points.map((point, i) => {
        const previous =
            points[
                (i - 1 + points.length)
                % points.length
            ];

        const next =
            points[(i + 1) % points.length];

        const incoming =
            point.clone()
                .sub(previous)
                .normalize();

        const outgoing =
            next.clone()
                .sub(point)
                .normalize();

        const a = new THREE.Vector2(
            -incoming.y,
            incoming.x,
        );

        const b = new THREE.Vector2(
            -outgoing.y,
            outgoing.x,
        );

        const denominator = Math.max(
            0.1,
            1 + a.dot(b),
        );

        return point.clone().add(
            a.add(b).multiplyScalar(
                amount / denominator,
            ),
        );
    });
}


function makeRing(
    points: THREE.Vector2[],
    depth: number,
    dx = 0,
    dy = 0,
) {
    return points.map(
        point => new THREE.Vector3(
            point.x + dx,
            point.y + dy,
            depth,
        ),
    );
}


function connectRings(
    a: THREE.Vector3[],
    b: THREE.Vector3[],
    inward = false,
) {
    const positions: number[] = [];
    const indices: number[] = [];

    for (const ring of [a, b]) {
        for (const p of ring) {
            positions.push(
                p.x * UNIT,
                p.y * UNIT,
                p.z * UNIT,
            );
        }
    }

    const count = a.length;

    for (let i = 0; i < count; i++) {
        const j = (i + 1) % count;

        if (inward) {
            indices.push(
                i, count + j, j,
                i, count + i, count + j,
            );
        } else {
            indices.push(
                i, j, count + j,
                i, count + j, count + i,
            );
        }
    }

    const geometry =
        new THREE.BufferGeometry();

    geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
            positions,
            3,
        ),
    );

    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    return geometry;
}


/* =========================================================
   SCULPTED PRECISION PEN POCKET

   The surrounding sheet contains a real opening.

   Separate polished shoulder, recessed walls and a
   curved metallic bed receive the existing pen.
   ========================================================= */

function buildPocket(
    width: number,
    height: number,
    ox: number,
    oy: number,
    polygon: THREE.Vector2[],
) {
    const k =
        height * PEN_DOCK.height
        / PEN_DOCK.viewHeight;

    const theta =
        THREE.MathUtils.degToRad(
            PEN_DOCK.angle,
        );

    const cx =
        width * PEN_DOCK.x - ox;

    const cy =
        oy - height * PEN_DOCK.y;

    const project = (
        radius: number,
        modelY: number,
        widthScale: number,
        lengthScale: number,
    ) => {
        const x =
            radius * k * widthScale;

        const down =
            (modelY - PEN_DOCK.centerY)
            * k * lengthScale;

        return new THREE.Vector2(
            cx
            + x * Math.cos(theta)
            - down * Math.sin(theta),

            cy
            - x * Math.sin(theta)
            - down * Math.cos(theta),
        );
    };

    const outline = [
        ...ENVELOPE,

        ...ENVELOPE
            .slice(1, -1)
            .reverse()
            .map(
                ([r, y]): [number, number] =>
                    [-r, y],
            ),
    ];

    const profile = (
        widthScale: number,
        lengthScale: number,
    ) => outline.map(
        ([r, y]) => project(
            r,
            y,
            widthScale,
            lengthScale,
        ),
    );

    const outer = profile(
        1.30,
        1.024,
    );

    const inner = profile(
        1.13,
        1.008,
    );

    const lower = profile(
        1.08,
        1.003,
    );

    const shoulder = connectRings(
        makeRing(outer, 0),
        makeRing(inner, -3.1),
        true,
    );

    const wall = connectRings(
        makeRing(inner, -3.1),
        makeRing(lower, -6.8),
        true,
    );


    /*
     * Curved bed.
     *
     * Instead of a flat shape, construct a shallow
     * concave surface using the pen's actual profile.
     */

    const positions: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];

    const columns = 17;

    for (const [radius, modelY] of ENVELOPE) {
        for (let col = 0; col < columns; col++) {
            const u =
                col / (columns - 1) * 2 - 1;

            const point = project(
                radius * u,
                modelY,
                1.08,
                1.003,
            );

            const curvature =
                Math.min(1, radius / 0.20);

            const depth =
                -6.8
                - 3.5
                * (1 - u * u)
                * curvature;

            positions.push(
                point.x * UNIT,
                point.y * UNIT,
                depth * UNIT,
            );

            /*
             * Restrained ambient occlusion
             * around the recessed wall.
             */

            const shade =
                0.76 + 0.24 * (1 - u * u);

            colors.push(
                shade,
                shade,
                shade,
            );
        }
    }

    for (
        let row = 0;
        row < ENVELOPE.length - 1;
        row++
    ) {
        for (
            let col = 0;
            col < columns - 1;
            col++
        ) {
            const a =
                row * columns + col;

            const b = a + 1;
            const c = a + columns;
            const d = c + 1;

            indices.push(
                a, c, b,
                b, c, d,
            );
        }
    }

    const bed =
        new THREE.BufferGeometry();

    bed.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
            positions,
            3,
        ),
    );

    bed.setAttribute(
        'color',
        new THREE.Float32BufferAttribute(
            colors,
            3,
        ),
    );

    bed.setIndex(indices);
    bed.computeVertexNormals();


    /* =====================================================
       SCULPTED CHAMPAGNE ARCHITECTURE

       Surround the approved cavity with a continuous
       three-dimensional metallic relief.
       ===================================================== */

    const sculpture = buildPenSculpture(
        outline,
        project,
        polygon,
        k,
        ox,
        oy,
        UNIT,
    );

    return {
        outer,
        shoulder,
        wall,
        bed,
        sculpture,
    };
}


/* =========================================================
   SOLID METALLIC SLAB

   Flat precision-cut face.
   Polished physical chamfer.
   Thick metallic sidewall.

   The approved frontal silhouette is preserved.
   ========================================================= */

function buildMetal(
    sheet: Sheet,
    rawWidth: number,
    rawHeight: number,
) {
    const width = Math.max(1, rawWidth);
    const height = Math.max(1, rawHeight);

    const compact =
        typeof window !== 'undefined'
        && window.matchMedia(
            '(min-width: 1024px) and (max-width: 1279px)',
        ).matches;

    const offset =
        (3 - sheet.depth)
        * (compact ? 0.016 : 0.018);

    const top =
        width * (
            (compact ? 0.62 : 0.66)
            - offset
        );

    const bottom =
        width * (
            (compact ? 0.44 : 0.48)
            - offset
        );

    const ox = width * 0.78;
    const oy = height * 0.72;

    const tl = new THREE.Vector2(
        top - ox,
        oy,
    );

    const tr = new THREE.Vector2(
        width - ox,
        oy,
    );

    const br = new THREE.Vector2(
        width - ox,
        oy - height,
    );

    const bl = new THREE.Vector2(
        bottom - ox,
        oy - height,
    );

    const polygon = [
        tl,
        tr,
        br,
        bl,
    ];

    const shape = makeShape(polygon);

    const pocket =
        sheet.id === 'champagne'
            ? buildPocket(
                width,
                height,
                ox,
                oy,
                polygon,
            )
            : null;

    if (pocket) {
        shape.holes.push(
            makeShape(
                pocket.sculpture?.outer
                    ?? pocket.outer,

                true,
            ),
        );
    }


    /* =====================================================
       THIRD SURFACE — MACHINED COPPER INSIGNIA

       The final sheet retains its existing internal
       identifier, "espresso".

       Its physical finish is burnished copper.
       ===================================================== */

    const insignia =
        sheet.id === 'espresso'
            ? buildCopperInsignia(
                width,
                height,
                ox,
                oy,
            )
            : null;

    if (insignia) {
        shape.holes.push(
            ...insignia.openings,
        );
    }


    /* Front metal face. */

    const face =
        new THREE.ShapeGeometry(shape);

    const pos =
        face.getAttribute('position');

    const uv =
        face.getAttribute('uv');

    for (let i = 0; i < pos.count; i++) {
        uv.setXY(
            i,
            (pos.getX(i) + ox) / 512,
            (pos.getY(i) - oy) / 512,
        );
    }

    face.scale(UNIT, UNIT, UNIT);


    /*
     * The front panel stays on the exact original
     * screen-space silhouette.
     *
     * Only the material behind it extends outward.
     */

    const expanded =
        offsetPolygon(polygon, 3.6);

    const frontRing =
        makeRing(polygon, 0);

    const chamferRing =
        makeRing(
            expanded,
            -4.4,
        );

    const backRing =
        makeRing(
            expanded,
            -17,
            -2.2,
            -3.5,
        );

    const chamfer = connectRings(
        frontRing,
        chamferRing,
    );

    const sidewall = connectRings(
        chamferRing,
        backRing,
    );


    /* =====================================================
       SOFT CONTACT SHADOW
       ===================================================== */

    const vertices: number[] = [];
    const fades: number[] = [];
    const indices: number[] = [];

    function strip(
        a: THREE.Vector2,
        b: THREE.Vector2,
        dx: number,
        dy: number,
    ) {
        const start =
            vertices.length / 3;

        for (const p of [
            a,
            b,

            new THREE.Vector2(
                b.x + dx,
                b.y + dy,
            ),

            new THREE.Vector2(
                a.x + dx,
                a.y + dy,
            ),
        ]) {
            vertices.push(
                p.x * UNIT,
                p.y * UNIT,
                -0.185,
            );
        }

        fades.push(1, 1, 0, 0);

        indices.push(
            start,
            start + 1,
            start + 2,

            start,
            start + 2,
            start + 3,
        );
    }

    strip(tl, bl, -24, -2);
    strip(bl, br, 0, -18);

    const shadow =
        new THREE.BufferGeometry();

    shadow.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
            vertices,
            3,
        ),
    );

    shadow.setAttribute(
        'fade',
        new THREE.Float32BufferAttribute(
            fades,
            1,
        ),
    );

    shadow.setIndex(indices);

    return {
        face,
        chamfer,
        sidewall,
        pocket,
        insignia,
        shadow,
        ox,
        oy,
    };
}


/* =========================================================
   PHYSICALLY BASED MATERIAL SYSTEM
   ========================================================= */

function makeMaterials(
    sheet: Sheet,
    brushing: Brushing,
) {
    const finish = FINISH[sheet.id];

    const alloy =
        new THREE.Color(finish.color);

    const polished =
        alloy.clone().lerp(
            new THREE.Color('#FFFFFF'),
            0.13,
        );

    const face =
        new THREE.MeshPhysicalMaterial({
            color: alloy,

            metalness: 0.98,
            roughness: finish.roughness,

            normalMap: brushing.normal,
            roughnessMap: brushing.rough,

            normalScale:
                new THREE.Vector2(0.55, 0.55),

            anisotropy: 0.48,
            anisotropyRotation: Math.PI / 2,

            envMapIntensity: finish.intensity,

            transparent: true,
        });

    const chamfer =
        new THREE.MeshPhysicalMaterial({
            color: polished,

            metalness: 1,
            roughness: 0.19,

            envMapIntensity: 1.45,

            flatShading: true,

            side: THREE.DoubleSide,

            transparent: true,
        });

    const sidewall =
        new THREE.MeshPhysicalMaterial({
            color: alloy,

            metalness: 0.98,
            roughness: 0.30,

            envMapIntensity: 1.24,

            flatShading: true,

            side: THREE.DoubleSide,

            transparent: true,
        });

    const shoulder =
        new THREE.MeshPhysicalMaterial({
            color: polished,

            metalness: 1,
            roughness: 0.21,

            envMapIntensity: 1.38,

            side: THREE.DoubleSide,

            transparent: true,
        });

    const wall =
        new THREE.MeshPhysicalMaterial({
            color: alloy,

            metalness: 0.98,
            roughness: 0.33,

            envMapIntensity: 0.94,

            side: THREE.DoubleSide,

            transparent: true,
        });

    const bed =
        new THREE.MeshPhysicalMaterial({
            color:
                alloy.clone()
                    .multiplyScalar(0.80),

            metalness: 0.96,
            roughness: 0.37,

            envMapIntensity: 0.86,

            vertexColors: true,

            side: THREE.DoubleSide,

            transparent: true,
        });

            /* =====================================================
       SCULPTURAL METALLIC INLAYS

       Restrained burgundy.
       Burnished copper.

       Actual reflective metal, not glowing strokes.
       ===================================================== */

    const burgundyVein =
        new THREE.MeshPhysicalMaterial({
            color: '#77444A',

            metalness: 0.96,
            roughness: 0.27,

            envMapIntensity: 1.20,

            clearcoat: 0.10,
            clearcoatRoughness: 0.24,

            transparent: true,
        });

    const copperVein =
        new THREE.MeshPhysicalMaterial({
            color: '#B78263',

            metalness: 1,
            roughness: 0.23,

            envMapIntensity: 1.35,

            clearcoat: 0.08,
            clearcoatRoughness: 0.22,

            transparent: true,
        });

    const shadow =
        new THREE.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,

            uniforms: {
                strength: {
                    value: 0.16,
                },
            },

            vertexShader: `
                attribute float fade;

                varying float vFade;

                void main() {
                    vFade = fade;

                    gl_Position =
                        projectionMatrix
                        * modelViewMatrix
                        * vec4(position, 1.0);
                }
            `,

            fragmentShader: `
                uniform float strength;

                varying float vFade;

                void main() {
                    float shadow =
                        smoothstep(
                            0.0,
                            1.0,
                            vFade
                        );

                    gl_FragColor = vec4(
                        0.19,
                        0.14,
                        0.11,
                        strength * shadow * shadow
                    );
                }
            `,
        });

    return {
        face,
        chamfer,
        sidewall,
        shoulder,
        wall,
        bed,

        burgundyVein,
        copperVein,

        shadow,
    };
}


/* =========================================================
   ANIMATED PHYSICAL SHEET

   Exact existing scroll synchronization.
   ========================================================= */

function MetalSheet({
    sheet,
    progress,
    brushing,
}: {
    sheet: Sheet;
    progress: MotionValue<number>;
    brushing: Brushing;
}) {
    const { size } = useThree();

    const group =
        useRef<THREE.Group>(null);

    const times = useMemo(
        () => getSheetTimeline(
            sheet.start,
            sheet.end,
        ),
        [sheet.start, sheet.end],
    );

    const geometry = useMemo(
        () => buildMetal(
            sheet,
            size.width,
            size.height,
        ),
        [
            sheet,
            size.width,
            size.height,
        ],
    );

    const materials = useMemo(
        () => makeMaterials(
            sheet,
            brushing,
        ),
        [sheet, brushing],
    );

    useEffect(() => () => {
        geometry.face.dispose();
        geometry.chamfer.dispose();
        geometry.sidewall.dispose();
        geometry.shadow.dispose();

        geometry.pocket?.shoulder.dispose();
        geometry.pocket?.wall.dispose();
        geometry.pocket?.bed.dispose();

        geometry.pocket?.sculpture?.surface.dispose();

        disposeCopperInsignia(
            geometry.insignia,
        );

    }, [geometry]);

    useEffect(() => () => {
        Object.values(materials).forEach(
            material => material.dispose(),
        );
    }, [materials]);


    useFrame(() => {
        if (!group.current) return;

        const p = progress.get();

        const dx = sample(
            p,
            times,
            SHEET_X,
        );

        const dy = sample(
            p,
            times,
            SHEET_Y,
        );

        const angle = sample(
            p,
            times,
            SHEET_ROTATE,
        );

        const duration =
            sheet.end - sheet.start;

        const opacity = sample(
            p,

            [
                sheet.start,
                sheet.start + duration * 0.70,
                sheet.start + duration * 0.88,
                sheet.end,
            ],

            [1, 1, 0.35, 0],
        );


        /*
         * Perspective compensation.
         *
         * Each slab retains its original screen-space
         * position while receiving real perspective
         * reflections and physical depth.
         */

        const z =
            (sheet.depth - 3) * 0.25;

        const distance =
            cameraDistance(size.height);

        const perspectiveScale =
            (distance - z) / distance;

        group.current.position.set(
            (
                geometry.ox
                - size.width / 2
                + size.width * dx / 100
            ) * UNIT * perspectiveScale,

            (
                size.height / 2
                - geometry.oy
                - size.height * dy / 100
            ) * UNIT * perspectiveScale,

            z,
        );

        group.current.scale.setScalar(
            perspectiveScale,
        );

        group.current.rotation.z =
            -THREE.MathUtils.degToRad(angle);

        group.current.visible =
            opacity > 0.0001;

        for (const material of [
            materials.face,
            materials.chamfer,
            materials.sidewall,
            materials.shoulder,
            materials.wall,
            materials.bed,

            materials.burgundyVein,
            materials.copperVein,
        ]) {
            material.opacity = opacity;
        }

        materials.shadow.uniforms
            .strength.value =
                0.16 * opacity;
    });

    const order = sheet.depth * 10;

    return (
        <group ref={group}>

            <mesh
                geometry={geometry.shadow}
                material={materials.shadow}
                renderOrder={order}
                dispose={null}
            />

            <mesh
                geometry={geometry.sidewall}
                material={materials.sidewall}
                renderOrder={order + 1}
                dispose={null}
            />

            <mesh
                geometry={geometry.chamfer}
                material={materials.chamfer}
                renderOrder={order + 2}
                dispose={null}
            />

            {geometry.pocket && (
                <>
                    {/* Original precision-machined cavity */}

                    <mesh
                        geometry={geometry.pocket.bed}
                        material={materials.bed}
                        renderOrder={order + 3}
                        dispose={null}
                    />

                    <mesh
                        geometry={geometry.pocket.wall}
                        material={materials.wall}
                        renderOrder={order + 4}
                        dispose={null}
                    />

                    <mesh
                        geometry={geometry.pocket.shoulder}
                        material={materials.shoulder}
                        renderOrder={order + 5}
                        dispose={null}
                    />


                    {/* Continuous sculpted champagne alloy */}

                    {geometry.pocket.sculpture && (
                        <mesh
                            geometry={
                                geometry.pocket.sculpture.surface
                            }

                            material={[
                                materials.face,
                                materials.burgundyVein,
                                materials.copperVein,
                            ]}

                            renderOrder={order + 6}

                            dispose={null}
                        />
                    )}
                </>
            )}

            {/* Original continuous metal face */}

            <mesh
                geometry={geometry.face}
                material={materials.face}
                renderOrder={order + 6}
                dispose={null}
            />


            {/* Machined copper typography assembly */}

            {geometry.insignia && (
                <CopperInsigniaMeshes

                    geometry={geometry.insignia}

                    copperFace={materials.face}

                    copperRim={materials.shoulder}

                    copperWall={materials.wall}

                    order={order}

                    progress={progress}

                />
            )}

        </group>
    );
}


/* =========================================================
   SHARED PERSPECTIVE SCENE
   ========================================================= */

function MetalScene({
    progress,
    sheets,
    onReady,
}: Props) {
    const {
        gl,
        size,
        camera,
        invalidate,
    } = useThree();

    const brushing =
        useMemo(makeBrushing, []);

    const ready =
        useRef(false);


    useLayoutEffect(() => {
        if (
            camera instanceof THREE.PerspectiveCamera
        ) {
            const distance =
                cameraDistance(size.height);

            camera.fov = FOV;

            camera.aspect =
                Math.max(1, size.width)
                / Math.max(1, size.height);

            camera.position.set(
                0,
                0,
                distance,
            );

            camera.near = 0.1;
            camera.far = Math.max(
                100,
                distance + 10,
            );

            camera.lookAt(0, 0, 0);

            camera.updateProjectionMatrix();
            camera.updateMatrixWorld(true);
        }

        invalidate();
    }, [
        camera,
        size.width,
        size.height,
        invalidate,
    ]);


    useEffect(
        () => progress.on(
            'change',
            () => invalidate(),
        ),
        [progress, invalidate],
    );


    useEffect(() => {
        const canvas = gl.domElement;

        const lost = (event: Event) => {
            event.preventDefault();

            ready.current = false;

            onReady(false);
        };

        const restored = () => {
            ready.current = false;

            invalidate();
        };

        canvas.addEventListener(
            'webglcontextlost',
            lost,
        );

        canvas.addEventListener(
            'webglcontextrestored',
            restored,
        );

        return () => {
            canvas.removeEventListener(
                'webglcontextlost',
                lost,
            );

            canvas.removeEventListener(
                'webglcontextrestored',
                restored,
            );

            onReady(false);
        };
    }, [
        gl,
        invalidate,
        onReady,
    ]);


    useEffect(() => () => {
        brushing.normal.dispose();
        brushing.rough.dispose();
    }, [brushing]);


    useFrame(() => {
        if (
            !ready.current
            && !gl.getContext().isContextLost()
        ) {
            ready.current = true;

            onReady(true);
        }
    });


    return (
        <>
            <StudioEnvironment />

            {sheets.map(sheet => (
                <MetalSheet
                    key={sheet.id}
                    sheet={sheet}
                    progress={progress}
                    brushing={brushing}
                />
            ))}
        </>
    );
}


/* =========================================================
   FALLBACK SAFETY
   ========================================================= */

class MetalBoundary extends Component<
    {
        children: ReactNode;
        onReady: (ready: boolean) => void;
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

    componentDidCatch() {
        this.props.onReady(false);
    }

    render() {
        return this.state.failed
            ? null
            : this.props.children;
    }
}


/* =========================================================
   RENDERER
   ========================================================= */

export function HeroPhysicalAlloy(props: Props) {
    return (
        <div className="pointer-events-none absolute inset-0 z-0">

            <MetalBoundary onReady={props.onReady}>

                <Canvas
                    camera={{
                        position: [0, 0, 20],
                        fov: FOV,
                        near: 0.1,
                        far: 100,
                    }}

                    frameloop="demand"

                    dpr={[1, 1.5]}

                    gl={{
                        alpha: true,
                        antialias: true,

                        powerPreference:
                            'high-performance',
                    }}

                    onCreated={({ gl }) => {
                        gl.setClearColor(
                            0x000000,
                            0,
                        );

                        gl.toneMapping =
                            THREE.ACESFilmicToneMapping;

                        gl.toneMappingExposure =
                            1.04;
                    }}

                    fallback={null}
                >
                    <MetalScene {...props} />
                </Canvas>

            </MetalBoundary>

        </div>
    );
}