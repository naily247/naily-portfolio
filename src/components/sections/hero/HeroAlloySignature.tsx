
'use client';

import {
    useEffect,
    useMemo,
} from 'react';

import {
    Canvas,
    useThree,
} from '@react-three/fiber';

import {
    OrbitControls,
} from '@react-three/drei';

import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import signatureData from './signature-contours.json';

/* ========================================================
   CONFIGURATION
   ======================================================== */

const SIGNATURE_WIDTH = 10;

const STROKE_DEPTH = 0.042;

const BEVEL_SIZE = 0.006;

const BEVEL_THICKNESS = 0.012;

type ContourPoint = number[];

type SignatureComponent = {
    outline: ContourPoint[];
    holes: ContourPoint[][];
};

type SignatureProps = {
    rotation?: [number, number, number];
    depth?: number;
    bevel?: number;
    materialColor?: string;
};

type PreviewProps = SignatureProps & {
    interactive?: boolean;
    resetKey?: number;
};

/* ========================================================
   ORIGINAL HANDWRITING COORDINATES
   ======================================================== */

function convertPoints(
    points: ContourPoint[],
) {
    const {
        width,
        height,
    } = signatureData.bounds;

    const scale =
        SIGNATURE_WIDTH / width;

    return points.map(
        ([x, y]) =>
            new THREE.Vector2(
                (x - width / 2) * scale,
                -(y - height / 2) * scale,
            ),
    );
}

/* ========================================================
   PRESERVE EXTERIOR CONTOURS AND INTERIOR LOOPS
   ======================================================== */

function createSignatureShape(
    component: SignatureComponent,
) {
    const outline =
        convertPoints(component.outline);

    if (
        !THREE.ShapeUtils.isClockWise(
            outline,
        )
    ) {
        outline.reverse();
    }

    const shape =
        new THREE.Shape(outline);

    component.holes.forEach(
        (holePoints) => {
            const points =
                convertPoints(holePoints);

            if (
                THREE.ShapeUtils.isClockWise(
                    points,
                )
            ) {
                points.reverse();
            }

            const hole =
                new THREE.Path(points);

            hole.closePath();

            shape.holes.push(hole);
        },
    );

    shape.closePath();

    return shape;
}

/* ========================================================
   PHYSICAL SIGNATURE GEOMETRY
   ======================================================== */

export function createSignatureGeometry(
    depth: number,
    bevel: number,
) {
    const shapes =
        signatureData.components.map(
            createSignatureShape,
        );

    const geometry =
        new THREE.ExtrudeGeometry(
            shapes,
            {
                depth,

                steps: 1,

                bevelEnabled: bevel > 0,

                bevelThickness:
                    Math.min(
                        bevel * 1.15,
                        depth * 0.3,
                    ),

                bevelSize: bevel,

                bevelSegments: 10,

                curveSegments: 24,
            },
        );

    geometry.translate(
        0,
        0,
        -depth / 2,
    );

    /*
     * Smooth adjacent surface normals
     * while retaining intentional creases.
     *
     * Original handwriting coordinates
     * remain completely unchanged.
     */

    const polishedGeometry =
        toCreasedNormals(
            geometry,
            THREE.MathUtils.degToRad(65),
        );

    if (polishedGeometry !== geometry) {
        geometry.dispose();
    }

    polishedGeometry.computeBoundingBox();

    polishedGeometry.computeBoundingSphere();

    return polishedGeometry;
}

/* ========================================================
   PROCEDURAL STUDIO ENVIRONMENT

   No external HDRI dependencies.
   ======================================================== */

export function SignatureEnvironment() {
    const {
        scene,
        invalidate,
    } = useThree();

    useEffect(() => {
        const canvas =
            document.createElement('canvas');

        canvas.width = 2048;
        canvas.height = 1024;

        const context =
            canvas.getContext('2d');

        if (!context) {
            return;
        }

        const width = canvas.width;
        const height = canvas.height;

        /* Continuous studio illumination */

        const base =
            context.createLinearGradient(
                0,
                0,
                0,
                height,
            );

        base.addColorStop(0, '#D8D0C6');
        base.addColorStop(0.18, '#A79C93');
        base.addColorStop(0.38, '#645C59');
        base.addColorStop(0.55, '#494348');
        base.addColorStop(0.76, '#83766D');
        base.addColorStop(1, '#B5A99E');

        context.fillStyle = base;

        context.fillRect(
            0,
            0,
            width,
            height,
        );

        /* Large photographic softboxes */

        function softbox(
            x: number,
            y: number,
            radiusX: number,
            radiusY: number,
            color: string,
        ) {
            if (!context) {
                return;
            }

            context.save();

            context.translate(x, y);

            context.scale(
                radiusX,
                radiusY,
            );

            const gradient =
                context.createRadialGradient(
                    0, 0, 0,
                    0, 0, 1,
                );

            gradient.addColorStop(
                0,
                color,
            );

            gradient.addColorStop(
                0.38,
                color,
            );

            gradient.addColorStop(
                1,
                'transparent',
            );

            context.fillStyle =
                gradient;

            context.fillRect(
                -1,
                -1,
                2,
                2,
            );

            context.restore();
        }

        /* Champagne illumination */

        softbox(
            300,
            280,
            320,
            500,
            '#FFF1DC',
        );

        /* Cool titanium reflection */

        softbox(
            1480,
            350,
            340,
            480,
            '#E1E8F1',
        );

        /* Warm copper bounce */

        softbox(
            920,
            780,
            280,
            250,
            '#C69A7E',
        );

        /* Narrow polished edge highlights */

        function strip(
            x: number,
            radius: number,
            color: string,
        ) {
            if (!context) {
                return;
            }

            const gradient =
                context.createLinearGradient(
                    x - radius,
                    0,
                    x + radius,
                    0,
                );

            gradient.addColorStop(
                0,
                'transparent',
            );

            gradient.addColorStop(
                0.42,
                color,
            );

            gradient.addColorStop(
                0.58,
                color,
            );

            gradient.addColorStop(
                1,
                'transparent',
            );

            context.fillStyle =
                gradient;

            context.fillRect(
                x - radius,
                0,
                radius * 2,
                height,
            );
        }

        strip(590, 32, '#FFFFFF');

        strip(1160, 24, '#FFF7ED');

        strip(1830, 42, '#FFFFFF');

        const texture =
            new THREE.CanvasTexture(
                canvas,
            );

        texture.mapping =
            THREE.EquirectangularReflectionMapping;

        texture.colorSpace =
            THREE.SRGBColorSpace;

        const previous =
            scene.environment;

        scene.environment =
            texture;

        invalidate();

        return () => {
            if (
                scene.environment === texture
            ) {
                scene.environment =
                    previous;
            }

            texture.dispose();
        };
    }, [
        scene,
        invalidate,
    ]);

    return null;
}

/* ========================================================
   REUSABLE PHYSICAL AUTOGRAPH

   This component can later be mounted
   inside our shared Hero identity scene.
   ======================================================== */

export function AlloySignature({
    rotation = [0, 0, 0],
    depth = STROKE_DEPTH,
    bevel = BEVEL_SIZE,
    materialColor = '#686166',
}: SignatureProps) {
    const geometry =
        useMemo(
            () =>
                createSignatureGeometry(
                    depth,
                    bevel,
                ),
            [
                depth,
                bevel,
            ],
        );

    const material =
        useMemo(
            () =>
                new THREE.MeshPhysicalMaterial({
                    color: materialColor,

                    metalness: 0.96,

                    roughness: 0.19,

                    envMapIntensity: 2.6,

                    clearcoat: 0.8,

                    clearcoatRoughness: 0.12,

                    specularIntensity: 1,

                    anisotropy: 0.12,

                    anisotropyRotation: 0,

                    flatShading: false,

                    side: THREE.FrontSide,
                }),
            [materialColor],
        );

    useEffect(() => {
        return () => {
            geometry.dispose();
        };
    }, [geometry]);

    useEffect(() => {
        return () => {
            material.dispose();
        };
    }, [material]);

    return (
        <group rotation={rotation}>
            <mesh
                geometry={geometry}
                material={material}
                dispose={null}
            />
        </group>
    );
}

/* ========================================================
   INSPECTION SCENE
   ======================================================== */

function SignatureScene({
    interactive = true,
    ...props
}: PreviewProps) {
    return (
        <>
            <SignatureEnvironment />

            <ambientLight
                intensity={0.65}
            />

            <directionalLight
                position={[4, 5, 6]}
                intensity={3.2}
                color="#FFF1DC"
            />

            <directionalLight
                position={[-5, 2, 4]}
                intensity={2.2}
                color="#D1D7E2"
            />

            <pointLight
                position={[2, -3, 4]}
                intensity={8}
                color="#D99A76"
            />

            <AlloySignature
                {...props}
            />

            {interactive && (
                <OrbitControls
                    makeDefault
                    enablePan={false}
                    enableZoom
                    enableDamping
                    dampingFactor={0.12}
                    minDistance={6}
                    maxDistance={35}
                />
            )}
        </>
    );
}

/* ========================================================
   RESPONSIVE CAMERA FITTING
   ======================================================== */

function SignatureCameraFit() {
    const {
        camera,
        size,
        invalidate,
    } = useThree();

    useEffect(() => {
        if (
            !(camera instanceof
                THREE.PerspectiveCamera)
        ) {
            return;
        }

        const aspect =
            size.width /
            Math.max(1, size.height);

        const verticalFov =
            THREE.MathUtils.degToRad(
                camera.fov,
            );

        const horizontalFov =
            2 *
            Math.atan(
                Math.tan(
                    verticalFov / 2,
                ) * aspect,
            );

        const modelHeight =
            SIGNATURE_WIDTH *
            signatureData.bounds.height /
            signatureData.bounds.width;

        const horizontalDistance =
            SIGNATURE_WIDTH /
            (
                2 *
                Math.tan(
                    horizontalFov / 2,
                )
            );

        const verticalDistance =
            modelHeight /
            (
                2 *
                Math.tan(
                    verticalFov / 2,
                )
            );

        const distance =
            Math.max(
                horizontalDistance,
                verticalDistance,
            ) * 1.3;

        camera.position.set(
            0,
            0,
            distance,
        );

        camera.lookAt(
            0,
            0,
            0,
        );

        camera.updateProjectionMatrix();

        invalidate();
    }, [
        camera,
        size.width,
        size.height,
        invalidate,
    ]);

    return null;
}

/* ========================================================
   PUBLIC PREVIEW COMPONENT
   ======================================================== */

export default function HeroAlloySignature({
    resetKey = 0,
    ...props
}: PreviewProps) {
    return (
        <Canvas
            key={resetKey}
            frameloop="demand"
            dpr={[1, 1.75]}
            camera={{
                position: [0, 0, 16],
                fov: 35,
                near: 0.1,
                far: 100,
            }}
            gl={{
                alpha: true,
                antialias: true,
                powerPreference:
                    'high-performance',
            }}
            fallback={
                <img
                    src="/images/naily-signature-ink-v2.png"
                    alt="Naily Ashvitha signature"
                    className="h-full w-full object-contain"
                />
            }
        >
            <SignatureCameraFit />

            <SignatureScene
                {...props}
            />
        </Canvas>
    );
}
