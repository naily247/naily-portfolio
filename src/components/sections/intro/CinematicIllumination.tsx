'use client';

import {
    phase,
    clamp,
} from './awakening-choreography';

type Props = {
    progress: number;
    originX?: number;
    originY?: number;
};

/* ======================================================
   AETHER & ALLOY
   ARTIFACT-DRIVEN ILLUMINATION

   A continuous optical transition.
   No flashing.
   No abrupt exposure changes.
   ====================================================== */

export default function CinematicIllumination({
    progress,
    originX = 58,
    originY = 24,
}: Props) {
    const p = clamp(progress);

    /*
     * Slowly accumulate illumination.
     * Hold the peak briefly.
     * Gradually restore normal exposure.
     */

    const accumulation = phase(
        p,
        0.04,
        0.44,
    );

    const recovery = phase(
        p,
        0.52,
        0.86,
    );

    const intensity =
        accumulation * (1 - recovery);

    const expansion = phase(
        p,
        0.04,
        0.48,
    );

    const radius =
        35 + expansion * 180;

    const wash =
        Math.pow(intensity, 2.4);

    const core =
        Math.pow(intensity, 0.85);

    const halo =
        intensity * 0.82;

    if (intensity <= 0.0001) {
        return null;
    }

    return (
        <div
            aria-hidden="true"
            className="
                pointer-events-none
                absolute inset-0
                overflow-hidden
            "
        >

            {/* Broad atmospheric illumination */}

            <div
                className="absolute inset-0"
                style={{
                    opacity: halo,

                    background: `
                        radial-gradient(
                            ellipse
                            ${radius}% ${radius}%
                            at ${originX}% ${originY}%,

                            #FFFDF6 0%,
                            #FFF3DC 13%,

                            rgba(255, 227, 184, 0.85)
                            28%,

                            rgba(255, 208, 151, 0.38)
                            52%,

                            transparent 78%
                        )
                    `,
                }}
            />

            {/* Concentrated optical core */}

            <div
                className="absolute inset-0"
                style={{
                    opacity: core * 0.90,

                    background: `
                        radial-gradient(
                            ellipse
                            ${18 + expansion * 50}%
                            ${13 + expansion * 40}%
                            at ${originX}% ${originY}%,

                            rgba(255, 255, 250, 1)
                            0%,

                            rgba(255, 248, 230, 0.90)
                            18%,

                            rgba(255, 225, 182, 0.45)
                            44%,

                            transparent 76%
                        )
                    `,
                }}
            />

            {/* Full-frame exposure wash */}

            <div
                className="absolute inset-0"
                style={{
                    background: '#FFF5E5',
                    opacity: wash,
                }}
            />

        </div>
    );
}