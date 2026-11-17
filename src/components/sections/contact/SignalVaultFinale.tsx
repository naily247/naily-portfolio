
'use client';

import {
  useLayoutEffect,
  useRef,
} from 'react';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react';

import { SignalVaultSequence } from './SignalVaultSequence';
import { LivingInvitation } from './LivingInvitation';

gsap.registerPlugin(ScrollTrigger);

/*
 * SIGNAL VAULT — PRODUCTION CONTACT FINALE
 *
 * 01. Vault animation
 * 02. Envelope opening
 * 03. Invitation extraction
 * 04. Rendered parchment → interactive HTML
 * 05. Final contact card rests
 * 06. Pin releases into the footer
 *
 * One ScrollTrigger controls the complete finale.
 *
 * No custom wheel listeners.
 * No nested scrolling surfaces.
 * No competing Toolkit → Contact pin.
 */

const ANIMATION_PORTION = 0.82;

const PIN_DISTANCE_IN_VIEWPORTS = 3.8;

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function SignalVaultFinale() {
  const sectionRef = useRef<HTMLElement>(null);

  const reduceMotion = Boolean(useReducedMotion());

  /*
   * This is the same progress value shared by:
   *
   * - SignalVaultSequence
   * - LivingInvitation
   * - Atmospheric text
   * - Canvas-to-HTML handoff
   */
  const progress = useMotionValue(0);

  /*
   * Existing approved handoff timing.
   *
   * Keep the rendered invitation visible until
   * the HTML contact card is ready to replace it.
   */
  const canvasOpacity = useTransform(
    progress,
    [0, 0.925, 0.958, 0.985, 1],
    [1, 1, 0.92, 0.15, 0],
  );

  /*
   * Restrained opening caption.
   *
   * It disappears before the celestial artifact
   * becomes the dominant visual.
   */
  const openingOpacity = useTransform(
    progress,
    [0, 0.075, 0.17],
    [1, 1, 0],
  );

  const openingY = useTransform(
    progress,
    [0, 0.17],
    [0, -12],
  );

  /*
   * Only the production finale manages this pin.
   *
   * The Toolkit section is not pinned here.
   * The Toolkit opening animation remains owned
   * by its existing transition component.
   */
  useLayoutEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const media = gsap.matchMedia();

    media.add(
      '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
      () => {
        const context = gsap.context(() => {
          const updateProgress = (raw: number) => {
            /*
             * The frame animation finishes when
             * the ScrollTrigger reaches 80%.
             *
             * Remaining 20% holds the fully
             * interactive invitation.
             */
            const animationProgress = clamp01(
              raw / ANIMATION_PORTION,
            );

            progress.set(animationProgress);
          };

          const trigger = ScrollTrigger.create({
            trigger: section,

            start: 'top top',

            end: () =>
              `+=${Math.round(
                window.innerHeight *
                  PIN_DISTANCE_IN_VIEWPORTS,
              )}`,

            pin: true,
            pinSpacing: true,

            anticipatePin: 1,
            invalidateOnRefresh: true,

            onUpdate: (self) => {
              updateProgress(self.progress);
            },

            onRefresh: (self) => {
              updateProgress(self.progress);
            },

            onLeave: () => {
              progress.set(1);
            },

            onLeaveBack: () => {
              progress.set(0);
            },
          });

          updateProgress(trigger.progress);

          return () => {
            trigger.kill();
          };
        }, section);

        return () => context.revert();
      },
    );

    /*
     * On mobile or when reduced motion is
     * preferred, don't force the visitor to
     * scroll through hundreds of frames.
     *
     * Show the finished, interactive invitation.
     */
    media.add(
      '(max-width: 1023px), (prefers-reduced-motion: reduce)',
      () => {
        progress.set(1);
      },
    );

    return () => {
      media.revert();
    };
  }, [progress]);

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-label="Contact — The Living Invitation"
      className="
        relative isolate w-full
        min-h-[820px]
        overflow-hidden bg-[#0E0B1D]
        lg:h-svh lg:min-h-0
      "
    >
      {/* ============================================= */}
      {/* 01 — CINEMATIC SIGNAL VAULT                  */}
      {/* ============================================= */}

      {!reduceMotion && (
        <motion.div
          style={{
            opacity: canvasOpacity,
          }}
          className="
            pointer-events-none
            absolute inset-0 z-0
            hidden lg:block
          "
          aria-hidden="true"
        >
          <SignalVaultSequence
            progress={progress}
            className="absolute inset-0"
          />
        </motion.div>
      )}

      {/* ============================================= */}
      {/* 02 — OPENING EDITORIAL CAPTION               */}
      {/* ============================================= */}

      {!reduceMotion && (
        <motion.div
          style={{
            opacity: openingOpacity,
            y: openingY,
          }}
          className="
            pointer-events-none
            absolute left-[7%] top-[8%]
            z-10 hidden
            max-w-[280px]
            lg:block
          "
        >
          <p
            className="
              font-pogonia text-[10px]
              uppercase tracking-[0.19em]
              text-[#D8C7A1]
            "
          >
            06 / The Final Correspondence
          </p>

          <div
            className="
              mt-3 h-px w-20
              bg-gradient-to-r
              from-[#D8C7A1]/70
              to-transparent
            "
          />

          <p
            className="
              mt-3 font-pogonia
              text-[12px] leading-[1.75]
              text-[#C9C2E3]/75
            "
          >
            An invitation awaits.
          </p>
        </motion.div>
      )}

      {/* ============================================= */}
      {/* 03 — INTERACTIVE LIVING INVITATION           */}
      {/* ============================================= */}

      <LivingInvitation progress={progress} />
    </section>
  );
}
