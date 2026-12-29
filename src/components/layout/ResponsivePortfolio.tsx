'use client';

import {
    useLayoutEffect,
    useRef,
    useSyncExternalStore,
    type ReactNode,
} from 'react';

import dynamic from 'next/dynamic';

import { SiteHeader } from './site-header';

type PortfolioMode = 'desktop' | 'mobile';

const DESKTOP_QUERY = '(min-width: 1024px)';

function LoadingSurface() {
    return (
        <div
            aria-hidden="true"
            className="min-h-[100svh] w-full bg-[#211916]"
        />
    );
}

const MobilePortfolioHero = dynamic(
    () => import(
        '@/components/sections/hero/MobilePortfolioHero'
    ),
    {
        ssr: false,
        loading: LoadingSurface,
    },
);

function subscribe(onChange: () => void) {
    const media = window.matchMedia(DESKTOP_QUERY);

    media.addEventListener('change', onChange);

    return () => {
        media.removeEventListener('change', onChange);
    };
}

function getSnapshot(): PortfolioMode {
    return window.matchMedia(DESKTOP_QUERY).matches
        ? 'desktop'
        : 'mobile';
}

function getServerSnapshot(): null {
    return null;
}

export function ResponsivePortfolio({
    children,
}: {
    children: ReactNode;
}) {
    const mode = useSyncExternalStore<PortfolioMode | null>(
        subscribe,
        getSnapshot,
        getServerSnapshot,
    );

    const previousMode =
        useRef<PortfolioMode | null>(null);

    useLayoutEffect(() => {
        if (!mode) return;

        // Reset only when crossing the responsive breakpoint.
        // Normal scrolling and same-mode resizing are unchanged.

        if (
            previousMode.current !== null &&
            previousMode.current !== mode
        ) {
            const event = new CustomEvent(
                'portfolio-instant-scroll',
                {
                    detail: { top: 0 },
                    cancelable: true,
                },
            );

            if (window.dispatchEvent(event)) {
                window.scrollTo({
                    top: 0,
                    behavior: 'instant',
                });
            }
        }

        previousMode.current = mode;
    }, [mode]);

    if (mode === null) {
        return <LoadingSurface />;
    }

    if (mode === 'mobile') {
        return (
            <main data-mobile-portfolio>
                <MobilePortfolioHero />
            </main>
        );
    }

    return (
        <>
            <SiteHeader />
            {children}
        </>
    );
}
