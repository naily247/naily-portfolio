
'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent,
} from 'react';

import {
  ArrowUpRight,
  BriefcaseBusiness,
  Code2,
  CornerDownLeft,
  FolderKanban,
  GraduationCap,
  Mail,
  Search,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';

import { SiGithub } from 'react-icons/si';
import { FaLinkedinIn } from 'react-icons/fa';

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from 'motion/react';

import { projects } from '@/data/projects';
import { siteConfig } from '@/data/site';

/* ============================================================
   NOCTURNE FINDER
   Warm Editorial Command Palette

   Preserves:
   - Section navigation
   - Project navigation
   - Technology search
   - GitHub / LinkedIn / Email
   - Cmd/Ctrl + K
   - Arrow key navigation
   - Enter / Escape
   - Outside click dismissal
   ============================================================ */

type CommandIconProps = {
  className?: string;
  'aria-hidden'?: boolean | 'true' | 'false';
};

type CommandItem = {
  id: string;
  label: string;
  description: string;
  group: 'Navigate' | 'Projects' | 'Connect';
  keywords: string[];
  icon: ComponentType<CommandIconProps>;
  action: () => void;
  external?: boolean;
  disabled?: boolean;
};

const GROUPS = [
  'Navigate',
  'Projects',
  'Connect',
] as const;

const COLORS = {
  ink: '#2F2930',
  aubergine: '#44343F',
  burgundy: '#6D123F',
  rose: '#BC556F',
  mutedRose: '#A64C61',
  lilac: '#C9C2E3',
  pearl: '#F1DDE0',
  ivory: '#F8F0F1',
} as const;

/* ============================================================
   SECTION NAVIGATION
   ============================================================ */

function scrollToSection(id: string) {
  const target = document.getElementById(id);

  if (!target) return;

  target.scrollIntoView({
    behavior: window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
      ? 'auto'
      : 'smooth',
    block: 'start',
  });

  window.history.replaceState(
    null,
    '',
    window.location.pathname,
  );
}

/* ============================================================
   COMMAND MENU
   ============================================================ */

export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const reduceMotion = Boolean(useReducedMotion());

  /* ==========================================================
     COMMAND DATA — EXISTING ACTIONS PRESERVED
     ========================================================== */

  const items = useMemo<CommandItem[]>(() => {
    const navigationItems: CommandItem[] = [
      {
        id: 'about',
        label: 'About',
        description:
          'A little about me and how I approach products.',
        group: 'Navigate',
        keywords: [
          'about',
          'naily',
          'approach',
          'product',
        ],
        icon: Sparkles,
        action: () => scrollToSection('about'),
      },
      {
        id: 'work',
        label: 'Selected Work',
        description:
          'Explore featured products and technical work.',
        group: 'Navigate',
        keywords: [
          'work',
          'projects',
          'featured',
          'build',
        ],
        icon: FolderKanban,
        action: () => scrollToSection('work'),
      },
      {
        id: 'experience',
        label: 'Experience',
        description:
          'Professional experience, education and credentials.',
        group: 'Navigate',
        keywords: [
          'experience',
          'intern',
          'source code',
          'education',
          'sliit',
          'credentials',
        ],
        icon: BriefcaseBusiness,
        action: () => scrollToSection('experience'),
      },
      {
        id: 'toolkit',
        label: 'Toolkit',
        description:
          'Technologies and tools used across different builds.',
        group: 'Navigate',
        keywords: [
          'toolkit',
          'stack',
          'technology',
          'tools',
          'skills',
        ],
        icon: Wrench,
        action: () => scrollToSection('toolkit'),
      },
      {
        id: 'contact',
        label: 'Contact',
        description: 'Start a conversation.',
        group: 'Navigate',
        keywords: [
          'contact',
          'connect',
          'talk',
          'email',
        ],
        icon: Mail,
        action: () => scrollToSection('contact'),
      },
    ];

    const projectItems: CommandItem[] =
      projects.map((project) => ({
        id: `project-${project.slug}`,
        label: project.title,
        description: project.role,
        group: 'Projects' as const,
        keywords: [
          project.title,
          project.slug,
          project.eyebrow,
          project.role,
          project.year,
          ...project.technologies,
        ],
        icon:
          project.slug === 'trendify'
            ? Code2
            : project.slug === 'library-hub'
              ? GraduationCap
              : FolderKanban,
        action: () => {
          window.location.href =
            `/projects/${project.slug}`;
        },
      }));

    const connectItems: CommandItem[] = [
      {
        id: 'github',
        label: 'GitHub',
        description:
          'Browse repositories and source code.',
        group: 'Connect',
        keywords: [
          'github',
          'code',
          'source',
          'repository',
        ],
        icon: SiGithub,
        external: true,
        action: () => {
          window.open(
            siteConfig.links.github,
            '_blank',
            'noopener,noreferrer',
          );
        },
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        description: 'View professional profile.',
        group: 'Connect',
        keywords: [
          'linkedin',
          'professional',
          'profile',
        ],
        icon: FaLinkedinIn,
        external: true,
        action: () => {
          window.open(
            siteConfig.links.linkedin,
            '_blank',
            'noopener,noreferrer',
          );
        },
      },
      {
        id: 'email',
        label: 'Email Naily',
        description: siteConfig.email,
        group: 'Connect',
        keywords: [
          'email',
          'mail',
          'contact',
          siteConfig.email,
        ],
        icon: Mail,
        action: () => {
          window.location.href =
            `mailto:${siteConfig.email}`;
        },
      },
      {
        id: 'resume',
        label: 'Resume',
        description: 'Coming soon',
        group: 'Connect',
        keywords: ['resume', 'cv'],
        icon: BriefcaseBusiness,
        disabled: true,
        action: () => {},
      },
    ];

    return [
      ...navigationItems,
      ...projectItems,
      ...connectItems,
    ];
  }, []);

  /* ==========================================================
     SEARCH
     ========================================================== */

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    if (!normalized) return items;

    return items.filter((item) => {
      const haystack = [
        item.label,
        item.description,
        ...item.keywords,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalized);
    });
  }, [items, query]);

  const availableIndices = filteredItems
    .map((item, index) =>
      item.disabled ? -1 : index,
    )
    .filter((index) => index >= 0);

  /* ==========================================================
     KEYBOARD SHORTCUT — CMD / CTRL + K
     ========================================================== */

  useEffect(() => {
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      const isCommand =
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === 'k';

      if (isCommand) {
        event.preventDefault();
        setOpen((current) => !current);
        return;
      }

      if (event.key === 'Escape' && open) {
        event.preventDefault();
        setOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener(
        'keydown',
        handleKeyDown,
      );
    };
  }, [open]);

  /* ==========================================================
     OPEN / CLOSE FOCUS MANAGEMENT
     ========================================================== */

  useEffect(() => {
    if (!open) {
      setQuery('');
      setActiveIndex(0);
      return;
    }

    const timeout = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 40);

    return () => window.clearTimeout(timeout);
  }, [open]);

  useEffect(() => {
    const firstEnabled = filteredItems.findIndex(
      (item) => !item.disabled,
    );

    setActiveIndex(
      firstEnabled >= 0 ? firstEnabled : 0,
    );
  }, [query, filteredItems]);

  /* ==========================================================
     BACKGROUND SCROLL LOCK
     ========================================================== */

  useEffect(() => {
    if (!open) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow =
        previousOverflow;
    };
  }, [open]);

  /* ==========================================================
     KEEP KEYBOARD SELECTION VISIBLE
     ========================================================== */

  const scrollActiveIntoView = (index: number) => {
    const container = resultsRef.current;

    if (!container) return;

    const element = container.querySelector(
      `[data-command-index="${index}"]`,
    );

    element?.scrollIntoView({
      block: 'nearest',
      behavior: 'auto',
    });
  };

  /* ==========================================================
     COMMAND EXECUTION
     ========================================================== */

  const executeItem = (item: CommandItem) => {
    if (item.disabled) return;

    setOpen(false);

    // External URLs must open directly inside the
    // user interaction to avoid popup blockers.
    if (item.external) {
      item.action();
      return;
    }

    window.setTimeout(
      () => item.action(),
      reduceMotion ? 0 : 80,
    );
  };

  /* ==========================================================
     INPUT KEYBOARD NAVIGATION
     ========================================================== */

  const handleInputKeyDown = (
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (
      event.key === 'ArrowDown' ||
      event.key === 'ArrowUp'
    ) {
      if (availableIndices.length === 0) return;

      event.preventDefault();

      const currentPosition =
        availableIndices.indexOf(activeIndex);

      let nextPosition: number;

      if (event.key === 'ArrowDown') {
        nextPosition =
          (currentPosition + 1) %
          availableIndices.length;
      } else {
        nextPosition =
          currentPosition <= 0
            ? availableIndices.length - 1
            : currentPosition - 1;
      }

      const nextIndex =
        availableIndices[nextPosition];

      setActiveIndex(nextIndex);

      window.requestAnimationFrame(() => {
        scrollActiveIntoView(nextIndex);
      });

      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();

      const item = filteredItems[activeIndex];

      if (item) executeItem(item);
    }
  };

  /* ==========================================================
     RESULT COUNT
     ========================================================== */

  const resultCount = filteredItems.length;

  /* ==========================================================
     RENDER
     ========================================================== */

  return (
    <>
      {/* ======================================================
          BOTTOM-LEFT FINDER TRIGGER
          ====================================================== */}

      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open portfolio finder"
        aria-haspopup="dialog"
        aria-expanded={open}
        className="
          group
          fixed bottom-5 left-5 z-40
          hidden items-center gap-2.5
          rounded-full
          border border-[#6D123F]/20
          bg-[#F6E8ED]/90
          px-3.5 py-2.5
          font-pogonia
          text-[10px] font-medium
          tracking-[0.035em]
          text-[#44343F]
          shadow-[0_8px_28px_rgba(67,40,67,0.12)]
          backdrop-blur-xl
          transition-all duration-300
          hover:-translate-y-[2px]
          hover:border-[#BC556F]/45
          hover:bg-[#F8EDF1]
          hover:shadow-[0_10px_32px_rgba(109,18,63,0.16)]
          focus-visible:outline-2
          focus-visible:outline-offset-3
          focus-visible:outline-[#BC556F]
          lg:flex
        "
      >
        <span
          className="
            flex h-6 w-6
            items-center justify-center
            rounded-full
            bg-[#BC556F]/12
            text-[#A64C61]
            transition-colors duration-300
            group-hover:bg-[#BC556F]/20
          "
        >
          <Search size={13} strokeWidth={1.8} />
        </span>

        <span>Find something</span>

        <span
          className="
            ml-1 rounded-md
            border border-[#6D123F]/10
            bg-white/40
            px-1.5 py-0.5
            font-pogonia text-[9px]
            tracking-normal
            text-[#6D123F]/65
          "
        >
          ⌘ K
        </span>
      </button>

      {/* ======================================================
          FINDER MODAL
          ====================================================== */}

      <AnimatePresence>
        {open && (
          <motion.div
            className="
              fixed inset-0 z-[100]
              flex items-start justify-center
              overflow-y-auto
              bg-[#241626]/40
              px-4 pb-6 pt-[10vh]
              backdrop-blur-[12px]
              sm:px-6 sm:pt-[12vh]
            "
            initial={
              reduceMotion
                ? false
                : { opacity: 0 }
            }
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.2,
            }}
            onMouseDown={(event) => {
              if (
                event.target === event.currentTarget
              ) {
                setOpen(false);
              }
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Portfolio Finder"
              className="
                relative w-full max-w-[680px]
                overflow-hidden
                rounded-[26px]
                border border-[#6D123F]/20
                bg-[#F5E9EC]
                text-[#2F2930]
                shadow-[0_35px_110px_rgba(33,17,38,0.30),0_4px_24px_rgba(109,18,63,0.09)]
              "
              initial={
                reduceMotion
                  ? false
                  : {
                      opacity: 0,
                      y: 18,
                      scale: 0.985,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                y: 9,
                scale: 0.99,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.32,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {/* ==============================================
                  WARM EDITORIAL ATMOSPHERE
                  ============================================== */}

              <div
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute inset-0
                  overflow-hidden
                "
              >
                <div
                  className="
                    absolute inset-0
                  "
                  style={{
                    background: `
                      radial-gradient(
                        ellipse 72% 55% at 96% 0%,
                        rgba(188,85,111,0.16),
                        transparent 80%
                      ),
                      radial-gradient(
                        ellipse 58% 65% at 0% 100%,
                        rgba(90,59,140,0.10),
                        transparent 80%
                      ),
                      linear-gradient(
                        135deg,
                        #F8EFF1 0%,
                        #F2E4EA 48%,
                        #EADCE8 100%
                      )
                    `,
                  }}
                />

                <div
                  className="
                    absolute inset-0
                    opacity-[0.08]
                  "
                  style={{
                    backgroundImage: `
                      linear-gradient(
                        rgba(109,18,63,0.10) 1px,
                        transparent 1px
                      ),
                      linear-gradient(
                        90deg,
                        rgba(109,18,63,0.10) 1px,
                        transparent 1px
                      )
                    `,
                    backgroundSize: '48px 48px',
                  }}
                />
              </div>

              <div className="relative z-10">
                {/* ==========================================
                    EDITORIAL HEADER
                    ========================================== */}

                <div
                  className="
                    flex items-start justify-between
                    gap-4 px-6 pb-4 pt-6
                    sm:px-7 sm:pt-7
                  "
                >
                  <div className="min-w-0">
                    <div
                      className="
                        flex items-center gap-2
                        font-pogonia
                        text-[10px]
                        font-medium uppercase
                        tracking-[0.18em]
                        text-[#A64C61]
                      "
                    >
                      <span
                        className="
                          h-[5px] w-[5px]
                          rounded-full
                          bg-[#BC556F]
                          shadow-[0_0_9px_rgba(188,85,111,0.55)]
                        "
                      />

                      A little shortcut
                    </div>

                    <h2
                      className="
                        mt-2
                        font-belyga
                        text-[clamp(29px,4vw,42px)]
                        leading-[1.04]
                        tracking-[-0.045em]
                        text-[#2F2930]
                      "
                    >
                      Find your way around.
                    </h2>

                    <p
                      className="
                        mt-2
                        font-pogonia
                        text-[12px]
                        leading-[1.55]
                        text-[#67515F]
                        sm:text-[13px]
                      "
                    >
                      Projects, chapters, technologies,
                      and ways to connect.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close finder"
                    className="
                      flex h-9 w-9 shrink-0
                      items-center justify-center
                      rounded-full
                      border border-[#6D123F]/15
                      bg-white/45
                      text-[#6D123F]
                      transition-all duration-200
                      hover:rotate-90
                      hover:border-[#BC556F]/40
                      hover:bg-[#BC556F]/10
                      focus-visible:outline-2
                      focus-visible:outline-[#BC556F]
                    "
                  >
                    <X size={16} strokeWidth={1.7} />
                  </button>
                </div>

                {/* ==========================================
                    SEARCH FIELD
                    ========================================== */}

                <div className="px-5 sm:px-7">
                  <div
                    className="
                      group/search relative
                      flex items-center gap-3
                      rounded-[15px]
                      border border-[#6D123F]/18
                      bg-white/55
                      px-4
                      shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]
                      transition-all duration-300
                      focus-within:border-[#BC556F]/65
                      focus-within:bg-white/70
                      focus-within:shadow-[0_0_0_3px_rgba(188,85,111,0.09),inset_0_1px_0_rgba(255,255,255,0.75)]
                    "
                  >
                    <Search
                      size={18}
                      strokeWidth={1.7}
                      className="
                        shrink-0
                        text-[#A64C61]
                      "
                    />

                    <input
                      ref={inputRef}
                      type="text"
                      value={query}
                      onChange={(event) =>
                        setQuery(event.target.value)
                      }
                      onKeyDown={handleInputKeyDown}
                      placeholder="Search anything in my portfolio..."
                      aria-label="Search portfolio"
                      aria-controls="portfolio-finder-results"
                      autoComplete="off"
                      spellCheck={false}
                      className="
                        h-[53px]
                        min-w-0 flex-1
                        border-0
                        bg-transparent
                        font-pogonia
                        text-[13px]
                        text-[#2F2930]
                        outline-none
                        placeholder:text-[#806A79]/65
                        focus:border-0
                        focus:outline-none
                        focus:ring-0
                        focus-visible:outline-none
                        sm:text-[14px]
                      "
                    />

                    {query.length > 0 && (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => {
                          setQuery('');
                          inputRef.current?.focus();
                        }}
                        className="
                          rounded-full
                          p-1.5
                          text-[#806A79]
                          transition-colors
                          hover:bg-[#BC556F]/10
                          hover:text-[#6D123F]
                        "
                      >
                        <X size={13} />
                      </button>
                    )}

                    <span
                      aria-hidden="true"
                      className="
                        absolute bottom-0 left-4
                        h-[2px] w-14
                        origin-left scale-x-50
                        rounded-full
                        bg-gradient-to-r
                        from-[#BC556F]
                        via-[#A64C61]
                        to-transparent
                        opacity-0
                        transition-all duration-400
                        group-focus-within/search:w-28
                        group-focus-within/search:scale-x-100
                        group-focus-within/search:opacity-100
                      "
                    />
                  </div>
                </div>

                {/* ==========================================
                    SEARCH STATUS
                    ========================================== */}

                <div
                  className="
                    mt-5 flex items-center
                    justify-between gap-3
                    border-b border-[#6D123F]/10
                    px-6 pb-3
                    sm:px-7
                  "
                >
                  <span
                    className="
                      font-pogonia
                      text-[10px]
                      font-medium uppercase
                      tracking-[0.15em]
                      text-[#77566A]
                    "
                  >
                    Portfolio index
                  </span>

                  <span
                    className="
                      font-pogonia
                      text-[10px]
                      tabular-nums
                      tracking-[0.06em]
                      text-[#A64C61]
                    "
                  >
                    {String(resultCount).padStart(2, '0')}
                    {' '}
                    {resultCount === 1
                      ? 'result'
                      : 'results'}
                  </span>
                </div>

                {/* ==========================================
                    SEARCH RESULTS
                    ========================================== */}

                <div
                  id="portfolio-finder-results"
                  ref={resultsRef}
                  className="
                    max-h-[43vh]
                    overflow-y-auto
                    overscroll-contain
                    px-3 py-3
                    sm:px-4
                    [scrollbar-color:rgba(166,76,97,0.38)_transparent]
                    [scrollbar-width:thin]
                  "
                >
                  {resultCount > 0 ? (
                    GROUPS.map((group) => {
                      const groupItems =
                        filteredItems.filter(
                          (item) =>
                            item.group === group,
                        );

                      if (groupItems.length === 0) {
                        return null;
                      }

                      return (
                        <div
                          key={group}
                          className="
                            mb-4 last:mb-0
                          "
                        >
                          <div
                            className="
                              flex items-center gap-3
                              px-3 pb-2 pt-2
                            "
                          >
                            <span
                              className="
                                font-pogonia
                                text-[10px]
                                font-medium uppercase
                                tracking-[0.17em]
                                text-[#8F6679]
                              "
                            >
                              {group}
                            </span>

                            <span
                              className="
                                h-px flex-1
                                bg-[#6D123F]/10
                              "
                            />
                          </div>

                          <div className="space-y-[3px]">
                            {groupItems.map((item) => {
                              const index =
                                filteredItems.indexOf(
                                  item,
                                );

                              const active =
                                index === activeIndex &&
                                !item.disabled;

                              const Icon = item.icon;

                              return (
                                <button
                                  key={item.id}
                                  data-command-index={index}
                                  type="button"
                                  disabled={item.disabled}
                                  onMouseEnter={() => {
                                    if (!item.disabled) {
                                      setActiveIndex(index);
                                    }
                                  }}
                                  onClick={() =>
                                    executeItem(item)
                                  }
                                  className={`
                                    group/item
                                    relative flex w-full
                                    items-center gap-3.5
                                    overflow-hidden
                                    rounded-[13px]
                                    border px-3 py-3
                                    text-left
                                    transition-colors
                                    duration-200
                                    focus-visible:outline-2
                                    focus-visible:outline-[#BC556F]
                                    ${
                                      active
                                        ? 'border-[#BC556F]/22 bg-[#BC556F]/[0.095]'
                                        : 'border-transparent bg-transparent hover:bg-white/40'
                                    }
                                    ${
                                      item.disabled
                                        ? 'cursor-not-allowed opacity-40'
                                        : 'cursor-pointer'
                                    }
                                  `}
                                >
                                  {/* Active editorial accent */}

                                  {active && (
                                    <motion.span
                                      layoutId="finder-active-accent"
                                      aria-hidden="true"
                                      className="
                                        absolute
                                        bottom-2 left-0 top-2
                                        w-[2px]
                                        rounded-full
                                        bg-[#BC556F]
                                        shadow-[0_0_10px_rgba(188,85,111,0.35)]
                                      "
                                      transition={{
                                        duration: reduceMotion
                                          ? 0
                                          : 0.24,
                                        ease: [
                                          0.22,
                                          1,
                                          0.36,
                                          1,
                                        ],
                                      }}
                                    />
                                  )}

                                  {/* Icon */}

                                  <span
                                    className={`
                                      relative flex h-10 w-10
                                      shrink-0
                                      items-center
                                      justify-center
                                      rounded-[11px]
                                      border
                                      transition-colors
                                      duration-200
                                      ${
                                        active
                                          ? 'border-[#BC556F]/30 bg-[#BC556F]/12 text-[#A64C61]'
                                          : 'border-[#6D123F]/12 bg-white/35 text-[#84657C]'
                                      }
                                    `}
                                  >
                                    <Icon
                                      aria-hidden="true"
                                      className="h-[17px] w-[17px]"
                                    />
                                  </span>

                                  {/* Main text */}

                                  <span
                                    className="
                                      flex min-w-0
                                      flex-1 flex-col
                                    "
                                  >
                                    <span
                                      className="
                                        truncate
                                        font-pogonia
                                        text-[14px]
                                        font-medium
                                        leading-[1.3]
                                        text-[#332A33]
                                      "
                                    >
                                      {item.label}
                                    </span>

                                    <span
                                      className="
                                        mt-1 truncate
                                        font-pogonia
                                        text-[11px]
                                        leading-[1.4]
                                        text-[#745D6C]
                                        sm:text-[12px]
                                      "
                                    >
                                      {item.description}
                                    </span>
                                  </span>

                                  {/* Action hint */}

                                  {item.disabled ? (
                                    <span
                                      className="
                                        shrink-0 rounded-full
                                        border border-[#BC556F]/20
                                        px-2 py-1
                                        font-pogonia
                                        text-[9px]
                                        uppercase
                                        tracking-[0.08em]
                                        text-[#A64C61]
                                      "
                                    >
                                      Soon
                                    </span>
                                  ) : item.external ? (
                                    <ArrowUpRight
                                      size={16}
                                      className={`
                                        shrink-0
                                        transition-all duration-200
                                        ${
                                          active
                                            ? 'translate-x-[2px] -translate-y-[2px] text-[#A64C61]'
                                            : 'text-[#957587]/65'
                                        }
                                      `}
                                    />
                                  ) : (
                                    <CornerDownLeft
                                      size={15}
                                      className={`
                                        shrink-0
                                        transition-colors
                                        duration-200
                                        ${
                                          active
                                            ? 'text-[#A64C61]'
                                            : 'text-[#957587]/45'
                                        }
                                      `}
                                    />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    /* ======================================
                       EMPTY SEARCH STATE
                       ====================================== */

                    <div
                      className="
                        flex min-h-[190px]
                        flex-col items-center
                        justify-center
                        px-5 py-10
                        text-center
                      "
                    >
                      <div
                        className="
                          mb-4 flex h-11 w-11
                          items-center justify-center
                          rounded-full
                          border border-[#BC556F]/20
                          bg-[#BC556F]/10
                          text-[#A64C61]
                        "
                      >
                        <Search size={19} />
                      </div>

                      <h3
                        className="
                          font-belyga
                          text-[28px]
                          leading-none
                          text-[#2F2930]
                        "
                      >
                        Nothing here. Yet.
                      </h3>

                      <p
                        className="
                          mt-2 max-w-[300px]
                          font-pogonia
                          text-[12px]
                          leading-[1.6]
                          text-[#745D6C]
                        "
                      >
                        Try a project name, a technology,
                        or one of the portfolio chapters.
                      </p>
                    </div>
                  )}
                </div>

                {/* ==========================================
                    FOOTER
                    ========================================== */}

                <div
                  className="
                    flex items-center
                    justify-between gap-4
                    border-t border-[#6D123F]/12
                    bg-[#6D123F]/[0.035]
                    px-6 py-3.5
                    sm:px-7
                  "
                >
                  <span
                    className="
                      font-pogonia
                      text-[10px]
                      tracking-[0.03em]
                      text-[#77566A]
                    "
                  >
                    A little corner of the internet.
                  </span>

                  <div
                    className="
                      hidden items-center gap-3
                      font-pogonia
                      text-[10px]
                      text-[#745D6C]
                      sm:flex
                    "
                  >
                    <span className="flex items-center gap-1.5">
                      <kbd
                        className="
                          rounded
                          border border-[#6D123F]/15
                          bg-white/45 px-1.5 py-0.5
                          font-inherit
                        "
                      >
                        ↑↓
                      </kbd>
                      Move
                    </span>

                    <span className="flex items-center gap-1.5">
                      <kbd
                        className="
                          rounded
                          border border-[#6D123F]/15
                          bg-white/45 px-1.5 py-0.5
                          font-inherit
                        "
                      >
                        ↵
                      </kbd>
                      Open
                    </span>

                    <span className="flex items-center gap-1.5">
                      <kbd
                        className="
                          rounded
                          border border-[#6D123F]/15
                          bg-white/45 px-1.5 py-0.5
                          font-inherit
                        "
                      >
                        Esc
                      </kbd>
                      Close
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
