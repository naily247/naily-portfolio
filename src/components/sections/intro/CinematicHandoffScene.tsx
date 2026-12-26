'use client';

import {
    Suspense,
    useLayoutEffect,
    useMemo,
    useRef,
} from 'react';

import {
    Canvas,
    useThree,
    useFrame,
} from '@react-three/fiber';

import {
    ContactShadows,
} from '@react-three/drei';

import * as THREE from 'three';

import {
    getContinuousPenPose,
    getWritingPlane,
} from './continuous-hero-geometry';

import type {
    HeroContinuation,
} from './continuous-hero-geometry';

import {
    RevealingAlloySignature,
} from '../hero/AutographRitualScene';

import {
    SignatureEnvironment,
} from '../hero/HeroAlloySignature';

import ContinuousSpectacles from './ContinuousSpectacles';

import {
    getAutographFrame,
} from '../hero/autograph-ritual-timeline';

import {
    AlloyVault,
    CocoonEnvironment,
    getVaultPose,
} from './AlloyVault';

import {
    AlloyPen,
} from '@/components/sections/hero/HeroAlloyPen';

import {
    clamp,
    phase,
    getVaultProgress,
} from './awakening-choreography';

/* =========================================================
   AETHER & ALLOY
   THE CINEMATIC HANDOFF

   One persistent pen.
   One continuous transformation.
   No geometry replacement between sequences.
   ========================================================= */

type Vec3 = [number, number, number];

type SceneProps = {
    awakeningProgress: number;
    handoffProgress: number;

    targetX?: number;
    targetY?: number;
    targetScale?: number;
    targetAngle?: number;
    continuation?: HeroContinuation;
};

const TAU = Math.PI * 2;

const MATERIALS = {
    shellColor: '#625C61',
    metalColor: '#A39A98',
    accentColor: '#B17B5D',
    interiorColor: '#35232E',
    roughness: 0.24,
};

/* =========================================================
   ENCLOSURE DISSOLUTION

   Only the Cocoon materials are affected.
   The pen is mounted outside this group.
   ========================================================= */

type MaterialSnapshot = {
    opacity: number;
    transparent: boolean;
    depthWrite: boolean;
};

function FadingCocoon({
    progress,
    visibility,
}: {
    progress: number;
    visibility: number;
}) {
    const groupRef = useRef<THREE.Group>(null);

    const originals = useRef(
        new Map<THREE.Material, MaterialSnapshot>(),
    );

    const { invalidate } = useThree();

    useLayoutEffect(() => {
        const group = groupRef.current;

        if (!group) return;

        const materials = new Set<THREE.Material>();

        group.traverse((object) => {
            if (!(object instanceof THREE.Mesh)) {
                return;
            }

            const list = Array.isArray(object.material)
                ? object.material
                : [object.material];

            list.forEach((material) => {
                materials.add(material);
            });
        });

        materials.forEach((material) => {
            if (!originals.current.has(material)) {
                originals.current.set(material, {
                    opacity: material.opacity,
                    transparent: material.transparent,
                    depthWrite: material.depthWrite,
                });
            }

            const original =
                originals.current.get(material)!;

            const transparent =
                visibility < 0.999 ||
                original.transparent;

            if (
                material.transparent !== transparent
            ) {
                material.transparent = transparent;
                material.needsUpdate = true;
            }

            material.opacity =
                original.opacity * visibility;

            material.depthWrite =
                visibility >= 0.999
                    ? original.depthWrite
                    : false;
        });

        invalidate();

    }, [progress, visibility, invalidate]);

    useLayoutEffect(() => {
        const snapshots = originals.current;

        return () => {
            snapshots.forEach((original, material) => {
                material.opacity = original.opacity;
                material.transparent =
                    original.transparent;

                material.depthWrite =
                    original.depthWrite;

                material.needsUpdate = true;
            });

            snapshots.clear();
        };
    }, []);

    return (
        <group
            ref={groupRef}
            visible={visibility > 0.001}
        >
            <AlloyVault
                {...MATERIALS}
                progress={progress}
                showPen={false}
            />
        </group>
    );
}

/* =========================================================
   SCREEN-SPACE FLIGHT

   Convert a screen displacement into world coordinates
   using the existing perspective camera.

   The pen does not jump to a new camera or renderer.
   ========================================================= */

function usePenFlight(
    origin: Vec3,
    travel: number,
    targetX: number,
    targetY: number,
) {
    const { camera } = useThree();

    return useMemo<Vec3>(() => {
        const start = new THREE.Vector3(...origin);

        if (travel <= 0) {
            return origin;
        }

        camera.updateMatrixWorld();

        const projected =
            start.clone().project(camera);

        const target = new THREE.Vector3(
            targetX * 2 - 1,
            1 - targetY * 2,
            projected.z,
        );

        target.unproject(camera);

        const position = start.lerp(
            target,
            travel,
        );

        return [
            position.x,
            position.y,
            position.z,
        ];

    }, [
        camera,
        origin,
        travel,
        targetX,
        targetY,
    ]);
}

/* =========================================================
   ROTATION-AWARE ARTIFACT CLEARANCE

   Measure the actual transformed pen geometry.
   Keep the complete silhouette inside the camera frame.
   Preserve the original rotation, scale and flight path.
   ========================================================= */

function PenFrameGuard({
    position,
    enabled,
    children,
}: {
    position: Vec3;
    enabled: boolean;
    children: React.ReactNode;
}) {
    const groupRef = useRef<THREE.Group>(null);

    const bounds = useMemo(
        () => new THREE.Box3(),
        [],
    );

    const corner = useMemo(
        () => new THREE.Vector3(),
        [],
    );

    const projectedOrigin = useMemo(
        () => new THREE.Vector3(),
        [],
    );

    const correctedOrigin = useMemo(
        () => new THREE.Vector3(),
        [],
    );

    const localBounds = useMemo(
        () => new THREE.Box3(),
        [],
    );

    useFrame(({ camera }) => {
        const group = groupRef.current;

        if (!group) return;

        // Always begin from the intended flight position.
        // Prevent accumulated offsets during playback.
        group.position.set(...position);

        group.updateWorldMatrix(true, true);

        if (!enabled) return;

        camera.updateMatrixWorld(true);

        const LIMIT = 0.94;

        // Recheck after correction because the camera
        // uses perspective projection.
        for (let pass = 0; pass < 3; pass++) {
            bounds.makeEmpty();

            group.traverse((object) => {
                if (!(object instanceof THREE.Mesh)) {
                    return;
                }

                if (!object.visible) return;

                const geometry = object.geometry;

                if (!geometry.boundingBox) {
                    geometry.computeBoundingBox();
                }

                if (!geometry.boundingBox) return;

                localBounds.copy(
                    geometry.boundingBox,
                );

                for (let i = 0; i < 8; i++) {
                    corner.set(
                        i & 1
                            ? localBounds.max.x
                            : localBounds.min.x,

                        i & 2
                            ? localBounds.max.y
                            : localBounds.min.y,

                        i & 4
                            ? localBounds.max.z
                            : localBounds.min.z,
                    );

                    corner
                        .applyMatrix4(object.matrixWorld)
                        .project(camera);

                    bounds.expandByPoint(corner);
                }
            });

            if (bounds.isEmpty()) break;

            let correctionX = 0;
            let correctionY = 0;

            if (bounds.max.x > LIMIT) {
                correctionX =
                    LIMIT - bounds.max.x;
            } else if (bounds.min.x < -LIMIT) {
                correctionX =
                    -LIMIT - bounds.min.x;
            }

            if (bounds.max.y > LIMIT) {
                correctionY =
                    LIMIT - bounds.max.y;
            } else if (bounds.min.y < -LIMIT) {
                correctionY =
                    -LIMIT - bounds.min.y;
            }

            if (
                Math.abs(correctionX) < 0.0001 &&
                Math.abs(correctionY) < 0.0001
            ) {
                break;
            }

            group.getWorldPosition(projectedOrigin);

            projectedOrigin.project(camera);

            correctedOrigin.copy(projectedOrigin);

            correctedOrigin.x += correctionX;
            correctedOrigin.y += correctionY;

            correctedOrigin.unproject(camera);

            if (group.parent) {
                group.parent.worldToLocal(
                    correctedOrigin,
                );
            }

            group.position.copy(correctedOrigin);

            group.updateWorldMatrix(true, true);
        }
    });

    return (
        <group
            ref={groupRef}
            position={position}
        >
            {children}
        </group>
    );
}

/* =========================================================
   PERSISTENT BURGUNDY ATELIER
   ========================================================= */

function PersistentPen({
    vaultProgress,
    handoffProgress,

    targetX = 0.28,
    targetY = 0.38,
    targetScale = 0.78,
    targetAngle = 38,
    continuation,
}: {
    vaultProgress: number;
    handoffProgress: number;

    targetX?: number;
    targetY?: number;
    targetScale?: number;
    targetAngle?: number;
    continuation?: HeroContinuation;
}) {
    const pose = getVaultPose(vaultProgress);

    const p = clamp(handoffProgress);

    /*
     * These transforms reproduce the existing
     * AlloyVault pen placement exactly.
     */

    const origin: Vec3 = [
        0,

        1.73 +
        pose.cradleLift * 0.62 +
        pose.penLift * 2.85,

        0,
    ];

/* ======================================================
   CHAKRA-INSPIRED ARTIFACT ROTATION

   Horizontal rotational plane.
   Vertical world-space rotation axis.
   Continuous release-to-writing transformation.
   ====================================================== */

const travel = phase(p, 0.78, 1.00);

const position = usePenFlight(
    origin,
    travel,
    targetX,
    targetY,
);

/*
 * Two controlled horizontal revolutions.
 */

const rotationProgress = phase(
    p,
    0.00,
    0.82,
);

const orbitAngle =
    rotationProgress * TAU * 2;

/*
 * Gradually level the pen after release.
 */

const level = phase(
    p,
    0.00,
    0.10,
);

const settle = phase(
    p,
    0.78,
    1.00,
);

/*
 * Preserve the original Cocoon release orientation.
 */

const originalQuaternion =
    new THREE.Quaternion().setFromEuler(
        new THREE.Euler(
            pose.penTilt * 0.10,
            pose.penTilt * -0.18,

            -Math.PI / 2 +
            pose.penTilt * 0.28,
        ),
    );

/*
 * The pen's longitudinal axis is local Y.
 * Rotating it by -90 degrees around Z
 * places it horizontally in world space.
 */

const horizontalQuaternion =
    new THREE.Quaternion().setFromEuler(
        new THREE.Euler(
            0,
            0,
            -Math.PI / 2,
        ),
    );

/*
 * Rotate around the WORLD vertical axis.
 * This keeps the rotational plane facing upwards.
 */

const spinQuaternion =
    new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(0, 1, 0),
        orbitAngle,
    );

const baseQuaternion =
    originalQuaternion
        .clone()
        .slerp(
            horizontalQuaternion,
            level,
        );

const rotatingQuaternion =
    spinQuaternion
        .clone()
        .multiply(baseQuaternion);

/*
 * After illumination subsides, gradually
 * move into the original writing orientation.
 */

const targetQuaternion =
    new THREE.Quaternion().setFromEuler(
        new THREE.Euler(
            0.08,
            -0.12,

            -targetAngle *
            Math.PI / 180,
        ),
    );

const finalQuaternion =
    rotatingQuaternion
        .clone()
        .slerp(
            targetQuaternion,
            settle,
        );

const finalEuler =
    new THREE.Euler().setFromQuaternion(
        finalQuaternion,
        'XYZ',
    );

const rotation: Vec3 = [
    finalEuler.x,
    finalEuler.y,
    finalEuler.z,
];

/*
 * Subtle barrel rotation for metallic reflections.
 * This does not change the horizontal spin plane.
 */

const extraSpin =
    rotationProgress * TAU * 0.35;

const scale = THREE.MathUtils.lerp(
    1,
    targetScale,
    travel,
);

const { camera, size } = useThree();

if (continuation) {
    const roll =
        new THREE.Quaternion().setFromAxisAngle(
            new THREE.Vector3(0, 1, 0),
            pose.penRotation * TAU + extraSpin,
        );

    const pen = getContinuousPenPose(
        camera,
        size,
        continuation,
        new THREE.Vector3(...position),
        finalQuaternion.clone().multiply(roll),
        scale,
    );

    return (
        <PenFrameGuard
            position={pen.position}
            enabled={p > 0 && p < 1}
        >
            <group
                visible={pen.visible}
                quaternion={pen.quaternion}
                scale={pen.scale}
            >
                <group position={[0, -3.825, 0]}>
                    <AlloyPen
                        progress={pen.capProgress}
                        scrubbed
                    />
                </group>
            </group>
        </PenFrameGuard>
    );
}

return (
    <PenFrameGuard
        position={position}
        enabled={p > 0 && p < 1}
    >
        <group
            rotation={rotation}
            scale={scale}
        >
            <group
                rotation={[
                    0,

                    pose.penRotation * TAU +
                    extraSpin,

                    0,
                ]}
            >
                <group position={[0, -3.825, 0]}>
                    <AlloyPen
                        state="capped"
                        progress={0}
                    />
                </group>
            </group>
        </group>
    </PenFrameGuard>
);
}

/* =========================================================
   CONTINUOUS PHOTOGRAPHIC STUDIO
   ========================================================= */

function ContinuousSignature({
    continuation,
}: {
    continuation: HeroContinuation;
}) {
    const { camera, size } = useThree();

    const plane = getWritingPlane(
        camera,
        size,
        continuation,
    );

    const frame = getAutographFrame(
        continuation.ritual,
    );

    return (
        <group
            position={plane.position}
            quaternion={plane.quaternion}
            scale={plane.scale}
            visible={continuation.rawStory < 0.78}
        >
            <RevealingAlloySignature
                progress={frame.inkProgress}
            />
        </group>
    );
}

function HandoffSceneContent({
    awakeningProgress,
    handoffProgress,

    targetX,
    targetY,
    targetScale,
    targetAngle,
    continuation,
}: SceneProps) {
    const vaultProgress =
        getVaultProgress(awakeningProgress);

    const vaultVisibility =
        1 - phase(handoffProgress, 0.26, 0.48);

        const artifactEnergy =
    phase(
        handoffProgress,
        0.04,
        0.44,
    ) *
    (
        1 -
        phase(
            handoffProgress,
            0.52,
            0.86,
        )
    );

const releasePose = getVaultPose(
    vaultProgress,
);

const artifactHeight =
    1.73 +
    releasePose.cradleLift * 0.62 +
    releasePose.penLift * 2.85;

    const autographStudio =
        continuation && handoffProgress >= 0.48;

    const writingLight = continuation
        ? phase(handoffProgress, 0.52, 0.86)
        : 0;

    return (
        <>
            {autographStudio
                ? <SignatureEnvironment />
                : <CocoonEnvironment />}

{continuation && (
    <Suspense fallback={null}>

        <ContinuousSignature
            continuation={continuation}
        />

        <ContinuousSpectacles
            continuation={continuation}
        />

    </Suspense>
)}

            {/* Progressive warm artifact illumination */}

<pointLight
    position={[
        0,
        artifactHeight + 0.45,
        1.8,
    ]}
    color="#FFE2B5"
    intensity={artifactEnergy * 22}
    distance={14}
    decay={2}
/>

<pointLight
    position={[
        0,
        artifactHeight - 0.8,
        -1.5,
    ]}
    color="#FFF4DE"
    intensity={artifactEnergy * 12}
    distance={12}
    decay={2}
/>

            <ambientLight intensity={0.22 + writingLight * 0.43} />

            <directionalLight
                position={[4, 8, 6]}
                intensity={1.45 + writingLight * 1.65}
                color="#F5E6D6"
            />

            <directionalLight
                position={[-6, 4, -3]}
                intensity={0.85 + writingLight * 1.35}
                color="#D8E0EC"
            />

            <directionalLight
                position={[0, 6, -7]}
                intensity={1.15}
                color="#D6B9A3"
            />

            <FadingCocoon
                progress={vaultProgress}
                visibility={vaultVisibility}
            />

            <PersistentPen
                vaultProgress={vaultProgress}
                handoffProgress={handoffProgress}
                targetX={targetX}
                targetY={targetY}
                targetScale={targetScale}
                targetAngle={targetAngle}
                continuation={continuation}
            />

            {vaultVisibility > 0.001 && (
                <ContactShadows
                    position={[0, -0.11, 0]}
                    opacity={0.62 * vaultVisibility}
                    scale={20}
                    blur={2.7}
                    far={7}
                    resolution={512}
                />
            )}
        </>
    );
}

/* =========================================================
   ONE PERSISTENT CANVAS
   ========================================================= */

export default function CinematicHandoffScene(
    props: SceneProps,
) {
    return (
        <Canvas
    style={{
        overflow: 'visible',
    }}
    frameloop="demand"
            dpr={[1, 1.75]}
            camera={{
                position: [8.8, 9.4, 16.5],
                fov: 36,
                near: 0.1,
                far: 100,
            }}
            gl={{
                alpha: true,
                antialias: true,

                powerPreference:
                    'high-performance',

                toneMapping:
                    THREE.ACESFilmicToneMapping,

                toneMappingExposure: 1,
            }}
        >
            <HandoffSceneContent {...props} />
        </Canvas>
    );
}