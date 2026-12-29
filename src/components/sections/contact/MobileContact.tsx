'use client';

import { useRef, type CSSProperties } from 'react';

import {
  motion,
  useInView,
  useReducedMotion,
  useMotionValue,
  useSpring,
} from 'motion/react';

import {
  ArrowUp,
  ArrowUpRight,
  EnvelopeSimple,
  LinkedinLogo,
  GithubLogo,
  FileText,
} from '@phosphor-icons/react';

import ClayRobot from '@/components/originkit/ClayRobot';
import { siteConfig } from '@/data/site';
import styles from './ContactMedallion.module.css';
import mobileStyles from './MobileContact.module.css';
import archiveStyles from '../credentials/CredentialArchive.module.css';
import { CheekyBotMark } from './CheekyBotMark';

/* ============================================================
   NAILY ASHVITHA
   AETHER & ALLOY — CONTACT
   ============================================================ */

const EASE = [0.22, 1, 0.36, 1] as const;

const SCENE_COLOR = '#171311';

const CONTACTS = [
  {
    id: 'email',
    label: 'EMAIL',
    title: 'Write to me.',
    description:
      'Ideas, questions, collaborations — or a good old-fashioned hello.',
    action: 'SEND AN EMAIL',
    href: `mailto:${siteConfig.email}`,
    external: false,
    icon: EnvelopeSimple,
    accent: '#E7D2B2',
    glow: 'rgba(231, 210, 178, 0.20)',
    tint: 'rgba(130, 100, 75, 0.20)',
    placement: 'lg:col-start-1 lg:row-start-1',
  },
  {
    id: 'linkedin',
    label: 'LINKEDIN',
    title: "Let's connect.",
    description:
      'Interesting people, shared ideas and opportunities worth exploring.',
    action: 'CONNECT WITH ME',
    href: siteConfig.links.linkedin,
    external: true,
    icon: LinkedinLogo,
    accent: '#C38A60',
    glow: 'rgba(195, 138, 96, 0.24)',
    tint: 'rgba(172, 105, 68, 0.19)',
    placement: 'lg:col-start-3 lg:row-start-1',
  },
  {
    id: 'github',
    label: 'GITHUB',
    title: 'See what I build.',
    description:
      'Code, experiments, side quests and ideas that became real.',
    action: 'EXPLORE MY WORK',
    href: siteConfig.links.github,
    external: true,
    icon: GithubLogo,
    accent: '#A7ADB5',
    glow: 'rgba(167, 173, 181, 0.22)',
    tint: 'rgba(83, 84, 89, 0.27)',
    placement: 'lg:col-start-1 lg:row-start-2',
  },
  {
    id: 'resume',
    label: 'RÉSUMÉ',
    title: 'The story so far.',
    description:
      'A closer look at my experience, strengths and technical journey.',
    action: 'VIEW MY RÉSUMÉ',
    href: '/Naily_Ashvitha_CV.pdf',
    external: true,
    icon: FileText,
    accent: '#D8A1A6',
    glow: 'rgba(135, 60, 72, 0.32)',
    tint: 'rgba(88, 38, 48, 0.30)',
    placement: 'lg:col-start-3 lg:row-start-2',
  },
] as const;

type ContactItem = (typeof CONTACTS)[number];

/* ============================================================
   AETHER & ALLOY — MATERIAL LIBRARY
   ============================================================ */

const ALLOY_MATERIALS = {
  email: {
    base: '#C9AA83',
    mid: '#A88961',
    light: '#F8E8CD',
    dark: '#51402C',

    enamel: '#494031',
    enamelDark: '#171512',

    glow: 'rgba(231, 210, 178, 0.40)',
  },

  linkedin: {
    base: '#AC6944',
    mid: '#C38A60',
    light: '#FFCEAA',
    dark: '#4A2114',

    enamel: '#422C24',
    enamelDark: '#1E1513',

    glow: 'rgba(195, 138, 96, 0.45)',
  },

  github: {
    base: '#A7ADB5',
    mid: '#666D78',
    light: '#F1F3F7',
    dark: '#343840',

    enamel: '#34363D',
    enamelDark: '#17181B',

    glow: 'rgba(167, 173, 181, 0.40)',
  },

  resume: {
    base: '#B77880',
    mid: '#99515D',
    light: '#F2CDC1',
    dark: '#48212B',

    enamel: '#582630',
    enamelDark: '#211419',

    glow: 'rgba(183, 108, 123, 0.44)',
  },
} as const;


/* ============================================================
   CONTACT MEDALLION

   Original metallic emblem.
   Native clickable destination.
   Spring-driven depth and cursor tracking.
   ============================================================ */

function ContactCard({
  item,
}: {
  item: ContactItem;
}) {
  const cardRef = useRef<HTMLAnchorElement>(null);

  const Icon = item.icon;

  const material = ALLOY_MATERIALS[item.id];

  const reducedMotion = Boolean(useReducedMotion());

  /* ----------------------------------------------------------
     SPRING-DRIVEN ROTATION
     ---------------------------------------------------------- */

  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);

  const rotateX = useSpring(targetX, {
    stiffness: 170,
    damping: 22,
    mass: 0.7,
  });

  const rotateY = useSpring(targetY, {
    stiffness: 170,
    damping: 22,
    mass: 0.7,
  });

  /* ----------------------------------------------------------
     CURSOR TRACKING
     ---------------------------------------------------------- */

  const handlePointerMove = (
    event: React.PointerEvent<HTMLAnchorElement>,
  ) => {
    if (
      reducedMotion ||
      event.pointerType === 'touch'
    ) {
      return;
    }

    const element = cardRef.current;

    if (!element) return;

    const rect = element.getBoundingClientRect();

    const x = Math.max(
      0,
      Math.min(
        1,
        (event.clientX - rect.left) / rect.width,
      ),
    );

    const y = Math.max(
      0,
      Math.min(
        1,
        (event.clientY - rect.top) / rect.height,
      ),
    );

    /* Physical tilt */

    targetX.set((0.5 - y) * 24);
    targetY.set((x - 0.5) * 24);

    /* Light follows the same pointer */

    element.style.setProperty(
      '--mx',
      `${x * 100}%`,
    );

    element.style.setProperty(
      '--my',
      `${y * 100}%`,
    );
  };

  const resetPointer = () => {
    targetX.set(0);
    targetY.set(0);

    cardRef.current?.style.setProperty(
      '--mx',
      '35%',
    );

    cardRef.current?.style.setProperty(
      '--my',
      '25%',
    );
  };

  const entranceDelay = {
    email: 0,
    linkedin: 0.09,
    github: 0.18,
    resume: 0.27,
  }[item.id];

  /* ----------------------------------------------------------
     MEDALLION
     ---------------------------------------------------------- */

  return (
    <motion.a
      ref={cardRef}
      href={item.href}
      target={item.external ? '_blank' : undefined}
      rel={
        item.external
          ? 'noopener noreferrer'
          : undefined
      }
      aria-label={`${item.label}: ${item.action}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      onBlur={resetPointer}
      initial={
        reducedMotion
          ? false
          : {
              opacity: 0,
              y: 24,
              scale: 0.92,
            }
      }
      whileInView={{
        opacity: 1,
        y: 0,
        scale: 1,
      }}
      viewport={{
        once: true,
        amount: 0.25,
      }}
      transition={{
        duration: reducedMotion ? 0 : 0.75,
        delay: reducedMotion ? 0 : entranceDelay,
        ease: EASE,
      }}
      className={`
        ${styles.link}
        ${mobileStyles.link}
        font-pogonia
      `}
      style={{
        '--metal-base': material.base,
        '--metal-mid': material.mid,
        '--metal-light': material.light,
        '--metal-dark': material.dark,

        '--enamel': material.enamel,
        '--enamel-dark': material.enamelDark,

        '--metal-glow': material.glow,
      } as CSSProperties}
    >
      {/* ====================================================
          PHYSICAL MEDALLION
          ==================================================== */}

      <motion.div
        aria-hidden="true"
        className={styles.coin}
        style={{
          rotateX: reducedMotion ? 0 : rotateX,
          rotateY: reducedMotion ? 0 : rotateY,

          transformPerspective: 600,
        }}
        whileHover={
          reducedMotion
            ? undefined
            : {
                scale: 1.065,
                y: -5,
              }
        }
        whileTap={
          reducedMotion
            ? undefined
            : {
                scale: 0.97,
                y: 1,
              }
        }
        transition={{
          type: 'spring',
          stiffness: 220,
          damping: 22,
        }}
      >
        {/* Solid metallic thickness */}

        <div className={styles.edge} />

        {/* Outer forged metal */}

        <div className={styles.rim + ' ' + mobileStyles.rim} />

        {/* Moving specular reflection */}

        <div className={styles.rimReflection + ' ' + mobileStyles.rimReflection} />

        {/* Machined circular detailing */}

        <div className={styles.machinedRing} />

        {/* Polished inner ridge */}

        <div className={styles.innerBevel} />

        {/* Dark enamel face */}

        <div className={styles.face}>
          <div className={styles.faceReflection + ' ' + mobileStyles.faceReflection} />

          {/* Actual recognizable contact symbol */}

          <span className={styles.icon + ' ' + mobileStyles.icon}>
            <Icon
              weight={
                item.id === 'github' ||
                item.id === 'linkedin'
                  ? 'fill'
                  : 'regular'
              }
            />
          </span>
        </div>

        {/* Fine metallic edge highlight */}

        <span className={styles.highlight + ' ' + mobileStyles.highlight} />
      </motion.div>

      {/* ====================================================
          CONTACT IDENTITY
          ==================================================== */}

      <div className={styles.label}>
        <span>{item.label}</span>

        <ArrowUpRight
          size={13}
          weight="light"
          className={styles.arrow + ' ' + mobileStyles.arrow}
        />
      </div>

      {/* Revealed without changing the surrounding layout */}

      <p className={styles.description + ' ' + mobileStyles.description}>
        {item.description}
      </p>
    </motion.a>
  );
}

/* ============================================================
   CENTRAL ROBOT STAGE

   No walking.
   No pointer interception.
   No additional WebGL dependencies.
   ============================================================ */

function CompanionStage({
  active,
}: {
  active: boolean;
}) {
  const reducedMotion = Boolean(useReducedMotion());

  const robotRef = useRef<HTMLDivElement>(null);

  const triggerHop = () => {
    const robotHost = robotRef.current?.firstElementChild;

    if (
      !robotHost ||
      reducedMotion
    ) {
      return;
    }

    const rect = robotHost.getBoundingClientRect();

    robotHost.dispatchEvent(
      new PointerEvent('pointerdown', {
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2,
        pointerType: 'mouse',
        bubbles: false,
      }),
    );
  };

  return (
    <div
      className="pointer-events-none relative h-[clamp(200px,57vw,280px)]"
    >
      {active && (
        <>
          <div
            ref={robotRef}
            aria-hidden="true"
            className="
              pointer-events-none
              absolute inset-0
            "
          >
            <ClayRobot
              background={{
                top: SCENE_COLOR,
                bottom: SCENE_COLOR,
                shadow: '#080606',
                shadowDepth: 24,
              }}
              colors={{
                clay: '#D6B394',
                visor: '#21191C',
                eyes: '#FFF0DD',
              }}
              scale={108}
              placement={{
                x: 0,
                y: 0,
                angle: 0,
                tilt: 0,
              }}
              animate={!reducedMotion}
              delay={0.2}
              walk={false}
              wave={!reducedMotion}
              blink={!reducedMotion}
              glance={reducedMotion ? 0 : 5}
              response={{
                track: 'page',
                headTurn: reducedMotion ? 0 : 7,
                eyeTravel: reducedMotion ? 0 : 6,
                followSpeed: 6,
                hop: reducedMotion ? 0 : 5,
              }}
              advanced={{
                cameraDistance: 30,
                sunAngle: 55,
                sunElevation: 40,
                sunStrength: 1.6,
                skyStrength: 1,
                shadowSoftness: 6,
                occlusion: 1,
                eyeGlow: 0.85,
                gradientCurve: 1.3,
              }}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                aspectRatio: 'auto',
                pointerEvents: 'none',
                background: SCENE_COLOR,
              }}
            />
          </div>

          {/* Only the central character responds to taps */}

          {!reducedMotion && (
            <button
              type="button"
              aria-label="Make the robot jump"
              onClick={triggerHop}
              className="
                pointer-events-auto
                absolute
                left-1/2 top-1/2
                z-10
                h-[75%]
                w-[min(100%,28rem)]
                -translate-x-1/2
                -translate-y-1/2
                cursor-pointer
                rounded-[48%]
                border-0
                bg-transparent
                outline-none
                focus-visible:ring-1
                focus-visible:ring-[#E7D2B2]/40
              "
            />
          )}
        </>
      )}
    </div>
  );
}

/* ============================================================
   CONTACT — MAIN SECTION
   ============================================================ */

export default function MobileContact() {
    const robotStageRef = useRef<HTMLDivElement>(null);

    const reducedMotion = Boolean(useReducedMotion());

    const stageVisible = useInView(robotStageRef, {
        once: true,
        margin: '100px 0px',
        amount: 0.15,
    });

    function backToTop() {
        const track = document.getElementById(
            'mobile-intro-track',
        );

        if (track) {
            const trackTop =
                window.scrollY +
                track.getBoundingClientRect().top;

            const viewportHeight =
                document.documentElement.clientHeight;

            const scrollDistance = Math.max(
                0,
                track.offsetHeight - viewportHeight,
            );

            // Completed identity, before the About transition.
            const identityPosition = 20 / 31;

            window.scrollTo({
                top: Math.max(
                    0,
                    Math.floor(
                        trackTop +
                        scrollDistance * identityPosition,
                    ),
                ),
                behavior: 'instant',
            });

            return;
        }

        // Reduced-motion identity composition.
        const identity = document.getElementById(
            'mobile-identity',
        );

        window.scrollTo({
            top: identity
                ? window.scrollY +
                  identity.getBoundingClientRect().top
                : 0,
            behavior: 'instant',
        });
    }

    return (
        <section
            id="contact"
            aria-labelledby="mobile-contact-heading"
            className="
                relative isolate min-w-0
                overflow-hidden text-[#F6F0E7]
            "
            style={{
                backgroundColor: SCENE_COLOR,
            }}
        >

            {/* Continuous atmosphere from Toolkit */}

            <div
                aria-hidden="true"
                className="
                    pointer-events-none
                    absolute inset-x-0 top-0
                    h-[min(34svh,280px)]
                    overflow-hidden
                "
                style={{
                    maskImage:
                        'linear-gradient(to bottom, black, transparent)',
                }}
            >
                <div className={archiveStyles.surface} />
            </div>

            <div
                className="
                    relative mx-auto
                    w-full max-w-[560px]
                    px-5 pb-8 pt-12
                "
            >
                <div
                    className="
                        border-b border-[#E7D2B2]/20
                        pb-4 font-pogonia text-[10px]
                        uppercase tracking-[0.19em]
                        text-[#CDC1B4]
                    "
                >
                    Contact
                </div>

                {/* Original metallic heading */}

                <motion.div
                    initial={
                        reducedMotion
                            ? false
                            : {
                                opacity: 0,
                                y: 18,
                            }
                    }
                    whileInView={{
                        opacity: 1,
                        y: 0,
                    }}
                    viewport={{
                        once: true,
                        amount: 0.3,
                    }}
                    transition={{
                        duration: reducedMotion ? 0 : 0.8,
                        ease: EASE,
                    }}
                    className="relative mb-7 mt-9 text-center"
                >
                    <h2
                        id="mobile-contact-heading"
                        className="
                            font-cranes
                            text-[clamp(2.1rem,8.8vw,3.6rem)]
                            leading-[1.06]
                            tracking-[-0.045em]
                        "
                    >
                        <span className={styles.metalChampagne}>
                            Before you go,
                        </span>

                        <br />

                        <span
                            className={
                                styles.metalCopper +
                                ' italic'
                            }
                        >
                            say{' '}

                            <span className={styles.headingEnding}>
                                hello
                                <CheekyBotMark />
                            </span>
                        </span>
                    </h2>
                </motion.div>

                {/* Original medallions surrounding the companion */}

                <div
                    className="
                        relative isolate grid
                        min-w-0 grid-cols-2
                        items-start
                        gap-x-3 gap-y-3
                    "
                >
                    {CONTACTS.slice(0, 2).map(
                        (item) => (
                            <ContactCard
                                key={item.id}
                                item={item}
                            />
                        ),
                    )}

                    {/* Original interactive Originkit robot */}

                    <div
                        ref={robotStageRef}
                        className="relative col-span-full min-w-0"
                    >
                        <CompanionStage
                            active={stageVisible}
                        />
                    </div>

                    {CONTACTS.slice(2).map(
                        (item) => (
                            <ContactCard
                                key={item.id}
                                item={item}
                            />
                        ),
                    )}
                </div>

                {/* Portfolio finale */}

                <footer
                    className="
                        mt-9 flex flex-wrap
                        items-center justify-between
                        gap-4
                        border-t border-[#E7D2B2]/20
                        pt-5
                    "
                >
                    <p
                        className="
                            font-pogonia text-[11px]
                            text-[#CDC1B4]/75
                        "
                    >
                        © {new Date().getFullYear()} Naily Ashvitha.
                    </p>

                    <motion.button
                        type="button"
                        onClick={backToTop}
                        whileTap={
                            reducedMotion
                                ? undefined
                                : { scale: 0.96 }
                        }
                        className="
                            inline-flex min-h-11
                            w-fit items-center gap-3
                            rounded-full
                            border border-[#E7D2B2]/20
                            bg-[#F6F0E7]/[0.035]
                            px-4 py-3
                            font-pogonia text-[10px]
                            uppercase tracking-[0.15em]
                            text-[#E7D2B2]
                            hover:border-[#C38A60]
                            focus-visible:ring-2
                            focus-visible:ring-[#E7D2B2]
                        "
                    >
                        Back to top

                        <ArrowUp
                            size={16}
                            weight="light"
                        />
                    </motion.button>
                </footer>
            </div>
        </section>
    );
}
