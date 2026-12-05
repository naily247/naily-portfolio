
'use client';

import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
} from 'react';

import {
  motion,
  useInView,
  useReducedMotion,
} from 'motion/react';

import {
  EnvelopeSimple,
  LinkedinLogo,
  GithubLogo,
  FileText,
} from '@phosphor-icons/react';

/* ============================================================
   NAILY — FLOATING CONTACT ATMOSPHERE

   Atmospheric contact icons, distributed through
   the background at different depths.

   - No Three.js
   - No extra packages
   - No mouse interception
   - Slow independent movements
   - No looping orbit / exaggerated bouncing
   - Reduced-motion support

   Built to sit beneath the existing Contact content.
   ============================================================ */

type FloatingIcon = {
  id: string;
  Icon: ComponentType<{
    size?: number;
    weight?: 'thin' | 'light' | 'regular';
    color?: string;
    className?: string;
  }>;
  top: string;
  left: string;
  size: number;
  color: string;
  opacity: number;
  angle: number;
  driftX: number;
  driftY: number;
  duration: number;
  delay: number;
  blur: number;
};

const ICONS: FloatingIcon[] = [
  {
    id: 'email-upper',
    Icon: EnvelopeSimple,
    top: '11%',
    left: '78%',
    size: 116,
    color: '#F5CBDB',
    opacity: 0.22,
    angle: -18,
    driftX: 13,
    driftY: -15,
    duration: 14,
    delay: 0,
    blur: 0,
  },
  {
    id: 'linkedin-upper',
    Icon: LinkedinLogo,
    top: '9%',
    left: '52%',
    size: 64,
    color: '#DFCAFF',
    opacity: 0.16,
    angle: 15,
    driftX: -10,
    driftY: 12,
    duration: 17,
    delay: 1.5,
    blur: 0.5,
  },
  {
    id: 'github-left',
    Icon: GithubLogo,
    top: '59%',
    left: '2%',
    size: 108,
    color: '#C9C2E3',
    opacity: 0.14,
    angle: 12,
    driftX: 12,
    driftY: -13,
    duration: 18,
    delay: 0.8,
    blur: 0,
  },
  {
    id: 'resume-right',
    Icon: FileText,
    top: '52%',
    left: '92%',
    size: 96,
    color: '#F2BCD0',
    opacity: 0.19,
    angle: 17,
    driftX: -11,
    driftY: 16,
    duration: 16,
    delay: 2.2,
    blur: 0,
  },
  {
    id: 'email-bottom',
    Icon: EnvelopeSimple,
    top: '83%',
    left: '28%',
    size: 64,
    color: '#EFC1D4',
    opacity: 0.11,
    angle: 22,
    driftX: 10,
    driftY: -10,
    duration: 20,
    delay: 1.1,
    blur: 1,
  },
  {
    id: 'linkedin-bottom',
    Icon: LinkedinLogo,
    top: '80%',
    left: '66%',
    size: 76,
    color: '#D8C4F4',
    opacity: 0.12,
    angle: -14,
    driftX: -12,
    driftY: 12,
    duration: 19,
    delay: 2.7,
    blur: 0.8,
  },
];

/* ============================================================
   INDIVIDUAL FLOATING OBJECT
   ============================================================ */

function FloatingObject({
  item,
  reducedMotion,
}: {
  item: FloatingIcon;
  reducedMotion: boolean;
}) {
  const Icon = item.Icon;

  return (
    <div
      className="absolute"
      style={{
        top: item.top,
        left: item.left,
        opacity: item.opacity,
        filter: `blur(${item.blur}px)`,
      }}
    >
      <motion.div
        initial={{
          x: 0,
          y: 0,
          rotate: item.angle,
        }}
        animate={
          reducedMotion
            ? {
                x: 0,
                y: 0,
                rotate: item.angle,
              }
            : {
                x: [
                  0,
                  item.driftX,
                  -item.driftX * 0.45,
                  0,
                ],
                y: [
                  0,
                  item.driftY,
                  -item.driftY * 0.35,
                  0,
                ],
                rotate: [
                  item.angle,
                  item.angle + 5,
                  item.angle - 3,
                  item.angle,
                ],
              }
        }
        transition={
          reducedMotion
            ? { duration: 0 }
            : {
                duration: item.duration,
                delay: item.delay,
                repeat: Infinity,
                ease: 'easeInOut',
                times: [0, 0.35, 0.72, 1],
              }
        }
        className="relative flex items-center justify-center"
        style={{
          width: item.size,
          height: item.size,
        }}
      >
        {/* Soft diffuse glow */}

        <div
          className="
            absolute inset-[8%]
            rounded-full
            blur-[24px]
          "
          style={{
            backgroundColor: item.color,
            opacity: 0.24,
          }}
        />

        {/* Very thin circular atmosphere */}

        <div
          className="
            absolute inset-[2%]
            rounded-full
            border
          "
          style={{
            borderColor: item.color,
            opacity: 0.18,
          }}
        />

        {/* Primary icon */}

        <Icon
          size={item.size * 0.68}
          weight="thin"
          color={item.color}
          className="relative z-10"
        />
      </motion.div>
    </div>
  );
}

/* ============================================================
   BACKGROUND EXPORT — VISIBILITY-AWARE FLOATING ICONS
   ============================================================ */

export function FloatingContactIcons() {
  const reducedMotion = Boolean(useReducedMotion());

  const wrapperRef = useRef<HTMLDivElement>(null);

  const inView = useInView(wrapperRef, {
    margin: '120px 0px 120px 0px',
    amount: 'some',
  });

  const [isDesktop, setIsDesktop] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const media = window.matchMedia(
      '(min-width: 1024px)',
    );

    const updateScreen = () => {
      setIsDesktop(media.matches);
    };

    const updateVisibility = () => {
      setTabVisible(!document.hidden);
    };

    updateScreen();
    updateVisibility();

    media.addEventListener('change', updateScreen);

    document.addEventListener(
      'visibilitychange',
      updateVisibility,
    );

    return () => {
      media.removeEventListener(
        'change',
        updateScreen,
      );

      document.removeEventListener(
        'visibilitychange',
        updateVisibility,
      );
    };
  }, []);

  const pauseMotion =
    reducedMotion ||
    !inView ||
    !tabVisible;

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="
        pointer-events-none
        absolute inset-0
        z-[1]
        overflow-hidden
        select-none
      "
    >
      {isDesktop ? (
        <div className="absolute inset-0 hidden lg:block">
          {ICONS.map((item) => (
            <FloatingObject
              key={item.id}
              item={item}
              reducedMotion={pauseMotion}
            />
          ))}
        </div>
      ) : (
        <div className="absolute inset-0 lg:hidden">
          {ICONS.filter(
            (item) =>
              item.id === 'email-upper' ||
              item.id === 'resume-right',
          ).map((item) => (
            <FloatingObject
              key={item.id}
              item={{
                ...item,
                size: item.size * 0.65,
                opacity: item.opacity * 0.65,
              }}
              reducedMotion={pauseMotion}
            />
          ))}
        </div>
      )}
    </div>
  );
}