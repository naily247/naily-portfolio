'use client';

import {
    createContext,
    useContext,
    useLayoutEffect,
    useMemo,
    memo,
    type ReactNode,
} from 'react';

import {
    useThree,
    useFrame,
} from '@react-three/fiber';

import * as THREE from 'three';

import { AlloySpectacles } from '../hero/HeroAlloySpectacles';

import trajectories from '../hero/autograph-trajectories.json';

import {
    getWritingPlane,
    type HeroContinuation,
} from './continuous-hero-geometry';

import { phase } from './awakening-choreography';

export type MobileFrame = {
    width: number;
    height: number;
    viewportWidth: number;
    viewportHeight: number;
};

export function getMobileCanvasMetrics(frame: MobileFrame) {
    const frameTop =
        frame.viewportHeight * 0.46 - frame.height / 2;

    const canvasTop = Math.min(0, frameTop);

    return {
        frameTop,

        logicalTop: frameTop - canvasTop,

        canvasHeight:
            Math.max(
                frame.viewportHeight,
                frameTop + frame.height,
            ) - canvasTop,
    };
}

type Projection = {
    camera: THREE.Camera;
    size: {
        width: number;
        height: number;
    };
    frame: MobileFrame;
};

const ProjectionContext =
    createContext<Projection | null>(null);

export function useMobileProjection() {
    const projection = useContext(ProjectionContext);

    if (!projection) {
        throw new Error('Mobile projection provider is missing.');
    }

    return projection;
}

// Extend the rendering area while retaining the
// original logical camera composition.

export function MobileProjection({
    frame,
    children,
}: {
    frame: MobileFrame;
    children: ReactNode;
}) {
    const { camera, invalidate } = useThree();

    const metrics = getMobileCanvasMetrics(frame);

    const logicalCamera = useMemo(() => {
        const logical =
            camera.clone() as THREE.PerspectiveCamera;

        logical.aspect = frame.width / frame.height;
        logical.clearViewOffset();
        logical.updateProjectionMatrix();
        logical.updateMatrixWorld(true);

        return logical;

    }, [camera, frame.width, frame.height]);

    const applyProjection = () => {
        if (!(camera instanceof THREE.PerspectiveCamera)) {
            return;
        }

        const view = camera.view;
        const offsetY = -metrics.logicalTop;

        if (
            view?.enabled &&
            view.fullWidth === frame.width &&
            view.fullHeight === frame.height &&
            view.offsetX === 0 &&
            view.offsetY === offsetY &&
            view.width === frame.width &&
            view.height === metrics.canvasHeight &&
            camera.aspect === frame.width / frame.height
        ) {
            return;
        }

        camera.setViewOffset(
            frame.width,
            frame.height,
            0,
            offsetY,
            frame.width,
            metrics.canvasHeight,
        );
    };

    useLayoutEffect(() => {
        applyProjection();
        invalidate();

    }, [
        camera,
        frame.width,
        frame.height,
        metrics.logicalTop,
        metrics.canvasHeight,
        invalidate,
    ]);

    useFrame(applyProjection, -100);

    const value = useMemo(() => ({
        camera: logicalCamera,

        size: {
            width: frame.width,
            height: frame.height,
        },

        frame,

    }), [logicalCamera, frame]);

    return (
        <ProjectionContext.Provider value={value}>
            {children}
        </ProjectionContext.Provider>
    );
}

const mix = THREE.MathUtils.lerp;

const transferPhase = (p: number) =>
    phase(p, 0.79, 0.95);

// The signature and its optical attachment
// share this exact transformation.

export function getMobileWritingPlane(
    projection: Projection,
    continuation: HeroContinuation,
    progress: number,
) {
    const { camera, size, frame } = projection;

    const plane = getWritingPlane(
        camera,
        size,
        continuation,
    );

    const travel = transferPhase(progress);

    if (travel === 0) return plane;

    const width = Math.min(
        frame.viewportWidth - 48,
        460,
    );

    const imageHeight = width * 850 / 1851;

    const centerX = frame.width * 0.55;

    const centerY =
        96 + imageHeight * 0.39 -
        getMobileCanvasMetrics(frame).frameTop;

    const destination = plane.screenToWorld(
        centerX,
        centerY,
    );

    plane.position.lerp(destination, travel);

    plane.scale = mix(
        plane.scale,
        plane.worldPerPixel * width * 1733 / 1851 / 10,
        travel,
    );

    return plane;
}

// Original signature-tail trajectory.
// Preserve the physical hook calibration.

type Point = [number, number];

const points = trajectories.strokes[0].points;

let hookIndex = points.length - 1;
let distance = Infinity;

for (let i = points.length - 1; i >= 0; i--) {
    const d = Math.hypot(
        points[i][0] - 550,
        points[i][1] - 405,
    );

    if (d < distance) {
        distance = d;
        hookIndex = i;
    }
}

const tail: Point[] = points
    .slice(hookIndex)
    .reverse()
    .map(([x, y]) => [x, y]);

const lengths = [0];

for (let i = 1; i < tail.length; i++) {
    lengths.push(
        lengths[i - 1] +
        Math.hypot(
            tail[i][0] - tail[i - 1][0],
            tail[i][1] - tail[i - 1][1],
        ),
    );
}

function tailPoint(p: number): Point {
    const d =
        lengths[lengths.length - 1] *
        THREE.MathUtils.clamp(p, 0, 1);

    for (let i = 1; i < tail.length; i++) {
        if (d <= lengths[i]) {
            const t =
                (d - lengths[i - 1]) /
                Math.max(
                    0.000001,
                    lengths[i] - lengths[i - 1],
                );

            return [
                mix(tail[i - 1][0], tail[i][0], t),
                mix(tail[i - 1][1], tail[i][1], t),
            ];
        }
    }

    return tail[tail.length - 1];
}

// Portrait-native optical choreography.

function MobileSpectaclesImpl({
    continuation,
    progress,
}: {
    continuation: HeroContinuation;
    progress: number;
}) {
    const projection = useMobileProjection();
    const { frame } = projection;

    const plane = getMobileWritingPlane(
        projection,
        continuation,
        progress,
    );

    const { frameTop } = getMobileCanvasMetrics(frame);

    const rise = phase(progress, 0.035, 0.30);
    const fold = phase(progress, 0.30, 0.49);
    const flight = phase(progress, 0.49, 0.64);
    const thread = phase(progress, 0.64, 0.78);

    const cx = frame.width * 0.55;

    const openWidth = Math.min(
        frame.viewportWidth * 0.52,
        220,
    );

    const openScale =
        plane.worldPerPixel * openWidth / 5.8;

    const hangingScale =
        plane.scale * 2.4 / 5.8;

    const up = new THREE.Vector3(0, 1, 0)
        .applyQuaternion(plane.quaternion);

    const rotation = (
        x: number,
        y: number,
        z: number,
    ) =>
        plane.quaternion.clone().multiply(
            new THREE.Quaternion().setFromEuler(
                new THREE.Euler(x, y, z),
            ),
        );

    const openRotation =
        rotation(0.16, -0.07, -0.03);

    const foldedRotation =
        rotation(0.10, 0.14, -0.03);

    const hangingRotation =
        rotation(0.10, -0.16, -1.12);

    // Begin below the actual bottom of the screen.

    const start = plane.screenToWorld(
        cx,
        frame.viewportHeight -
        frameTop +
        openWidth * 0.8,
    );

    const staging = plane.screenToWorld(
        cx,
        frame.viewportHeight * 0.70 - frameTop,
    );

    const position = start.lerp(staging, rise);

    const quaternion = openRotation
        .clone()
        .slerp(foldedRotation, fold);

    let scale = openScale;

    // Attach to the real handwritten stroke.

    const hook = (p: number) => {
        const [x, y] = tailPoint(p);

        const { width, height } = trajectories.bounds;

        const u = trajectories.modelWidth / width;

        return new THREE.Vector3(
            (x - width / 2) * u,
            -(y - height / 2) * u,
            0,
        )
            .multiplyScalar(plane.scale)
            .applyQuaternion(plane.quaternion)
            .add(plane.position);
    };

    const tip = hook(0);

    const outward = tip
        .clone()
        .sub(hook(0.06))
        .normalize();

    const preEntry = tip
        .clone()
        .addScaledVector(
            outward,
            5.8 * hangingScale * 0.42,
        );

    // Fly towards the free tip after folding.

    if (flight > 0) {
        position.copy(staging).lerp(preEntry, flight);

        position.addScaledVector(
            up,
            Math.sin(Math.PI * flight) *
            frame.viewportHeight *
            0.025 *
            plane.worldPerPixel,
        );

        quaternion
            .copy(foldedRotation)
            .slerp(hangingRotation, flight);

        scale = mix(openScale, hangingScale, flight);
    }

    // Thread along the existing physical trajectory.

    if (flight >= 1) {
        if (thread <= 0.48) {
            position.copy(preEntry).lerp(
                tip,
                phase(thread, 0.10, 0.48),
            );
        } else {
            position.copy(
                hook(phase(thread, 0.48, 1)),
            );
        }

        quaternion.copy(hangingRotation);
        scale = hangingScale;
    }

    const opticalWidth = 5.8 * hangingScale;

    position.addScaledVector(
        up,

        opticalWidth *
        0.085 *
        flight *
        (1 - phase(thread, 0.12, 0.66))

        -

        opticalWidth *
        0.055 *
        phase(thread, 0.72, 1),
    );

    return (
        <AlloySpectacles
            foldProgress={fold}
            anchorProgress={flight}

            spectaclesPose={{
                position,
                quaternion,
                scale,
                visible: progress > 0.035,
            }}
        />
    );
}

export const MobileSpectacles = memo(
    MobileSpectaclesImpl,

    (a, b) =>
        a.progress === b.progress &&
        a.continuation.ink === b.continuation.ink,
);

// The pen remains seated until the signature transfer.
// Its holder and the pen then move away together.

export function MobilePenDeparture({
    progress,
    children,
}: {
    progress: number;
    children: ReactNode;
}) {
    const {
        camera,
        size,
        frame,
    } = useMobileProjection();

    const travel = transferPhase(progress);

    const plane = getWritingPlane(
        camera,
        size,
        {
            bridge: 1,
            ritual: 1,
            dock: 1,
            story: 0,
            rawStory: 0,
            ink: null,
        },
    );

    const offset = new THREE.Vector3(
        0,

        -frame.viewportHeight *
        1.1 *
        travel *
        plane.worldPerPixel,

        0,
    ).applyQuaternion(plane.quaternion);

    return (
        <group position={offset}>
            {children}
        </group>
    );
}
