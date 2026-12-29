
'use client';

import {
    Component,
    useEffect,
    useLayoutEffect,
    useMemo,
    type ReactNode,
} from 'react';

import {
    Canvas,
    useThree,
} from '@react-three/fiber';

import { OrbitControls } from '@react-three/drei';

import * as THREE from 'three';

import {
    createOpticalCradle,
    type OpticalSeatPath,
} from './hero-optical-cradle';

/* ============================================================
   AETHER & ALLOY
   PERSONAL IDENTITY — PRECISION SPECTACLES
   ============================================================ */

type Props = {
    hanging?: boolean;
    interactive?: boolean;
};

type Point = [number, number, number];

const UNIT = 0.018;
const HEIGHT_RATIO = 1.1;

const LENS_CENTERS = [-86, 86];

const RIM_RADIUS = 1.08 * UNIT;

const RIM_DEPTH_RATIO = 1.55;

/* ============================================================
   APPROVED OPTICAL FRAME CONTOUR

   Long upper edge.
   Restrained corner curvature.
   Slightly tapered lower profile.
   Reduced vertical proportions.
   ============================================================ */

function createLensShape(centerX: number) {
    const shape = new THREE.Shape();

    const x = (value: number) =>
        (centerX + value) * UNIT;

    const y = (value: number) =>
        -value * UNIT * HEIGHT_RATIO;

    // Long upper edge with a restrained natural bow.

    shape.moveTo(x(-31), y(-56));

    shape.quadraticCurveTo(
        x(0), y(-60),
        x(31), y(-56),
    );

    // Upper-right rounded shoulder.

    shape.quadraticCurveTo(
        x(43), y(-55),
        x(51), y(-46),
    );

    shape.lineTo(x(60), y(-34));

    shape.quadraticCurveTo(
        x(67), y(-25),
        x(68), y(-13),
    );

    // Outer side.

    shape.quadraticCurveTo(
        x(68), y(0),
        x(65), y(14),
    );

    shape.quadraticCurveTo(
        x(64), y(25),
        x(54), y(34),
    );

    // Lower-right tapered shoulder.

    shape.lineTo(x(36), y(47));

    shape.quadraticCurveTo(
        x(25), y(54),
        x(13), y(54),
    );

    // Subtle curvature along the lower edge.

    shape.quadraticCurveTo(
        x(0), y(55.5),
        x(-13), y(54),
    );

    // Lower-left tapered shoulder.

    shape.quadraticCurveTo(
        x(-25), y(54),
        x(-36), y(47),
    );

    shape.lineTo(x(-54), y(34));

    shape.quadraticCurveTo(
        x(-64), y(25),
        x(-65), y(14),
    );

    shape.quadraticCurveTo(
        x(-68), y(0),
        x(-68), y(-13),
    );

    // Upper-left rounded shoulder.

    shape.quadraticCurveTo(
        x(-67), y(-25),
        x(-60), y(-34),
    );

    shape.lineTo(x(-51), y(-46));

    shape.quadraticCurveTo(
        x(-43), y(-55),
        x(-31), y(-56),
    );

    shape.closePath();

    return shape;
}

/* ============================================================
   EXACT PLANAR CURVE ADAPTER

   Preserves the approved quadratic contour rather
   than approximating it with an oval or circle.
   ============================================================ */

class OpticalContour extends THREE.Curve<THREE.Vector3> {
    constructor(
        private readonly path: THREE.Shape,
        private readonly depth = 0,
    ) {
        super();
    }

    getPoint(
        t: number,
        target = new THREE.Vector3(),
    ) {
        const point = this.path.getPointAt(t);

        return target.set(
            point.x,
            point.y,
            this.depth,
        );
    }
}

/* ============================================================
   PHYSICAL METAL TUBES
   ============================================================ */

function createTube(
    points: Point[],
    radius: number,
    segments = 64,
) {
    const vectors = points.map(
        (point) => new THREE.Vector3(...point),
    );

    const curve =
        vectors.length === 2
            ? new THREE.LineCurve3(
                vectors[0],
                vectors[1],
            )
            : new THREE.CatmullRomCurve3(
                vectors,
                false,
                'centripetal',
            );

    return new THREE.TubeGeometry(
        curve,
        segments,
        radius,
        16,
        false,
    );
}

/* ============================================================
   MATERIAL SYSTEM
   ============================================================ */

function createMaterials() {
    /* Dark polished optical-grade alloy */

const gunmetal = new THREE.MeshPhysicalMaterial({
    color: '#252326',

    metalness: 0.94,
    roughness: 0.23,

    envMapIntensity: 1.85,

    clearcoat: 0.48,
    clearcoatRoughness: 0.14,

    anisotropy: 0.25,
    anisotropyRotation: Math.PI / 2,
});

    /* Machined miniature hardware */

const hingeMetal = new THREE.MeshPhysicalMaterial({
    color: '#211F22',

    metalness: 0.96,
    roughness: 0.25,

    envMapIntensity: 1.75,

    clearcoat: 0.40,
    clearcoatRoughness: 0.16,
});

    /* Precision screw heads */

    const screwMetal = new THREE.MeshPhysicalMaterial({
        color: '#9A969A',

        metalness: 0.98,
        roughness: 0.24,

        envMapIntensity: 2.2,
    });

    /* Polished dark acetate temple ends */

    const templeTips = new THREE.MeshPhysicalMaterial({
        color: '#242025',

        metalness: 0.05,
        roughness: 0.30,

        clearcoat: 0.65,
        clearcoatRoughness: 0.18,

        envMapIntensity: 1.4,
    });

    /* Transparent optical silicone */

    const nosePads = new THREE.MeshPhysicalMaterial({
        color: '#F3EEE7',

        metalness: 0,
        roughness: 0.14,

        transparent: true,
        opacity: 0.32,

        depthWrite: false,

        ior: 1.43,

        reflectivity: 0.35,

        clearcoat: 0.65,
        clearcoatRoughness: 0.12,

        envMapIntensity: 0.65,
    });

    /* Nearly invisible clear optical lenses */

    const opticalGlass = new THREE.MeshPhysicalMaterial({
        color: '#F4F8F6',

        metalness: 0,
        roughness: 0.09,

        transparent: true,
        opacity: 0.035,

        depthWrite: false,

        side: THREE.FrontSide,

        ior: 1.46,
        reflectivity: 0.25,

        clearcoat: 0.45,
        clearcoatRoughness: 0.09,

        envMapIntensity: 0.7,
    });

    return {
        gunmetal,
        hingeMetal,
        screwMetal,
        templeTips,
        nosePads,
        opticalGlass,
    };
}

/* ============================================================
   COMPLETE SPECTACLES ASSEMBLY
   ============================================================ */

function createSpectacles(withCradle = false) {
    const group = new THREE.Group();

    const materials = createMaterials();

    function addMesh(
        geometry: THREE.BufferGeometry,
        material: THREE.Material,
        position: Point = [0, 0, 0],
        rotation: Point = [0, 0, 0],
    ) {
        const mesh = new THREE.Mesh(
            geometry,
            material,
        );

        mesh.position.set(...position);
        mesh.rotation.set(...rotation);

        group.add(mesh);

        return mesh;
    }

    function addTube(
        points: Point[],
        radius: number,
        material: THREE.Material,
        segments = 64,
    ) {
        return addMesh(
            createTube(
                points,
                radius,
                segments,
            ),
            material,
        );
    }

    /* ========================================================
       01 — TWO CONTINUOUS OCTAGONAL RIMS
       ======================================================== */

    LENS_CENTERS.forEach((centerX) => {
        const shape = createLensShape(centerX);

        const contour = new OpticalContour(shape);

const rim = new THREE.TubeGeometry(
    contour,
    320,
    RIM_RADIUS,
    24,
    true,
);

/*
 * The frame remains delicate from the front
 * while gaining physical depth from the side.
 */

const rimPositions =
    rim.getAttribute('position');

for (
    let index = 0;
    index < rimPositions.count;
    index++
) {
    rimPositions.setZ(
        index,
        rimPositions.getZ(index) *
        RIM_DEPTH_RATIO,
    );
}

rimPositions.needsUpdate = true;

rim.computeVertexNormals();
rim.computeBoundingBox();
rim.computeBoundingSphere();

addMesh(
    rim,
    materials.gunmetal,
);

        /* ====================================================
           02 — TRANSPARENT OPTICAL LENSES
           ==================================================== */

        const lensGeometry =
            new THREE.ExtrudeGeometry(
                shape,
                {
                    depth: 0.025,
                    bevelEnabled: true,
                    bevelSegments: 2,
                    steps: 1,
                    bevelSize: 0.006,
                    bevelThickness: 0.006,
                    curveSegments: 32,
                },
            );

        lensGeometry.translate(
            0,
            0,
            -0.035,
        );

        const lens = addMesh(
            lensGeometry,
            materials.opticalGlass,
        );

        lens.renderOrder = 5;
    });

    /* ========================================================
   03 — PRECISION NOSE BRIDGE
   ======================================================== */

const bridgeCurve =
    new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(
            -19.6 * UNIT,
            21 * UNIT * HEIGHT_RATIO,
            0,
        ),
        new THREE.Vector3(
            0,
            25.5 * UNIT * HEIGHT_RATIO,
            0.025,
        ),
        new THREE.Vector3(
            19.6 * UNIT,
            21 * UNIT * HEIGHT_RATIO,
            0,
        ),
    );

const bridgeGeometry =
    new THREE.TubeGeometry(
        bridgeCurve,
        72,
        1.12 * UNIT,
        24,
        false,
    );

const bridgePositions =
    bridgeGeometry.getAttribute('position');

for (
    let index = 0;
    index < bridgePositions.count;
    index++
) {
    bridgePositions.setZ(
        index,
        bridgePositions.getZ(index) * 1.35,
    );
}

bridgePositions.needsUpdate = true;
bridgeGeometry.computeVertexNormals();

addMesh(
    bridgeGeometry,
    materials.gunmetal,
);

/* ========================================================
   04 — DELICATE METALLIC PAD SUPPORTS
   ======================================================== */

[-1, 1].forEach((side) => {
    addTube(
        [
            [
                side * 18.7 * UNIT,
                4.5 * UNIT,
                -0.015,
            ],
            [
                side * 15.5 * UNIT,
                5.5 * UNIT,
                -0.065,
            ],
            [
                side * 11.8 * UNIT,
                2.5 * UNIT,
                -0.115,
            ],
            [
                side * 10.5 * UNIT,
                -3 * UNIT,
                -0.165,
            ],
            [
                side * 10.2 * UNIT,
                -5 * UNIT,
                -0.19,
            ],
        ],
        0.0105,
        materials.hingeMetal,
        56,
    );

    /* ====================================================
       05 — TRANSLUCENT SILICONE NOSE PADS
       ==================================================== */

    const pad = addMesh(
        new THREE.SphereGeometry(
            1,
            40,
            32,
        ),
        materials.nosePads,
        [
            side * 10.2 * UNIT,
            -8 * UNIT * HEIGHT_RATIO,
            -0.19,
        ],
        [
            -0.08,
            side * 0.30,
            side * -0.24,
        ],
    );

    pad.scale.set(
        0.061,
        0.145,
        0.036,
    );

    pad.renderOrder = 6;

/* ====================================================
   PRECISION NOSE PAD MOUNTING HARDWARE
   ==================================================== */

const mountX =
    side * 10.2 * UNIT;

const mountY =
    -6.5 * UNIT;

const mountZ = -0.155;

/*
 * Small elongated metal mounting bracket.
 * Visible through the transparent silicone pad.
 */

const mount = addMesh(
    new THREE.CapsuleGeometry(
        0.027,
        0.046,
        8,
        24,
    ),
    materials.hingeMetal,
    [
        mountX,
        mountY,
        mountZ,
    ],
    [
        0,
        side * 0.18,
        side * -0.24,
    ],
);

mount.scale.set(
    1,
    1,
    0.48,
);

/* Circular mounting collar */

addMesh(
    new THREE.CylinderGeometry(
        0.023,
        0.023,
        0.016,
        32,
    ),
    materials.gunmetal,
    [
        mountX,
        mountY,
        mountZ + 0.016,
    ],
    [
        Math.PI / 2,
        0,
        0,
    ],
);

/* Visible miniature silver screw head */

addMesh(
    new THREE.CylinderGeometry(
        0.013,
        0.013,
        0.008,
        32,
    ),
    materials.screwMetal,
    [
        mountX,
        mountY,
        mountZ + 0.027,
    ],
    [
        Math.PI / 2,
        0,
        0,
    ],
);

/* Fine screw-head slot */

addMesh(
    new THREE.BoxGeometry(
        0.017,
        0.003,
        0.002,
    ),
    materials.hingeMetal,
    [
        mountX,
        mountY,
        mountZ + 0.032,
    ],
    [
        0,
        0,
        side * 0.25,
    ],
);

/* Physical connection to the curved support arm */

addTube(
    [
        [
            mountX,
            -5 * UNIT,
            -0.19,
        ],
        [
            mountX,
            -5.8 * UNIT,
            -0.172,
        ],
        [
            mountX,
            mountY,
            mountZ,
        ],
    ],
    0.012,
    materials.hingeMetal,
    24,
);
});

    /* ========================================================
   06 — PRECISION HINGE ASSEMBLIES
   ======================================================== */

[-1, 1].forEach((side) => {
    const hingeY =
        18.5 * UNIT * HEIGHT_RATIO;

    const hingeX =
        side * 154 * UNIT;

    /* Frame-to-hinge connector */

    addTube(
        [
            [
                side * 151.5 * UNIT,
                hingeY,
                0,
            ],
            [
                side * 154 * UNIT,
                hingeY,
                -0.025,
            ],
            [
                side * 156 * UNIT,
                hingeY,
                -0.075,
            ],
        ],
        0.019,
        materials.gunmetal,
        40,
    );

    /* Miniature cylindrical hinge barrel */

    addMesh(
        new THREE.CylinderGeometry(
            0.039,
            0.039,
            0.085,
            32,
        ),
        materials.hingeMetal,
        [
            hingeX + side * 0.035,
            hingeY,
            -0.085,
        ],
    );

    /* Upper and lower hinge knuckles */

    [-1, 1].forEach((vertical) => {
        addMesh(
            new THREE.CylinderGeometry(
                0.041,
                0.041,
                0.023,
                32,
            ),
            materials.gunmetal,
            [
                hingeX + side * 0.035,
                hingeY + vertical * 0.035,
                -0.085,
            ],
        );
    });

    /* Precision screw head */

    addMesh(
        new THREE.CylinderGeometry(
            0.022,
            0.022,
            0.009,
            32,
        ),
        materials.screwMetal,
        [
            hingeX + side * 0.035,
            hingeY + 0.050,
            -0.085,
        ],
    );

    /* Recessed screw slot */

    addMesh(
        new THREE.BoxGeometry(
            0.027,
            0.004,
            0.006,
        ),
        materials.templeTips,
        [
            hingeX + side * 0.035,
            hingeY + 0.055,
            -0.085,
        ],
    );
});


/* ========================================================
   07 — PRECISION FOLDED TEMPLE ASSEMBLY

   Straight metallic shafts.
   Localised anatomical bends.
   Rounded acetate sleeves.
   Independent folding depths.
   ======================================================== */

const templePoint = (
    x: number,
    y: number,
    z: number,
): THREE.Vector3 =>
    new THREE.Vector3(
        x * UNIT,
        y * UNIT * HEIGHT_RATIO,
        z,
    );

/* ========================================================
   TEMPLE PATH CONSTRUCTION

   Explicit line and quadratic segments prevent
   unintended curvature along the straight shafts.
   ======================================================== */

function createTemplePath(
    side: number,
    depth: number,
) {
    const path =
        new THREE.CurvePath<THREE.Vector3>();

    const upper = side === -1;

    const shaftY = upper ? 19 : 16;

    const endY = upper ? 17 : 13;

    const hinge = templePoint(
        side * 156,
        18.5,
        -0.10,
    );

    const fold = templePoint(
        side * 147,
        shaftY,
        depth,
    );

const shaftEnd = templePoint(
    side * -66,
    endY,
    depth,
);

    /* Controlled folding bend at the hinge */

    path.add(
        new THREE.QuadraticBezierCurve3(
            hinge,

            templePoint(
                side * 157,
                18.5,
                depth,
            ),

            fold,
        ),
    );

    /* Long, genuinely straight metal shaft */

    path.add(
        new THREE.LineCurve3(
            fold,
            shaftEnd,
        ),
    );

    return {
        path,
        shaftEnd,
        endY,
    };
}

/* ========================================================
   ANATOMICALLY SHAPED TEMPLE TIPS
   ======================================================== */
function createTempleTip(
    side: number,
    depth: number,
    endY: number,
) {
    const path =
        new THREE.CurvePath<THREE.Vector3>();

    const upper = side === -1;

    const shaftY = upper ? 19 : 16;

    /*
     * Match the metallic shaft's exact centreline
     * throughout the overlapping entry region.
     */

    const entryY = (distance: number) =>
        THREE.MathUtils.lerp(
            shaftY,
            endY,
            (147 + distance) / (147 + 66),
        );

    const start = templePoint(
        side * -58,
        entryY(58),
        depth,
    );

    const junction = templePoint(
        side * -66,
        endY,
        depth,
    );

    const shoulder = templePoint(
        side * -83,
        endY - 3,
        depth - 0.008,
    );

    const bend = templePoint(
        side * -116,
        endY - 25,
        depth - 0.022,
    );

    const end = templePoint(
        side * -160,
        endY - 68,
        depth - 0.045,
    );

    /* Precisely aligned straight overlap */

    path.add(
        new THREE.LineCurve3(
            start,
            junction,
        ),
    );

    /* Smooth departure from the metallic shaft */

    path.add(
        new THREE.CubicBezierCurve3(
            junction,

            templePoint(
                side * -72,
                entryY(72),
                depth,
            ),

            templePoint(
                side * -78,
                endY - 1.5,
                depth - 0.004,
            ),

            shoulder,
        ),
    );

    /* Preserve the approved ear bend */

    path.add(
        new THREE.QuadraticBezierCurve3(
            shoulder,

            templePoint(
                side * -98,
                endY - 9,
                depth - 0.014,
            ),

            bend,
        ),
    );

    /* Preserve the approved terminal section */

    path.add(
        new THREE.QuadraticBezierCurve3(
            bend,

            templePoint(
                side * -139,
                endY - 47,
                depth - 0.033,
            ),

            end,
        ),
    );

    return path;
}

/* ========================================================
   PHYSICAL TEMPLE TIP CROSS-SECTION

   Slightly flattened acetate rather than
   circular wire or sharply pointed hooks.
   ======================================================== */

function createAcetateGeometry(
    path: THREE.CurvePath<THREE.Vector3>,
) {
    const segments = 160;
    const radialSegments = 32;

    const geometry =
        new THREE.TubeGeometry(
            path,
            segments,
            0.035,
            radialSegments,
            false,
        );

    const positions =
        geometry.getAttribute('position');

    for (
        let segment = 0;
        segment <= segments;
        segment++
    ) {
        const t = segment / segments;

        const center =
            path.getPointAt(t);

        const normal =
            geometry.normals[segment];

        const binormal =
            geometry.binormals[segment];

        /*
         * Gradual transition from the thin
         * metallic shaft into the acetate.
         */

        const entry =
            THREE.MathUtils.smoothstep(
                t,
                0,
                0.24,
            );

        /*
         * Progressive widening towards
         * the terminal end.
         */

        const terminalExpansion =
            THREE.MathUtils.smoothstep(
                t,
                0.48,
                0.91,
            );

        /*
         * Short elliptical terminal cap.
         *
         * Preserve the thicker body until
         * very close to the endpoint.
         */

        const capProgress =
            THREE.MathUtils.clamp(
                (t - 0.965) / 0.035,
                0,
                1,
            );

        const cap =
            Math.sqrt(
                Math.max(
                    0,
                    1 - capProgress * capProgress,
                ),
            );

        const baseRadius =
            THREE.MathUtils.lerp(
                0.0205,
                0.041,
                entry,
            );

        const radius =
            (
                baseRadius +
                terminalExpansion * 0.028
            ) * cap;

        /*
         * Flattened optical acetate profile.
         * Wider terminal face, restrained depth.
         */

        const widthRatio =
            1 + terminalExpansion * 0.32;

        const depthRatio =
    THREE.MathUtils.lerp(
        1,
        0.78,
        entry,
    ) - terminalExpansion * 0.23;

        const tangent =
            path.getTangentAt(t);

        const widthAxis =
            new THREE.Vector3(
                -tangent.y,
                tangent.x,
                0,
            ).normalize();

        const depthAxis =
            new THREE.Vector3()
                .crossVectors(
                    tangent,
                    widthAxis,
                )
                .normalize();

        for (
            let radial = 0;
            radial <= radialSegments;
            radial++
        ) {
            const index =
                segment *
                (radialSegments + 1) +
                radial;

            const angle =
                radial /
                radialSegments *
                Math.PI * 2;

            /*
             * Preserve the TubeGeometry
             * cross-section winding.
             */

            const reference =
                normal.clone()
                    .multiplyScalar(
                        -Math.cos(angle),
                    )
                    .addScaledVector(
                        binormal,
                        Math.sin(angle),
                    );

            const a =
                reference.dot(widthAxis) *
                radius *
                widthRatio;

            const b =
                reference.dot(depthAxis) *
                radius *
                depthRatio;

            positions.setXYZ(
                index,

                center.x +
                widthAxis.x * a +
                depthAxis.x * b,

                center.y +
                widthAxis.y * a +
                depthAxis.y * b,

                center.z +
                widthAxis.z * a +
                depthAxis.z * b,
            );
        }
    }

    positions.needsUpdate = true;

    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();

    return geometry;
}

/* ============================================================
   ARTICULATED TEMPLE ASSEMBLIES

   Preserve the approved physical geometry.

   Each temple now rotates around its own
   miniature optical hinge.
   ============================================================ */

const temples: {
    side: number;
    pivot: THREE.Group;
}[] = [];

[-1, 1].forEach((side) => {

    const depth =
        side === -1
            ? -0.29
            : -0.43;

    const {
        path,
        endY,
    } = createTemplePath(
        side,
        depth,
    );

    const hingePosition = templePoint(
        side * 156,
        18.5,
        -0.10,
    );

    /* Original metallic shaft */

    const shaft = addMesh(
        new THREE.TubeGeometry(
            path,
            128,
            0.020,
            20,
            false,
        ),

        materials.gunmetal,
    );

    /* Original anatomically shaped acetate tip */

    const tipPath = createTempleTip(
        side,
        depth,
        endY,
    );

    const tip = addMesh(
        createAcetateGeometry(tipPath),

        materials.templeTips,
    );

    /* Independent mechanical hinge */

    const pivot = new THREE.Group();

    pivot.position.copy(
        hingePosition,
    );

    shaft.position.sub(
        hingePosition,
    );

    tip.position.sub(
        hingePosition,
    );

    pivot.add(
        shaft,
        tip,
    );

    group.add(pivot);

    temples.push({
        side,
        pivot,
    });
});


/* ============================================================
   CENTER THE APPROVED CLOSED OBJECT
   ============================================================ */

group.updateMatrixWorld(true);

const bounds =
    new THREE.Box3().setFromObject(group);

const center =
    bounds.getCenter(
        new THREE.Vector3(),
    );

group.children.forEach((child) => {

    child.position.sub(center);

});

/* ============================================================
   PHYSICAL SUSPENSION POINT

   Position the signature tail between
   the folded temple and optical frame,
   rather than directly through the hinge.
   ============================================================ */

const hook = templePoint(

    -134,

    18.5,

    -0.16,

).sub(center);


/* ============================================================
   DERIVE THE CRADLE FROM THE APPROVED MODEL

   Both optical contours and both open
   temple paths come directly from
   the original spectacle geometry.
   ============================================================ */

let cradle:
    ReturnType<typeof createOpticalCradle>
    | null = null;

if (withCradle) {

    const seatPaths: OpticalSeatPath[] = [];

    /* Exact approved optical rim contours */

    LENS_CENTERS.forEach(centerX => {

        const contour =
            new OpticalContour(
                createLensShape(centerX),
            );

        const points =
            contour.getPoints(160).map(

                point =>
                    point.sub(center),

            );

        seatPaths.push({

            points,

            kind: 'rim',

            closed: true,

        });

    });


    /* Exact nose bridge */

    seatPaths.push({

        points:

            bridgeCurve.getPoints(48).map(

                point =>
                    point.sub(center),

            ),

        kind: 'bridge',

    });


    /* Exact fully open temple paths */

    [-1, 1].forEach(side => {

        const depth =

            side === -1

                ? -0.29

                : -0.43;

        const {
            path,
            endY,
        } = createTemplePath(

            side,

            depth,

        );

        const tip =
            createTempleTip(

                side,

                depth,

                endY,

            );

        const completePath =
            new THREE.CurvePath<THREE.Vector3>();

        path.curves.forEach(curve => {

            completePath.add(curve);

        });

        /*
         * The first acetate segment overlaps
         * the end of the metallic shaft.
         */

        tip.curves.slice(1).forEach(curve => {

            completePath.add(curve);

        });

        const hingePosition =
            templePoint(

                side * 156,

                18.5,

                -0.10,

            );

        const openingAngle =
            -side * Math.PI / 2;

        const hingeAxis =
            new THREE.Vector3(
                0, 1, 0,
            );

        const points =
            completePath.getSpacedPoints(160).map(

                point => point

                    .sub(hingePosition)

                    .applyAxisAngle(

                        hingeAxis,

                        openingAngle,

                    )

                    .add(hingePosition)

                    .sub(center),

            );

        seatPaths.push({

            points,

            kind: 'temple',

        });

    });

    cradle =
        createOpticalCradle(
            seatPaths,
        );

}


return {

    group,

    materials,

    temples,

    hook,

    cradle,

};

}


/* ============================================================
   REUSABLE PHYSICAL SPECTACLES

   The spectacles and optical cradle
   are independent physical objects
   within the same cinematic scene.
   ============================================================ */

type ArtifactPose = {

    position: THREE.Vector3;

    quaternion: THREE.Quaternion;

    scale: number;

    visible: boolean;

};


type AlloySpectaclesProps = {

    foldProgress?: number;

    anchorProgress?: number;

    clippingPlane?: THREE.Plane | null;

    spectaclesPose?: ArtifactPose;

    cradlePose?: ArtifactPose;

};


export function AlloySpectacles({

    foldProgress = 1,

    anchorProgress = 0,

    clippingPlane = null,

    spectaclesPose,

    cradlePose,

}: AlloySpectaclesProps) {

    const {
        gl,
        invalidate,
    } = useThree();

    const hasCradle =
        Boolean(cradlePose);

    const {

        group,

        materials,

        temples,

        hook,

        cradle,

    } = useMemo(

        () => createSpectacles(
            hasCradle,
        ),

        [hasCradle],

    );

    const allMaterials =
        useMemo(

            () => [

                ...Object.values(materials),

                ...(cradle?.materials ?? []),

            ],

            [
                materials,
                cradle,
            ],

        );


    /* Enable physical clipping */

    useLayoutEffect(() => {

        const previous =
            gl.localClippingEnabled;

        gl.localClippingEnabled = true;

        return () => {

            gl.localClippingEnabled =
                previous;

        };

    }, [gl]);


    /* Independent mechanical folding */

    useLayoutEffect(() => {

        temples.forEach(({
            side,
            pivot,
        }) => {

            const folded =

                side === -1

                    ? THREE.MathUtils.smoothstep(

                        foldProgress,

                        0,

                        0.72,

                    )

                    : THREE.MathUtils.smoothstep(

                        foldProgress,

                        0.28,

                        1,

                    );

            pivot.rotation.y =

                -side

                * Math.PI / 2

                * (1 - folded);

        });

        invalidate();

    }, [

        foldProgress,

        temples,

        invalidate,

    ]);


    /* First metallic layer occlusion */

    useLayoutEffect(() => {

        allMaterials.forEach(material => {

            const wasClipped =
                Boolean(
                    material.clippingPlanes?.length,
                );

            material.clippingPlanes =

                clippingPlane

                    ? [clippingPlane]

                    : null;

            if (

                wasClipped

                !==

                Boolean(clippingPlane)

            ) {

                material.needsUpdate = true;

            }

        });

        invalidate();

    }, [

        clippingPlane,

        allMaterials,

        invalidate,

    ]);


    /* Resource cleanup */

    useEffect(() => {

        return () => {

            group.traverse(object => {

                if (
                    object instanceof THREE.Mesh
                ) {

                    object.geometry.dispose();

                }

            });

            cradle?.group.traverse(object => {

                if (
                    object instanceof THREE.Mesh
                ) {

                    object.geometry.dispose();

                }

            });

            allMaterials.forEach(material => {

                material.dispose();

            });

            cradle?.shadowTexture.dispose();

        };

    }, [

        group,

        cradle,

        allMaterials,

    ]);


    /* Transition from centre anchor to hanger */

    const anchor =
        hook.clone().multiplyScalar(

            -THREE.MathUtils.clamp(

                anchorProgress,

                0,

                1,

            ),

        );

    return (

        <>

            {/* Fixed optical cradle */}

            {cradle && cradlePose && (

                <group

                    position={
                        cradlePose.position
                    }

                    quaternion={
                        cradlePose.quaternion
                    }

                    scale={
                        cradlePose.scale
                    }

                    visible={
                        cradlePose.visible
                    }

                >

                    <primitive

                        object={cradle.group}

                        dispose={null}

                    />

                </group>

            )}


            {/* Independently travelling spectacles */}

            <group

                position={
                    spectaclesPose?.position
                }

                quaternion={
                    spectaclesPose?.quaternion
                }

                scale={
                    spectaclesPose?.scale ?? 1
                }

                visible={
                    spectaclesPose?.visible ?? true
                }

            >

                <group position={anchor}>

                    <primitive

                        object={group}

                        dispose={null}

                    />

                </group>

            </group>

        </>

    );

}

/* ============================================================
   TOOLKIT-INSPIRED STUDIO ENVIRONMENT

   No external HDRI downloads.
   Procedural warm and cool reflection strips.
   ============================================================ */

function SpectacleEnvironment() {
    const { scene, invalidate } = useThree();

    useEffect(() => {
        const canvas =
            document.createElement('canvas');

        canvas.width = 1024;
        canvas.height = 512;

        const ctx = canvas.getContext('2d');

        if (!ctx) return;

        const background =
            ctx.createLinearGradient(
                0, 0, 1024, 512,
            );

        background.addColorStop(0, '#1A1514');
        background.addColorStop(0.3, '#49342B');
        background.addColorStop(0.65, '#332B2B');
        background.addColorStop(1, '#151313');

        ctx.fillStyle = background;
        ctx.fillRect(0, 0, 1024, 512);

        function strip(
            x: number,
            width: number,
            color: string,
        ) {
            const gradient =
                ctx!.createLinearGradient(
                    x - width,
                    0,
                    x + width,
                    0,
                );

            gradient.addColorStop(
                0,
                'transparent',
            );

            gradient.addColorStop(
                0.36,
                color,
            );

            gradient.addColorStop(
                0.64,
                color,
            );

            gradient.addColorStop(
                1,
                'transparent',
            );

            ctx!.fillStyle = gradient;

            ctx!.fillRect(
                x - width,
                0,
                width * 2,
                512,
            );
        }

// Broad champagne softbox.
strip(105, 105, '#FFF3E3');

// Narrow secondary warm reflection.
strip(285, 28, '#E4C4AA');

// Restrained copper bounce.
strip(425, 45, '#C89A80');

// Crisp optical-frame highlight.
strip(605, 42, '#FFFFFF');

// Broad cool titanium reflection.
strip(815, 110, '#DCE4EF');

// Secondary edge highlight.
strip(970, 18, '#F4EAE1');

        const texture =
            new THREE.CanvasTexture(canvas);

        texture.mapping =
            THREE.EquirectangularReflectionMapping;

        texture.colorSpace =
            THREE.SRGBColorSpace;

        const previous = scene.environment;

        scene.environment = texture;

        invalidate();

        return () => {
            scene.environment = previous;
            texture.dispose();
        };
    }, [scene, invalidate]);

    return null;
}

/* ============================================================
   SCENE
   ============================================================ */

function SpectacleScene({
    hanging = false,
    interactive = false,
}: Props) {
    const { group, materials } = useMemo(
        () => createSpectacles(),
        [],
    );

    useEffect(() => {
        return () => {
            group.traverse((object) => {
                if (object instanceof THREE.Mesh) {
                    object.geometry.dispose();
                }
            });

            Object.values(materials).forEach(
                (material) => material.dispose(),
            );
        };
    }, [group, materials]);

    return (
        <>
            <SpectacleEnvironment />

            <ambientLight intensity={0.65} />

            <directionalLight
                position={[4, 5, 5]}
                intensity={3.2}
                color="#FFF1DC"
            />

            <directionalLight
                position={[-5, 2, 4]}
                intensity={2.4}
                color="#D1D7E2"
            />

            <pointLight
                position={[2, -3, 4]}
                intensity={7}
                color="#D99A76"
            />

            <group
                rotation={
                    hanging
                        ? [0.10, -0.16, -1.12]
                        : [0, 0, 0]
                }
            >
                <primitive
                    object={group}
                    dispose={null}
                />
            </group>

            {interactive && (
                <OrbitControls
                    enablePan={false}
                    enableZoom
                    enableRotate
                    enableDamping={false}
                    minZoom={0.65}
                    maxZoom={2.5}
                />
            )}
        </>
    );
}

/* ============================================================
   ORIGINAL IMAGE FALLBACK
   ============================================================ */

function SpectacleFallback() {
    return (
        <div
            className="
                relative flex h-full w-full
                items-center justify-center
            "
        >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src="/images/naily-signature-glasses-v2.png"
                alt="Naily's spectacles"
                className="h-full w-full object-contain"
            />
        </div>
    );
}

class SpectacleBoundary extends Component<
    { children: ReactNode },
    { failed: boolean }
> {
    state = {
        failed: false,
    };

    static getDerivedStateFromError() {
        return {
            failed: true,
        };
    }

    render() {
        if (this.state.failed) {
            return <SpectacleFallback />;
        }

        return this.props.children;
    }
}

/* ============================================================
   EXPORTED COMPONENT
   ============================================================ */

export default function HeroAlloySpectacles({
    hanging = false,
    interactive = false,
}: Props) {
    return (
        <div className="relative h-full w-full">
            <SpectacleBoundary>
                <Canvas
                    orthographic
                    frameloop="demand"
                    dpr={[1, 2]}
                    camera={{
                        position: [0, 0, 12],
                        zoom: hanging ? 65 : 95,
                        near: 0.1,
                        far: 50,
                    }}
                    gl={{
                        alpha: true,
                        antialias: true,
                        powerPreference:
                            'high-performance',
                    }}
                    fallback={<SpectacleFallback />}
                >
                    <SpectacleScene
                        hanging={hanging}
                        interactive={interactive}
                    />
                </Canvas>
            </SpectacleBoundary>
        </div>
    );
}
