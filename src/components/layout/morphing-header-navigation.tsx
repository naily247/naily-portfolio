'use client';

import {
  useEffect,
  useRef,
  useState,
} from 'react';

import type { MouseEvent } from 'react';

import Image from 'next/image';
import Link from 'next/link';

import {
  ArrowUpRight,
  FileText,
  Menu,
} from 'lucide-react';

/* ============================================================
   AETHER & ALLOY — MORPHING ALLOY COCKPIT

   ACT 01 — Extended navigation assembly.
   ACT 02 — Mechanical contraction.
   ACT 03 — Signature occupies the released space.
   ACT 04 — Compact persistent navigation.

   The entire sequence is reversible through scrolling.
   ============================================================ */

const START = 0.78;
const FINISH = 0.96;

const SIGNATURE =
  '/images/naily-signature-ink-v2.png';

const RESUME =
  '/Naily_Ashvitha_CV.pdf';

/* ============================================================
   NAVIGATION
   ============================================================ */

type HeaderLink = {
  label: string;
  href: string;
  kind: 'section' | 'contact' | 'resume';
};

const LINKS: readonly HeaderLink[] = [
  {
    label: 'About',
    href: '/#about',
    kind: 'section',
  },
  {
    label: 'Work',
    href: '/#work',
    kind: 'section',
  },
  {
    label: 'Experience',
    href: '/#experience',
    kind: 'section',
  },
  {
    label: 'Credentials',
    href: '/#credentials',
    kind: 'section',
  },
  {
    label: 'Toolkit',
    href: '/#toolkit',
    kind: 'section',
  },
  {
    label: "Let's talk",
    href: '/#contact',
    kind: 'contact',
  },
  {
    label: 'Resume',
    href: RESUME,
    kind: 'resume',
  },
];

const SECTION_LINKS = LINKS.filter(
  (item) => item.kind === 'section',
);

/* ============================================================
   MOTION UTILITIES
   ============================================================ */

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

function smoothstep(value: number) {
  const t = clamp(value);

  return t * t * (3 - 2 * t);
}

function isModifiedClick(
  event: MouseEvent<HTMLAnchorElement>,
) {
  return (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  );
}

function getHash(href: string) {
  const index = href.indexOf('#');

  return index === -1
    ? null
    : href.slice(index + 1);
}

function getScrollBehavior(): ScrollBehavior {
  return window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches
    ? 'auto'
    : 'smooth';
}

/* ============================================================
   COMPONENT
   ============================================================ */

export function MorphingHeaderNavigation() {
  const rootRef = useRef<HTMLDivElement>(null);

  const [docked, setDocked] = useState(false);

  const [staticSignature, setStaticSignature] =
    useState(false);

  const [activeSection, setActiveSection] =
    useState<string | null>(null);

  /* ==========================================================
     MECHANICAL TRANSFORMATION

     No independent timers.
     No spring competing with the original artwork.
     Everything is synchronized with Hero progress.
     ========================================================== */

  useEffect(() => {
    const root = rootRef.current;

    if (!root) return;

    const desktop = window.matchMedia(
      '(min-width: 1024px)',
    );

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    );

    let frame = 0;

    const update = () => {
      frame = 0;

      const hero =
        document.querySelector<HTMLElement>(
          '[data-portfolio-hero]',
        );

      const animated =
        desktop.matches &&
        !reduced.matches &&
        Boolean(hero);

      let heroProgress = 1;

      if (hero) {
        const rect = hero.getBoundingClientRect();

        const distance = Math.max(
          1,
          hero.offsetHeight - window.innerHeight,
        );

        heroProgress = clamp(
          -rect.top / distance,
        );
      }

      const raw = animated
        ? clamp(
            (heroProgress - START) /
              (FINISH - START),
          )
        : 1;

      const t = smoothstep(raw);

      /* ------------------------------------------------------
         AVAILABLE NAVIGATION WIDTH

         Reserve enough space for the seven controls before
         allocating the remaining width to the signature.

         This prevents the old fixed-width layout from
         overflowing on smaller desktop screens.
         ------------------------------------------------------ */

      const width = root.clientWidth;

      if (width > 0) {
        const identityWidth = Math.max(
          130,
          Math.min(
            300,
            width * 0.25,
            width - 640,
          ),
        );

        root.style.setProperty(
          '--identity-width',
          `${identityWidth}px`,
        );

        root.style.setProperty(
          '--dock-offset',
          `${identityWidth * t}px`,
        );

        root.style.setProperty(
          '--dock-progress',
          String(t),
        );
      }

      const arrived =
        !animated ||
        heroProgress >= FINISH;

      setDocked((previous) =>
        previous === arrived
          ? previous
          : arrived,
      );

      const needsStaticSignature =
        !hero || reduced.matches;

      setStaticSignature((previous) =>
        previous === needsStaticSignature
          ? previous
          : needsStaticSignature,
      );

      /* ======================================================
         ACTIVE SECTION TRACKING

         Credentials has its own stationary navigation anchor.

         Experience remains active until the Credentials
         archive reaches its completed arrival.
         ====================================================== */

      const header =
        document.querySelector<HTMLElement>(
          '[data-alloy-header]',
        );

      const activationLine =
        (header?.offsetHeight ?? 94) + 24;

      let current: string | null = null;

      for (const item of LINKS) {
        if (item.kind === 'resume') continue;

        const id = getHash(item.href);

        if (!id) continue;

        const target = document.getElementById(id);

        if (!target) continue;

        const rect =
          target.getBoundingClientRect();

        if (rect.top <= activationLine) {
          current = id;
        }
      }

      setActiveSection((previous) =>
        previous === current
          ? previous
          : current,
      );
    };

    const schedule = () => {
      if (frame) return;

      frame = requestAnimationFrame(update);
    };

    update();

    const observer = new ResizeObserver(schedule);

    observer.observe(root);

    window.addEventListener(
      'scroll',
      schedule,
      { passive: true },
    );

    window.addEventListener(
      'resize',
      schedule,
    );

    window.addEventListener(
      'pageshow',
      schedule,
    );

    desktop.addEventListener(
      'change',
      schedule,
    );

    reduced.addEventListener(
      'change',
      schedule,
    );

    return () => {
      observer.disconnect();

      window.removeEventListener(
        'scroll',
        schedule,
      );

      window.removeEventListener(
        'resize',
        schedule,
      );

      window.removeEventListener(
        'pageshow',
        schedule,
      );

      desktop.removeEventListener(
        'change',
        schedule,
      );

      reduced.removeEventListener(
        'change',
        schedule,
      );

      if (frame) {
        cancelAnimationFrame(frame);
      }
    };
  }, []);

  /* ==========================================================
     NAVIGATION HANDLER

     Credentials navigation targets the finished position
     of the original Experience animation, not the moving
     archive element itself.
     ========================================================== */

  const navigate = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (isModifiedClick(event)) return;

    const id = getHash(href);

    if (!id) return;

    const target =
      document.getElementById(id);

    if (!target) return;

    event.preventDefault();

    const behavior = getScrollBehavior();

    if (
      target.hasAttribute(
        'data-credentials-pin-target',
      )
    ) {
      const destination =
        target.getBoundingClientRect().top +
        window.scrollY;

      window.scrollTo({
        top: Math.max(0, destination),
        behavior,
      });
    } else {
      target.scrollIntoView({
        behavior,
        block: 'start',
      });
    }

    window.history.replaceState(
      window.history.state,
      '',
      window.location.pathname +
        window.location.search,
    );
  };

  /* ==========================================================
     RETURN TO HERO
     ========================================================== */

  const returnHome = (
    event: MouseEvent<HTMLAnchorElement>,
  ) => {
    if (isModifiedClick(event)) return;

    if (window.location.pathname !== '/') {
      return;
    }

    event.preventDefault();

    const timeline = document.querySelector<HTMLElement>(
      '[data-physical-header-flight="true"] [data-portfolio-hero]',
    );

    const prelude = timeline?.previousElementSibling;

    if (prelude instanceof HTMLElement) {
      const distance = Math.max(
        0,
        prelude.offsetHeight -
          document.documentElement.clientHeight,
      );

      // Floating pen, before autograph writing.
      const arrivalProgress = 0.377;

      const top = Math.max(
        0,
        Math.floor(
          prelude.getBoundingClientRect().top +
          window.scrollY +
          distance * arrivalProgress,
        ),
      );

      const event = new CustomEvent(
        'portfolio-instant-scroll',
        {
          detail: { top },
          cancelable: true,
        },
      );

      if (window.dispatchEvent(event)) {
        window.scrollTo({
          top,
          behavior: 'instant',
        });
      }
    } else {
      window.scrollTo({
        top: 0,
        behavior: getScrollBehavior(),
      });
    }

    window.history.replaceState(
      window.history.state,
      '',
      window.location.pathname +
        window.location.search,
    );
  };

  const isActive = (item: HeaderLink) =>
    item.kind !== 'resume' &&
    getHash(item.href) === activeSection;

  return (
    <>
      {/* ======================================================
          DESKTOP — MECHANICAL COCKPIT
          ====================================================== */}

      <div
        ref={rootRef}
        className="
          alloy-cockpit-root
          relative hidden
          h-[94px] w-full
          lg:block
        "
      >
        {/* ====================================================
            SIGNATURE RECEPTION PLATFORM

            The data attribute must be retained because
            HeroHeaderHandoff measures this destination.
            ==================================================== */}

        <Link
          href="/"
          data-header-signature-target
          aria-label="Naily Ashvitha — back to beginning"
          aria-hidden={!docked}
          tabIndex={docked ? 0 : -1}
          onClick={returnHome}
          className="
            alloy-cockpit-signature-target
            absolute
          "
          style={{
            opacity: docked ? 1 : 0,
            pointerEvents: docked
              ? 'auto'
              : 'none',
          }}
        >
          {/* Static fallback for reduced motion. */}

          {staticSignature && (
            <Image
              src={SIGNATURE}
              alt=""
              fill
              sizes="300px"
              className="
                object-contain
                object-left
              "
            />
          )}
        </Link>

        {/* MACHINED DIVISION BETWEEN SIGNATURE AND CONTROLS */}

        <span
          aria-hidden="true"
          className="alloy-cockpit-identity-seam"
        />

        {/* ====================================================
            CONTINUOUS NAVIGATION CHASSIS
            ==================================================== */}

        <nav
          aria-label="Primary navigation"
          className="alloy-cockpit-rail"
        >
          {/* MATERIAL SHELL */}

          <div
            aria-hidden="true"
            className="alloy-cockpit-rail-bezel"
          />

          <div
            aria-hidden="true"
            className="alloy-cockpit-rail-recess"
          />

          {/* PRIMARY SECTION CONTROLS */}

          <div className="alloy-cockpit-sections">
            {SECTION_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={(event) =>
                  navigate(event, item.href)
                }
                aria-current={
                  isActive(item)
                    ? 'location'
                    : undefined
                }
                className={`
                  alloy-cockpit-tab
                  ${
                    isActive(item)
                      ? 'is-active'
                      : ''
                  }
                `}
              >
                <span
                  aria-hidden="true"
                  className="alloy-cockpit-tab-surface"
                />

                <span className="alloy-cockpit-label">
                  {item.label}
                </span>

                <span
                  aria-hidden="true"
                  className="alloy-cockpit-tab-indicator"
                />
              </Link>
            ))}
          </div>

          {/* ACTION MODULE */}

          <div className="alloy-cockpit-actions">
            <span
              aria-hidden="true"
              className="alloy-cockpit-action-divider"
            />

            {/* Preserve original glasses anchor. */}

            <Link
              href="/#contact"
              data-header-glasses-target
              aria-current={
                activeSection === 'contact'
                  ? 'location'
                  : undefined
              }
              onClick={(event) =>
                navigate(event, '/#contact')
              }
              className="
                alloy-cockpit-action
                alloy-cockpit-contact
              "
            >
              <span>Let's talk</span>

              <ArrowUpRight
                size={15}
                strokeWidth={1.7}
                aria-hidden="true"
              />
            </Link>

            <Link
              href={RESUME}
              target="_blank"
              rel="noopener noreferrer"
              className="
                alloy-cockpit-action
                alloy-cockpit-resume
              "
              aria-label="Resume — opens in a new tab"
            >
              <span>Resume</span>

              <FileText
                size={15}
                strokeWidth={1.7}
                aria-hidden="true"
              />
            </Link>
          </div>
        </nav>
      </div>

      {/* ======================================================
          MOBILE / TABLET
          ====================================================== */}

      <div
        className="
          flex h-[94px]
          w-full
          items-center
          justify-between
          gap-4
          lg:hidden
        "
      >
        <Link
          href="/"
          onClick={returnHome}
          aria-label="Naily Ashvitha — back to beginning"
          className="
            relative
            h-[62px]
            w-[155px]
            shrink-0
          "
        >
          <Image
            src={SIGNATURE}
            alt=""
            fill
            sizes="155px"
            className="
              object-contain
              object-left
            "
          />
        </Link>

        <details className="alloy-cockpit-mobile">
          <summary className="alloy-cockpit-mobile-trigger">
            <Menu
              size={17}
              strokeWidth={1.7}
              aria-hidden="true"
            />

            <span>Explore</span>
          </summary>

          <nav
            aria-label="Mobile navigation"
            className="
              alloy-cockpit-mobile-panel
            "
          >
            {LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                target={
                  item.kind === 'resume'
                    ? '_blank'
                    : undefined
                }
                rel={
                  item.kind === 'resume'
                    ? 'noopener noreferrer'
                    : undefined
                }
                aria-current={
                  isActive(item)
                    ? 'location'
                    : undefined
                }
                onClick={(event) => {
                  navigate(event, item.href);

                  event.currentTarget
                    .closest('details')
                    ?.removeAttribute('open');
                }}
                className={`
                  alloy-cockpit-mobile-link
                  ${
                    isActive(item)
                      ? 'is-active'
                      : ''
                  }
                  ${
                    item.kind === 'contact'
                      ? 'is-contact'
                      : ''
                  }
                `}
              >
                <span>{item.label}</span>

                {item.kind === 'contact' && (
                  <ArrowUpRight
                    size={16}
                    aria-hidden="true"
                  />
                )}

                {item.kind === 'resume' && (
                  <FileText
                    size={16}
                    aria-hidden="true"
                  />
                )}
              </Link>
            ))}
          </nav>
        </details>
      </div>
    </>
  );
}