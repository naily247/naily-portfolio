import * as THREE from 'three';

type Point = readonly [number, number];

type Glyph = {
    width: number;
    outline: readonly Point[];
    holes?: readonly (readonly Point[])[];
};

/* =========================================================
   AETHER & ALLOY
   PRECISION-FORGED VAULT INSIGNIA

   Custom angular typography.
   Sculpted metallic cavities.
   Raised machined copper faces.
   Integrated titanium channels.

   All geometry belongs to the existing vault shell.
   ========================================================= */

const BOWL: readonly Point[] = [
    [.23, .61],
    [.44, .61],
    [.49, .66],
    [.49, .74],
    [.44, .79],
    [.23, .79],
];

const GLYPHS: Record<string, Glyph> = {

    P: {
        width: .69,
        outline: [
            [.02, .04],
            [.02, .96],
            [.52, .96],
            [.69, .79],
            [.69, .59],
            [.53, .43],
            [.23, .43],
            [.23, .04],
        ],
        holes: [BOWL],
    },

    O: {
        width: .74,
        outline: [
            [.02, .21],
            [.02, .79],
            [.19, .96],
            [.57, .96],
            [.74, .79],
            [.74, .21],
            [.57, .04],
            [.19, .04],
        ],
        holes: [[
            [.23, .29],
            [.29, .22],
            [.47, .22],
            [.53, .29],
            [.53, .71],
            [.47, .78],
            [.29, .78],
            [.23, .71],
        ]],
    },

    R: {
        width: .75,
        outline: [
            [.02, .04],
            [.02, .96],
            [.52, .96],
            [.69, .79],
            [.69, .59],
            [.54, .44],
            [.75, .04],
            [.50, .04],
            [.32, .43],
            [.23, .43],
            [.23, .04],
        ],
        holes: [BOWL],
    },

    T: {
        width: .71,
        outline: [
            [.02, .78],
            [.02, .96],
            [.71, .96],
            [.71, .82],
            [.67, .78],
            [.47, .78],
            [.47, .04],
            [.26, .04],
            [.26, .78],
        ],
    },

    F: {
        width: .65,
        outline: [
            [.02, .04],
            [.02, .96],
            [.65, .96],
            [.65, .82],
            [.61, .78],
            [.23, .78],
            [.23, .59],
            [.55, .59],
            [.55, .41],
            [.23, .41],
            [.23, .04],
        ],
    },

    L: {
        width: .62,
        outline: [
            [.02, .04],
            [.02, .96],
            [.23, .96],
            [.23, .22],
            [.62, .22],
            [.62, .08],
            [.58, .04],
        ],
    },

    I: {
        width: .40,
        outline: [
            [.02, .04],
            [.02, .20],
            [.105, .20],
            [.105, .80],
            [.02, .80],
            [.02, .96],
            [.40, .96],
            [.40, .80],
            [.315, .80],
            [.315, .20],
            [.40, .20],
            [.40, .04],
        ],
    },
};

/* =========================================================
   INSIGNIA PROPORTIONS
   ========================================================= */

const WORD = 'PORTFOLIO';

const TRACKING = .19;
const LETTER_SCALE = .77;

const CENTER_ANGLE = .94;
const ANGLE_HEIGHT = .58;

const WORD_WIDTH =
    Array.from(WORD).reduce(
        (sum, letter) =>
            sum + GLYPHS[letter].width,
        0,
    ) +
    (WORD.length - 1) * TRACKING;

let cursor = -WORD_WIDTH / 2;

const LETTERS = Array.from(
    WORD,
    letter => {
        const glyph = GLYPHS[letter];
        const x = cursor;

        cursor += glyph.width + TRACKING;

        return { x, glyph };
    },
);

/* =========================================================
   INTEGRATED MACHINED CHANNELS

   Mirrored architectural details.
   No separate decorative frame or floating ornaments.
   ========================================================= */

const WING_GAP = .25;
const WING_WIDTH = 1.30;

const WING_MAIN: readonly Point[] = [
    [.02, .65],
    [.36, .84],
    [1.08, .84],
    [1.30, .70],
    [.43, .70],
    [.13, .54],
];

const WING_LOWER: readonly Point[] = [
    [.20, .29],
    [.50, .48],
    [1.00, .48],
    [.79, .35],
    [.56, .35],
    [.31, .20],
];

/* =========================================================
   GEOMETRIC UTILITIES
   ========================================================= */

function clamp01(value: number) {
    return Math.max(
        0,
        Math.min(1, value),
    );
}

function smoothstep(
    value: number,
    a: number,
    b: number,
) {
    const t = clamp01(
        (value - a) / (b - a),
    );

    return t * t * (3 - 2 * t);
}

/* Signed polygon distance.
   Negative inside, positive outside. */

function signedDistance(
    x: number,
    y: number,
    polygon: readonly Point[],
) {
    let distanceSquared = Infinity;
    let inside = false;

    for (
        let i = 0, j = polygon.length - 1;
        i < polygon.length;
        j = i++
    ) {
        const [ax, ay] = polygon[j];
        const [bx, by] = polygon[i];

        const dx = bx - ax;
        const dy = by - ay;

        const t = clamp01(
            (
                (x - ax) * dx +
                (y - ay) * dy
            ) /
            Math.max(
                1e-12,
                dx * dx + dy * dy,
            ),
        );

        const px = x - ax - t * dx;
        const py = y - ay - t * dy;

        distanceSquared = Math.min(
            distanceSquared,
            px * px + py * py,
        );

        if (
            (ay > y) !== (by > y) &&
            x < ax + (y - ay) * dx / dy
        ) {
            inside = !inside;
        }
    }

    return (
        (inside ? -1 : 1) *
        Math.sqrt(distanceSquared)
    );
}

function glyphDistance(
    u: number,
    v: number,
) {
    let distance = Infinity;

    for (const { x, glyph } of LETTERS) {
        const localX = u - x;

        if (
            localX < -.08 ||
            localX > glyph.width + .08
        ) {
            continue;
        }

        let d = signedDistance(
            localX,
            v,
            glyph.outline,
        );

        for (const hole of glyph.holes ?? []) {
            d = Math.max(
                d,
                -signedDistance(
                    localX,
                    v,
                    hole,
                ),
            );
        }

        distance = Math.min(
            distance,
            d,
        );
    }

    return distance;
}

/* =========================================================
   PHYSICAL METALLIC RELIEF

   Shell surface
       -> machined cavity bevel
       -> dark clearance groove
       -> champagne bevel
       -> raised forged copper face

   The relief is actual vertex displacement.
   ========================================================= */

type Relief = {
    inset: number;
    recess: number;
    bevel: number;
    face: number;
    wing: boolean;
};

function reliefAt(
    x: number,
    angle: number,
): Relief {
    const u = x / LETTER_SCALE;

    const v =
        (angle - CENTER_ANGLE) /
        ANGLE_HEIGHT + .5;

    const empty: Relief = {
        inset: 0,
        recess: 0,
        bevel: 0,
        face: 0,
        wing: false,
    };

    if (v < -.09 || v > 1.09) {
        return empty;
    }

    /* ================================================
       RECESSED TITANIUM CHANNELS
       ================================================ */

    const wingX =
        Math.abs(u) -
        WORD_WIDTH / 2 -
        WING_GAP;

    if (
        wingX >= -.055 &&
        wingX <= WING_WIDTH + .055
    ) {
        const d = Math.min(
            signedDistance(
                wingX,
                v,
                WING_MAIN,
            ),
            signedDistance(
                wingX,
                v,
                WING_LOWER,
            ),
        );

        const cut =
            1 - smoothstep(d, .005, .043);

        if (cut <= 0) return empty;

        const floor =
            1 - smoothstep(
                d,
                -.035,
                -.005,
            );

        return {
            inset: .026 * cut,

            recess: cut,

            bevel:
                .55 *
                Math.sin(Math.PI * cut),

            face: floor * .75,

            wing: true,
        };
    }

    /* ================================================
       INDIVIDUALLY FORGED LETTERS
       ================================================ */

    const d = glyphDistance(u, v);

    const cut =
        1 - smoothstep(
            d,
            .026,
            .068,
        );

    if (cut <= 0) return empty;

    const insert =
        1 - smoothstep(
            d,
            -.047,
            -.005,
        );

    /* Subtle metallic face contour.
       Allows changing reflections across the letters. */

    const faceFacet =
        .006 * Math.abs(v - .5);

    return {
        inset:
            .044 * cut -
            (.050 - faceFacet) * insert,

        recess: cut,

        bevel:
            .48 * Math.sin(Math.PI * cut) +
            .90 * Math.sin(Math.PI * insert),

        face: smoothstep(
            insert,
            .76,
            1,
        ),

        wing: false,
    };
}

/* =========================================================
   EXISTING VAULT GEOMETRY CONTRACT
   ========================================================= */

type Options = {
    xLimit: number;
    xSegments: number;
    angleSegments: number;

    startAngle: number;
    endAngle: number;

    shellColor: THREE.Color;
    inlayColor: THREE.Color;

    surfacePoint: (
        x: number,
        angle: number,
        inset?: number,
    ) => THREE.Vector3;
};

/* =========================================================
   PRECISION SURFACE RECONSTRUCTION

   Only the inscription region receives higher geometry
   resolution.

   The original inner shell, thickness walls, silhouette
   and articulated mechanism remain unchanged.
   ========================================================= */

export function engravePortfolioLid(
    geometry: THREE.BufferGeometry,
    options: Options,
): THREE.BufferGeometry {

    const {
        xLimit,
        xSegments,
        angleSegments,
        startAngle,
        endAngle,
        shellColor,
        inlayColor,
        surfacePoint,
    } = options;

    const oldPositions =
        geometry.getAttribute('position');

    const oldNormals =
        geometry.getAttribute('normal');

    const oldIndex =
        geometry.getIndex();

    if (
        !oldIndex ||
        !oldNormals ||
        endAngle <= startAngle
    ) {
        return geometry;
    }

    const ring = angleSegments + 1;

    const outerCount =
        xSegments *
        angleSegments *
        6;

    const dx =
        2 * xLimit / xSegments;

    const da =
        (endAngle - startAngle) /
        angleSegments;

    const halfWidth =
        LETTER_SCALE *
        (
            WORD_WIDTH / 2 +
            WING_GAP +
            WING_WIDTH +
            .18
        );

    const i0 = Math.max(
        1,
        Math.floor(
            (xLimit - halfWidth) / dx,
        ),
    );

    const i1 = Math.min(
        xSegments - 1,
        Math.ceil(
            (xLimit + halfWidth) / dx,
        ),
    );

    const j0 = Math.max(
        1,
        Math.floor(
            (
                CENTER_ANGLE -
                ANGLE_HEIGHT * .5 -
                .09 -
                startAngle
            ) / da,
        ),
    );

    const j1 = Math.min(
        angleSegments - 1,
        Math.ceil(
            (
                CENTER_ANGLE +
                ANGLE_HEIGHT * .5 +
                .09 -
                startAngle
            ) / da,
        ),
    );

    if (i1 <= i0 || j1 <= j0) {
        return geometry;
    }

    /* Localised high-resolution machining.
       Avoid unnecessarily subdividing the whole vault. */

    const sx = 6;
    const sy = 4;

    const nx = (i1 - i0) * sx;
    const ny = (j1 - j0) * sy;

    const positions: number[] =
        Array.from(oldPositions.array);

    const colors: number[] = [];

    for (
        let i = 0;
        i < oldPositions.count;
        i++
    ) {
        colors.push(
            shellColor.r,
            shellColor.g,
            shellColor.b,
        );
    }

    /* =================================================
       AETHER & ALLOY MATERIAL PALETTE
       ================================================= */

    const recessColor =
        shellColor.clone().lerp(
            new THREE.Color('#36252D'),
            .74,
        );

    const bevelColor =
        new THREE.Color('#D8BFA6');

    const titanium =
        new THREE.Color('#817D84');

    const faceColor =
        inlayColor.clone().lerp(
            new THREE.Color('#C48D6B'),
            .22,
        );

    const color = new THREE.Color();

    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const point = new THREE.Vector3();

    const grid = new Uint32Array(
        (nx + 1) * (ny + 1),
    );

    const at = (
        i: number,
        j: number,
    ) =>
        grid[i * (ny + 1) + j];

    const originalId = (
        i: number,
        j: number,
    ) =>
        i * ring + j;

    const boundaryNormals: {
        id: number;
        a: number;
        b: number;
        t: number;
    }[] = [];

    /* =================================================
       BUILD THE HIGH-RESOLUTION SCULPTED SURFACE
       ================================================= */

    for (let i = 0; i <= nx; i++) {
        for (let j = 0; j <= ny; j++) {

            const gi = i0 + i / sx;
            const gj = j0 + j / sy;

            const boundary =
                i === 0 ||
                i === nx ||
                j === 0 ||
                j === ny;

            /* Reuse the original boundary vertices. */

            if (
                boundary &&
                i % sx === 0 &&
                j % sy === 0
            ) {
                grid[i * (ny + 1) + j] =
                    originalId(gi, gj);

                continue;
            }

            const id =
                positions.length / 3;

            grid[i * (ny + 1) + j] =
                id;

            /* Match the original surface exactly
               at the reconstructed region's boundary. */

            if (boundary) {
                const ai = Math.floor(gi);
                const aj = Math.floor(gj);

                const bi =
                    i === 0 || i === nx
                        ? ai
                        : ai + 1;

                const bj =
                    i === 0 || i === nx
                        ? aj + 1
                        : aj;

                const t =
                    i === 0 || i === nx
                        ? gj - aj
                        : gi - ai;

                const aid =
                    originalId(ai, aj);

                const bid =
                    originalId(bi, bj);

                point
                    .copy(
                        a.fromBufferAttribute(
                            oldPositions,
                            aid,
                        ),
                    )
                    .lerp(
                        b.fromBufferAttribute(
                            oldPositions,
                            bid,
                        ),
                        t,
                    );

                positions.push(
                    point.x,
                    point.y,
                    point.z,
                );

                colors.push(
                    shellColor.r,
                    shellColor.g,
                    shellColor.b,
                );

                boundaryNormals.push({
                    id,
                    a: aid,
                    b: bid,
                    t,
                });

                continue;
            }

            /* Actual physical engraving. */

            const x =
                -xLimit + gi * dx;

            const angle =
                startAngle + gj * da;

            const r =
                reliefAt(x, angle);

            const p =
                surfacePoint(
                    x,
                    angle,
                    r.inset,
                );

            positions.push(
                p.x,
                p.y,
                p.z,
            );

            color
                .copy(shellColor)
                .lerp(
                    recessColor,
                    r.recess,
                )
                .lerp(
                    bevelColor,
                    clamp01(r.bevel),
                )
                .lerp(
                    r.wing
                        ? titanium
                        : faceColor,
                    r.face,
                );

            colors.push(
                color.r,
                color.g,
                color.b,
            );
        }
    }

    const indices: number[] = [];

    function fan(vertices: number[]) {
        for (
            let k = 1;
            k < vertices.length - 1;
            k++
        ) {
            indices.push(
                vertices[0],
                vertices[k],
                vertices[k + 1],
            );
        }
    }

    /* =================================================
       STITCH TO THE EXISTING VAULT

       Continuous geometry.
       Shared boundary vertices.
       No overlapping engraved panels.
       ================================================= */

    for (
        let i = 0;
        i < xSegments;
        i++
    ) {
        for (
            let j = 0;
            j < angleSegments;
            j++
        ) {
            const low =
                originalId(i, j);

            const right = low + ring;
            const high = low + 1;
            const diagonal = right + 1;

            if (
                i >= i0 &&
                i < i1 &&
                j >= j0 &&
                j < j1
            ) {
                continue;
            }

            if (
                i === i0 - 1 &&
                j >= j0 &&
                j < j1
            ) {
                const edge = Array.from(
                    { length: sy + 1 },
                    (_, k) =>
                        at(
                            0,
                            (j - j0) * sy + k,
                        ),
                );

                fan([
                    low,
                    ...edge,
                    high,
                ]);

            } else if (
                i === i1 &&
                j >= j0 &&
                j < j1
            ) {
                const edge = Array.from(
                    { length: sy + 1 },
                    (_, k) =>
                        at(
                            nx,
                            (j - j0 + 1) * sy - k,
                        ),
                );

                fan([
                    right,
                    diagonal,
                    ...edge,
                ]);

            } else if (
                j === j0 - 1 &&
                i >= i0 &&
                i < i1
            ) {
                const edge = Array.from(
                    { length: sx + 1 },
                    (_, k) =>
                        at(
                            (i - i0 + 1) * sx - k,
                            0,
                        ),
                );

                fan([
                    low,
                    right,
                    ...edge,
                ]);

            } else if (
                j === j1 &&
                i >= i0 &&
                i < i1
            ) {
                const edge = Array.from(
                    { length: sx + 1 },
                    (_, k) =>
                        at(
                            (i - i0) * sx + k,
                            ny,
                        ),
                );

                fan([
                    high,
                    ...edge,
                    diagonal,
                ]);

            } else {
                indices.push(
                    low,
                    right,
                    high,

                    high,
                    right,
                    diagonal,
                );
            }
        }
    }

    /* Reconstructed precision surface. */

    for (let i = 0; i < nx; i++) {
        for (let j = 0; j < ny; j++) {

            const low = at(i, j);

            const right =
                at(i + 1, j);

            const high =
                at(i, j + 1);

            const diagonal =
                at(i + 1, j + 1);

            indices.push(
                low,
                right,
                high,

                high,
                right,
                diagonal,
            );
        }
    }

    const engravedOuterCount =
        indices.length;

    /* Preserve every original inner surface
       and thickness wall triangle. */

    for (
        let i = outerCount;
        i < oldIndex.count;
        i++
    ) {
        indices.push(
            oldIndex.getX(i),
        );
    }

    /* =================================================
       RECONSTRUCT MATERIAL GROUPS
       ================================================= */

    geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
            positions,
            3,
        ),
    );

    geometry.setAttribute(
        'color',
        new THREE.Float32BufferAttribute(
            colors,
            3,
        ),
    );

    geometry.setIndex(indices);

    geometry.clearGroups();

    geometry.addGroup(
        0,
        engravedOuterCount,
        0,
    );

    geometry.addGroup(
        engravedOuterCount,
        outerCount,
        1,
    );

    geometry.addGroup(
        engravedOuterCount + outerCount,
        oldIndex.count - outerCount * 2,
        2,
    );

    /* =================================================
       PHYSICAL REFLECTION NORMALS
       ================================================= */

    geometry.deleteAttribute('normal');

    geometry.computeVertexNormals();

    const normals =
        geometry.getAttribute('normal');

    /* Retain the original normals outside the
       engraved region. */

    for (
        let i = 0;
        i < oldNormals.count;
        i++
    ) {
        normals.setXYZ(
            i,
            oldNormals.getX(i),
            oldNormals.getY(i),
            oldNormals.getZ(i),
        );
    }

    /* Seamless reflection across the patch boundary. */

    for (const edge of boundaryNormals) {

        point
            .copy(
                a.fromBufferAttribute(
                    oldNormals,
                    edge.a,
                ),
            )
            .lerp(
                b.fromBufferAttribute(
                    oldNormals,
                    edge.b,
                ),
                edge.t,
            )
            .normalize();

        normals.setXYZ(
            edge.id,
            point.x,
            point.y,
            point.z,
        );
    }

    normals.needsUpdate = true;

    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();

    return geometry;
}