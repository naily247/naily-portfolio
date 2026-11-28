
'use client';

import {
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from 'motion/react';

import {
  ArrowUpRight,
  Mail,
  Sparkles,
} from 'lucide-react';

import { SiGithub } from 'react-icons/si';
import { FaLinkedinIn } from 'react-icons/fa';

import { siteConfig } from '@/data/site';

/* ============================================================
   LIVING INVITATION — THE FINAL CORRESPONDENCE

   - Always readable
   - Links always interactive
   - Hover-driven editorial details
   - English / Tamil / Sinhala farewell
   - No canvas, pins, or external animation progress
   ============================================================ */

type ContactChannelProps = {
  number: string;
  title: string;
  detail: string;
  href: string;
  icon: ReactNode;
  external?: boolean;
};

const THANK_YOU_LANGUAGES = [
  {
    id: 'en',
    text: 'Thank you',
    label: 'English',
  },
  {
    id: 'ta',
    text: 'நன்றி',
    label: 'Tamil',
  },
  {
    id: 'si',
    text: 'ස්තූතියි',
    label: 'Sinhala',
  },
] as const;

/* ============================================================
   INDIVIDUAL CONTACT ROUTE
   ============================================================ */

function ContactChannel({
  number,
  title,
  detail,
  href,
  icon,
  external = false,
}: ContactChannelProps) {
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={
        external
          ? 'noopener noreferrer'
          : undefined
      }
      className="
        group relative flex w-full
        items-center gap-4
        overflow-hidden
        border-b border-[#5A3B8C]/15
        px-1 py-5
        outline-none
        transition-[padding,background-color]
        duration-300
        hover:px-3
        hover:bg-[#5A3B8C]/[0.055]
        focus-visible:bg-[#5A3B8C]/[0.07]
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-[#5A3B8C]
        sm:gap-5
      "
    >
      {/* HOVER ACCENT */}

      <span
        aria-hidden="true"
        className="
          absolute inset-y-3 left-0
          w-[2px]
          origin-center scale-y-0
          bg-[#A64C61]
          transition-transform duration-300
          group-hover:scale-y-100
          group-focus-visible:scale-y-100
        "
      />

      <span
        className="
          w-5 shrink-0
          font-pogonia text-[10px]
          tracking-[0.08em]
          text-[#5A3B8C]/45
        "
      >
        {number}
      </span>

      <span
        className="
          flex h-11 w-11 shrink-0
          items-center justify-center
          rounded-full
          border border-[#5A3B8C]/15
          bg-[#F1DDE0]/55
          text-[#5A3B8C]
          transition-[transform,border-color,background-color]
          duration-300
          group-hover:-rotate-12
          group-hover:border-[#A64C61]/40
          group-hover:bg-[#EAD8E3]
        "
      >
        {icon}
      </span>

      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span
          className="
            font-belyga
            text-[clamp(1.35rem,2vw,1.8rem)]
            leading-[1.05]
            text-[#32203F]
            transition-colors duration-300
            group-hover:text-[#5A3B8C]
          "
        >
          {title}
        </span>

        <span
          className="
            truncate font-pogonia
            text-[11px]
            text-[#5A3B8C]/65
            sm:text-xs
          "
        >
          {detail}
        </span>
      </span>

      <ArrowUpRight
        size={19}
        strokeWidth={1.5}
        aria-hidden="true"
        className="
          shrink-0 text-[#5A3B8C]/55
          transition-transform duration-300
          group-hover:-translate-y-1
          group-hover:translate-x-1
          group-focus-visible:-translate-y-1
          group-focus-visible:translate-x-1
        "
      />
    </a>
  );
}

/* ============================================================
   MULTILINGUAL THANK-YOU

   Cycles on hover/focus.
   Returns to English when the interaction ends.
   ============================================================ */

function MultilingualThankYou() {
  const reduceMotion = Boolean(useReducedMotion());

  const [active, setActive] = useState(false);
  const [languageIndex, setLanguageIndex] = useState(0);

  useEffect(() => {
    if (!active || reduceMotion) return;

    const interval = window.setInterval(() => {
      setLanguageIndex((current) => {
        return (
          (current + 1) %
          THANK_YOU_LANGUAGES.length
        );
      });
    }, 1800);

    return () => {
      window.clearInterval(interval);
    };
  }, [active, reduceMotion]);

  const language = THANK_YOU_LANGUAGES[languageIndex];

  const reset = () => {
    setActive(false);
    setLanguageIndex(0);
  };

  return (
    <div
      tabIndex={0}
      role="group"
      aria-label="Thank you in English, Tamil and Sinhala"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') {
          setActive(true);
        }
      }}
      onPointerLeave={reset}
      onFocus={() => setActive(true)}
      onBlur={reset}
      className="
        group relative isolate
        flex min-h-[150px]
        flex-col items-center
        justify-center
        overflow-hidden
        rounded-[15px]
        border border-[#5A3B8C]/[0.08]
        bg-[#EADDE8]/50
        px-4 py-6 text-center
        outline-none
        transition-colors duration-500
        hover:bg-[#E5D6E5]
        focus-visible:outline-2
        focus-visible:outline-[#5A3B8C]
      "
    >
      {/* SOFT HOVER LIGHT */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-0 -z-10
          opacity-0
          transition-opacity duration-700
          group-hover:opacity-100
          group-focus-visible:opacity-100
          bg-[radial-gradient(ellipse_at_48%_50%,rgba(166,76,97,0.13),transparent_60%),radial-gradient(ellipse_at_72%_65%,rgba(90,59,140,0.14),transparent_65%)]
        "
      />

      <div
        className="
          mb-3 flex items-center
          gap-3 text-[#A64C61]
        "
      >
        <span className="h-px w-10 bg-[#A64C61]/30" />

        <motion.span
          animate={
            reduceMotion
              ? undefined
              : {
                  rotate: active ? 45 : 0,
                  scale: active ? 1.12 : 1,
                }
          }
          transition={{
            type: 'spring',
            stiffness: 180,
            damping: 18,
          }}
        >
          <Sparkles
            size={17}
            strokeWidth={1.2}
            aria-hidden="true"
          />
        </motion.span>

        <span className="h-px w-10 bg-[#A64C61]/30" />
      </div>

      <p
        className="
          font-pogonia text-[9px]
          uppercase tracking-[0.19em]
          text-[#5A3B8C]/70
        "
      >
        A little note before you go
      </p>

      <div
        aria-live="off"
        className="
          relative mt-3 flex
          h-[48px] w-full
          items-center justify-center
        "
      >
        <AnimatePresence
          mode="wait"
          initial={false}
        >
          <motion.span
            key={language.id}
            lang={language.id}
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    y: 8,
                    filter: 'blur(5px)',
                  }
            }
            animate={{
              opacity: 1,
              y: 0,
              filter: 'blur(0px)',
            }}
            exit={{
              opacity: 0,
              y: -8,
              filter: 'blur(5px)',
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.32,
            }}
            className="
              absolute inset-0
              flex items-center justify-center
              font-belyga
              text-[clamp(1.8rem,2.8vw,2.7rem)]
              leading-none
              text-[#5A3B8C]
            "
          >
            {language.text}
          </motion.span>
        </AnimatePresence>
      </div>

      <p
        className="
          mt-1 font-belyga
          text-[clamp(1rem,1.4vw,1.35rem)]
          italic text-[#A64C61]
        "
      >
        for stopping by.
      </p>

      <span
        className="
          mt-3 font-pogonia
          text-[9px]
          uppercase tracking-[0.15em]
          text-[#5A3B8C]/45
        "
      >
        {active
          ? language.label
          : 'Hover for a little surprise'}
      </span>
    </div>
  );
}

/* ============================================================
   THE FINAL LETTER
   ============================================================ */

export function LivingInvitation() {
  const reduceMotion = Boolean(useReducedMotion());

  return (
    <motion.article
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0.96,
              y: 18,
              rotate: -0.7,
            }
      }
      whileInView={
        reduceMotion
          ? undefined
          : {
              opacity: 1,
              y: 0,
              rotate: 0,
            }
      }
      viewport={{
        once: true,
        amount: 0.1,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.85,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="
        relative isolate
        w-full
        overflow-hidden
        rounded-[22px]
        border border-[#5A3B8C]/20
        bg-[#FFF8F3]
        shadow-[0_22px_65px_rgba(50,32,63,0.13)]
      "
    >
      {/* INNER STATIONERY BORDER */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-[9px]
          rounded-[15px]
          border border-[#D8C7A1]/55
        "
      />

      {/* DECORATIVE POSTAL MARK */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute right-6 top-6
          flex h-[57px] w-[57px]
          rotate-12
          items-center justify-center
          rounded-full
          border border-dashed
          border-[#A64C61]/40
          text-[#A64C61]/70
          sm:right-8 sm:top-8
        "
      >
        <span className="font-belyga text-[28px]">
          ✧
        </span>
      </div>

      <div
        className="
          relative z-10
          px-6 pb-7 pt-9
          sm:px-9 sm:pb-9 sm:pt-11
          xl:px-11
        "
      >
        {/* LETTER IDENTITY */}

        <div className="flex items-center gap-3">
          <span
            className="
              h-[6px] w-[6px]
              rounded-full
              bg-[#A64C61]
            "
          />

          <span
            className="
              font-pogonia text-[10px]
              uppercase tracking-[0.19em]
              text-[#5A3B8C]/75
            "
          >
            The final correspondence
          </span>
        </div>

        {/* MAIN LETTER HEADING */}

        <div className="mb-8 mt-8 max-w-[430px]">
          <p
            className="
              font-pogonia
              text-[11px]
              tracking-[0.04em]
              text-[#A64C61]
            "
          >
            To whoever made it this far,
          </p>

          <h3
            className="
              mt-4 font-belyga
              text-[clamp(2.8rem,4.6vw,5rem)]
              leading-[0.95]
              tracking-[-0.035em]
              text-[#32203F]
            "
          >
            Let&apos;s make
            <span
              className="
                mt-1 block italic
                text-[#5A3B8C]
              "
            >
              something happen.
            </span>
          </h3>

          <p
            className="
              mt-5 max-w-[350px]
              font-pogonia text-[13px]
              leading-[1.7]
              text-[#32203F]/65
            "
          >
            A project, an opportunity, a conversation,
            or simply a hello. My inbox is open.
          </p>
        </div>

        {/* CONTACT CHANNELS */}

        <div className="border-t border-[#5A3B8C]/15">
          <ContactChannel
            number="01"
            title="Write to me"
            detail={siteConfig.email}
            href={`mailto:${siteConfig.email}`}
            icon={
              <Mail
                size={19}
                strokeWidth={1.5}
              />
            }
          />

          <ContactChannel
            number="02"
            title="Find me on LinkedIn"
            detail="Let's connect professionally"
            href={siteConfig.links.linkedin}
            external
            icon={<FaLinkedinIn size={18} />}
          />

          <ContactChannel
            number="03"
            title="Explore my GitHub"
            detail="The things I've been building"
            href={siteConfig.links.github}
            external
            icon={<SiGithub size={19} />}
          />
        </div>

        {/* MULTILINGUAL SIGN-OFF */}

        <div className="mt-8">
          <MultilingualThankYou />
        </div>

        {/* SIGNATURE */}

        <div
          className="
            mt-7 flex flex-col
            gap-2 border-t
            border-[#5A3B8C]/15
            pt-5
            sm:flex-row
            sm:items-end
            sm:justify-between
          "
        >
          <div>
            <p
              className="
                font-pogonia
                text-[10px]
                text-[#5A3B8C]/65
              "
            >
              With a little bit of heart,
            </p>

            <p
              className="
                mt-1 font-belyga
                text-[clamp(1.6rem,2.3vw,2.2rem)]
                italic leading-none
                text-[#5A3B8C]
              "
            >
              Naily Ashvitha
            </p>
          </div>

          <span
            className="
              font-pogonia text-[10px]
              tracking-[0.04em]
              text-[#5A3B8C]/50
            "
          >
            {siteConfig.location}
          </span>
        </div>
      </div>
    </motion.article>
  );
}
