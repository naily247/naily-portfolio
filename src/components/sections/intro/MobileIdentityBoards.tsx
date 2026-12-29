'use client';

import {
    memo,
    useEffect,
    useLayoutEffect,
    useMemo,
    useState,
} from 'react';

import { useThree } from '@react-three/fiber';
import { useMotionValue } from 'motion/react';
import * as THREE from 'three';

import {
    buildCopperInsignia,
    disposeCopperInsignia,
} from '../hero/hero-copper-insignia';

import {
    createCarrierLayout,
} from './MobileInsigniaCarriers';

import {
    MobileInsigniaMeshes,
} from './MobileInsigniaMeshes';

import {
    useMobileProjection,
    getMobileCanvasMetrics,
} from './MobileOpticalArtifacts';

import {
    getWritingPlane,
} from './continuous-hero-geometry';

import { phase } from './awakening-choreography';

const UNIT = 0.01;

const BOARD_HEIGHT = 158;
const BOARD_GAP = 0.30;
const CARRIER_GAP = 0.13;

const Insignia = memo(MobileInsigniaMeshes);

function rectangle(
    w: number,
    h: number,
    r: number,
) {
    const s = new THREE.Shape();

    const x = -w / 2;
    const y = -h / 2;

    s.moveTo(x + r, y);

    s.lineTo(x + w - r, y);

    s.quadraticCurveTo(
        x + w, y,
        x + w, y + r,
    );

    s.lineTo(x + w, y + h - r);

    s.quadraticCurveTo(
        x + w, y + h,
        x + w - r, y + h,
    );

    s.lineTo(x + r, y + h);

    s.quadraticCurveTo(
        x, y + h,
        x, y + h - r,
    );

    s.lineTo(x, y + r);

    s.quadraticCurveTo(
        x, y,
        x + r, y,
    );

    s.closePath();

    return s;
}

function calibratedAssets() {
    // Retain the genuine desktop-machined letter contours.

    const geometry = buildCopperInsignia(
        1000,
        320,
        790,
        163.2,
    );

    if (!geometry) {
        throw new Error(
            'Mobile insignia geometry could not be constructed.'
        );
    }

    const rack = createCarrierLayout(
        geometry,
        360 / 0.38,
        900,
    );

    const width = Math.max(
        360,
        rack.width / UNIT,
    );

    const copper = rectangle(
        width,
        BOARD_HEIGHT,
        5,
    );

    // Actual openings, not decorative text.

    copper.holes.push(...geometry.openings);

    const face = new THREE.ShapeGeometry(
        copper,
        12,
    );

    face.scale(UNIT, UNIT, UNIT);

    // Machined perimeter and solid rear plate.

    const rimShape = rectangle(
        width,
        BOARD_HEIGHT,
        5,
    );

    rimShape.holes.push(
        rectangle(
            width - 6,
            BOARD_HEIGHT - 6,
            2,
        ),
    );

    const sides = new THREE.ExtrudeGeometry(
        rimShape,
        {
            depth: 9,
            bevelEnabled: false,
            curveSegments: 12,
        },
    );

    sides.scale(UNIT, UNIT, UNIT);

    const back = new THREE.ExtrudeGeometry(
        rectangle(width, BOARD_HEIGHT, 5),
        {
            depth: 8,
            bevelEnabled: false,
            curveSegments: 12,
        },
    );

    back.scale(UNIT, UNIT, UNIT);

    return {
        geometry,
        rack,
        width,
        face,
        sides,
        back,
    };
}

function PhysicalBoards({
    progress,
}: {
    progress: number;
}) {
    const projection = useMobileProjection();

    const {
        frame,
        camera,
        size,
    } = projection;

    const { invalidate } = useThree();

    const assets = useMemo(
        calibratedAssets,
        [],
    );

    const materials = useMemo(() => ({
        face: new THREE.MeshPhysicalMaterial({
            color: '#C89574',
            metalness: 0.88,
            roughness: 0.36,
            envMapIntensity: 1.05,
            side: THREE.DoubleSide,
        }),

        rim: new THREE.MeshPhysicalMaterial({
            color: '#D8B393',
            metalness: 0.96,
            roughness: 0.24,
            envMapIntensity: 1.15,
            side: THREE.DoubleSide,
        }),

        wall: new THREE.MeshPhysicalMaterial({
            color: '#95684E',
            metalness: 0.88,
            roughness: 0.36,
            envMapIntensity: 0.95,
            side: THREE.DoubleSide,
        }),
    }), []);

    useEffect(() => () => {
        disposeCopperInsignia(assets.geometry);

        assets.face.dispose();
        assets.sides.dispose();
        assets.back.dispose();

        Object.values(materials).forEach(
            material => material.dispose(),
        );

    }, [assets, materials]);

    // Match the approved mobile identity composition.

    const signatureWidth = Math.min(
        frame.viewportWidth - 48,
        460,
    );

    const boardTop =
        96 +
        signatureWidth * 850 / 1851 +
        24;

    const totalHeight =
        BOARD_HEIGHT +
        (
            BOARD_GAP +
            assets.rack.height * 2 +
            CARRIER_GAP
        ) / UNIT;

    // Adapt the physical assembly to shorter portrait screens.

    const factor = Math.min(
        signatureWidth / assets.width,

        Math.max(
            180,
            frame.viewportHeight - boardTop - 34,
        ) / totalHeight,
    );

    const entryDrop =
        frame.viewportHeight *
        UNIT / factor +
        0.9;

    const layout = useMemo(() => {
        const y1 =
            -BOARD_HEIGHT * UNIT / 2 -
            BOARD_GAP -
            assets.rack.height / 2;

        const y2 =
            y1 -
            assets.rack.height -
            CARRIER_GAP;

        return {
            ...assets.rack,

            x: 0,
            z: 0.13,

            centers: [y1, y2],

            poleY: (y1 + y2) / 2,

            poleHeight:
                assets.rack.height * 2 +
                CARRIER_GAP +
                0.24,

            entryDrop,
        };

    }, [assets, entryDrop]);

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

    const { frameTop } =
        getMobileCanvasMetrics(frame);

    const position = plane.screenToWorld(
        frame.width * 0.55,

        boardTop +
        BOARD_HEIGHT * factor / 2 -
        frameTop,
    );

    const scale =
        plane.worldPerPixel *
        factor / UNIT;

    // Preserve the approved arrival and rack rotation.
    // Extend the original physical letter transport and seating.
    const p = progress <= 1
        ? progress * 0.690
        : 0.690 + (progress - 1) * (0.950 - 0.690);

    const carrierProgress = useMotionValue(0);

    useLayoutEffect(() => {
        carrierProgress.set(p);
        invalidate();

    }, [carrierProgress, p, invalidate]);

    // Copper travels upwards from below the actual screen.

    const copperOffset =
        -entryDrop *
        (1 - phase(p, 0.015, 0.25));

    return (
        <group
            position={position}
            quaternion={plane.quaternion}
            scale={scale}
            visible={progress > 0}
        >
            <group
                position={[0, copperOffset, 0]}
                dispose={null}
            >
                <mesh
                    geometry={assets.face}
                    material={materials.face}
                />

                <mesh
                    geometry={assets.sides}
                    material={materials.rim}
                    position={[0, 0, -0.091]}
                />

                <mesh
                    geometry={assets.back}
                    material={materials.wall}
                    position={[0, 0, -0.17]}
                />
            </group>

            <Insignia
                geometry={assets.geometry}

                copperFace={materials.face}
                copperRim={materials.rim}
                copperWall={materials.wall}

                order={20}
                progress={carrierProgress}
                layout={layout}
                copperOffset={copperOffset}
            />
        </group>
    );
}

export default function MobileIdentityBoards({
    prepare,
    progress,
}: {
    prepare: boolean;
    progress: number;
}) {
    const [ready, setReady] = useState(prepare);

    useEffect(() => {
        if (prepare) setReady(true);
    }, [prepare]);

    // Construct near the optical finale.
    // Retain models during reverse scrolling.

    return ready || prepare
        ? <PhysicalBoards progress={progress} />
        : null;
}
