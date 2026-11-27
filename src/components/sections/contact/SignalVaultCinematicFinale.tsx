
'use client';

import { useState } from 'react';

import {
  motion,
  useMotionValue,
  useReducedMotion,
} from 'motion/react';

import {
  EnvelopeSimple,
  LinkedinLogo,
  GithubLogo,
  DownloadSimple,
  ArrowUpRight,
} from '@phosphor-icons/react';

import { siteConfig } from '@/data/site';
import { LivingMiniNaily } from './LivingMiniNaily';

/* ============================================================
   CONTACT — THE LIVING FINALE

   Replaces the old Signal Vault envelope sequence.

   PRESERVED:
   - ToolkitContactTransition integration
   - Existing email, LinkedIn and GitHub destinations
   - CV download route
   - Nocturne Bloom visual identity
   - Real HTML links and keyboard accessibility

   NEW:
   - Natural, reversible scroll entrance
   - Interactive floating Mini-Naily
   - Four contextual contact destinations
   - Approving nod triggered by hover/focus
   - No fixed portal or long pinned scroll
   ============================================================ */

type ContactChannel =
  | 'email'
  | 'linkedin'
  | 'github'
  | 'cv';

const DESTINATIONS = [
  {
    id: 'email',
    label: 'Email',
    title: 'Write to me',
    detail: 'For ideas, opportunities, and conversations',
    href: `mailto:${siteConfig.email}`,
    Icon: EnvelopeSimple,
    external: false,
    download: false,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    title: "Let's connect",
    detail: 'A little professional hello',
    href: siteConfig.links.linkedin,
    Icon: LinkedinLogo,
    external: true,
    download: false,
  },
  {
    id: 'github',
    label: 'GitHub',
    title: 'Explore my code',
    detail: 'Projects, experiments, and everything between',
    href: siteConfig.links.github,
    Icon: GithubLogo,
    external: true,
    download: false,
  },
  {
    id: 'cv',
    label: 'Résumé',
    title: 'Take my CV',
    detail: 'The details, all in one place',
    href: '/cv.pdf',
    Icon: DownloadSimple,
    external: false,
    download: true,
  },
] as const;

const CHANNEL_MESSAGES: Record<
  ContactChannel,
  string
> = {
  email: 'The inbox is yours.',
  linkedin: 'Looking forward to connecting.',
  github: 'Come have a look.',
  cv: 'The details, all in one place.',
};

const EASE = [0.22, 1, 0.36, 1] as const;

/* ============================================================
   PUBLIC CONTACT FINALE
   ============================================================ */

export function SignalVaultCinematicFinale() {
  const reduceMotion = Boolean(useReducedMotion());

  const [activeChannel, setActiveChannel] =
    useState<ContactChannel | null>(null);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  function handlePointerMove(
    event: React.PointerEvent<HTMLElement>,
  ) {
    if (
      reduceMotion ||
      event.pointerType !== 'mouse'
    ) {
      return;
    }

    const rect =
      event.currentTarget.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const x =
      ((event.clientX - rect.left) /
        rect.width) *
        2 -
      1;

    const y =
      ((event.clientY - rect.top) /
        rect.height) *
        2 -
      1;

    pointerX.set(Math.max(-1, Math.min(1, x)));
    pointerY.set(Math.max(-1, Math.min(1, y)));
  }

  function resetPointer() {
    pointerX.set(0);
    pointerY.set(0);
    setActiveChannel(null);
  }

  return (
    <section
      id="contact"
      aria-label="Contact Naily Ashvitha"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      className="
        relative isolate
        flex min-h-[100svh]
        w-full flex-col
        overflow-hidden
        bg-[#281723]
        text-[#F1DDE0]
      "
    >
      {/* ==============================================
          NOCTURNE BLOOM — FINAL ATMOSPHERE
          ============================================== */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-0 -z-10
          overflow-hidden
        "
        style={{
          background: `
            radial-gradient(
              ellipse 54% 77% at 12% 48%,
              rgba(166,76,97,0.25),
              transparent 82%
            ),
            radial-gradient(
              ellipse 55% 75% at 90% 28%,
              rgba(90,59,140,0.28),
              transparent 80%
            ),
            radial-gradient(
              ellipse 52% 50% at 55% 100%,
              rgba(193,122,96,0.12),
              transparent 82%
            ),
            linear-gradient(
              120deg,
              #352033 0%,
              #281723 50%,
              #21162F 100%
            )
          `,
        }}
      />

      {/* Ambient upper edge */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-x-0 top-0
          h-px
          bg-gradient-to-r
          from-transparent
          via-[#D8C7A1]/35
          to-transparent
        "
      />

      {/* ==============================================
          MAIN CONTACT COMPOSITION
          ============================================== */}

      <div
        className="
          relative z-10
          mx-auto flex w-[92%]
          max-w-[1450px]
          flex-1 flex-col
          justify-center
          pb-12 pt-28
          sm:pt-32
          lg:pb-10 lg:pt-36
        "
      >
        {/* SECTION LABEL */}

        <motion.div
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: 14 }
          }
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: false,
            amount: 0.2,
          }}
          transition={{
            duration: 0.75,
            ease: EASE,
          }}
          className="
            mb-8 flex items-center gap-3
            font-pogonia
            text-[10px]
            uppercase tracking-[0.2em]
            text-[#D8B7C6]/70
          "
        >
          <span
            className="
              h-[5px] w-[5px]
              rounded-full bg-[#C17A60]
            "
          />

          The final hello

          <span
            className="
              ml-2 h-px w-10
              bg-[#BC8995]/35
            "
          />
        </motion.div>

        <div
          className="
            grid items-center
            gap-5
            lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]
            lg:gap-[5%]
          "
        >
          {/* ==========================================
              LEFT — LIVING MINI-NAILY
              ========================================== */}

          <motion.div
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    x: -35,
                    scale: 0.94,
                  }
            }
            whileInView={{
              opacity: 1,
              x: 0,
              scale: 1,
            }}
            viewport={{
              once: false,
              amount: 0.2,
            }}
            transition={{
              duration: 1.05,
              ease: EASE,
            }}
            className="
              relative
              order-2
              lg:order-1
            "
          >
            <LivingMiniNaily
              activeChannel={activeChannel}
              pointerX={pointerX}
              pointerY={pointerY}
            />
          </motion.div>

          {/* ==========================================
              RIGHT — THE INVITATION
              ========================================== */}

          <motion.div
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    y: 28,
                  }
            }
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{
              once: false,
              amount: 0.2,
            }}
            transition={{
              duration: 0.95,
              delay: reduceMotion ? 0 : 0.08,
              ease: EASE,
            }}
            className="
              relative
              order-1
              min-w-0
              lg:order-2
            "
          >
            {/* MAIN HEADING */}

            <h2
              className="
                font-belyga
                text-[clamp(3.7rem,6.5vw,7rem)]
                leading-[0.94]
                tracking-[-0.045em]
              "
            >
              <span className="block">
                Well, you&apos;ve
              </span>

              <span
                className="
                  mt-2 block italic
                  text-[#D39CAD]
                "
              >
                made it this far.
              </span>
            </h2>

            <p
              className="
                mt-7 max-w-[530px]
                font-pogonia
                text-[clamp(15px,1.4vw,19px)]
                leading-[1.75]
                text-[#E9C5C7]/85
              "
            >
              Got an idea, an opportunity, or
              just something to say? I&apos;m
              all ears.
            </p>

            {/* CONTEXTUAL RESPONSE */}

            <div
              aria-live="polite"
              aria-atomic="true"
              className="
                mt-6 flex min-h-[34px]
                items-center gap-3
              "
            >
              <span
                aria-hidden="true"
                className="
                  h-px w-9 shrink-0
                  bg-[#C17A60]/70
                "
              />

              <motion.span
                key={activeChannel ?? 'idle'}
                initial={
                  reduceMotion
                    ? false
                    : {
                        opacity: 0,
                        y: 5,
                      }
                }
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  duration: 0.25,
                }}
                className="
                  font-belyga italic
                  text-[clamp(1.25rem,1.9vw,1.8rem)]
                  text-[#E9B5AC]
                "
              >
                {activeChannel
                  ? CHANNEL_MESSAGES[activeChannel]
                  : 'Pick a little way to say hello.'}
              </motion.span>
            </div>

            {/* ======================================
                FOUR CONTACT ROUTES
                ====================================== */}

            <div
              className="
                mt-9 grid
                grid-cols-1
                gap-x-6 gap-y-2
                sm:grid-cols-2
              "
            >
              {DESTINATIONS.map((destination) => {
                const Icon = destination.Icon;

                const selected =
                  activeChannel === destination.id;

                return (
                  <motion.a
                    key={destination.id}
                    href={destination.href}
                    target={
                      destination.external
                        ? '_blank'
                        : undefined
                    }
                    rel={
                      destination.external
                        ? 'noopener noreferrer'
                        : undefined
                    }
                    download={
                      destination.download
                        ? 'Naily-Ashvitha-CV.pdf'
                        : undefined
                    }
                    onMouseEnter={() =>
                      setActiveChannel(
                        destination.id,
                      )
                    }
                    onMouseLeave={() =>
                      setActiveChannel(null)
                    }
                    onFocus={() =>
                      setActiveChannel(
                        destination.id,
                      )
                    }
                    onBlur={() =>
                      setActiveChannel(null)
                    }
                    whileHover={
                      reduceMotion
                        ? undefined
                        : { y: -3 }
                    }
                    transition={{
                      duration: 0.3,
                      ease: EASE,
                    }}
                    className="
                      group/contact
                      relative flex
                      min-h-[140px]
                      flex-col
                      justify-between
                      border-t
                      border-[#BC8995]/30
                      px-1 py-5
                      outline-none
                      transition-colors
                      duration-300
                      hover:border-[#C17A60]/80
                      focus-visible:border-[#C17A60]
                      focus-visible:ring-2
                      focus-visible:ring-[#C17A60]/60
                      focus-visible:ring-offset-4
                      focus-visible:ring-offset-[#281723]
                    "
                  >
                    <span
                      className="
                        flex items-center
                        justify-between gap-3
                      "
                    >
                      <span
                        className="
                          font-pogonia
                          text-[14px]
                          text-[#E9C5C7]/75
                        "
                      >
                        {destination.label}
                      </span>

                      <span
                        className="
                          flex h-10 w-10
                          items-center justify-center
                          rounded-full border
                          border-[#BC8995]/30
                          text-[#D8B7C6]
                          transition-all duration-300
                          group-hover/contact:scale-105
                          group-hover/contact:border-[#C17A60]/75
                          group-hover/contact:bg-[#C17A60]/10
                        "
                      >
                        <Icon
                          size={21}
                          weight="regular"
                        />
                      </span>
                    </span>

                    <span className="mt-4 block">
                      <span
                        className="
                          flex items-center
                          gap-2 font-belyga
                          text-[clamp(1.7rem,2.25vw,2.6rem)]
                          leading-tight
                          text-[#F1DDE0]
                          transition-colors
                          duration-300
                          group-hover/contact:text-[#E9B5AC]
                        "
                      >
                        {destination.title}

                        <ArrowUpRight
                          size={17}
                          className="
                            shrink-0
                            text-[#C17A60]/65
                            transition-transform
                            duration-300
                            group-hover/contact:translate-x-0.5
                            group-hover/contact:-translate-y-0.5
                          "
                        />
                      </span>

                      <span
                        className="
                          mt-2 block
                          font-pogonia
                          text-[12px]
                          leading-relaxed
                          text-[#CFA7AB]/80
                        "
                      >
                        {destination.detail}
                      </span>
                    </span>

                    <span
                      aria-hidden="true"
                      className="
                        pointer-events-none
                        absolute bottom-0 left-0
                        h-px w-full
                        origin-left scale-x-0
                        bg-gradient-to-r
                        from-[#C17A60]
                        via-[#BC8995]
                        to-transparent
                        transition-transform
                        duration-500
                        group-hover/contact:scale-x-100
                        group-focus-visible/contact:scale-x-100
                      "
                    />

                    {selected && (
                      <span className="sr-only">
                        Active contact destination
                      </span>
                    )}
                  </motion.a>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* ==========================================
            FINAL SIGNATURE
            ========================================== */}

        <div
          className="
            mt-5 flex flex-wrap
            items-center justify-between
            gap-4
            border-t border-[#BC8995]/20
            pt-5
            font-pogonia text-[10px]
            tracking-[0.1em]
            text-[#D8B7C6]/55
            lg:mt-0
          "
        >
          <span>
            Naily Ashvitha · Made with a little
            personality.
          </span>

          <span>
            Oh, hello. · வணக்கம். · ආයුබෝවන්.
          </span>
        </div>
      </div>
    </section>
  );
}
