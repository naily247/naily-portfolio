'use client';

import { useId } from 'react';

import styles from './ContactMedallion.module.css';

export function CheekyBotMark() {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  const helmet = `${id}-helmet`;
  const copper = `${id}-copper`;
  const visor = `${id}-visor`;
  const glow = `${id}-glow`;

  return (
    <span
      aria-hidden="true"
      className={styles.miniBot}
    >
      <svg
        viewBox="-12 -18 194 224"
        xmlns="http://www.w3.org/2000/svg"
        focusable="false"
        className={styles.miniBotSvg}
      >
        <defs>
          {/* Polished champagne metallic helmet */}

          <linearGradient
            id={helmet}
            x1="0%"
            y1="0%"
            x2="85%"
            y2="100%"
          >
            <stop
              offset="0%"
              stopColor="#947055"
            />

            <stop
              offset="20%"
              stopColor="#FFF2DC"
            />

            <stop
              offset="38%"
              stopColor="#D6B394"
            />

            <stop
              offset="52%"
              stopColor="#957257"
            />

            <stop
              offset="72%"
              stopColor="#F2CEAC"
            />

            <stop
              offset="100%"
              stopColor="#755039"
            />
          </linearGradient>

          {/* Copper antenna and earpieces */}

          <linearGradient
            id={copper}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="75%"
          >
            <stop
              offset="0%"
              stopColor="#683A25"
            />

            <stop
              offset="28%"
              stopColor="#FFE0BF"
            />

            <stop
              offset="55%"
              stopColor="#AC6944"
            />

            <stop
              offset="80%"
              stopColor="#E2A47C"
            />

            <stop
              offset="100%"
              stopColor="#6B3823"
            />
          </linearGradient>

          {/* Dark reflective glass visor */}

          <radialGradient
            id={visor}
            cx="30%"
            cy="10%"
            r="90%"
          >
            <stop
              offset="0%"
              stopColor="#483932"
            />

            <stop
              offset="70%"
              stopColor="#21191C"
            />

            <stop
              offset="100%"
              stopColor="#110D0E"
            />
          </radialGradient>

          {/* Antenna light */}

          <radialGradient id={glow}>
            <stop
              offset="0%"
              stopColor="#FFF0DD"
              stopOpacity="0.7"
            />

            <stop
              offset="45%"
              stopColor="#E7B58C"
              stopOpacity="0.24"
            />

            <stop
              offset="100%"
              stopColor="#C38A60"
              stopOpacity="0"
            />
          </radialGradient>
        </defs>

        {/* Slightly mischievous head tilt */}

        <g transform="translate(85 115) rotate(12)">

          {/* ================================================
              THE CROOKED ANTENNA
              ================================================ */}

          <g className={styles.miniBotAntenna}>

            {/* Antenna thickness */}

            <path
              d="M0 -64 Q-15 -88 -1 -110"
              stroke="#50281B"
              strokeWidth="11"
              fill="none"
              strokeLinecap="round"
            />

            {/* Copper surface */}

            <path
              d="M0 -64 Q-15 -88 -1 -110"
              stroke={`url(#${copper})`}
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
            />

            {/* Illuminated tip */}

            <circle
              cx="-1"
              cy="-110"
              r="25"
              fill={`url(#${glow})`}
              className={styles.miniBotGlow}
            />

            <circle
              cx="-1"
              cy="-110"
              r="9"
              fill={`url(#${copper})`}
              stroke="#FFE7CC"
              strokeWidth="1"
            />

            <circle
              cx="-3"
              cy="-112"
              r="4"
              fill="#FFF0DD"
            />
          </g>

          {/* ================================================
              METALLIC EARS
              ================================================ */}

          <ellipse
            cx="-65"
            cy="0"
            rx="16"
            ry="24"
            fill={`url(#${copper})`}
            stroke="#805338"
            strokeWidth="0.8"
          />

          <ellipse
            cx="65"
            cy="0"
            rx="16"
            ry="24"
            fill={`url(#${copper})`}
            stroke="#805338"
            strokeWidth="0.8"
          />

          {/* ================================================
              HELMET
              ================================================ */}

          <circle
            r="67"
            fill={`url(#${helmet})`}
            stroke="#C7A382"
            strokeWidth="0.8"
          />

          {/* Front bevel */}

          <circle
            cx="1"
            cy="1"
            r="56"
            fill="none"
            stroke="#F0CFAB"
            strokeWidth="1.2"
          />

          {/* Glass visor */}

          <circle
            cx="1"
            cy="1"
            r="53"
            fill={`url(#${visor})`}
            stroke="#997457"
            strokeWidth="2"
          />

          {/* Polished rim highlight */}

          <path
            d="M-51 -41 Q-27 -62 1 -62"
            fill="none"
            stroke="#FFF0DD"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Glass reflection */}

          <path
            d="M-33 -34 Q-17 -45 3 -40"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="6"
            strokeLinecap="round"
            opacity="0.09"
          />

          {/* ================================================
              THE CHEEKY EXPRESSION
              ================================================ */}

          {/* Left eye */}

          <g className={styles.miniBotEye}>
            <rect
              x="-26"
              y="-14"
              width="21"
              height="23"
              rx="5"
              fill="#FFF0DD"
              stroke="#FFF0DD"
              strokeWidth="8"
              strokeOpacity="0.12"
            />
          </g>

          {/* Winking right eye */}

          <path
            d="M10 1 Q20 -12 30 0"
            fill="none"
            stroke="#FFF0DD"
            strokeWidth="9"
            strokeOpacity="0.12"
            strokeLinecap="round"
          />

          <path
            d="M10 1 Q20 -12 30 0"
            fill="none"
            stroke="#FFF0DD"
            strokeWidth="5"
            strokeLinecap="round"
          />

          {/* Asymmetric mischievous smile */}

          <path
            d="M-13 21 Q5 33 23 16"
            fill="none"
            stroke="#FFF0DD"
            strokeWidth="7"
            strokeOpacity="0.1"
            strokeLinecap="round"
          />

          <path
            d="M-13 21 Q5 33 23 16"
            fill="none"
            stroke="#FFF0DD"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </span>
  );
}