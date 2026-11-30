
'use client';

import {
  useEffect,
  useRef,
  useState,
} from 'react';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, FileText } from 'lucide-react';

import { navigation } from '@/data/site';

/* ============================================================
   NAILY — MORPHING HEADER NAVIGATION

   ACT 01: Six independent buttons
   ACT 02: Scroll-controlled spatial reorganization
   ACT 03: Four-link panel + Let's talk + Resume

   Existing HeroHeaderHandoff controls the artwork.
   This component controls navigation only.
   ============================================================ */

const START = 0.78;
const FINISH = 0.96;

// Set this to the actual location of your CV PDF.
const RESUME_HREF = '/Naily_Ashvitha_CV.pdf';

const ACCENTS = [
  '#C78BA4',
  '#BBA0F4',
  '#D58D8B',
  '#C47C69',
];

const clamp = (value: number) =>
  Math.max(0, Math.min(1, value));

const ease = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

const interpolate = (
  a: number,
  b: number,
  t: number,
) => a + (b - a) * t;

const isModifiedClick = (
  event: React.MouseEvent<HTMLAnchorElement>,
) =>
  event.metaKey ||
  event.ctrlKey ||
  event.shiftKey ||
  event.altKey ||
  event.button !== 0;

type Rectangle = {
  x: number;
  y: number;
  width: number;
  height: number;
};

function relativeRect(
  child: HTMLElement,
  parent: HTMLElement,
): Rectangle {
  const a = child.getBoundingClientRect();
  const b = parent.getBoundingClientRect();

  return {
    x: a.left - b.left,
    y: a.top - b.top,
    width: a.width,
    height: a.height,
  };
}

export function MorphingHeaderNavigation() {
  const rootRef = useRef<HTMLDivElement>(null);
  const targetRefs = useRef<(HTMLSpanElement | null)[]>(
    [],
  );
  const buttonRefs = useRef<(HTMLAnchorElement | null)[]>(
    [],
  );
  const surfaceRefs = useRef<(HTMLSpanElement | null)[]>(
    [],
  );
  const panelRef = useRef<HTMLDivElement>(null);

  const [pastHero, setPastHero] = useState(false);

  const links = [
    ...navigation.slice(0, 4).map((item) => ({
      label: item.label,
      href: item.href,
    })),
    {
      label: "Let's talk",
      href: '/#contact',
    },
    {
      label: 'Resume',
      href: RESUME_HREF,
    },
  ];

  useEffect(() => {
    const root = rootRef.current;
    const hero = document.querySelector<HTMLElement>(
      '[data-portfolio-hero]',
    );

    if (!root || !hero) return;

    const desktop = window.matchMedia(
      '(min-width: 1024px)',
    );
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    );

    let frame = 0;

    const update = () => {
      frame = 0;

      const rect = hero.getBoundingClientRect();
      const distance = Math.max(
        1,
        hero.offsetHeight - window.innerHeight,
      );

      const heroProgress = clamp(
        -rect.top / distance,
      );

      const enabled =
        desktop.matches && !reduced.matches;

      const raw = enabled
        ? clamp(
            (heroProgress - START) /
              (FINISH - START),
          )
        : 1;

      const t = ease(raw);

      const width = root.clientWidth;
      const height = root.clientHeight;

      if (!width || !height) return;

      // All six start evenly spaced over the full row.
      const spacing = width / 6;

      for (let i = 0; i < 6; i++) {
        const button = buttonRefs.current[i];
        const target = targetRefs.current[i];
        const surface = surfaceRefs.current[i];

        if (!button || !target) continue;

        const end = relativeRect(target, root);

        const startWidth =
          i < 4 ? 120 : i === 4 ? 128 : 116;

        const startHeight = 45;

        const startX =
          spacing * (i + 0.5) -
          startWidth / 2;

        const startY =
          (height - startHeight) / 2;

        const x = interpolate(
          startX,
          end.x,
          t,
        );
        const y = interpolate(
          startY,
          end.y,
          t,
        );

        const itemWidth = interpolate(
          startWidth,
          end.width,
          t,
        );

        const itemHeight = interpolate(
          startHeight,
          end.height,
          t,
        );

        button.style.left = `${x}px`;
        button.style.top = `${y}px`;
        button.style.width = `${itemWidth}px`;
        button.style.height = `${itemHeight}px`;
        button.style.opacity = '1';

        // The four individual surfaces disappear
        // as the shared panel forms.
        if (surface) {
          surface.style.opacity =
            String(i < 4 ? 1 - t : 1);
        }
      }

const firstSlot = targetRefs.current[0];
const lastSlot = targetRefs.current[3];

if (panelRef.current && firstSlot && lastSlot) {
  const first = relativeRect(firstSlot, root);
  const last = relativeRect(lastSlot, root);

  panelRef.current.style.left =
    `${first.x - 5}px`;

  panelRef.current.style.top =
    `${first.y - 5}px`;

  panelRef.current.style.width =
    `${last.x + last.width - first.x + 10}px`;

  panelRef.current.style.height =
    `${first.height + 10}px`;

  panelRef.current.style.opacity =
    String(t);

  panelRef.current.style.transform =
    `scaleX(${interpolate(0.91, 1, t)})`;
}

      const arrived =
        enabled
          ? heroProgress >= FINISH
          : rect.bottom <= 110;

      setPastHero((previous) =>
        previous === arrived
          ? previous
          : arrived,
      );
    };

    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    update();

    window.addEventListener(
      'scroll',
      schedule,
      { passive: true },
    );

    window.addEventListener(
      'resize',
      schedule,
    );

    desktop.addEventListener('change', schedule);
    reduced.addEventListener('change', schedule);

    return () => {
      window.removeEventListener(
        'scroll',
        schedule,
      );
      window.removeEventListener(
        'resize',
        schedule,
      );
      desktop.removeEventListener('change', schedule);
      reduced.removeEventListener('change', schedule);

      if (frame) {
        cancelAnimationFrame(frame);
      }
    };
  }, []);

  const navigate = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (isModifiedClick(event)) return;

    const hashIndex = href.indexOf('#');
    if (hashIndex === -1) return;

    const hash = href.slice(hashIndex);
    const target = document.querySelector(hash);

    if (!target) return;

    event.preventDefault();

    target.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });

    window.history.replaceState(
      null,
      '',
      window.location.pathname,
    );
  };

  return (
    <>
      {/* ===================================================== */}
      {/* DESKTOP — SIX LINKS, ONE CONTINUOUS SCROLL TIMELINE    */}
      {/* ===================================================== */}

      <div
        ref={rootRef}
        className="
          relative hidden h-[94px]
          w-full lg:block
        "
      >
        {/* FINAL LAYOUT — INVISIBLE MEASUREMENT SLOTS */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0
            flex items-center
            justify-between gap-4
          "
        >
          {/* LEFT — SIGNATURE LANDING */}

          <div
            className="
              relative h-[84px]
              w-[270px] shrink-0
              xl:w-[300px]
            "
          />

          {/* CENTER — FOUR MERGED LINKS */}

          <div
            className="
              relative flex shrink-0
              items-center gap-[2px]
              rounded-[17px] p-[5px]
            "
          >
            {links.slice(0, 4).map((item, index) => (
              <span
                key={item.label}
                ref={(element) => {
                  targetRefs.current[index] = element;
                }}
                className="
                  flex h-[43px]
                  items-center justify-center
                  px-3 lg:px-4
                "
              >
                <span
                  className="
                    font-pogonia
                    text-[12px] font-semibold
                    whitespace-nowrap
                  "
                >
                  {item.label}
                </span>
              </span>
            ))}
          </div>

          {/* RIGHT — TWO INDEPENDENT ACTIONS */}

          <div
            className="
              flex shrink-0
              items-center gap-3
            "
          >
            <span
              ref={(element) => {
                targetRefs.current[4] = element;
              }}
              className="
                flex h-[48px] w-[125px]
                items-center justify-center
              "
            />

            <span
              ref={(element) => {
                targetRefs.current[5] = element;
              }}
              className="
                flex h-[48px] w-[118px]
                items-center justify-center
              "
            />
          </div>
        </div>

        {/* =================================================== */}
        {/* ACTUAL SIGNATURE DESTINATION                         */}
        {/* =================================================== */}

<Link
  data-header-signature-target
  href="/"
  aria-label="Naily Ashvitha — back to the beginning"
  onClick={(event) => {
    if (window.location.pathname === '/') {
      event.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    }
  }}

className="
  absolute left-[-30px] top-[calc(50%+10px)]
  h-[84px] w-[270px]
  -translate-y-1/2
  rotate-[-8deg]
  rounded-lg
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-[#C9C2E3]
  xl:w-[300px]
"

/>

        {/* =================================================== */}
        {/* SHARED NAV PANEL — REVEALS DURING MERGE               */}
        {/* =================================================== */}

        <div
          ref={panelRef}
          aria-hidden="true"
          className="
            pointer-events-none
            absolute left-1/2 top-1/2
            z-[1]
            rounded-[17px]
            border border-[#C9A9D8]/60
            bg-gradient-to-br
            from-[#493052]
            via-[#32203F]
            to-[#432B51]
            p-[5px]
            opacity-0
            shadow-[inset_0_1px_0_rgba(255,235,250,0.24),0_9px_28px_rgba(22,10,34,0.30),0_0_22px_rgba(201,162,226,0.11)]
          "
          style={{
            width: 'max-content',
            transformOrigin: 'center center',
          }}
        >
          <div className="flex gap-[2px]">
            {links.slice(0, 4).map((item) => (
              <span
                key={item.label}
                className="
                  flex h-[43px]
                  items-center justify-center
                  px-3 lg:px-4
                  font-pogonia text-[12px]
                  font-semibold
                  whitespace-nowrap
                  text-transparent
                "
              >
                {item.label}
              </span>
            ))}
          </div>
        </div>

        {/* =================================================== */}
        {/* SIX REAL LINKS — NEVER UNMOUNTED                     */}
        {/* =================================================== */}

        <nav aria-label="Primary navigation">
          {links.map((item, index) => {
            const isContact = index === 4;
            const isResume = index === 5;
            const isAction = index >= 4;

            return (
              <Link
                key={item.label}
                ref={(element) => {
                  buttonRefs.current[index] = element;
                }}
                {...(isContact
                  ? { 'data-header-glasses-target': true }
                  : {})}
                href={item.href}
                target={isResume ? '_blank' : undefined}
                rel={isResume ? 'noopener noreferrer' : undefined}
                onClick={(event) =>
                  navigate(event, item.href)
                }
                className={`
                  group absolute z-[3]
                  flex items-center
                  justify-center gap-2
                  overflow-hidden
                  rounded-[13px]
                  border
                  font-pogonia
                  text-[12.5px]
                  font-semibold
                  whitespace-nowrap
                  opacity-0
                  transition-[box-shadow,filter]
                  duration-300
                  hover:brightness-110
                  focus-visible:outline-2
                  focus-visible:outline-offset-2
                  focus-visible:outline-[#C9C2E3]
                  ${
                    isContact
                      ? 'border-[#D69AAE]/65 bg-gradient-to-r from-[#722F46] to-[#8C405D] text-[#FFF5F8] shadow-[0_7px_20px_rgba(114,47,70,0.25)]'
                      : isResume
                        ? 'border-[#BBA0F4]/65 bg-gradient-to-r from-[#5A3B8C] to-[#493052] text-[#F1DDE0] shadow-[0_7px_20px_rgba(90,59,140,0.22)]'
                        : 'border-transparent text-[#F1DDE0]'
                  }
                `}
              >
                {/* Individual background: fades out for
                    the first four as they merge. */}

                <span
                  ref={(element) => {
                    surfaceRefs.current[index] = element;
                  }}
                  aria-hidden="true"
                  className={`
                    pointer-events-none
                    absolute inset-0
                    rounded-[12px]
                    border
                    ${
                      isAction
                        ? 'border-white/10'
                        : 'border-[#C9A9D8]/50 bg-[#32203F]/85'
                    }
                  `}
                />

                {/* Hover lighting */}

                <span
                  aria-hidden="true"
                  className="
                    pointer-events-none
                    absolute inset-0
                    rounded-[12px]
                    bg-gradient-to-r
                    from-[#B77D92]/25
                    via-[#9D71E8]/15
                    to-[#C47C69]/20
                    opacity-0
                    transition-opacity duration-300
                    group-hover:opacity-100
                  "
                />

                <span className="relative z-10">
                  {item.label}
                </span>

                {isContact && (
                  <ArrowUpRight
                    aria-hidden="true"
                    size={15}
                    className="relative z-10"
                  />
                )}

                {isResume && (
                  <FileText
                    aria-hidden="true"
                    size={15}
                    className="relative z-10"
                  />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* ===================================================== */}
      {/* MOBILE / TABLET — COMPACT FALLBACK                     */}
      {/* ===================================================== */}

      <div
        className="
          flex h-[94px] w-full
          items-center justify-between
          gap-3 lg:hidden
        "
      >
        <Link
          href="/"
          aria-label="Back to beginning"
          className="relative h-[52px] w-[130px] shrink-0"
        >
          {pastHero && (
            <Image
              src="/images/naily-signature-ink-v2.png"
              alt="Naily Ashvitha"
              fill
              sizes="130px"
              className="object-contain object-left"
            />
          )}
        </Link>

        <details className="group relative">
          <summary
            className="
              flex min-h-[42px]
              cursor-pointer list-none
              items-center rounded-xl
              border border-[#C9A9D8]/50
              bg-[#32203F]
              px-4 font-pogonia
              text-[12px] text-[#F1DDE0]
              [&::-webkit-details-marker]:hidden
            "
          >
            Explore
          </summary>

          <div
            className="
              absolute right-0 top-[calc(100%+8px)]
              z-50 w-[190px]
              rounded-xl
              border border-[#C9A9D8]/50
              bg-[#32203F] p-2
              shadow-xl
            "
          >
            {links.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                target={
                  item.label === 'Resume'
                    ? '_blank'
                    : undefined
                }
                rel={
                  item.label === 'Resume'
                    ? 'noopener noreferrer'
                    : undefined
                }
                onClick={(event) => {
                  navigate(event, item.href);
                  event.currentTarget
                    .closest('details')
                    ?.removeAttribute('open');
                }}
                className="
                  block rounded-lg
                  px-3 py-2.5
                  font-pogonia
                  text-[13px]
                  text-[#F1DDE0]
                  hover:bg-[#A64C61]/25
                "
              >
                {item.label}
              </Link>
            ))}
          </div>
        </details>
      </div>
    </>
  );
}
