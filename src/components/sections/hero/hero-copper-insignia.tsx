'use client';

import {
    useEffect,
    useMemo,
    useRef,
} from 'react';

import {
    useFrame,
    useThree,
} from '@react-three/fiber';

import type {
    MotionValue,
} from 'motion/react';

import * as THREE from 'three';

import {
    createCarrierLayout,
    getTransportedLetterPose,
    InsigniaCarriers,
} from './hero-insignia-carriers';


/* ============================================================
   AETHER & ALLOY

   THE COPPER INSIGNIA
   Bespoke sculptural display typography.

   Individually constructed curved letterforms.
   Machined cavities.
   Stepped titanium inserts.
   Precision-polished bevels.
   Scroll-controlled studio reflections.
   ============================================================ */

const UNIT = 0.01;

type Glyph = {
    width: number;
    outline: string;
    counters?: string[];
};


/* ============================================================
   ORIGINAL DISPLAY LETTERFORMS

   A taller, more refined architectural type system.

   The shapes are constructed from genuine vector contours,
   including cubic curves and enclosed counter geometry.
   ============================================================ */

const GLYPHS: Record<string, Glyph> = {

    S: {
        width: 61,

        outline: `
            M 54 6
            C 47 2 39 0 30 0
            C 12 0 2 11 2 26
            C 2 40 13 46 27 52
            C 43 59 48 63 48 72
            C 48 83 39 90 25 90
            C 16 90 8 87 2 82
            L 2 94
            C 10 98 18 100 28 100
            C 49 100 61 88 61 72
            C 61 56 48 49 33 42
            C 19 36 15 32 15 24
            C 15 15 22 10 32 10
            C 40 10 48 13 54 18
            Z
        `,
    },

    O: {
        width: 66,

        outline: `
            M 33 0
            C 12 0 0 19 0 50
            C 0 81 12 100 33 100
            C 54 100 66 81 66 50
            C 66 19 54 0 33 0
            Z
        `,

        counters: [`
            M 33 10
            C 20 10 14 25 14 50
            C 14 75 20 90 33 90
            C 46 90 52 75 52 50
            C 52 25 46 10 33 10
            Z
        `],
    },

    F: {
        width: 58,

        outline: `
            M 0 0
            L 58 0
            L 58 13
            L 50 10
            L 15 10
            L 15 43
            L 43 43
            L 50 40
            L 50 55
            L 43 53
            L 15 53
            L 15 89
            L 24 92
            L 24 100
            L 0 100
            Z
        `,
    },

    T: {
        width: 70,

        outline: `
            M 0 0
            L 70 0
            L 70 14
            L 62 10
            L 42 10
            L 42 89
            L 51 92
            L 51 100
            L 19 100
            L 19 92
            L 28 89
            L 28 10
            L 8 10
            L 0 14
            Z
        `,
    },

    W: {
        width: 86,

        outline: `
            M 0 0
            L 15 0
            L 27 75
            L 40 28
            L 50 28
            L 62 75
            L 74 0
            L 86 0
            L 68 100
            L 56 100
            L 45 58
            L 33 100
            L 20 100
            Z
        `,
    },

    A: {
        width: 68,

        outline: `
            M 27 0
            L 39 0
            L 68 100
            L 54 100
            L 46 72
            L 22 72
            L 14 100
            L 0 100
            Z
        `,

        counters: [`
            M 25 61
            L 43 61
            L 34 27
            Z
        `],
    },

    R: {
        width: 68,

        outline: `
            M 0 0
            L 32 0
            C 52 0 63 10 63 28
            C 63 43 54 52 43 56
            L 68 100
            L 53 100
            L 28 57
            L 14 57
            L 14 89
            L 22 92
            L 22 100
            L 0 100
            Z
        `,

        counters: [`
            M 14 10
            L 30 10
            C 43 10 48 16 48 28
            C 48 40 42 47 29 47
            L 14 47
            Z
        `],
    },

    E: {
        width: 60,

        outline: `
            M 0 0
            L 60 0
            L 60 13
            L 52 10
            L 15 10
            L 15 43
            L 44 43
            L 52 40
            L 52 55
            L 44 53
            L 15 53
            L 15 90
            L 52 90
            L 60 87
            L 60 100
            L 0 100
            Z
        `,
    },

    N: {
        width: 69,

        outline: `
            M 0 0
            L 13 0
            L 55 75
            L 55 11
            L 47 8
            L 47 0
            L 69 0
            L 69 100
            L 55 100
            L 14 25
            L 14 89
            L 22 92
            L 22 100
            L 0 100
            Z
        `,
    },

    G: {
        width: 65,

        outline: `
            M 63 10
            C 55 3 46 0 33 0
            C 12 0 0 20 0 50
            C 0 80 12 100 33 100
            C 46 100 57 95 65 88
            L 65 53
            L 37 53
            L 37 63
            L 51 63
            L 51 84
            C 46 88 40 90 33 90
            C 19 90 14 75 14 50
            C 14 25 21 10 34 10
            C 46 10 54 15 63 23
            Z
        `,
    },

    I: {
        width: 29,

        outline: `
            M 0 0
            L 29 0
            L 29 9
            L 21 11
            L 21 89
            L 29 91
            L 29 100
            L 0 100
            L 0 91
            L 8 89
            L 8 11
            L 0 9
            Z
        `,
    },
};


/* ============================================================
   VECTOR PATH SAMPLING
   ============================================================ */

function sampleContour(source: string) {

    const tokens = source.match(
        /[MLCQZ]|-?(?:\d+(?:\.\d*)?|\.\d+)/g,
    ) ?? [];

    const path = new THREE.Shape();

    let i = 0;

    const read = () =>
        Number(tokens[i++]);

    while (i < tokens.length) {

        const command = tokens[i++];

        switch (command) {

            case 'M':
                path.moveTo(
                    read(),
                    read(),
                );
                break;

            case 'L':
                path.lineTo(
                    read(),
                    read(),
                );
                break;

            case 'C':
                path.bezierCurveTo(
                    read(),
                    read(),
                    read(),
                    read(),
                    read(),
                    read(),
                );
                break;

            case 'Q':
                path.quadraticCurveTo(
                    read(),
                    read(),
                    read(),
                    read(),
                );
                break;

            case 'Z':
                path.closePath();
                break;
        }
    }

    const points = path.getPoints(12);

    if (
        points.length > 1
        &&
        points[0].distanceToSquared(
            points[points.length - 1],
        ) < 0.000001
    ) {
        points.pop();
    }

    return points;
}


/* ============================================================
   MACHINING OFFSETS
   ============================================================ */

function offsetContour(
    points: THREE.Vector2[],
    distance: number,
) {

    const orientation =
        THREE.ShapeUtils.isClockWise(points)
            ? -1
            : 1;

    return points.map((point, index) => {

        const previous =
            points[
                (index - 1 + points.length)
                % points.length
            ];

        const next =
            points[
                (index + 1)
                % points.length
            ];

        const a = point.clone()
            .sub(previous)
            .normalize();

        const b = next.clone()
            .sub(point)
            .normalize();

        const na = new THREE.Vector2(
            a.y * orientation,
            -a.x * orientation,
        );

        const nb = new THREE.Vector2(
            b.y * orientation,
            -b.x * orientation,
        );

        const denominator = Math.max(
            0.1,
            1 + na.dot(nb),
        );

        return point.clone().add(
            na.add(nb).multiplyScalar(
                distance / denominator,
            ),
        );
    });
}


function closedContour(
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


function letterShape(
    outline: THREE.Vector2[],
    counters: THREE.Vector2[][] = [],
) {

    const shape = closedContour(outline);

    for (const counter of counters) {
        shape.holes.push(
            closedContour(counter, true),
        );
    }

    return shape;
}


/* ============================================================
   PHYSICAL SIDEWALL CONSTRUCTION
   ============================================================ */

function appendWall(
    vertices: number[],
    outer: THREE.Vector2[],
    inner: THREE.Vector2[],
    outerZ: number,
    innerZ: number,
) {

    for (let i = 0; i < outer.length; i++) {

        const j = (i + 1) % outer.length;

        const a = [
            outer[i].x * UNIT,
            outer[i].y * UNIT,
            outerZ * UNIT,
        ];

        const b = [
            outer[j].x * UNIT,
            outer[j].y * UNIT,
            outerZ * UNIT,
        ];

        const c = [
            inner[j].x * UNIT,
            inner[j].y * UNIT,
            innerZ * UNIT,
        ];

        const d = [
            inner[i].x * UNIT,
            inner[i].y * UNIT,
            innerZ * UNIT,
        ];

        vertices.push(
            ...a, ...b, ...c,
            ...a, ...c, ...d,
        );
    }
}


function wallGeometry(
    vertices: number[],
) {

    const geometry =
        new THREE.BufferGeometry();

    geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
            vertices,
            3,
        ),
    );

    geometry.computeVertexNormals();

    return geometry;
}


/* ============================================================
   MACHINED SURFACE GEOMETRY

   Combine surfaces at different physical depths into
   shared geometry buffers.
   ============================================================ */

type Surface = {
    shape: THREE.Shape;
    z: number;
};


function surfaceGeometry(
    surfaces: Surface[],
    ox: number,
    oy: number,
) {

    const vertices: number[] = [];
    const uv: number[] = [];

    for (const surface of surfaces) {

        const source =
            new THREE.ShapeGeometry(
                surface.shape,
            );

        const expanded = source.index
            ? source.toNonIndexed()
            : source;

        const position =
            expanded.getAttribute('position');

        for (
            let i = 0;
            i < position.count;
            i++
        ) {

            const x = position.getX(i);
            const y = position.getY(i);

            vertices.push(
                x * UNIT,
                y * UNIT,
                surface.z * UNIT,
            );

            uv.push(
                (x + ox) / 512,
                (y - oy) / 512,
            );
        }

        if (expanded !== source) {
            expanded.dispose();
        }

        source.dispose();
    }

    const geometry =
        new THREE.BufferGeometry();

    geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
            vertices,
            3,
        ),
    );

    geometry.setAttribute(
        'uv',
        new THREE.Float32BufferAttribute(
            uv,
            2,
        ),
    );

    geometry.computeVertexNormals();

    return geometry;
}


/* ============================================================
   OPEN MACHINING CHANNEL

   The ornamental channels are actual carved geometries,
   rather than lines floating above the copper.
   ============================================================ */

function strokeContour(
    points: THREE.Vector2[],
    halfWidth: number,
) {

    const left: THREE.Vector2[] = [];
    const right: THREE.Vector2[] = [];

    for (let i = 0; i < points.length; i++) {

        const current = points[i];

        const previous =
            points[Math.max(0, i - 1)];

        const next =
            points[
                Math.min(
                    points.length - 1,
                    i + 1,
                )
            ];

        const incoming =
            i === 0
                ? next.clone().sub(current)
                : current.clone().sub(previous);

        const outgoing =
            i === points.length - 1
                ? incoming.clone()
                : next.clone().sub(current);

        incoming.normalize();
        outgoing.normalize();

        const a = new THREE.Vector2(
            -incoming.y,
            incoming.x,
        );

        const b = new THREE.Vector2(
            -outgoing.y,
            outgoing.x,
        );

        const offset =
            a.clone().add(b).multiplyScalar(
                halfWidth
                / Math.max(
                    0.15,
                    1 + a.dot(b),
                ),
            );

        left.push(
            current.clone().add(offset),
        );

        right.push(
            current.clone().sub(offset),
        );
    }

    return [
        ...left,
        ...right.reverse(),
    ];
}


/* ============================================================
   TYPOGRAPHIC HIERARCHY
   ============================================================ */

function wordWidth(
    word: string,
    tracking: number,
) {

    return Array.from(word).reduce(
        (total, letter, index) =>
            total
            + GLYPHS[letter].width
            + (
                index === 0
                    ? 0
                    : tracking
            ),
        0,
    );
}


/* ============================================================
   COMPLETE INSIGNIA ASSEMBLY
   ============================================================ */

export function buildCopperInsignia(
    width: number,
    height: number,
    ox: number,
    oy: number,
) {

    if (width < 600 || height < 300) {
        return null;
    }


    /* ========================================================
       COMPOSITION CALIBRATION

       SOFTWARE is more restrained.

       ENGINEER becomes the actual sculptural focal point.
       ======================================================== */

    const mainTracking = 11;
    const secondaryTracking = 17;

    const mainCap = Math.min(
        height * 0.165,

        width * 0.335 * 100
        / wordWidth(
            'ENGINEER',
            mainTracking,
        ),
    );

    if (mainCap < 28) return null;

    const secondaryCap =
        mainCap * 0.52;

    const lineGap =
        mainCap * 0.23;

    const centerX =
        width * 0.79;

    const centerY =
        height * 0.51;

    const totalHeight =
        secondaryCap
        + lineGap
        + mainCap;

    const topY =
        centerY - totalHeight / 2;

    const mainWidth =
        wordWidth(
            'ENGINEER',
            mainTracking,
        ) * mainCap / 100;

    const secondaryWidth =
        wordWidth(
            'SOFTWARE',
            secondaryTracking,
        ) * secondaryCap / 100;

    const leftX =
        centerX - mainWidth / 2;

    const rightX =
        centerX + mainWidth / 2;

    const secondaryLeft =
        centerX - secondaryWidth / 2;

    const secondaryRight =
        centerX + secondaryWidth / 2;


    /* ========================================================
       INDEPENDENT PRECISION-MACHINED INSERTS

       Each letter owns its own physical geometry.
       The cavities remain permanently attached to the slab.
       ======================================================== */

    type LetterInsert = {
        letter: string;
        line: number;
        index: number;

        capHeight: number;
        depth: number;

        pivot: [number, number];

body: THREE.BufferGeometry;
back: THREE.BufferGeometry;
bevel: THREE.BufferGeometry;
lip: THREE.BufferGeometry;
face: THREE.BufferGeometry;
    };

    const openings: THREE.Path[] = [];

    const floorSurfaces: Surface[] = [];
    const islandSurfaces: Surface[] = [];

    const rimVertices: number[] = [];
    const wallVertices: number[] = [];

    const shadowPositions: number[] = [];
    const shadowColors: number[] = [];

    const letters: LetterInsert[] = [];


    /* ========================================================
       LOCALIZED CAVITY OCCLUSION

       A narrow, graduated contact shadow around the
       machined cavity, rather than a decorative outline.
       ======================================================== */

    function appendCavityShadow(
        edge: THREE.Vector2[],
        outside: THREE.Vector2[],
    ) {
        if (edge.length !== outside.length) return;

        const z = 0.065 * UNIT;

        function vertex(
            point: THREE.Vector2,
            alpha: number,
        ) {
            shadowPositions.push(
                point.x * UNIT,
                point.y * UNIT,
                z,
            );

            shadowColors.push(
                1,
                1,
                1,
                alpha,
            );
        }

        for (let i = 0; i < edge.length; i++) {
            const j = (i + 1) % edge.length;

            vertex(edge[i], 1);
            vertex(edge[j], 1);
            vertex(outside[j], 0);

            vertex(edge[i], 1);
            vertex(outside[j], 0);
            vertex(outside[i], 0);
        }
    }


    /* ========================================================
       INDIVIDUAL LETTER MANUFACTURING
       ======================================================== */

    function machineLetter(
        letter: string,

        outline: THREE.Vector2[],

        counters: THREE.Vector2[][],

        capHeight: number,

        line: number,

        index: number,
    ) {
        const clearance =
            Math.min(3, capHeight * 0.024);

        const bevel =
            Math.min(3.3, capHeight * 0.023);

        const depth =
            Math.min(8.5, capHeight * 0.077);

        const rise =
            Math.min(4.2, capHeight * 0.035);

        const shadowExtent =
            Math.min(1.15, capHeight * 0.008);

        const shoulderZ = -depth * 0.28;
        const floorZ = -depth;


        /* ====================================================
           PERMANENT MACHINED CAVITY
           ==================================================== */

        const cavityTop =
            offsetContour(
                outline,
                clearance,
            );

        const cavityShoulder =
            offsetContour(
                outline,
                clearance * 0.49,
            );

        openings.push(
            closedContour(cavityTop, true),
        );

        appendWall(
            rimVertices,
            cavityTop,
            cavityShoulder,
            0,
            shoulderZ,
        );

        appendWall(
            wallVertices,
            cavityShoulder,
            cavityShoulder,
            shoulderZ,
            floorZ,
        );

        appendCavityShadow(
            cavityTop,

            offsetContour(
                outline,
                clearance + shadowExtent,
            ),
        );


        /* Interior metal islands and counters */

        const floorCounters: THREE.Vector2[][] = [];

        for (const counter of counters) {
            const islandTop =
                offsetContour(
                    counter,
                    -clearance,
                );

            const islandShoulder =
                offsetContour(
                    counter,
                    -clearance * 0.49,
                );

            islandSurfaces.push({
                shape: closedContour(islandTop),
                z: 0,
            });

            floorCounters.push(
                islandShoulder,
            );

            appendWall(
                rimVertices,
                islandTop,
                islandShoulder,
                0,
                shoulderZ,
            );

            appendWall(
                wallVertices,
                islandShoulder,
                islandShoulder,
                shoulderZ,
                floorZ,
            );

            appendCavityShadow(
                islandTop,

                offsetContour(
                    counter,
                    -clearance - shadowExtent,
                ),
            );
        }


        floorSurfaces.push({
            shape: letterShape(
                cavityShoulder,
                floorCounters,
            ),

            z: floorZ,
        });


        /* ====================================================
           INDEPENDENT TITANIUM COMPONENT

           Full-depth body, machined bevel and polished lip.
           ==================================================== */

        const bodyVertices: number[] = [];
        const bevelVertices: number[] = [];
        const lipVertices: number[] = [];

        const bodyTop = rise * 0.22;

        const broadBevelTop = rise * 0.87;

        const faceZ = rise;

        const broadBevel =
            offsetContour(
                outline,
                -bevel * 0.72,
            );

        const polishedLip =
            offsetContour(
                outline,
                -bevel,
            );


        appendWall(
            bodyVertices,
            outline,
            outline,
            floorZ + 0.12,
            bodyTop,
        );

        appendWall(
            bevelVertices,
            outline,
            broadBevel,
            bodyTop,
            broadBevelTop,
        );

        appendWall(
            lipVertices,
            broadBevel,
            polishedLip,
            broadBevelTop,
            faceZ,
        );


        const faceCounters: THREE.Vector2[][] = [];

        for (const counter of counters) {
            const innerBevel =
                offsetContour(
                    counter,
                    bevel * 0.72,
                );

            const innerLip =
                offsetContour(
                    counter,
                    bevel,
                );

            appendWall(
                bodyVertices,
                counter,
                counter,
                floorZ + 0.12,
                bodyTop,
            );

            appendWall(
                bevelVertices,
                counter,
                innerBevel,
                bodyTop,
                broadBevelTop,
            );

            appendWall(
                lipVertices,
                innerBevel,
                innerLip,
                broadBevelTop,
                faceZ,
            );

            faceCounters.push(innerLip);
        }


        /* ====================================================
           COMPLETE SOLID TITANIUM GEOMETRY
           ==================================================== */

        const body =
            wallGeometry(bodyVertices);

        const bevelGeometry =
            wallGeometry(bevelVertices);

        const lip =
            wallGeometry(lipVertices);

        const face =
            surfaceGeometry(
                [
                    {
                        shape: letterShape(
                            polishedLip,
                            faceCounters,
                        ),

                        z: faceZ,
                    },
                ],

                ox,
                oy,
            );


        /* Solid rear surface */

        const back =
            surfaceGeometry(
                [
                    {
                        shape: letterShape(
                            outline,
                            counters,
                        ),

                        z: floorZ + 0.12,
                    },
                ],

                ox,
                oy,
            );


        /* ====================================================
           INDIVIDUAL COMPONENT PIVOT
           ==================================================== */

        const pivot =
            new THREE.Box2()
                .setFromPoints(outline)
                .getCenter(
                    new THREE.Vector2(),
                );

        const px = pivot.x * UNIT;
        const py = pivot.y * UNIT;

        for (const meshGeometry of [
            body,
            back,
            bevelGeometry,
            lip,
            face,
        ]) {
            meshGeometry.translate(
                -px,
                -py,
                0,
            );
        }

        letters.push({
            letter,

            line,
            index,

            capHeight,
            depth,

            pivot: [px, py],

            body,
            back,

            bevel: bevelGeometry,

            lip,
            face,
        });
    }

    /* ========================================================
       ORIGINAL APPROVED TYPOGRAPHIC COMPOSITION

       Preserve glyph shapes, arrangement and letter spacing.
       ======================================================== */

    function machineWord(
        word: string,
        capHeight: number,
        tracking: number,
        y: number,
        line: number,
    ) {
        const scale = capHeight / 100;

        const lineWidth =
            wordWidth(word, tracking) * scale;

        let cursor =
            centerX - lineWidth / 2;

        Array.from(word).forEach(
            (letter, index) => {

                const glyph = GLYPHS[letter];

                const convert = (contour: string) =>
                    sampleContour(contour).map(
                        point =>
                            new THREE.Vector2(
                                cursor
                                    + point.x * scale
                                    - ox,

                                oy
                                    - y
                                    - point.y * scale,
                            ),
                    );

                const outline =
                    convert(glyph.outline);

                const counters =
                    (glyph.counters ?? [])
                        .map(convert);

                machineLetter(
                    letter,
                    outline,
                    counters,
                    capHeight,
                    line,
                    index,
                );

                cursor +=
                    (glyph.width + tracking)
                    * scale;
            },
        );
    }


    machineWord(
        'SOFTWARE',
        secondaryCap,
        secondaryTracking,
        topY,
        0,
    );

    machineWord(
        'ENGINEER',
        mainCap,
        mainTracking,
        topY + secondaryCap + lineGap,
        1,
    );

    /* ========================================================
       ARCHITECTURAL MACHINING DETAILS

       These are genuine recessed channels.

       No decorative plate or rectangular border.
       ======================================================== */

    function machineChannel(
        coordinates: [number, number][],
        halfWidth: number,
    ) {

        const points =
            coordinates.map(
                ([x, y]) =>
                    new THREE.Vector2(
                        x - ox,
                        oy - y,
                    ),
            );

        const outer =
            strokeContour(
                points,
                halfWidth,
            );

        const inner =
            offsetContour(
                outer,
                -halfWidth * 0.37,
            );

        const depth = Math.min(
            2.2,
            halfWidth * 1.5,
        );

        const shoulder =
            -depth * 0.35;

        openings.push(
            closedContour(
                outer,
                true,
            ),
        );

        appendWall(
            rimVertices,
            outer,
            inner,
            0,
            shoulder,
        );

        appendWall(
            wallVertices,
            inner,
            inner,
            shoulder,
            -depth,
        );

        floorSurfaces.push({
            shape: closedContour(inner),
            z: -depth,
        });
    }


    const grooveWidth = Math.min(
        1.75,
        mainCap * 0.016,
    );

    const upperMid =
        topY + secondaryCap / 2;


    /* Left engineered accent. */

    machineChannel(
        [
            [
                leftX + mainCap * 0.08,
                upperMid + mainCap * 0.14,
            ],

            [
                leftX + mainCap * 0.22,
                upperMid,
            ],

            [
                secondaryLeft - mainCap * 0.17,
                upperMid,
            ],
        ],

        grooveWidth,
    );


    /* Complementary right engineered accent. */

    machineChannel(
        [
            [
                secondaryRight + mainCap * 0.17,
                upperMid,
            ],

            [
                rightX - mainCap * 0.22,
                upperMid,
            ],

            [
                rightX - mainCap * 0.08,
                upperMid - mainCap * 0.14,
            ],
        ],

        grooveWidth,
    );


    /* Main precision-machined lower datum. */

    const lowerY =
        topY
        + totalHeight
        + mainCap * 0.38;

    machineChannel(
        [
            [
                leftX + mainCap * 0.09,
                lowerY + mainCap * 0.12,
            ],

            [
                leftX + mainCap * 0.22,
                lowerY,
            ],

            [
                rightX - mainCap * 0.20,
                lowerY,
            ],

            [
                rightX - mainCap * 0.08,
                lowerY - mainCap * 0.12,
            ],
        ],

        grooveWidth * 0.85,
    );


    /* Secondary fine tool-cut detail. */

    machineChannel(
        [
            [
                leftX + mainCap * 0.40,
                lowerY + mainCap * 0.13,
            ],

            [
                centerX + mainWidth * 0.17,
                lowerY + mainCap * 0.13,
            ],
        ],

        grooveWidth * 0.48,
    );


        /* ========================================================
       FINAL SHARED MESH GEOMETRIES
       ======================================================== */

    const contactShadow =
        new THREE.BufferGeometry();

    contactShadow.setAttribute(
        'position',

        new THREE.Float32BufferAttribute(
            shadowPositions,
            3,
        ),
    );

    contactShadow.setAttribute(
        'color',

        new THREE.Float32BufferAttribute(
            shadowColors,
            4,
        ),
    );


    return {
        openings,

        floor: surfaceGeometry(
            floorSurfaces,
            ox,
            oy,
        ),

        islands: surfaceGeometry(
            islandSurfaces,
            ox,
            oy,
        ),

        rim: wallGeometry(rimVertices),

        walls: wallGeometry(wallVertices),

        contactShadow,

        letters,
    };
}


export type CopperInsigniaGeometry =
    NonNullable<
        ReturnType<typeof buildCopperInsignia>
    >;


/* ============================================================
   GEOMETRY DISPOSAL
   ============================================================ */

export function disposeCopperInsignia(
    geometry: CopperInsigniaGeometry | null,
) {
    if (!geometry) return;

    geometry.floor.dispose();
    geometry.islands.dispose();
    geometry.rim.dispose();
    geometry.walls.dispose();
    geometry.contactShadow.dispose();

for (const letter of geometry.letters) {
    letter.body.dispose();
    letter.back.dispose();
    letter.bevel.dispose();
    letter.lip.dispose();
    letter.face.dispose();
}
}


/* ============================================================
   AETHER & ALLOY

   COMPLETE PHYSICAL CARRIER-TO-COPPER ASSEMBLY
   ============================================================ */

export function CopperInsigniaMeshes({
    geometry,

    copperFace,
    copperRim,
    copperWall,

    order,
    progress,

}: {
    geometry: CopperInsigniaGeometry;

    copperFace: THREE.MeshStandardMaterial;
    copperRim: THREE.MeshStandardMaterial;
    copperWall: THREE.MeshStandardMaterial;

    order: number;

    progress: MotionValue<number>;
}) {
    const {
        scene,
        size,
    } = useThree();

    const letterGroups = useRef<
        (THREE.Group | null)[]
    >([]);


    /* ========================================================
       SHARED PHYSICAL COORDINATE SYSTEM
       ======================================================== */

    const layout = useMemo(
        () =>
            createCarrierLayout(
                geometry,
                size.width,
                size.height,
            ),

        [
            geometry,
            size.width,
            size.height,
        ],
    );


    /* ========================================================
       APPROVED MACHINED MATERIALS
       ======================================================== */

    const materials = useMemo(() => {
        const floor =
            new THREE.MeshPhysicalMaterial({
                color: '#49352B',

                metalness: 0.94,
                roughness: 0.46,

                envMapIntensity: 0.62,

                side: THREE.DoubleSide,

                transparent: true,
            });

        const cavityWall =
            copperWall.clone();

        cavityWall.color
            .multiplyScalar(0.68);

        cavityWall.roughness = 0.43;

        cavityWall.envMapIntensity = 0.72;

        cavityWall.side = THREE.DoubleSide;


        const body =
            new THREE.MeshPhysicalMaterial({
                color: '#4B4C49',

                metalness: 1,
                roughness: 0.30,

                envMapIntensity: 0.90,

                side: THREE.DoubleSide,
            });


        const bevel =
            new THREE.MeshPhysicalMaterial({
                color: '#B8B9B5',

                metalness: 1,
                roughness: 0.19,

                envMapIntensity: 1.42,

                side: THREE.DoubleSide,
            });


        const lip =
            new THREE.MeshPhysicalMaterial({
                color: '#E5E0D7',

                metalness: 1,
                roughness: 0.12,

                envMapIntensity: 1.65,

                side: THREE.DoubleSide,
            });


        const face =
            new THREE.MeshPhysicalMaterial({
                color: '#646764',

                metalness: 0.98,
                roughness: 0.35,

                envMapIntensity: 1.08,

                normalMap:
                    copperFace.normalMap,

                roughnessMap:
                    copperFace.roughnessMap,

                normalScale:
                    new THREE.Vector2(
                        0.18,
                        0.18,
                    ),

                anisotropy: 0.48,

                anisotropyRotation:
                    Math.PI / 2,

                side: THREE.DoubleSide,
            });


        const contactShadow =
            new THREE.MeshBasicMaterial({
                color: '#352218',

                vertexColors: true,

                opacity: 0.27,

                transparent: true,

                depthWrite: false,

                side: THREE.DoubleSide,

                polygonOffset: true,

                polygonOffsetFactor: -1,

                polygonOffsetUnits: -1,
            });


        return {
            floor,
            cavityWall,

            body,
            bevel,
            lip,
            face,

            contactShadow,
        };
    }, [
        copperFace.normalMap,
        copperFace.roughnessMap,
        copperWall,
    ]);


    useEffect(() => {
        return () => {
            Object.values(materials).forEach(
                material => material.dispose(),
            );
        };
    }, [materials]);


    /* ========================================================
       ONE DETERMINISTIC SCROLL TIMELINE

       The physical letters are present on their
       carriers from the beginning.

       No opacity-based letter emergence.
       No duplicated letters.
       ======================================================== */

    useFrame(() => {
        const p = progress.get();

        geometry.letters.forEach(
            (letter, index) => {
                const group =
                    letterGroups.current[index];

                if (!group) return;

                const pose =
                    getTransportedLetterPose(
                        letter,
                        index,
                        layout,
                        p,
                    );

                group.visible =
                    pose.visible;

                group.position.copy(
                    pose.position,
                );

                group.quaternion.copy(
                    pose.quaternion,
                );
            },
        );


        /* Final studio-light reflection */

        const reflection =
            THREE.MathUtils.smoothstep(
                p,
                0.888,
                0.950,
            );

        const angle =
            THREE.MathUtils.lerp(
                0.65,
                -0.32,
                reflection,
            );

        const inserts = [
            materials.body,
            materials.bevel,
            materials.lip,
            materials.face,
        ];

        for (const material of inserts) {
            if (
                material.envMap
                !== scene.environment
            ) {
                material.envMap =
                    scene.environment;

                material.needsUpdate = true;
            }

            material.envMapRotation.set(
                0,
                angle,
                0.10,
            );
        }


        materials.bevel.envMapIntensity =
            1.42
            + Math.sin(
                Math.PI * reflection,
            ) * 0.30;

        materials.lip.envMapIntensity =
            1.65
            + Math.sin(
                Math.PI * reflection,
            ) * 0.35;
    });


    return (
        <>

            {/* ================================================
                PHYSICAL ROTATING INFORMATION CARRIERS
                ================================================ */}

            <InsigniaCarriers
                layout={layout}

                progress={progress}

                brushing={copperFace.normalMap}
            />


            {/* ================================================
                PERMANENT COPPER CAVITIES

                Preserve our original machining.
                ================================================ */}

            <group dispose={null}>

                <mesh
                    geometry={geometry.floor}

                    material={materials.floor}

                    renderOrder={order + 3}
                />

                <mesh
                    geometry={geometry.walls}

                    material={materials.cavityWall}

                    renderOrder={order + 4}
                />

                <mesh
                    geometry={geometry.rim}

                    material={copperRim}

                    renderOrder={order + 5}
                />

                <mesh
                    geometry={geometry.islands}

                    material={copperFace}

                    renderOrder={order + 6}
                />

                <mesh
                    geometry={geometry.contactShadow}

                    material={materials.contactShadow}

                    renderOrder={order + 7}
                />


                {/* ============================================
                    THE SAME SIXTEEN PHYSICAL OBJECTS

                    Mounted letters
                    -> Released letters
                    -> Travelling letters
                    -> Seated letters
                    ============================================ */}

                {geometry.letters.map(
                    (letter, index) => (
                        <group
                            key={
                                `${letter.line}-${letter.index}`
                            }

                            ref={node => {
                                letterGroups.current[index] =
                                    node;
                            }}

                            visible={false}
                        >
                            <mesh
                                geometry={letter.back}

                                material={materials.body}
                            />

                            <mesh
                                geometry={letter.body}

                                material={materials.body}
                            />

                            <mesh
                                geometry={letter.bevel}

                                material={materials.bevel}
                            />

                            <mesh
                                geometry={letter.lip}

                                material={materials.lip}
                            />

                            <mesh
                                geometry={letter.face}

                                material={materials.face}
                            />

                        </group>
                    ),
                )}

            </group>

        </>
    );
}