import * as THREE from 'three';


/* ============================================================
   AETHER & ALLOY

   PRECISION OPTICAL CRADLE

   Manufactured around the actual open
   spectacle geometry.

   No generic rectangular enclosure.
   No modification of the optical frame.
   ============================================================ */

export const OPTICAL_DOCK_ROTATION: [
    number,
    number,
    number,
] = [
    0.58,
    -0.22,
    -0.08,
];


export type OpticalSeatPath = {

    points: THREE.Vector3[];

    kind:
        | 'rim'
        | 'temple'
        | 'bridge';

    closed?: boolean;

};


/* ============================================================
   MATERIAL SYSTEM
   ============================================================ */

function createMaterials() {

    const titanium =
        new THREE.MeshPhysicalMaterial({

            color: '#A9AAAD',

            metalness: 0.97,

            roughness: 0.31,

            anisotropy: 0.42,

            envMapIntensity: 1.65,

            clearcoat: 0.22,

            clearcoatRoughness: 0.26,

            side: THREE.DoubleSide,

        });

    const polishedEdge =
        new THREE.MeshPhysicalMaterial({

            color: '#D5D3D0',

            metalness: 0.98,

            roughness: 0.19,

            envMapIntensity: 1.85,

            side: THREE.DoubleSide,

        });

    const protectiveSeat =
        new THREE.MeshPhysicalMaterial({

            color: '#424144',

            metalness: 0.26,

            roughness: 0.54,

            envMapIntensity: 0.7,

            side: THREE.DoubleSide,

        });

    return [
        titanium,
        polishedEdge,
        protectiveSeat,
    ];

}


/* ============================================================
   SOFT CONTACT SHADOW TEXTURE

   Procedural ambient occlusion beneath
   the physical mounting feet.
   ============================================================ */

function createShadowTexture() {

    const size = 64;

    const data =
        new Uint8Array(size * size * 4);

    for (let y = 0; y < size; y++) {

        for (let x = 0; x < size; x++) {

            const dx =
                x / (size - 1) * 2 - 1;

            const dy =
                y / (size - 1) * 2 - 1;

            const radius =
                Math.hypot(dx, dy);

            const falloff =

                Math.exp(-radius * radius * 4.5)

                * (
                    1 - THREE.MathUtils.smoothstep(
                        radius,
                        0.55,
                        1,
                    )
                );

            const index =
                (y * size + x) * 4;

            data[index] = 24;

            data[index + 1] = 21;

            data[index + 2] = 22;

            data[index + 3] =
                Math.round(
                    falloff * 150,
                );

        }

    }

    const texture =
        new THREE.DataTexture(

            data,

            size,

            size,

            THREE.RGBAFormat,

        );

    texture.minFilter =
        THREE.LinearFilter;

    texture.magFilter =
        THREE.LinearFilter;

    texture.needsUpdate = true;

    return texture;

}


/* ============================================================
   CNC-MACHINED CHANNEL PROFILE

   Raised polished shoulders.
   Chamfered interior walls.
   Recessed protective seating floor.
   Solid supporting material underneath.
   ============================================================ */

function getChannelProfile(

    kind: OpticalSeatPath['kind'],

    t: number,

) {

    const terminal =
        THREE.MathUtils.smoothstep(
            t,
            0.58,
            1,
        );

    const halfWidth =

        kind === 'temple'

            ? THREE.MathUtils.lerp(
                0.105,
                0.168,
                terminal,
            )

            : kind === 'bridge'

                ? 0.095

                : 0.110;

    const seatDepth =

        kind === 'temple'

            ? THREE.MathUtils.lerp(
                0.029,
                0.065,
                terminal,
            )

            : 0.030;

    const bottom =
        -0.145;

    const lip =
        0.012;

    return [

        [-halfWidth, bottom],

        [-halfWidth, -0.045],

        [-halfWidth * 0.82, lip],

        [-halfWidth * 0.48, lip],

        [-halfWidth * 0.34, -seatDepth],

        [halfWidth * 0.34, -seatDepth],

        [halfWidth * 0.48, lip],

        [halfWidth * 0.82, lip],

        [halfWidth, -0.045],

        [halfWidth, bottom],

    ];

}


/* ============================================================
   SWEEP THE MACHINED PROFILE ALONG
   THE EXACT OPTICAL CENTRELINE
   ============================================================ */

function createChannelGeometry(

    source: OpticalSeatPath,

) {

    const closed =
        Boolean(source.closed);

    const points =
        source.points.map(
            point => point.clone(),
        );

    if (

        closed

        &&

        points[0].distanceTo(
            points[points.length - 1],
        ) < 0.0001

    ) {

        points.pop();

    }

    const count =
        points.length;

    const rings: THREE.Vector3[][] = [];

    for (let i = 0; i < count; i++) {

        const previous =

            points[
                closed

                    ? (i - 1 + count) % count

                    : Math.max(0, i - 1)
            ];

        const next =

            points[
                closed

                    ? (i + 1) % count

                    : Math.min(count - 1, i + 1)
            ];

        const tangent =
            next.clone().sub(previous);

        tangent.z = 0;

        if (tangent.lengthSq() < 0.000001) {

            tangent.set(1, 0, 0);

        }

        tangent.normalize();

        const normal =
            new THREE.Vector3(

                -tangent.y,

                tangent.x,

                0,

            );

        const profile =
            getChannelProfile(

                source.kind,

                i / Math.max(1, count - 1),

            );

        rings.push(

            profile.map(([offset, depth]) =>

                points[i].clone()

                    .addScaledVector(
                        normal,
                        offset,
                    )

                    .add(
                        new THREE.Vector3(
                            0,
                            0,
                            depth,
                        ),
                    ),

            ),

        );

    }


    /* Preserve distinct machined faces */

    const positions: number[] = [];

    const indices: number[] = [];

    const geometry =
        new THREE.BufferGeometry();

    const profileCount =
        rings[0].length;

    const segments =
        closed ? count : count - 1;

    for (
        let face = 0;
        face < profileCount;
        face++
    ) {

        const nextFace =
            (face + 1) % profileCount;

        const vertexStart =
            positions.length / 3;

        const indexStart =
            indices.length;

        for (let i = 0; i < count; i++) {

            const a =
                rings[i][face];

            const b =
                rings[i][nextFace];

            positions.push(
                a.x, a.y, a.z,
                b.x, b.y, b.z,
            );

        }

        for (
            let i = 0;
            i < segments;
            i++
        ) {

            const next =
                (i + 1) % count;

            const a =
                vertexStart + i * 2;

            const b =
                vertexStart + next * 2;

            indices.push(

                a,
                b,
                b + 1,

                a,
                b + 1,
                a + 1,

            );

        }

        const materialIndex =

            face >= 3 && face <= 5

                ? 2

                : face === 1
                    || face === 2
                    || face === 6
                    || face === 7

                    ? 1

                    : 0;

        geometry.addGroup(

            indexStart,

            indices.length - indexStart,

            materialIndex,

        );

    }


    /* Close the terminal channel ends */

    if (!closed) {

        [0, count - 1].forEach(index => {

            const profile =
                getChannelProfile(

                    source.kind,

                    index / Math.max(1, count - 1),

                );

            const triangles =
                THREE.ShapeUtils.triangulateShape(

                    profile.map(
                        ([x, y]) =>
                            new THREE.Vector2(x, y),
                    ),

                    [],

                );

            const vertexStart =
                positions.length / 3;

            const indexStart =
                indices.length;

            rings[index].forEach(point => {

                positions.push(

                    point.x,

                    point.y,

                    point.z,

                );

            });

            triangles.forEach(triangle => {

                indices.push(

                    vertexStart + triangle[0],

                    vertexStart + triangle[1],

                    vertexStart + triangle[2],

                );

            });

            geometry.addGroup(

                indexStart,

                indices.length - indexStart,

                0,

            );

        });

    }

    geometry.setAttribute(

        'position',

        new THREE.Float32BufferAttribute(
            positions,
            3,
        ),

    );

    geometry.setIndex(indices);

    geometry.computeVertexNormals();

    geometry.computeBoundingSphere();

    return geometry;

}


/* ============================================================
   COMPLETE OPTICAL CRADLE
   ============================================================ */

export function createOpticalCradle(

    sourcePaths: OpticalSeatPath[],

) {

    const group =
        new THREE.Group();

    const metals =
        createMaterials();

    const shadowTexture =
        createShadowTexture();

    const shadowMaterial =
        new THREE.MeshBasicMaterial({

            map: shadowTexture,

            transparent: true,

            depthWrite: false,

            opacity: 0.82,

            side: THREE.DoubleSide,

        });

    const rotation =
        new THREE.Quaternion().setFromEuler(

            new THREE.Euler(
                ...OPTICAL_DOCK_ROTATION,
            ),

        );

    /*
     * Convert the real open spectacle geometry
     * into the dock's presentation space.
     */

    const paths =
        sourcePaths.map(path => ({

            ...path,

            points:
                path.points.map(point =>

                    point.clone()
                        .applyQuaternion(rotation),

                ),

        }));

    const baseZ =

        Math.min(

            ...paths.flatMap(path =>

                path.points.map(
                    point => point.z,
                ),

            ),

        ) - 0.27;


    /* ========================================================
       ACTUAL PHYSICAL SEATING CHANNELS
       ======================================================== */

    paths.forEach(path => {

        const channel =
            new THREE.Mesh(

                createChannelGeometry(path),

                metals,

            );

        group.add(channel);

    });


    /* ========================================================
       PRECISION MOUNTING FEET

       Mechanically connect the contoured
       optical seats to the metallic surface.
       ======================================================== */

    function addMount(point: THREE.Vector3) {

        const padRadius = 0.23;

        const padHeight = 0.075;

        const pad =
            new THREE.Mesh(

                new THREE.CylinderGeometry(

                    padRadius * 0.94,

                    padRadius,

                    padHeight,

                    48,

                ),

                metals[0],

            );

        pad.rotation.x =
            Math.PI / 2;

        pad.position.set(

            point.x,

            point.y,

            baseZ + padHeight / 2,

        );

        group.add(pad);

        const supportStart =
            baseZ + padHeight;

        const supportEnd =
            point.z - 0.115;

        const height =
            supportEnd - supportStart;

        if (height > 0.025) {

            const support =
                new THREE.Mesh(

                    new THREE.CylinderGeometry(

                        0.115,

                        0.195,

                        height,

                        40,

                    ),

                    metals[0],

                );

            support.rotation.x =
                Math.PI / 2;

            support.position.set(

                point.x,

                point.y,

                supportStart + height / 2,

            );

            group.add(support);

        }

        /* Localized ambient contact */

        const shadow =
            new THREE.Mesh(

                new THREE.PlaneGeometry(
                    0.95,
                    0.95,
                ),

                shadowMaterial,

            );

        shadow.position.set(

            point.x + 0.035,

            point.y - 0.045,

            baseZ - 0.025,

        );

        group.add(shadow);

    }


    /* Mount the lower lens seats */

    paths.filter(
        path => path.kind === 'rim',
    ).forEach(path => {

        const lowest =
            path.points.reduce(

                (current, point) =>

                    point.y < current.y

                        ? point

                        : current,

            );

        addMount(lowest);

    });


    /* Mount the open temple supports */

    paths.filter(
        path => path.kind === 'temple',
    ).forEach(path => {

        addMount(

            path.points[
                Math.floor(
                    (path.points.length - 1) * 0.86,
                )
            ],

        );

    });


    /* Central bridge support */

    paths.filter(
        path => path.kind === 'bridge',
    ).forEach(path => {

        addMount(

            path.points[
                Math.floor(
                    path.points.length / 2,
                )
            ],

        );

    });

    return {

        group,

        materials: [
            ...metals,
            shadowMaterial,
        ],

        shadowTexture,

    };

}