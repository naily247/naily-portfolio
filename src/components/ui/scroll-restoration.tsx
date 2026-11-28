
'use client';

import { useEffect } from 'react';

export function ScrollRestoration() {
  useEffect(() => {
    const previousRestoration =
      window.history.scrollRestoration;

    window.history.scrollRestoration = 'manual';

    window.scrollTo(0, 0);

    return () => {
      window.history.scrollRestoration =
        previousRestoration;
    };
  }, []);

  return null;
}
