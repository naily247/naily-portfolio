
'use client';

import { useEffect, useState } from 'react';

type SectionMeasurement = {
  name: string;
  top: number | null;
  height: number | null;
};

type Snapshot = {
  scrollY: number;
  viewportHeight: number;
  documentHeight: number;
  initialDocumentHeight: number;
  sections: SectionMeasurement[];
};

const EMPTY: Snapshot = {
  scrollY: 0,
  viewportHeight: 0,
  documentHeight: 0,
  initialDocumentHeight: 0,
  sections: [],
};

const TARGETS = [
  { name: 'Work', selector: '#work' },
  { name: 'Experience', selector: '#experience' },
  { name: 'Toolkit', selector: '#toolkit' },
];

function measure() {
  const documentHeight =
    document.documentElement.scrollHeight;

  const sections = TARGETS.map((target) => {
    const element = document.querySelector(
      target.selector,
    );

    if (!element) {
      return {
        name: target.name,
        top: null,
        height: null,
      };
    }

    const rect = element.getBoundingClientRect();

    return {
      name: target.name,
      top: Math.round(rect.top + window.scrollY),
      height: Math.round(rect.height),
    };
  });

  return {
    scrollY: Math.round(window.scrollY),
    viewportHeight: window.innerHeight,
    documentHeight,
    sections,
  };
}

export function ScrollDiagnostics() {
  const [snapshot, setSnapshot] =
    useState<Snapshot>(EMPTY);

  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let frame = 0;
    let initialHeight: number | null = null;
    let active = true;

    const update = () => {
      cancelAnimationFrame(frame);

      frame = requestAnimationFrame(() => {
        if (!active) return;

        const result = measure();

        if (initialHeight === null) {
          initialHeight = result.documentHeight;
        }

        setSnapshot({
          ...result,
          initialDocumentHeight: initialHeight,
        });
      });
    };

    const observer = new ResizeObserver(update);

    observer.observe(document.documentElement);

    const sections = TARGETS.map((target) =>
      document.querySelector(target.selector),
    );

    sections.forEach((section) => {
      if (section) observer.observe(section);
    });

    window.addEventListener('scroll', update, {
      passive: true,
    });

    window.addEventListener('resize', update);

    window.addEventListener('load', update);

    document.fonts.ready.then(() => {
      if (active) update();
    });

    const checkpoints = [
      window.setTimeout(update, 500),
      window.setTimeout(update, 1500),
      window.setTimeout(update, 3000),
    ];

    update();

    return () => {
      active = false;

      cancelAnimationFrame(frame);
      observer.disconnect();

      checkpoints.forEach(clearTimeout);

      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('load', update);
    };
  }, []);

  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  const heightDifference =
    snapshot.documentHeight -
    snapshot.initialDocumentHeight;

  return (
    <aside
      className="
        fixed bottom-5 right-5 z-[99999]
        w-[min(330px,calc(100vw-40px))]
        rounded-xl border border-white/20
        bg-[#111018]/95
        p-4 font-mono text-white
        shadow-2xl backdrop-blur-xl
      "
    >
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        className="
          flex w-full items-center
          justify-between text-left
          text-xs font-bold
        "
      >
        <span>SCROLL DIAGNOSTICS</span>
        <span>{visible ? '−' : '+'}</span>
      </button>

      {visible && (
        <div className="mt-4 space-y-3 text-[11px]">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="text-white/50">Scroll Y</p>
              <p>{snapshot.scrollY}px</p>
            </div>

            <div>
              <p className="text-white/50">Viewport</p>
              <p>{snapshot.viewportHeight}px</p>
            </div>

            <div>
              <p className="text-white/50">
                Page height
              </p>
              <p>{snapshot.documentHeight}px</p>
            </div>

            <div>
              <p className="text-white/50">
                Height change
              </p>
              <p
                className={
                  Math.abs(heightDifference) > 20
                    ? 'text-amber-300'
                    : 'text-emerald-300'
                }
              >
                {heightDifference > 0 ? '+' : ''}
                {heightDifference}px
              </p>
            </div>
          </div>

          <div className="border-t border-white/15 pt-3">
            <div className="mb-2 grid grid-cols-3 gap-2 text-white/45">
              <span>Section</span>
              <span>Top</span>
              <span>Height</span>
            </div>

            {snapshot.sections.map((section) => (
              <div
                key={section.name}
                className="grid grid-cols-3 gap-2"
              >
                <span>{section.name}</span>

                <span>
                  {section.top === null
                    ? 'MISSING'
                    : section.top}
                </span>

                <span>
                  {section.height === null
                    ? 'MISSING'
                    : section.height}
                </span>
              </div>
            ))}
          </div>

          <p className="border-t border-white/15 pt-3 leading-relaxed text-white/55">
            Development-only measurements.
            Section top values are document
            coordinates. Pinned sections may
            move while scrolling.
          </p>
        </div>
      )}
    </aside>
  );
}
