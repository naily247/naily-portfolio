import type {
    RobotChoreographyPose,
} from './ChoreographedRobot';

/* =========================================================
   AETHER & ALLOY
   THE AWAKENING — MASTER CHOREOGRAPHY
   ========================================================= */

export const AWAKENING_DURATION = 12;

export const AWAKENING_PHASES = [
    { progress: 0, label: 'Dormant' },
    { progress: 0.08, label: 'Arrival' },
    { progress: 0.28, label: 'Approach complete' },
    { progress: 0.36, label: 'Inspection' },
    { progress: 0.46, label: 'Contact' },
    { progress: 0.50, label: 'Activation' },
    { progress: 0.60, label: 'Unlocking' },
    { progress: 0.76, label: 'Shells opened' },
    { progress: 0.86, label: 'Cradle elevated' },
    { progress: 0.96, label: 'Artifact revealed' },
    { progress: 1, label: 'Complete' },
] as const;

export const clamp = (value: number) =>
    Math.min(1, Math.max(0, value));

export function phase(
    value: number,
    start: number,
    end: number,
) {
    const t = clamp(
        (value - start) / (end - start),
    );

    return t * t * (3 - 2 * t);
}

function lerp(
    a: number,
    b: number,
    t: number,
) {
    return a + (b - a) * t;
}

/* =========================================================
   CALIBRATION PARAMETERS
   ========================================================= */

export type AwakeningCalibration = {
    robotScale: number;

    robotX: number;
    robotY: number;

    approachStart: number;
    approachEnd: number;

    bodyYaw: number;

    reachAngle: number;
    reachExtension: number;
    reachSwing: number;

    vaultX: number;
    vaultY: number;
    vaultScale: number;
};

export const DEFAULT_CALIBRATION:
    AwakeningCalibration = {
        robotScale: 48,

        robotX: -3,
        robotY: -22,

        approachStart: 15,
        approachEnd: 0.6,

        bodyYaw: 1.05,

        reachAngle: 0.15,
        reachExtension: 1.00,
        reachSwing: 1.40,

        vaultX: 10,
        vaultY: 14.5,
        vaultScale: 0.93,
    };

/* =========================================================
   PIECEWISE TIMELINE MAPPING
   ========================================================= */

const VAULT_CUES = [
    [0, 0],
    [0.46, 0],
    [0.50, 0.12],
    [0.54, 0.24],
    [0.60, 0.32],
    [0.64, 0.40],
    [0.76, 0.65],
    [0.86, 0.78],
    [0.96, 0.94],
    [1, 1],
] as const;

export function getVaultProgress(
    progress: number,
) {
    const p = clamp(progress);

    for (
        let index = 1;
        index < VAULT_CUES.length;
        index++
    ) {
        const [start, from] =
            VAULT_CUES[index - 1];

        const [end, to] =
            VAULT_CUES[index];

        if (p <= end) {
            return lerp(
                from,
                to,
                (p - start) / (end - start),
            );
        }
    }

    return 1;
}

/* =========================================================
   ROBOT PERFORMANCE
   ========================================================= */

export function getAwakeningPose(
    progress: number,
    config: AwakeningCalibration,
): RobotChoreographyPose {
    const p = clamp(progress);

    /* =========================================
       ACT 01 — PURPOSEFUL APPROACH
       ========================================= */

    const approach =
        phase(p, 0.08, 0.28);

const walkX = config.approachEnd;

    const walkAmount =
        phase(p, 0.08, 0.115) *
        (1 - phase(p, 0.245, 0.28));

const gait = approach * 24 * Math.PI;

    /* =========================================
       ACT 02 — INSPECT THE ACTUATOR
       ========================================= */

    const inspect =
        phase(p, 0.28, 0.36) *
        (1 - phase(p, 0.51, 0.60));

    /* =========================================
       ACT 03 — LEFT-HAND REACH
       ========================================= */

    const reach =
        phase(p, 0.36, 0.46) *
        (1 - phase(p, 0.51, 0.60));

    const press =
        phase(p, 0.46, 0.50) *
        (1 - phase(p, 0.50, 0.54));

    /* =========================================
       ACT 04 — WATCH THE ENCLOSURE OPEN
       ========================================= */

    const observe =
        phase(p, 0.60, 0.76);

    const lookUp =
        phase(p, 0.79, 0.95);

    /* =========================================
       ACT 05 — EXCITED REACTION
       ========================================= */

    const delight =
        phase(p, 0.88, 0.96);

    const anticipation =
        phase(p, 0.88, 0.91) *
        (1 - phase(p, 0.91, 0.925));

    const jumpProgress = clamp(
        (p - 0.925) / 0.06,
    );

    const jump =
        Math.sin(jumpProgress * Math.PI);

    const landing =
        phase(p, 0.982, 0.988) *
        (1 - phase(p, 0.988, 1));

    const celebration =
        phase(p, 0.915, 0.95) *
        (1 - phase(p, 0.97, 1));

    const blink =
        phase(p, 0.305, 0.313) *
        (1 - phase(p, 0.313, 0.323));

    return {
        walkX,
        gait,
        walkAmount,

        /* Face the destination during walking */

        bodyYaw: lerp(
            1.35,
            config.bodyYaw,
            approach,
        ) - observe * 0.12,

        /* Keep attention on the enclosure */

        headYaw:
            0.16 * inspect +
            0.12 * observe,

        headPitch:
            -0.25 * inspect +
            0.12 * observe +
            0.58 * lookUp,

        eyeX:
            -0.16 * inspect -
            0.08 * observe,

        eyeY:
            -0.10 * inspect +
            0.20 * lookUp,

        eyeOpen:
            1 - blink * 0.94,

        joy:
            delight * 0.95,

/* Left arm remains relaxed */

leftArm:
    0.28 +
    celebration * 0.65,

leftSwing: 0,

leftExtension: 0,

/* Right arm operates the actuator */

rightArm:
    0.28 +
    reach * config.reachAngle +
    press * 0.10 +
    celebration * 0.65,

rightSwing:
    reach * config.reachSwing,

rightExtension:
    clamp(
        reach * config.reachExtension +
        press * 0.10,
    ),

        /* Excited hop with anticipation and landing */

        lift:
            jump * 0.85,

        squash:
            press * 0.025 +
            anticipation * 0.055 +
            landing * 0.065,
    };
}

export function getAwakeningLabel(
    progress: number,
) {
    let label: string =
        AWAKENING_PHASES[0].label;

    for (const cue of AWAKENING_PHASES) {
        if (progress >= cue.progress) {
            label = cue.label;
        }
    }

    return label;
}