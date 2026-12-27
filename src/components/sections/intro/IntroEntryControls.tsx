'use client';

import type { RefObject } from 'react';

import { phase } from './awakening-choreography';

type Props = {
    progress: number;
    heroVisibility: number;

    stageRef: RefObject<HTMLDivElement | null>;
};

export default function IntroEntryControls({
    progress,
    heroVisibility,
    stageRef,
}: Props) {

    const guideOpacity = 1 - heroVisibility;

    const skipOpacity =
        1 - phase(progress, 0.955, 0.99);


    /* ====================================================
       SKIP TO THE EXISTING COMPLETED HERO

       No independent animation.
       No reconstruction of the scroll timeline.

       The existing Hero scroll anchor determines
       the exact destination.
       ==================================================== */

    const skipIntro = () => {

        const about =
            document.getElementById('about');

        const hero = stageRef.current?.closest(
            '[data-continuous-hero="true"]',
        );

        const target =
            about
            ?? hero?.querySelector<HTMLElement>(
                '[data-portfolio-hero]',
            );

        if (!target) return;


        /* Land at the fully revealed metallic About title. */

        const ABOUT_ENTRY_PROGRESS = 0.10;

        const viewportHeight =
            document.documentElement.clientHeight;

        const cinematicAbout =

            Boolean(about)

            && window.matchMedia(
                '(min-width: 1024px) and ' +
                '(prefers-reduced-motion: no-preference)',
            ).matches;

        const scrollDistance = Math.max(

            0,

            target.offsetHeight - viewportHeight,

        );

        const entryOffset =

            cinematicAbout

                ? scrollDistance * ABOUT_ENTRY_PROGRESS

                : 0;

        const top = Math.ceil(

            target.getBoundingClientRect().top

            + window.scrollY

            + entryOffset,

        );


        /* Preserve the existing Lenis instant-scroll system. */

        const event = new CustomEvent(

            'portfolio-instant-scroll',

            {

                detail: { top },

                cancelable: true,

            },

        );

        const useNativeFallback =
            window.dispatchEvent(event);

        if (useNativeFallback) {

            window.scrollTo({

                top,

                behavior: 'auto',

            });

        }


        /* Accessible focus at the new destination. */

        const heading =

            about?.querySelector<HTMLElement>(
                '#about-heading',
            )

            ?? hero?.querySelector<HTMLHeadingElement>(
                'h1',
            );

        if (heading) {

            heading.tabIndex = -1;

            heading.focus({
                preventScroll: true,
            });

        }

    };

    if (progress >= 0.99) return null;

    return (
        <div
            className="intro-entry-controls"

            data-hero-visible={
                heroVisibility > 0.5
                    ? 'true'
                    : 'false'
            }
        >
            {guideOpacity > 0.01 && (
                <div
                    className="intro-entry-guide"

                    style={{
                        opacity: guideOpacity,
                    }}
                >
                    <span className="font-pogonia">
                        Scroll to enter
                    </span>

                    <span
                        className="intro-entry-chevron"
                        aria-hidden="true"
                    />
                </div>
            )}

            <button
                type="button"

                className="
                    intro-skip-button
                    font-pogonia
                "

                style={{
                    opacity: skipOpacity,
                }}

                onClick={skipIntro}

                aria-label="Skip cinematic introduction"
            >
                <span>Skip intro</span>

                <span aria-hidden="true">
                    ↗
                </span>
            </button>
        </div>
    );
}