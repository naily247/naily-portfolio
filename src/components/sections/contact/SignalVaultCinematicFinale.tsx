
'use client';

import {
  useRef,
  type CSSProperties,
  type PointerEvent,
} from 'react';

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';

import {
  ArrowUpRight,
  ArrowUp,
  EnvelopeSimple,
  LinkedinLogo,
  GithubLogo,
  FileText,
} from '@phosphor-icons/react';
import { LiquidNocturneBackground } from './LiquidNocturneBackground';
import { siteConfig } from '@/data/site';
import { FloatingContactIcons } from './FloatingContactIcons';
import { ContactColorBloom } from './ContactColorBloom';
/* ============================================================
   NAILY ASHVITHA
   CONTACT V5 — THE CONVERSATION

   One compact contact section.
   Four horizontal cards.
   Brighter Nocturne Bloom palette.
   Personal hover interactions.
   Back to top.

   No WebGL.
   No scroll pinning.
   No card switching.
   No additional assets.
   ============================================================ */

const CONTACTS = [
  {
    id: 'email',
    number: '01',
    label: 'EMAIL',
    first: 'Write',
    second: 'to me.',
    description:
      'Questions, ideas, collaborations — or a good old-fashioned hello.',
    action: 'DROP ME A LINE',
    handwritten: 'I love a good conversation.',
    href: `mailto:${siteConfig.email}`,
    external: false,
    icon: EnvelopeSimple,
    base: '#754057',
    deep: '#45253F',
    light: '#F2C1CE',
    glow: 'rgba(244,170,192,0.33)',
    motif: 'mail',
  },
  {
    id: 'linkedin',
    number: '02',
    label: 'LINKEDIN',
    first: "Let's",
    second: 'connect.',
    description:
      'Interesting people, shared ideas, and opportunities worth exploring.',
    action: 'SAY HELLO THERE',
    handwritten: 'Good things begin somewhere.',
    href: siteConfig.links.linkedin,
    external: true,
    icon: LinkedinLogo,
    base: '#624A83',
    deep: '#392C58',
    light: '#E0CCFA',
    glow: 'rgba(190,159,245,0.34)',
    motif: 'connect',
  },
  {
    id: 'github',
    number: '03',
    label: 'GITHUB',
    first: 'See what',
    second: 'I build.',
    description:
      'Code, experiments, side quests, and ideas that became real.',
    action: 'FOLLOW THE CODE',
    handwritten: 'Curiosity, committed.',
    href: siteConfig.links.github,
    external: true,
    icon: GithubLogo,
    base: '#4A456B',
    deep: '#2B2947',
    light: '#DAD1F5',
    glow: 'rgba(177,168,237,0.32)',
    motif: 'build',
  },
  {
    id: 'resume',
    number: '04',
    label: 'RÉSUMÉ',
    first: 'The story',
    second: 'so far.',
    description:
      'A closer look at my experience, strengths, and technical journey.',
    action: 'EXPLORE MY CV',
    handwritten: 'A little more about me.',
    href: '/Naily_Ashvitha_CV.pdf',
    external: true,
    icon: FileText,
    base: '#915269',
    deep: '#563147',
    light: '#F6CCD6',
    glow: 'rgba(249,183,205,0.34)',
    motif: 'story',
  },
] as const;

type ContactItem = (typeof CONTACTS)[number];

const EASE = [0.22, 1, 0.36, 1] as const;

/* ============================================================
   CARD ARTWORK

   Background icon, glow, and individual line details.
   ============================================================ */

function CardArtwork({
  item,
}: {
  item: ContactItem;
}) {
  const Icon = item.icon;

  return (
    <div
      aria-hidden="true"
      className="
        pointer-events-none
        absolute inset-0
        overflow-hidden
      "
    >
      {/* Pointer-responsive glow */}

      <div
        className="
          absolute inset-0
          opacity-0
          transition-opacity duration-500
          group-hover:opacity-100
          group-focus-visible:opacity-100
        "
        style={{
          background: `
            radial-gradient(
              230px circle at
              var(--mx, 50%) var(--my, 30%),
              ${item.glow},
              transparent 76%
            )
          `,
        }}
      />

      {/* Permanent ambient highlight */}

      <div
        className="
          absolute -right-12 top-5
          h-44 w-44 rounded-full
          blur-[65px]
        "
        style={{
          backgroundColor: item.light,
          opacity: 0.075,
        }}
      />

      {/* Giant background identity icon */}

      <Icon
        size={165}
        weight="thin"
        color={item.light}
        className="
          absolute -right-6 top-[58px]
          opacity-[0.17]
          transition-[transform,opacity]
          duration-700
          group-hover:-translate-x-3
          group-hover:-translate-y-2
          group-hover:scale-110
          group-hover:rotate-[-5deg]
          group-hover:opacity-[0.34]
          group-focus-visible:opacity-[0.34]
        "
      />

      {/* Email line detail */}

      {item.motif === 'mail' && (
        <svg
          viewBox="0 0 180 120"
          fill="none"
          className="
            absolute right-0 top-[32%]
            h-28 w-40 opacity-25
          "
        >
          <path
            d="M-10 109 C35 92 83 32 190 16"
            stroke={item.light}
          />
          <path
            d="M-10 121 C48 103 95 51 190 32"
            stroke={item.light}
            strokeOpacity=".6"
          />
        </svg>
      )}

      {/* LinkedIn connection detail */}

      {item.motif === 'connect' && (
        <svg
          viewBox="0 0 160 170"
          fill="none"
          className="
            absolute right-0 top-[25%]
            h-36 w-36 opacity-35
          "
        >
          <path
            d="M16 115 L76 28 L140 87 L95 150 Z"
            stroke={item.light}
            strokeWidth=".9"
          />
          <path
            d="M76 28 L95 150 M16 115 L140 87"
            stroke={item.light}
            strokeOpacity=".65"
          />

          {[
            [16, 115],
            [76, 28],
            [140, 87],
            [95, 150],
          ].map(([x, y], index) => (
            <circle
              key={index}
              cx={x}
              cy={y}
              r="3"
              fill={item.light}
            />
          ))}
        </svg>
      )}

      {/* GitHub code detail */}

      {item.motif === 'build' && (
        <div
          className="
            absolute right-4 top-[44%]
            -rotate-[8deg]
            font-mono text-[9px]
            leading-[1.8] opacity-25
          "
          style={{
            color: item.light,
          }}
        >
          <div>const naily = &#123;</div>
          <div className="pl-3">
            curious: true,
          </div>
          <div className="pl-3">
            building: true
          </div>
          <div>&#125;;</div>
        </div>
      )}

      {/* Resume line detail */}

      {item.motif === 'story' && (
        <div
          className="
            absolute right-5 top-[37%]
            w-24 rotate-[12deg]
            space-y-4 opacity-30
          "
        >
          {[100, 68, 86, 54].map(
            (width, index) => (
              <div
                key={index}
                className="h-px"
                style={{
                  width: `${width}%`,
                  backgroundColor: item.light,
                }}
              />
            ),
          )}
        </div>
      )}

      {/* Interior frame */}

      <div
        className="
          absolute inset-[9px]
          rounded-[8px]
          border border-white/[0.11]
          transition-colors duration-500
          group-hover:border-white/[0.23]
        "
      />

      {/* Lower contrast */}

      <div
        className="
          absolute inset-x-0 bottom-0
          h-[50%]
          bg-gradient-to-t
          from-[#130D21]/35
          to-transparent
        "
      />
    </div>
  );
}

/* ============================================================
   COMPACT INTERACTIVE CARD
   ============================================================ */

function ContactCard({
  item,
  index,
}: {
  item: ContactItem;
  index: number;
}) {
  const reducedMotion = Boolean(
    useReducedMotion(),
  );

  const Icon = item.icon;

  const cardRef =
    useRef<HTMLAnchorElement>(null);

  const handlePointerMove = (
    event: PointerEvent<HTMLAnchorElement>,
  ) => {
    if (
      reducedMotion ||
      event.pointerType === 'touch'
    ) {
      return;
    }

    const element = cardRef.current;

    if (!element) return;

    const rect =
      element.getBoundingClientRect();

    const x =
      ((event.clientX - rect.left) /
        rect.width) *
      100;

    const y =
      ((event.clientY - rect.top) /
        rect.height) *
      100;

    element.style.setProperty(
      '--mx',
      `${x}%`,
    );

    element.style.setProperty(
      '--my',
      `${y}%`,
    );
  };

  const resetPointer = () => {
    const element = cardRef.current;

    if (!element) return;

    element.style.setProperty(
      '--mx',
      '50%',
    );

    element.style.setProperty(
      '--my',
      '30%',
    );
  };

  return (
    <motion.a
      ref={cardRef}
      href={item.href}
      target={
        item.external
          ? '_blank'
          : undefined
      }
      rel={
        item.external
          ? 'noopener noreferrer'
          : undefined
      }
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      initial={
        reducedMotion
          ? false
          : {
              opacity: 0,
              y: 34,
            }
      }
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
        amount: 0.2,
      }}
      transition={{
        duration: reducedMotion
          ? 0
          : 0.65,
        delay: reducedMotion
          ? 0
          : index * 0.075,
        ease: EASE,
      }}
      whileHover={
        reducedMotion
          ? undefined
          : {
              y: -6,
            }
      }
      style={
        {
          '--mx': '50%',
          '--my': '30%',
          background: `linear-gradient(
            150deg,
            ${item.base} 0%,
            ${item.deep} 100%
          )`,
        } as CSSProperties
      }
      className="
        group relative isolate
        flex h-[345px] w-[270px]
        shrink-0 snap-center
        flex-col overflow-hidden
        rounded-[17px]
        border border-white/[0.20]
        px-5 pb-5 pt-5
        text-[#F7E9EE]
        shadow-[0_18px_50px_rgba(9,5,22,0.24)]
        outline-none
        transition-[border-color,box-shadow]
        duration-500
        hover:border-white/[0.40]
        hover:shadow-[0_24px_65px_rgba(9,5,22,0.36)]
        focus-visible:ring-2
        focus-visible:ring-[#EED3EB]
        focus-visible:ring-offset-4
        focus-visible:ring-offset-[#37233F]
        sm:h-[355px] sm:w-[280px]
        lg:h-[330px] lg:w-auto
        lg:px-5 lg:pb-5
        xl:h-[345px] xl:px-6
      "
    >
      <CardArtwork item={item} />

      {/* Top row */}

      <div
        className="
          relative z-10
          flex items-center
          justify-between gap-3
        "
      >
        <div className="flex items-center gap-3">
          <span
            className="
              font-pogonia
              text-[10px]
              tracking-[0.19em]
            "
            style={{
              color: item.light,
            }}
          >
            {item.number}
          </span>

          <span
            className="
              h-px w-6
              bg-white/35
            "
          />
        </div>

        <span
          className="
            flex h-9 w-9
            items-center justify-center
            rounded-full
            border border-white/25
            bg-white/[0.07]
            transition-transform duration-500
            group-hover:rotate-[10deg]
            group-hover:scale-110
          "
        >
          <Icon
            size={18}
            weight="light"
            color={item.light}
          />
        </span>
      </div>

      {/* Main text */}

      <div
        className="
          relative z-10
          mt-auto
        "
      >
        <p
          className="
            mb-3 font-pogonia
            text-[10px] uppercase
            tracking-[0.21em]
            text-white/70
          "
        >
          {item.label}
        </p>

        <h3
          className="
            font-belyga
            text-[clamp(39px,3.4vw,53px)]
            leading-[0.96]
            tracking-[-0.045em]
            text-[#F8EAF0]
          "
        >
          <span className="block">
            {item.first}
          </span>

          <span
            className="
              mt-0.5 block italic
            "
            style={{
              color: item.light,
            }}
          >
            {item.second}
          </span>
        </h3>

        <p
          className="
            mt-4 min-h-[39px]
            font-pogonia
            text-[11px]
            leading-[1.55]
            text-white/75
            xl:text-[12px]
          "
        >
          {item.description}
        </p>

        {/* Personal hover note */}

        <div
          className="
            relative mt-2
            h-6 overflow-hidden
          "
        >
          <span
            className="
              absolute left-0 top-0
              font-belyga
              text-[17px] italic
              opacity-0 translate-y-2
              transition-[opacity,transform]
              duration-400
              group-hover:translate-y-0
              group-hover:opacity-100
              group-focus-visible:translate-y-0
              group-focus-visible:opacity-100
            "
            style={{
              color: item.light,
            }}
          >
            {item.handwritten}
          </span>
        </div>
      </div>

      {/* Destination footer */}

      <div
        className="
          relative z-10
          mt-3 flex items-center
          justify-between gap-3
          border-t border-white/25
          pt-3
        "
      >
        <span
          className="
            font-pogonia
            text-[9px] uppercase
            tracking-[0.15em]
            text-white/85
          "
        >
          {item.action}
        </span>

        <ArrowUpRight
          size={19}
          weight="light"
          color={item.light}
          className="
            shrink-0
            transition-transform duration-300
            group-hover:-translate-y-1
            group-hover:translate-x-1
          "
        />
      </div>

      {/* Active card edge */}

      <div
        aria-hidden="true"
        className="
          absolute inset-x-0 bottom-0
          h-[2px] origin-left
          scale-x-0
          transition-transform duration-500
          group-hover:scale-x-100
          group-focus-visible:scale-x-100
        "
        style={{
          background: `linear-gradient(
            90deg,
            transparent,
            ${item.light},
            transparent
          )`,
        }}
      />
    </motion.a>
  );
}

/* ============================================================
   MAIN CONTACT SECTION
   ============================================================ */

export function SignalVaultCinematicFinale() {
  const sectionRef = useRef<HTMLElement>(null);

  const reducedMotion = Boolean(
    useReducedMotion(),
  );

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const headingY = useTransform(
    scrollYProgress,
    [0, 0.35, 0.8, 1],
    reducedMotion
      ? [0, 0, 0, 0]
      : [12, 0, 0, -8],
  );

  const colorProgress = useTransform(
    scrollYProgress,
    [0, 0.30, 0.95, 1],
    [0, 0, 1, 1],
  );

  const liquidOpacity = useTransform(
    scrollYProgress,
    [0, 0.30, 0.58, 0.88, 1],
    [0, 0, 0.48, 1, 1],
  );

  const backToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-heading"
      className="
        relative isolate
        flex min-h-[91svh]
        flex-col justify-center
        overflow-hidden
        bg-transparent
        text-[#F1DDE0]
      "
    >
{/* CONTACT'S OWN ATMOSPHERE GRADUALLY TAKES OVER */}

<motion.div
  aria-hidden="true"
  className="
    pointer-events-none
    absolute inset-0
    z-0
  "
  style={{
    opacity: liquidOpacity,
  }}
>
<LiquidNocturneBackground
  progress={colorProgress}
/>
</motion.div>
{/* Floating contact identities */}

<FloatingContactIcons />
{/* ================================================
    COMPACT SECTION CONTENT
    ================================================ */}
{/* One-sided color bloom across Contact */}

<ContactColorBloom
  progress={colorProgress}
/>
      <div
        className="
          relative z-10
          mx-auto w-full
          max-w-[1530px]
          px-6
          pb-7 pt-20
          sm:px-10 sm:pb-9 sm:pt-24
          lg:px-14 lg:pb-8 lg:pt-24
          xl:px-20
        "
      >
        {/* Smaller editorial heading */}

        <motion.div
          style={{
            y: headingY,
          }}
          className="
            mb-6
            max-w-[1000px]
            lg:mb-8
          "
        >
          <h2
            id="contact-heading"
            className="
              font-belyga
              text-[clamp(42px,5vw,69px)]
              leading-[1.04]
              tracking-[-0.045em]
              text-[#F9EBF0]
            "
          >
            Let's start
            <span
              className="
                italic
                text-[#F0B8CA]
              "
            >
              {' '}a conversation.
            </span>
          </h2>
        </motion.div>

        {/* ================================================
            FOUR HORIZONTAL CONTACT CARDS
            ================================================ */}

        <div
          className="
            -mx-6 flex
            snap-x snap-mandatory
            gap-4 overflow-x-auto
            px-6 pb-5 pt-3
            [scrollbar-width:none]
            [&::-webkit-scrollbar]:hidden
            sm:-mx-10 sm:px-10
            lg:mx-0 lg:grid
            lg:grid-cols-4
            lg:gap-4
            lg:overflow-visible
            lg:px-0
            xl:gap-5
          "
        >
          {CONTACTS.map((item, index) => (
            <ContactCard
              key={item.id}
              item={item}
              index={index}
            />
          ))}
        </div>

        {/* ================================================
            MINIMAL FOOTER + BACK TO TOP
            ================================================ */}

        <div
          className="
            mt-4 flex
            flex-col gap-4
            border-t border-white/20
            pt-5
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >
          <p
            className="
              font-pogonia
              text-[11px]
              text-[#E4CEDC]/75
            "
          >
            © {new Date().getFullYear()} Naily Ashvitha.
          </p>

          <motion.button
            type="button"
            onClick={backToTop}
            whileHover={
              reducedMotion
                ? undefined
                : {
                    y: -3,
                  }
            }
            transition={{
              duration: 0.25,
            }}
            className="
              group inline-flex
              w-fit items-center gap-3
              rounded-full
              border border-white/25
              bg-white/[0.08]
              px-4 py-2.5
              font-pogonia
              text-[11px]
              uppercase
              tracking-[0.15em]
              text-[#F7E8EF]
              outline-none
              transition-[background-color,border-color]
              duration-300
              hover:border-white/45
              hover:bg-white/[0.15]
              focus-visible:ring-2
              focus-visible:ring-[#F3C6DF]
            "
          >
            <span>Back to top</span>

            <ArrowUp
              size={16}
              weight="light"
              className="
                transition-transform
                duration-300
                group-hover:-translate-y-1
              "
            />
          </motion.button>
        </div>
      </div>
    </section>
  );
}

export default SignalVaultCinematicFinale;
