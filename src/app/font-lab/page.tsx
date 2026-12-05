
'use client';

import { useState } from 'react';

const fonts = [
  {
    name: 'Pogonia',
    family: 'Pogonia',
    description: 'Soft, rounded, expressive',
    file: 'Pogonia-Regular.otf',
  },
  {
    name: 'Qadone',
    family: 'Qadone',
    description: 'Geometric, bold, futuristic',
    file: 'qadone.ttf',
  },
  {
    name: 'Belyga',
    family: 'Belyga',
    description: 'Decorative, distinctive',
    file: 'BelygaRegular-BLwDl.otf',
  },
  {
    name: 'Cranes',
    family: 'Cranes',
    description: 'Experimental display typography',
    file: 'cranes.otf',
  },
  {
    name: 'Moling',
    family: 'Moling',
    description: 'Playful, expressive',
    file: 'Moling-ARDlp.ttf',
  },
] as const;

const examples = [
  'naily',
  'NAILY ASHVITHA',
  'ABOUT ME.',
  'SOFTWARE ENGINEER',
  'More than a job title.',
] as const;

export default function FontLabPage() {
  const [customText, setCustomText] =
    useState('naily');

  const [fontSize, setFontSize] =
    useState(72);

  const [darkMode, setDarkMode] =
    useState(false);

  return (
    <main
      className="min-h-screen px-5 py-12 sm:px-10 lg:px-16"
      style={{
        background: darkMode
          ? '#0E0B1D'
          : '#F1DDE0',
        color: darkMode
          ? '#F1DDE0'
          : '#0E0B1D',
        fontFamily: 'Arial, Helvetica, sans-serif',
      }}
    >
      <div className="mx-auto max-w-[1400px]">
        {/* HEADER */}

        <div className="mb-12">
          <span
            className="text-xs font-semibold uppercase tracking-[0.25em]"
            style={{ color: '#9D71E8' }}
          >
            NAILY / DESIGN LAB
          </span>

          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl">
            Typography
            <span style={{ color: '#5A3B8C' }}>
              {' '}Playground.
            </span>
          </h1>

          <p
            className="mt-4 max-w-2xl text-base leading-relaxed"
            style={{ opacity: 0.7 }}
          >
            Compare the real font files in your portfolio
            before assigning them to Hero, About, and
            Featured Work.
          </p>
        </div>

        {/* CONTROLS */}

        <div
          className="mb-10 grid gap-6 rounded-2xl border p-6 md:grid-cols-[1fr_auto]"
          style={{
            borderColor: darkMode
              ? 'rgba(241,221,224,0.2)'
              : 'rgba(90,59,140,0.2)',
          }}
        >
          <div>
            <label
              htmlFor="font-preview-text"
              className="mb-3 block text-xs font-bold uppercase tracking-[0.15em]"
            >
              Your preview text
            </label>

            <input
              id="font-preview-text"
              type="text"
              value={customText}
              onChange={(event) =>
                setCustomText(event.target.value)
              }
              placeholder="Type something..."
              className="w-full rounded-lg border px-4 py-3 text-base outline-none focus:ring-2"
              style={{
                background: darkMode
                  ? '#241B35'
                  : '#FFFFFF',
                color: darkMode
                  ? '#F1DDE0'
                  : '#0E0B1D',
                borderColor: '#C9C2E3',
              }}
            />
          </div>

          <div>
            <label
              htmlFor="font-size"
              className="mb-3 block text-xs font-bold uppercase tracking-[0.15em]"
            >
              Font size: {fontSize}px
            </label>

            <input
              id="font-size"
              type="range"
              min={20}
              max={120}
              step={2}
              value={fontSize}
              onChange={(event) =>
                setFontSize(Number(event.target.value))
              }
              className="mt-3 w-full accent-[#5A3B8C] md:w-48"
            />
          </div>
        </div>

        {/* THEME SWITCH */}

        <button
          type="button"
          onClick={() => setDarkMode(!darkMode)}
          className="mb-8 rounded-full border px-5 py-2.5 text-sm font-semibold transition-transform hover:scale-105"
          style={{
            borderColor: '#5A3B8C',
            color: darkMode
              ? '#F1DDE0'
              : '#5A3B8C',
          }}
        >
          {darkMode
            ? 'Switch to Light Preview'
            : 'Switch to Dark Preview'}
        </button>

        {/* LIVE CUSTOM TEXT PREVIEW */}

        <div className="grid gap-5 lg:grid-cols-2">
          {fonts.map((font) => (
            <div
              key={font.name}
              className="min-w-0 overflow-hidden rounded-2xl border p-6 sm:p-8"
              style={{
                borderColor: darkMode
                  ? 'rgba(241,221,224,0.2)'
                  : 'rgba(90,59,140,0.17)',
                background: darkMode
                  ? 'rgba(255,255,255,0.035)'
                  : 'rgba(255,255,255,0.30)',
              }}
            >
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold">
                    {font.name}
                  </h2>

                  <p
                    className="mt-1 text-xs"
                    style={{ opacity: 0.65 }}
                  >
                    {font.description}
                  </p>
                </div>

                <span
                  className="rounded-full border px-3 py-1 text-[10px]"
                  style={{
                    borderColor: '#C9C2E3',
                    color: darkMode
                      ? '#C9C2E3'
                      : '#5A3B8C',
                  }}
                >
                  LOCAL FONT
                </span>
              </div>

              <div className="flex min-h-[170px] items-center overflow-hidden">
                <p
                  className="max-w-full break-words leading-tight"
                  style={{
                    fontFamily: `"${font.family}", sans-serif`,
                    fontSize: `${fontSize}px`,
                    fontWeight: 400,
                    color: darkMode
                      ? '#F1DDE0'
                      : '#0E0B1D',
                  }}
                >
                  {customText || 'naily'}
                </p>
              </div>

              <div
                className="mt-4 border-t pt-4 text-xs"
                style={{
                  borderColor: darkMode
                    ? 'rgba(241,221,224,0.15)'
                    : 'rgba(90,59,140,0.15)',
                  opacity: 0.65,
                }}
              >
                {font.file}
              </div>
            </div>
          ))}
        </div>

        {/* FIXED EXAMPLES */}

        <section className="mt-16">
          <h2 className="mb-7 text-2xl font-bold">
            Real portfolio text samples
          </h2>

          <div className="space-y-5">
            {fonts.map((font) => (
              <div
                key={font.name}
                className="overflow-hidden rounded-2xl border p-6 sm:p-8"
                style={{
                  borderColor: darkMode
                    ? 'rgba(241,221,224,0.2)'
                    : 'rgba(90,59,140,0.17)',
                }}
              >
                <p className="mb-5 text-xs font-bold uppercase tracking-[0.18em]">
                  {font.name}
                </p>

                <div className="space-y-4">
                  {examples.map((example) => (
                    <p
                      key={example}
                      className="break-words leading-tight"
                      style={{
                        fontFamily: `"${font.family}", sans-serif`,
                        fontSize:
                          example === 'SOFTWARE ENGINEER'
                            ? 'clamp(24px, 3vw, 46px)'
                            : 'clamp(24px, 4vw, 54px)',
                        fontWeight: 400,
                      }}
                    >
                      {example}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <p
          className="mt-12 text-center text-xs"
          style={{ opacity: 0.55 }}
        >
          Temporary design tool · Not part of the public portfolio
        </p>
      </div>
    </main>
  );
}
