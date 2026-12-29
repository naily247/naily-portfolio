'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { MotionValue } from 'motion/react';
import * as THREE from 'three';

import type {
    CopperInsigniaGeometry,
} from '../hero/hero-copper-insignia';

import {
    createCarrierLayout,
    getTransportedLetterPose,
    InsigniaCarriers,
} from './MobileInsigniaCarriers';

export function MobileInsigniaMeshes({
    geometry,

    copperFace,
    copperRim,
    copperWall,

    order,
    progress,
    layout,
    copperOffset,

}: {
    geometry: CopperInsigniaGeometry;

    copperFace: THREE.MeshStandardMaterial;
    copperRim: THREE.MeshStandardMaterial;
    copperWall: THREE.MeshStandardMaterial;

    order: number;

    progress: MotionValue<number>;
    layout: ReturnType<typeof createCarrierLayout>;
    copperOffset: number;
}) {
    const { scene } = useThree();

    const letterGroups = useRef<
        (THREE.Group | null)[]
    >([]);


    /* ========================================================
       SHARED PHYSICAL COORDINATE SYSTEM
       ======================================================== */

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
                <group position={[0, copperOffset, 0]}>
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
                </group>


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