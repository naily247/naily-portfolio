'use client';

import { useThree } from '@react-three/fiber';

import * as THREE from 'three';

import {
    AlloySpectacles,
} from '../hero/HeroAlloySpectacles';

import {
    OPTICAL_DOCK_ROTATION,
} from '../hero/hero-optical-cradle';

import {
    getWritingPlane,
    type HeroContinuation,
} from './continuous-hero-geometry';

import trajectories from '../hero/autograph-trajectories.json';


/* ============================================================
   AETHER & ALLOY

   THE OPTICAL ARTIFACT

   Seated discovery
   -> Physical extraction
   -> Levitation
   -> Mechanical folding
   -> Flight
   -> Threading
   -> Suspension
   ============================================================ */

type Props = {

    continuation: HeroContinuation;

};

type Size = {

    width: number;

    height: number;

};

type Coordinate = [
    number,
    number,
];

const mix = THREE.MathUtils.lerp;

const phase = (
    value: number,
    start: number,
    end: number,
) =>

    THREE.MathUtils.smoothstep(
        value,
        start,
        end,
    );


/* ============================================================
   ARCHITECTURAL TIMELINE
   ============================================================ */

const TIMELINE = {
    firstSheetStart: 0.275,
    firstSheetEnd: 0.365,

    // Release from the optical cradle.
    extractStart: 0.365,
    extractEnd: 0.380,

    // Lift while remaining completely open.
    liftStart: 0.380,
    liftEnd: 0.390,

    // Travel to the empty left-side stage.
    approachStart: 0.390,
    approachEnd: 0.430,

    // Stationary mechanical folding.
    foldStart: 0.430,
    foldEnd: 0.480,

    // Travel only after folding is complete.
    flightStart: 0.480,
    flightEnd: 0.510,

    // Enter through the free y-tip.
    threadStart: 0.510,
    threadEnd: 0.540,

    secondSheetStart: 0.605,
    secondSheetEnd: 0.685,

} as const;

/* ============================================================
   PHYSICAL CALIBRATION
   ============================================================ */

const CALIBRATION = {
    dockX: 0.795,
    dockY: 0.525,
    dockWidth: 0.275,
    dockHeightLimit: 0.45,

    modelWidth: 5.8,
    hangingWidth: 2.4,

    // Independent left-side folding stage.
    foldingStageX: 0.275,
    foldingStageY: 0.625,
    foldingStageWidth: 0.235,
    foldingStageHeightLimit: 0.38,

finalHookX: 550,
finalHookY: 405,
hookDepth: 0,

suspensionDrop: 0.055,

    extractionDepth: 0.045,
    liftHeight: 0.075,

    approachArc: 0.045,
    flightHeight: 0.055,
} as const;

/* ============================================================
   SHARED METAL SHEET TRANSFORM

   Match the existing physical descent.

   Keep all fixtures mounted on their
   respective architectural surfaces.
   ============================================================ */

function interpolateCue(

    value: number,

    times: number[],

    values: number[],

) {

    if (value <= times[0]) {

        return values[0];

    }

    for (let i = 1; i < times.length; i++) {

        if (value <= times[i]) {

            return mix(

                values[i - 1],

                values[i],

                (value - times[i - 1])
                /
                (times[i] - times[i - 1]),

            );

        }

    }

    return values[values.length - 1];

}


function getSheetTransform(

    story: number,

    start: number,

    end: number,

) {

    const duration =
        end - start;

    const times = [

        start,

        start + duration * 0.20,

        start + duration * 0.74,

        end,

    ];

    return {

        x: interpolateCue(

            story,

            times,

            [0, 0, -1.2, -2.5],

        ),

        y: interpolateCue(

            story,

            times,

            [0, 1.5, 78, 112],

        ),

        angle:

            THREE.MathUtils.degToRad(

                interpolateCue(

                    story,

                    times,

                    [0, 0, -0.65, -1.2],

                ),

            ),

    };

}


function transformSheetPoint(

    x: number,

    y: number,

    size: Size,

    transform:
        ReturnType<typeof getSheetTransform>,

) {

    const originX =
        size.width * 0.78;

    const originY =
        size.height * 0.72;

    const localX =
        x - originX;

    const localY =
        y - originY;

    const angle =
        transform.angle;

    return {

        x:

            originX

            + localX * Math.cos(angle)

            - localY * Math.sin(angle)

            + size.width * transform.x / 100,

        y:

            originY

            + localX * Math.sin(angle)

            + localY * Math.cos(angle)

            + size.height * transform.y / 100,

    };

}


/* ============================================================
   FIRST METALLIC LAYER OCCLUSION
   ============================================================ */

function getFirstSheetClippingPlane(

    camera: THREE.Camera,

    size: Size,

    story: number,

    screenToWorld: (
        x: number,
        y: number,
    ) => THREE.Vector3,

) {

    if (
        story >= TIMELINE.firstSheetEnd
    ) {

        return null;

    }

    const transform = getSheetTransform(

        story,

        TIMELINE.firstSheetStart,

        TIMELINE.firstSheetEnd,

    );

    const left =
        transformSheetPoint(

            0,

            0,

            size,

            transform,

        );

    const right =
        transformSheetPoint(

            size.width,

            0,

            size,

            transform,

        );

    const clippingPlane =
        new THREE.Plane().setFromCoplanarPoints(

            camera.getWorldPosition(
                new THREE.Vector3(),
            ),

            screenToWorld(
                left.x,
                left.y,
            ),

            screenToWorld(
                right.x,
                right.y,
            ),

        );

    const exposedRegion =
        screenToWorld(

            size.width * 0.8,

            -size.height,

        );

    if (

        clippingPlane.distanceToPoint(
            exposedRegion,
        ) < 0

    ) {

        clippingPlane.negate();

    }

    return clippingPlane;

}


/* ============================================================
   REAL SIGNATURE TAIL

   Use the actual handwriting trajectory.

   Travel from its free terminal tip
   towards the approved hanging position.
   ============================================================ */

function createTailRoute() {

    const points =
        trajectories.strokes[0].points;

    let closestIndex =
        points.length - 1;

    let closestDistance =
        Infinity;

    for (
        let i = points.length - 1;
        i >= 0;
        i--
    ) {

        const [x, y] =
            points[i];

        const distance =
            Math.hypot(

                x - CALIBRATION.finalHookX,

                y - CALIBRATION.finalHookY,

            );

        if (distance < closestDistance) {

            closestDistance = distance;

            closestIndex = i;

        }

    }

    const route: Coordinate[] =
        points

            .slice(closestIndex)

            .reverse()

            .map(([x, y]) => [x, y]);

    const cumulative = [0];

    for (let i = 1; i < route.length; i++) {

        cumulative.push(

            cumulative[i - 1]

            +

            Math.hypot(

                route[i][0]
                    - route[i - 1][0],

                route[i][1]
                    - route[i - 1][1],

            ),

        );

    }

    return {

        route,

        cumulative,

        length:
            cumulative[cumulative.length - 1],

    };

}

const TAIL =
    createTailRoute();


function sampleTail(
    progress: number,
): Coordinate {

    const distance =

        TAIL.length

        * THREE.MathUtils.clamp(
            progress,
            0,
            1,
        );

    for (

        let i = 1;

        i < TAIL.route.length;

        i++

    ) {

        if (

            distance
            <=
            TAIL.cumulative[i]

        ) {

            const amount =

                (
                    distance
                    - TAIL.cumulative[i - 1]
                )

                /

                Math.max(

                    0.000001,

                    TAIL.cumulative[i]
                    - TAIL.cumulative[i - 1],

                );

            return [

                mix(

                    TAIL.route[i - 1][0],

                    TAIL.route[i][0],

                    amount,

                ),

                mix(

                    TAIL.route[i - 1][1],

                    TAIL.route[i][1],

                    amount,

                ),

            ];

        }

    }

    return TAIL.route[
        TAIL.route.length - 1
    ];

}


function getSignatureHook(

    plane:
        ReturnType<typeof getWritingPlane>,

    point: Coordinate,

) {

    const {
        width,
        height,
    } = trajectories.bounds;

    const pixelScale =

        trajectories.modelWidth

        / width;

    return new THREE.Vector3(

        (point[0] - width / 2)
            * pixelScale,

        -(point[1] - height / 2)
            * pixelScale,

        CALIBRATION.hookDepth,

    )

        .multiplyScalar(
            plane.scale,
        )

        .applyQuaternion(
            plane.quaternion,
        )

        .add(
            plane.position,
        );

}


/* ============================================================
   CONTINUOUS SPECTACLE CHOREOGRAPHY
   ============================================================ */

export default function ContinuousSpectacles({

    continuation,

}: Props) {

    const {
        camera,
        size,
    } = useThree();

    const story =
        continuation.story;

    const plane =
        getWritingPlane(

            camera,

            size,

            continuation,

        );

    /* ========================================================
       INDEPENDENT SCROLL-CONTROLLED PHASES
       ======================================================== */

    const extraction = phase(
        story,
        TIMELINE.extractStart,
        TIMELINE.extractEnd,
    );

    const lift = phase(
        story,
        TIMELINE.liftStart,
        TIMELINE.liftEnd,
    );

    const approach = phase(
        story,
        TIMELINE.approachStart,
        TIMELINE.approachEnd,
    );

    const fold = phase(
        story,
        TIMELINE.foldStart,
        TIMELINE.foldEnd,
    );

    const flight = phase(
        story,
        TIMELINE.flightStart,
        TIMELINE.flightEnd,
    );

    const thread = phase(
        story,
        TIMELINE.threadStart,
        TIMELINE.threadEnd,
    );

    /* ========================================================
       RESTING POSE

       Exactly shared by the open optical
       model and its custom cradle.
       ======================================================== */

    const dockX =
        size.width * CALIBRATION.dockX;

    const dockY =
        size.height * CALIBRATION.dockY;

    const dockPosition =
        plane.screenToWorld(

            dockX,

            dockY,

        );

    const dockRotation =
        plane.quaternion.clone().multiply(

            new THREE.Quaternion().setFromEuler(

                new THREE.Euler(

                    ...OPTICAL_DOCK_ROTATION,

                ),

            ),

        );

    const dockWidth =
        Math.min(

            size.width
                * CALIBRATION.dockWidth,

            size.height
                * CALIBRATION.dockHeightLimit,

        );

    const dockScale =

        plane.worldPerPixel

        * dockWidth

        / CALIBRATION.modelWidth;


    /* ========================================================
       CRADLE REMAINS PART OF SECOND METAL
       ======================================================== */

    const secondSheetTransform =
        getSheetTransform(

            story,

            TIMELINE.secondSheetStart,

            TIMELINE.secondSheetEnd,

        );

    const cradleAnchor =
        transformSheetPoint(

            dockX,

            dockY,

            size,

            secondSheetTransform,

        );

    const cradlePosition =
        plane.screenToWorld(

            cradleAnchor.x,

            cradleAnchor.y,

        );

    const cradleRotation =
        plane.quaternion.clone().multiply(

            new THREE.Quaternion().setFromEuler(

                new THREE.Euler(

                    0,

                    0,

                    -secondSheetTransform.angle,

                ),

            ),

        );


    /* ========================================================
       HANGING POSITION

       First reach the terminal y-tip.

       Then thread along its actual
       handwritten tail.
       ======================================================== */


    const hangingRotation =
        plane.quaternion.clone().multiply(

            new THREE.Quaternion().setFromEuler(

                new THREE.Euler(

                    0.10,

                    -0.16,

                    -1.12,

                ),

            ),

        );

    const hangingScale =

        plane.scale

        * CALIBRATION.hangingWidth

        / CALIBRATION.modelWidth;


    /* ========================================================
       PHYSICAL EXTRACTION

       The spectacles remain completely open while
       separating from their optical cradle.
       ======================================================== */

    const upward = new THREE.Vector3(
        0, 1, 0,
    ).applyQuaternion(
        plane.quaternion,
    );

    const forward = new THREE.Vector3(
        0, 0, 1,
    ).applyQuaternion(
        plane.quaternion,
    );

    const extractionDistance =
        size.height
        * CALIBRATION.extractionDepth
        * plane.worldPerPixel
        * extraction;

    const liftDistance =
        size.height
        * CALIBRATION.liftHeight
        * plane.worldPerPixel
        * lift;

    const extractedPosition =
        dockPosition.clone()
            .addScaledVector(
                forward,
                extractionDistance,
            )
            .addScaledVector(
                upward,
                liftDistance,
            );


    /* ========================================================
       LEFT-SIDE OPTICAL TRANSFORMATION STAGE

       This is a spatial destination, not another
       visible platform or decorative container.

       The spectacles float freely below the signature.
       ======================================================== */

    const foldingStagePosition =
        plane.screenToWorld(
            size.width * CALIBRATION.foldingStageX,
            size.height * CALIBRATION.foldingStageY,
        )
        .addScaledVector(
            forward,
            size.height
                * 0.035
                * plane.worldPerPixel,
        );

    const foldingStageWidth = Math.min(
        size.width
            * CALIBRATION.foldingStageWidth,

        size.height
            * CALIBRATION.foldingStageHeightLimit,
    );

    const foldingStageScale =
        plane.worldPerPixel
        * foldingStageWidth
        / CALIBRATION.modelWidth;


    /* ========================================================
       OPEN PRESENTATION ROTATION

       A slight three-quarter orientation exposes
       both temples during mechanical folding.
       ======================================================== */

const foldingStageRotation =
    plane.quaternion.clone().multiply(
        new THREE.Quaternion().setFromEuler(
            new THREE.Euler(
                0.16,
                -0.07,
                -0.03,
            ),
        ),
    );

const foldedStageRotation =
    plane.quaternion.clone().multiply(
        new THREE.Quaternion().setFromEuler(
            new THREE.Euler(
                0.10,
                0.14,
                -0.03,
            ),
        ),
    );


    /* ========================================================
       FIRST FLIGHT

       Cradle -> empty left-side stage.

       Folding remains zero throughout this movement.
       ======================================================== */

    const approachArc =
        Math.sin(Math.PI * approach)
        * size.height
        * CALIBRATION.approachArc
        * plane.worldPerPixel;

    const position =
        extractedPosition.clone()
            .lerp(
                foldingStagePosition,
                approach,
            )
            .addScaledVector(
                upward,
                approachArc,
            );

const quaternion =
    dockRotation.clone().slerp(
        foldingStageRotation,
        approach,
    );

quaternion.slerp(
    foldedStageRotation,
    fold,
);

    let scale = mix(
        dockScale,
        foldingStageScale,
        approach,
    );


    /* ========================================================
       STATIONARY MECHANICAL FOLDING

       Between approachEnd and foldEnd:

       - Position remains unchanged.
       - Scale remains unchanged.
       - Orientation remains unchanged.
       - Only the articulated temples move.

       The object does not travel towards the signature
       until folding has been completed.
       ======================================================== */


        /* ========================================================
       PHYSICAL ENTRY CLEARANCE

       Calculate the outward direction of the free
       signature tip using the actual tail trajectory.
       ======================================================== */

    const terminalHookPosition =
        getSignatureHook(
            plane,
            sampleTail(0),
        );

    const innerTailPosition =
        getSignatureHook(
            plane,
            sampleTail(0.06),
        );

    const outwardDirection =
        terminalHookPosition.clone()
            .sub(innerTailPosition)
            .normalize();

    const clearanceDistance =
        CALIBRATION.modelWidth
        * hangingScale
        * 0.42;

    const preEntryPosition =
        terminalHookPosition.clone()
            .addScaledVector(
                outwardDirection,
                clearanceDistance,
            );


    /* ========================================================
       SECOND FLIGHT

       Travel beyond the free signature tip.

       Do not intersect the signature during approach.
       ======================================================== */

    if (flight > 0) {

        position.copy(
            foldingStagePosition,
        ).lerp(
            preEntryPosition,
            flight,
        );

        const flightArc =
            Math.sin(Math.PI * flight)
            * size.height
            * CALIBRATION.flightHeight
            * plane.worldPerPixel;

        position.addScaledVector(
            upward,
            flightArc,
        );

quaternion.copy(
    foldedStageRotation,
).slerp(
    hangingRotation,
    flight,
);

        scale = mix(
            foldingStageScale,
            hangingScale,
            flight,
        );
    }


    /* ========================================================
       CONTROLLED OPTICAL INSERTION

       01. Hold outside the signature.
       02. Approach the terminal tip.
       03. Enter through the free end.
       04. Slide along the handwritten tail.
       ======================================================== */

    if (flight >= 1) {

        const insertion =
            phase(
                thread,
                0.10,
                0.48,
            );

        const tailTravel =
            phase(
                thread,
                0.48,
                1,
            );

        if (thread <= 0.48) {

            position.copy(
                preEntryPosition,
            ).lerp(
                terminalHookPosition,
                insertion,
            );

        } else {

            position.copy(
                getSignatureHook(
                    plane,
                    sampleTail(tailTravel),
                ),
            );

        }

        quaternion.copy(
            hangingRotation,
        );

        scale = hangingScale;
    }

/* ========================================================
   PHYSICAL HOOK CLEARANCE AND SUSPENSION

   Approach above the free signature tip.
   Gradually lower the optical frame during threading.
   Preserve the calibrated final hanging position.
   ======================================================== */

const opticalWidth =
    CALIBRATION.modelWidth * hangingScale;

const entryClearance =
    opticalWidth * 0.085;

const suspensionDrop =
    opticalWidth * CALIBRATION.suspensionDrop;

const overheadClearance =
    flight
    * (1 - phase(thread, 0.12, 0.66));

const suspension =
    phase(thread, 0.72, 1);

position.addScaledVector(
    upward,

    entryClearance * overheadClearance
    - suspensionDrop * suspension,
);

/* ========================================================
   HERO → HEADER OPTICAL ARTIFACT TRANSFER

   Preserve the folded temples and calibrated
   physical hook.

   Release from the signature.
   Travel through a gentle suspended arc.
   Settle on the contact button.
   ======================================================== */

const header =
    continuation.header;

if (header) {

    const travel =
        phase(
            header.progress,
            0.08,
            1,
        );

    const destination =
        plane.screenToWorld(
            header.spectacles.x,
            header.spectacles.y,
        );

    position.lerp(
        destination,
        travel,
    );


    /* Airborne clearance during the journey. */

    const flightClearance =
        Math.sin(Math.PI * travel)
        * size.height
        * 0.035
        * plane.worldPerPixel;

    position.addScaledVector(
        upward,
        flightClearance,
    );


    /* Preserve the genuine hanging orientation. */

    quaternion.slerp(
        hangingRotation,
        travel,
    );


    /* Gentle reversible pendulum motion. */

    const swing =
        Math.sin(
            travel * Math.PI * 2,
        )
        *
        Math.sin(
            travel * Math.PI,
        )
        *
        THREE.MathUtils.degToRad(11);

    quaternion.multiply(
        new THREE.Quaternion()
            .setFromAxisAngle(
                new THREE.Vector3(0, 0, 1),
                swing,
            ),
    );


    /* Responsive physical scale at the header. */

    const destinationScale =
        plane.worldPerPixel
        * header.spectacles.width
        / CALIBRATION.modelWidth;

    scale = mix(
        scale,
        destinationScale,
        travel,
    );
}

    /* ========================================================
       PHYSICAL OCCLUSION
       ======================================================== */

    const clippingPlane =
        getFirstSheetClippingPlane(

            camera,

            size,

            story,

            plane.screenToWorld,

        );

    const visible =
        story >= TIMELINE.firstSheetStart;


    /* ========================================================
       INDEPENDENT CRADLE AND SPECTACLE POSES
       ======================================================== */

    return (

        <AlloySpectacles

            foldProgress={fold}

            anchorProgress={flight}

            clippingPlane={clippingPlane}

            spectaclesPose={{

                position,

                quaternion,

                scale,

                visible,

            }}

            cradlePose={{

                position: cradlePosition,

                quaternion: cradleRotation,

                scale: dockScale,

                visible:

                    visible

                    &&

                    story < TIMELINE.secondSheetEnd,

            }}

        />

    );

}