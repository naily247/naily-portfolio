import * as THREE from 'three';

import { PEN_DOCK } from './hero-pen-dock';

type Point = [number, number];

type Project = (
    radius: number,
    modelY: number,
    widthScale: number,
    lengthScale: number,
) => THREE.Vector2;

const {
    lerp,
    clamp,
    smoothstep,
} = THREE.MathUtils;

const gaussian = (
    x: number,
    center: number,
    width: number,
) =>
    Math.exp(
        -Math.pow((x - center) / width, 2),
    );


/* =========================================================
   AETHER & ALLOY

   Sculpted Champagne Dock

   Continuous machined relief.
   Asymmetric metallic folds.
   Inlaid calligraphic veins.

   All geometry surrounds the approved pen cavity.
   ========================================================= */

export function buildPenSculpture(
    outline: readonly Point[],
    project: Project,
    polygon: readonly THREE.Vector2[],
    k: number,
    ox: number,
    oy: number,
    unit: number,
) {
    /* =====================================================
       PRESERVE THE ORIGINAL PEN PERIMETER
       ===================================================== */

    const samples: Point[] = [];

    for (let i = 0; i < outline.length; i++) {
        const a = outline[i];

        const b =
            outline[(i + 1) % outline.length];

        const count = Math.max(
            1,

            Math.ceil(
                Math.hypot(
                    b[0] - a[0],
                    b[1] - a[1],
                ) / 0.055,
            ),
        );

        for (let j = 0; j < count; j++) {
            const f = j / count;

            samples.push([
                lerp(a[0], b[0], f),
                lerp(a[1], b[1], f),
            ]);
        }
    }

    const halfLength = 3.945;


    /* =====================================================
       ASYMMETRIC SCULPTURAL SILHOUETTE
       ===================================================== */

    const rows = samples.map(([x, y]) => {
        const t = clamp(
            (y - PEN_DOCK.centerY) / halfLength,
            -1,
            1,
        );

        const span = Math.sqrt(
            Math.max(0, 1 - t * t),
        );

        const side = x >= 0 ? 1 : -1;

        const breadth =
            0.78

            + 1.04 * gaussian(
                t,
                side > 0 ? -0.38 : 0.32,
                0.46,
            )

            + 0.18 * gaussian(
                t,
                side > 0 ? 0.62 : -0.62,
                0.32,
            );

        return {
            t,
            span,
            side,

            inside: project(
                x,
                y,
                1.30,
                1.024,
            ),

            outside: project(
                side * span * breadth
                    + 0.14
                    * span
                    * Math.sin(Math.PI * t),

                y,
                1,
                1.18,
            ),
        };
    });


    /* =====================================================
       ARCHITECTURAL CLEARANCE

       Prevent the sculpture from intersecting the
       diagonal slab boundary.
       ===================================================== */

    const fits = (point: THREE.Vector2) =>
        polygon.every((a, i) => {
            const b =
                polygon[(i + 1) % polygon.length];

            const edge = b.clone().sub(a);

            const offset = point.clone().sub(a);

            return (
                edge.cross(offset)
                / edge.length()
                <= -12
            );
        });

    let outer: THREE.Vector2[] = [];

    let expansion = 0;

    for (const amount of [1, 0.8, 0.6, 0.4]) {
        const candidate = rows.map(row =>
            row.inside
                .clone()
                .lerp(row.outside, amount),
        );

        if (candidate.every(fits)) {
            outer = candidate;
            expansion = amount;

            break;
        }
    }

    // Preserve the approved recess on unusually narrow stages.

    if (!expansion) return null;


    /* =====================================================
       CONTINUOUS SCULPTURAL SURFACE
       ===================================================== */

    const positions: number[] = [];
    const uvs: number[] = [];
    const veins: number[] = [];

    const columns = 33;

    rows.forEach((row, index) => {
        const {
            t,
            span,
            side,
            inside,
        } = row;

        const outside = outer[index];

        const blend =
            smoothstep(span, 0, 0.48);


        /* ================================================
           CALLIGRAPHIC INLAY TRAJECTORIES

           Two independent tapered strokes.
           Not concentric decorative borders.
           ================================================ */

        const start =
            side > 0 ? -0.76 : -0.42;

        const end =
            side > 0 ? 0.47 : 0.82;

        const phase = clamp(
            (t - start) / (end - start),
            0,
            1,
        );

        const taper =
            t > start && t < end

                ? Math.pow(
                    Math.sin(Math.PI * phase),
                    0.8,
                )

                : 0;

        const track =
            0.62 + blend * (
                0.09 * Math.sin(
                    Math.PI * (t + 0.12),
                )

                + (side > 0 ? 0.045 : -0.04)
            );

        const halfWidth = clamp(
            0.026 * k
                / Math.max(
                    1,
                    inside.distanceTo(outside),
                ),

            0.006,
            0.045,
        ) * taper + 0.0008;

        const lo = track - halfWidth;
        const hi = track + halfWidth;


        /* ================================================
           PRECISE INLAY EDGES
           ================================================ */

        const radial = [
            ...Array.from(
                { length: 15 },

                (_, j) =>
                    lerp(
                        0,
                        lo - 0.035,
                        j / 14,
                    ),
            ),

            lo - 0.016,
            lo,
            track,
            hi,
            hi + 0.016,
            hi + 0.035,

            ...Array.from(
                { length: 12 },

                (_, j) =>
                    lerp(
                        hi + 0.035,
                        1,
                        (j + 1) / 12,
                    ),
            ),
        ];

        const crestAt =
            0.34

            + 0.07 * blend * Math.sin(
                Math.PI * (t + side * 0.2),
            );

        const strength =
            span * (
                0.46

                + 0.54 * gaussian(
                    t,
                    side > 0 ? -0.36 : 0.30,
                    0.62,
                )
            );


        /* ================================================
           PHYSICAL METAL RELIEF

           Raised crest.
           Recessed valley.
           Narrow milled channel.

           Both boundaries merge with the flat
           surface without a hard outer edge.
           ================================================ */

        for (const r of radial) {
            const p =
                inside.clone().lerp(outside, r);

            const edge = Math.pow(
                Math.sin(Math.PI * r),
                2,
            );

            const crest = gaussian(
                r,
                crestAt,
                0.20,
            );

            const valley = gaussian(
                r,
                track + 0.015,
                0.115,
            );

            const groove =
                taper * gaussian(
                    r,
                    track,

                    Math.max(
                        0.025,
                        halfWidth + 0.018,
                    ),
                );

            const z =
                k * expansion * edge * (

                    strength * (
                        0.30 * crest
                        - 0.16 * valley
                    )

                    - 0.045 * groove
                );

            positions.push(
                p.x * unit,
                p.y * unit,
                z * unit,
            );

            // Share the slab's original brushed-metal UVs.

            uvs.push(
                (p.x + ox) / 512,
                (p.y - oy) / 512,
            );
        }

        veins.push(
            taper > 0
                ? (side > 0 ? 1 : 2)
                : 0,
        );
    });


    /* =====================================================
       CONTINUOUS GEOMETRY WITH INLAID MATERIALS

       0 — Original champagne alloy
       1 — Burgundy metallic inlay
       2 — Burnished copper inlay
       ===================================================== */

    const byMaterial: number[][] = [
        [],
        [],
        [],
    ];

    for (let i = 0; i < rows.length; i++) {
        const next =
            (i + 1) % rows.length;

        for (let j = 0; j < columns - 1; j++) {
            const a = i * columns + j;
            const b = next * columns + j;

            const c = b + 1;
            const d = a + 1;

            const vein =
                veins[i] === veins[next]
                    ? veins[i]
                    : 0;

            const material =
                j === 16 || j === 17
                    ? vein
                    : 0;

            byMaterial[material].push(
                a, b, c,
                a, c, d,
            );
        }
    }

    const surface =
        new THREE.BufferGeometry();

    surface.setAttribute(
        'position',

        new THREE.Float32BufferAttribute(
            positions,
            3,
        ),
    );

    surface.setAttribute(
        'uv',

        new THREE.Float32BufferAttribute(
            uvs,
            2,
        ),
    );

    surface.setIndex(
        byMaterial.flat(),
    );

    let offset = 0;

    byMaterial.forEach((indices, material) => {
        if (indices.length) {
            surface.addGroup(
                offset,
                indices.length,
                material,
            );
        }

        offset += indices.length;
    });

    surface.computeVertexNormals();


    /* =====================================================
       SEAMLESS MERGING INTO THE ORIGINAL ALLOY
       ===================================================== */

    const normal =
        surface.getAttribute('normal');

    for (let i = 0; i < rows.length; i++) {
        normal.setXYZ(
            i * columns,
            0,
            0,
            1,
        );

        normal.setXYZ(
            i * columns + columns - 1,
            0,
            0,
            1,
        );
    }

    normal.needsUpdate = true;

    return {
        outer,
        surface,
    };
}