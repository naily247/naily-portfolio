import * as THREE from 'three';

import {
    getAutographFrame,
} from '../hero/autograph-ritual-timeline';

import {
    CHAMPAGNE,
    PEN_DOCK,
    getChampagneDock,
} from '../hero/hero-pen-dock';

import type {
    HeaderArtifactTransfer,
} from './PhysicalHeaderArtifacts';

export type InkBounds = {
    x: number;
    y: number;
    width: number;
    height: number;
};

export type HeroContinuation = {

    bridge: number;

    ritual: number;

    dock: number;

    story: number;

    rawStory: number;

    ink: InkBounds | null;

    header?: HeaderArtifactTransfer | null;

};

type Size = {
    width: number;
    height: number;
};

const mix = THREE.MathUtils.lerp;

const clamp = (v: number) =>
    Math.max(0, Math.min(1, v));


/* ========================================================
   CAMERA-FACING WRITING PLANE
   ======================================================== */

export function getWritingPlane(
    camera: THREE.Camera,
    size: Size,
    c: HeroContinuation,
) {
    camera.updateMatrixWorld(true);

    const depth =
        new THREE.Vector3(0, 0, 0).project(camera).z;

    const screenToWorld = (x: number, y: number) =>
        new THREE.Vector3(
            x / Math.max(1, size.width) * 2 - 1,
            1 - y / Math.max(1, size.height) * 2,
            depth,
        ).unproject(camera);

    const worldPerPixel = screenToWorld(0, 0)
        .distanceTo(screenToWorld(1, 0));

    const quaternion = camera.getWorldQuaternion(
        new THREE.Quaternion(),
    );

    const ink = c.ink ?? {
        x: size.width * 0.05,
        y: size.height * 0.30,
        width: size.width * 0.43,
        height: size.width * 0.43 * 466 / 1733,
    };

    const restX = ink.x + ink.width / 2;
    const restY = ink.y + ink.height / 2;

    // Clearance for the posted cap while writing.

    const safeY = Math.min(
        size.height - ink.height / 2 - 20,
        Math.max(
            restY,
            100 + ink.height / 2 + ink.width * 0.30,
        ),
    );

    // The signature holds its writing position until
    // the first metallic surface actually descends.

    const slab = getChampagneDock(
        size.width,
        size.height,
        c.story,
    );

    const position = screenToWorld(
        restX,
        mix(safeY, restY, slab.descent),
    );

    return {
        position,
        quaternion,
        scale: worldPerPixel * ink.width / 10,
        worldPerPixel,
        screenToWorld,
    };
}


/* ========================================================
   CONTINUOUS PEN TRANSFORMATION
   ======================================================== */

export function getContinuousPenPose(
    camera: THREE.Camera,
    size: Size,
    c: HeroContinuation,
    originalPosition: THREE.Vector3,
    originalQuaternion: THREE.Quaternion,
    originalScale: number,
) {
    const plane = getWritingPlane(camera, size, c);

    const frame = getAutographFrame(c.ritual);

    const writingQuaternion =
        plane.quaternion.clone().multiply(
            new THREE.Quaternion().setFromEuler(
                new THREE.Euler(...frame.rotation),
            ),
        );

    const writingScale = plane.scale * 0.34;

    // Preserve exact nib contact.

    const nib = new THREE.Vector3(...frame.position)
        .multiplyScalar(plane.scale)
        .applyQuaternion(plane.quaternion)
        .add(plane.position);

    const writingCenter = nib.add(
        new THREE.Vector3(0, 3.825 * writingScale, 0)
            .applyQuaternion(writingQuaternion),
    );

    const position = originalPosition.clone().lerp(
        writingCenter,
        c.bridge,
    );

    const quaternion = originalQuaternion.clone().slerp(
        writingQuaternion,
        c.bridge,
    );

    let scale = mix(originalScale, writingScale, c.bridge);

    /* ====================================================
       PRECISION DOCKING
       ==================================================== */

    if (c.dock > 0) {
        const anchor = getChampagneDock(
            size.width,
            size.height,
            c.story,
        );

        const dockScale =
            plane.worldPerPixel * anchor.pixelsPerUnit;

        // Cap upwards. Clip facing outwards.

        const dockQuaternion =
            plane.quaternion.clone().multiply(
                new THREE.Quaternion().setFromAxisAngle(
                    new THREE.Vector3(0, 0, 1),
                    Math.PI - anchor.radians,
                ),
            );

        const dockCenter = plane.screenToWorld(
            anchor.x,
            anchor.y,
        );

        // Correct the model pivot to align its actual
        // capped silhouette with the machined recess.

        dockCenter.add(
            new THREE.Vector3(
                0,
                (3.825 - PEN_DOCK.centerY) * dockScale,
                0,
            ).applyQuaternion(dockQuaternion),
        );

        const smooth = (n: number) => {
            const t = clamp(n);
            return t * t * (3 - 2 * t);
        };

        const travel = smooth(c.dock / 0.82);

        const seating = smooth(
            (c.dock - 0.82) / 0.18,
        );

        position.lerp(dockCenter, travel);

        // Restrained airborne arc.

        position.add(
            new THREE.Vector3(0, 1, 0)
                .applyQuaternion(plane.quaternion)
                .multiplyScalar(
                    Math.sin(Math.PI * travel)
                    * 38 * plane.worldPerPixel,
                ),
        );

        // Align above the recess and lower into the seat.

        position.add(
            new THREE.Vector3(0, 0, 1)
                .applyQuaternion(plane.quaternion)
                .multiplyScalar(
                    15 * plane.worldPerPixel
                    * travel
                    * (1 - seating),
                ),
        );

        quaternion.slerp(dockQuaternion, travel);

        scale = mix(writingScale, dockScale, travel);
    }

    return {
        position: position.toArray() as [
            number,
            number,
            number,
        ],

        quaternion,
        scale,

        capProgress: frame.capProgress,

        visible: c.story < CHAMPAGNE.end,
    };
}
