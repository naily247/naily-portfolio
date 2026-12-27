'use client';

import {
    useLayoutEffect,
    useRef,
    useState,
} from 'react';

import type {
    ReactNode,
    RefObject,
} from 'react';

import { createPortal } from 'react-dom';

import {
    CHAIN_TIMINGS,
    PULL_START,
} from '../hero/hero-chain-motion';


export const HEADER_FLIGHT_START =
    CHAIN_TIMINGS.left.start;

export const HEADER_FLIGHT_END =
    (
        CHAIN_TIMINGS.right.engage
        + PULL_START
    ) / 2;


/* ========================================================
   PHYSICAL HEADER DESTINATIONS
   ======================================================== */

type ArtifactTarget = {
    x: number;
    y: number;
    width: number;
};

export type HeaderTargets = {
    signature: ArtifactTarget;
    spectacles: ArtifactTarget;
};

export type HeaderArtifactTransfer =
    HeaderTargets & {
        progress: number;
    };


/* ========================================================
   MEASURE THE EXISTING HEADER RECEPTION POINTS
   ======================================================== */

function sameTarget(
    a: ArtifactTarget,
    b: ArtifactTarget,
) {
    return (
        Math.abs(a.x - b.x) < 0.25
        &&
        Math.abs(a.y - b.y) < 0.25
        &&
        Math.abs(a.width - b.width) < 0.25
    );
}


export function useHeaderArtifactTargets(
    stageRef: RefObject<HTMLDivElement | null>,
    enabled: boolean,
) {
    const [targets, setTargets] =
        useState<HeaderTargets | null>(null);

    useLayoutEffect(() => {

        if (!enabled) {
            setTargets(null);
            return;
        }

        const stage = stageRef.current;

        const signature =
            document.querySelector<HTMLElement>(
                '[data-header-signature-target]',
            );

        const contact =
            document.querySelector<HTMLElement>(
                '[data-header-glasses-target]',
            );

        if (!stage || !signature || !contact) {
            return;
        }

        let frame = 0;

        const measure = () => {

            const stageRect =
                stage.getBoundingClientRect();

            const signRect =
                signature.getBoundingClientRect();

            const buttonRect =
                contact.getBoundingClientRect();

            if (
                signRect.width <= 0
                ||
                buttonRect.width <= 0
            ) {
                setTargets(null);
                return;
            }

            const signatureAspect =
                1733 / 466;

            const signatureWidth = Math.max(
                1,

                Math.min(
                    signature.clientWidth - 12,

                    (signature.clientHeight - 12)
                    * signatureAspect,
                ),
            );

            const spectaclesWidth = Math.max(
                44,

                Math.min(
                    76,
                    buttonRect.width * 0.46,
                ),
            );

            const next: HeaderTargets = {

                signature: {
                    x:
                        signRect.left
                        - stageRect.left
                        + signRect.width / 2,

                    y:
                        signRect.top
                        + signRect.height / 2,

                    width:
                        signatureWidth,
                },

                spectacles: {
                    x:
                        buttonRect.right
                        - stageRect.left
                        - 5,

                    y:
                        buttonRect.bottom - 4,

                    width:
                        spectaclesWidth,
                },
            };

            setTargets(previous => {

                if (
                    previous
                    &&
                    sameTarget(
                        previous.signature,
                        next.signature,
                    )
                    &&
                    sameTarget(
                        previous.spectacles,
                        next.spectacles,
                    )
                ) {
                    return previous;
                }

                return next;
            });
        };


        const schedule = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(measure);
        };

        const observer =
            new ResizeObserver(schedule);

        observer.observe(stage);
        observer.observe(signature);
        observer.observe(contact);

        window.addEventListener(
            'resize',
            schedule,
        );

        measure();
        schedule();

        return () => {

            observer.disconnect();

            cancelAnimationFrame(frame);

            window.removeEventListener(
                'resize',
                schedule,
            );
        };

    }, [stageRef, enabled]);

    return targets;
}


/* ========================================================
   PERSISTENT ARTIFACT CANVAS

   Preserve the original renderer and its scene.

   Before the handoff:
   The canvas belongs to the Hero stage.

   During and after the handoff:
   The same canvas occupies a fixed viewport layer,
   allowing the physical objects to pass into the header.

   Reverse scrolling returns it to the Hero stage.
   ======================================================== */

export function PhysicalArtifactPortal({
    elevated,
    children,
}: {
    elevated: boolean;
    children: ReactNode;
}) {
    const slotRef =
        useRef<HTMLDivElement>(null);

    const [host, setHost] =
        useState<HTMLDivElement | null>(null);


    useLayoutEffect(() => {

        const slot = slotRef.current;

        if (!slot) return;

        const element =
            document.createElement('div');

element.setAttribute(
    'aria-hidden',
    'true',
);

element.setAttribute(
    'data-physical-artifact-portal',
    'true',
);

        element.style.cssText = `
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
        `;

        slot.appendChild(element);

        setHost(element);

        return () => {
            element.remove();
        };

    }, []);


    useLayoutEffect(() => {

        const slot = slotRef.current;

        if (!slot || !host) return;


        const update = () => {

            if (elevated) {

                const rect =
                    slot.getBoundingClientRect();

                host.style.cssText = `
                    position: fixed;
                    left: ${rect.left}px;
                    top: 0;
                    width: ${slot.clientWidth}px;
                    height: ${slot.clientHeight}px;
                    z-index: 70;
                    pointer-events: none;
                `;

                if (
                    host.parentElement
                    !== document.body
                ) {
                    document.body.appendChild(host);
                }

            } else {

                host.style.cssText = `
                    position: absolute;
                    inset: 0;
                    width: 100%;
                    height: 100%;
                    pointer-events: none;
                `;

                if (
                    host.parentElement !== slot
                ) {
                    slot.appendChild(host);
                }
            }
        };

        update();

        const observer =
            new ResizeObserver(update);

        observer.observe(slot);

        window.addEventListener(
            'resize',
            update,
        );

        return () => {

            observer.disconnect();

            window.removeEventListener(
                'resize',
                update,
            );
        };

    }, [host, elevated]);


    return (
        <div
            ref={slotRef}
            className="pointer-events-none absolute inset-0"
        >
            {host && createPortal(children, host)}
        </div>
    );
}