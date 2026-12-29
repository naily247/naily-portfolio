'use client';

import { usePathname } from 'next/navigation';

import { SiteHeader } from './site-header';

export function RouteSiteHeader() {
    const pathname = usePathname();

    // The home route owns its responsive header.
    if (pathname === '/') {
        return null;
    }

    return <SiteHeader />;
}
