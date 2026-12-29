'use client';

import {
    Suspense,
    useEffect,
    useLayoutEffect,
    useMemo,
} from 'react';

import {
    Canvas,
    useLoader,
    useThree,
} from '@react-three/fiber';

import * as THREE from 'three';

import {
    AlloyPen,
} from './HeroAlloyPen';

import {
    createSignatureGeometry,
    SignatureEnvironment,
} from './HeroAlloySignature';

import {
    getAutographFrame,
} from './autograph-ritual-timeline';

import signatureData from './signature-contours.json';


/* ========================================================
   CONFIGURATION
   ======================================================== */

type SceneProps = {
    progress: number;
};

const SIGNATURE_WIDTH = 10;
const SIGNATURE_DEPTH = 0.042;
const SIGNATURE_BEVEL = 0.006;

const PEN_SCALE = 0.34;

const TEXTURE_PAD = 8;

const {
    width: PIXEL_WIDTH,
    height: PIXEL_HEIGHT,
} = signatureData.bounds;

const TEXTURE_WIDTH =
    PIXEL_WIDTH + TEXTURE_PAD * 2;

const TEXTURE_HEIGHT =
    PIXEL_HEIGHT + TEXTURE_PAD * 2;


/* ========================================================
   RESPONSIVE ORTHOGRAPHIC CAMERA

   The pen's nib and handwriting share one coordinate
   system without perspective-related displacement.
   ======================================================== */

function AutographCamera() {
    const {
        camera,
        size,
        invalidate,
    } = useThree();

    useLayoutEffect(() => {
        if (
            !(camera instanceof THREE.OrthographicCamera)
        ) {
            return;
        }

        camera.position.set(0, 0, 20);

        camera.lookAt(0, 0, 0);

        camera.zoom = Math.max(
            0.001,
            Math.min(
                size.width / 13.25,
                size.height / 6.7,
            ),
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
   PHYSICAL METALLIC SIGNATURE

   No traced substitute geometry.
   No flat text.
   No PNG signature displayed on screen.
   ======================================================== */

export function RevealingAlloySignature({
    progress,
}: SceneProps) {
    const texture = useLoader(
        THREE.TextureLoader,
        '/images/autograph-reveal-times.png',
    );

    const revealUniform = useMemo(
        () => ({
            value: 0,
        }),
        [],
    );

    useMemo(() => {
        texture.colorSpace =
            THREE.NoColorSpace;

        texture.flipY = false;

        texture.minFilter =
            THREE.NearestFilter;

        texture.magFilter =
            THREE.NearestFilter;

        texture.generateMipmaps = false;

        texture.wrapS =
            THREE.ClampToEdgeWrapping;

        texture.wrapT =
            THREE.ClampToEdgeWrapping;

        texture.needsUpdate = true;

    }, [texture]);

    const geometry = useMemo(
        () => createSignatureGeometry(
            SIGNATURE_DEPTH,
            SIGNATURE_BEVEL,
        ),
        [],
    );

    const material = useMemo(() => {
        // Exact approved metallic material.

        const physical =
            new THREE.MeshPhysicalMaterial({
                color: '#686166',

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
            });

        physical.onBeforeCompile = (shader) => {
            shader.uniforms.uAutographProgress =
                revealUniform;

            shader.uniforms.uAutographTimes = {
                value: texture,
            };

            shader.vertexShader =
                shader.vertexShader.replace(
                    '#include <common>',
                    `
                    #include <common>

                    varying vec2 vAutographUV;
                    `,
                );

            shader.vertexShader =
                shader.vertexShader.replace(
                    '#include <begin_vertex>',
                    `
                    #include <begin_vertex>

                    float pixelX =
                        position.x
                        * ${PIXEL_WIDTH.toFixed(1)}
                        / ${SIGNATURE_WIDTH.toFixed(1)}
                        + ${(
                            PIXEL_WIDTH / 2
                            + TEXTURE_PAD
                            + 0.5
                        ).toFixed(3)};

                    float pixelY =
                        -position.y
                        * ${PIXEL_WIDTH.toFixed(1)}
                        / ${SIGNATURE_WIDTH.toFixed(1)}
                        + ${(
                            PIXEL_HEIGHT / 2
                            + TEXTURE_PAD
                            + 0.5
                        ).toFixed(3)};

                    vAutographUV = vec2(
                        pixelX / ${TEXTURE_WIDTH.toFixed(1)},
                        pixelY / ${TEXTURE_HEIGHT.toFixed(1)}
                    );
                    `,
                );

            shader.fragmentShader =
                shader.fragmentShader.replace(
                    '#include <common>',
                    `
                    #include <common>

                    varying vec2 vAutographUV;

                    uniform sampler2D uAutographTimes;

                    uniform float uAutographProgress;
                    `,
                );

            shader.fragmentShader =
                shader.fragmentShader.replace(
                    '#include <clipping_planes_fragment>',
                    `
                    #include <clipping_planes_fragment>

                    if (uAutographProgress <= 0.0) {
                        discard;
                    }

                    if (uAutographProgress < 1.0) {

                        vec2 encoded = texture2D(
                            uAutographTimes,
                            vAutographUV
                        ).rg;

                        float highByte =
                            floor(
                                encoded.r * 255.0 + 0.5
                            );

                        float lowByte =
                            floor(
                                encoded.g * 255.0 + 0.5
                            );

                        float revealTime = (
                            highByte * 256.0 + lowByte
                        ) / 65535.0;

                        if (
                            revealTime > uAutographProgress
                        ) {
                            discard;
                        }
                    }
                    `,
                );
        };

        physical.customProgramCacheKey =
            () => 'aether-autograph-reveal-v1';

        return physical;

    }, [
        texture,
        revealUniform,
    ]);

    const { invalidate } = useThree();

    useLayoutEffect(() => {
        revealUniform.value =
            THREE.MathUtils.clamp(progress, 0, 1);

        invalidate();

    }, [
        progress,
        revealUniform,
        invalidate,
    ]);

    useEffect(() => {
        return () => geometry.dispose();
    }, [geometry]);

    useEffect(() => {
        return () => material.dispose();
    }, [material]);

    return (
        <mesh
            geometry={geometry}
            material={material}
            dispose={null}
        />
    );
}


/* ========================================================
   THE AUTOGRAPH RITUAL

   The existing pen travels over the physical surface.
   Revealing stops entirely during pen lifts.
   ======================================================== */

function AutographComposition({
    progress,
}: SceneProps) {
    const frame =
        getAutographFrame(progress);

    return (
        <group position={[0, -0.85, 0]}>

            <RevealingAlloySignature
                progress={frame.inkProgress}
            />

            <AlloyPen
                progress={frame.capProgress}

                scrubbed

                position={frame.position}

                rotation={frame.rotation}

                scale={PEN_SCALE}

                engraving
            />

        </group>
    );
}


/* ========================================================
   SHARED METALLIC STUDIO
   ======================================================== */

export default function AutographRitualScene({
    progress,
}: SceneProps) {
    return (
        <Canvas
            orthographic

            frameloop="demand"

            dpr={[1, 1.75]}

            camera={{
                position: [0, 0, 20],
                near: 0.1,
                far: 100,
                zoom: 80,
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

            fallback={
                <div className="flex h-full items-center justify-center text-sm">
                    WebGL is required for this preview.
                </div>
            }
        >
            <AutographCamera />

            <SignatureEnvironment />

            <ambientLight intensity={0.65} />

            <directionalLight
                position={[4, 5, 6]}
                intensity={3.1}
                color="#FFF1DC"
            />

            <directionalLight
                position={[-5, 2, 4]}
                intensity={2.2}
                color="#D1D7E2"
            />

            <pointLight
                position={[2, -3, 4]}
                intensity={7}
                color="#D99A76"
            />

            <Suspense fallback={null}>

                <AutographComposition
                    progress={progress}
                />

            </Suspense>
        </Canvas>
    );
}