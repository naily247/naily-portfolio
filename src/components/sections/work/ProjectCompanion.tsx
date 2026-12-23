"use client";

import { useId } from "react";

export function ProjectCompanion({
  className,
}: {
  className?: string;
}) {
  const id = useId();

  const paint = (name: string) =>
    `url(#${id}-${name})`;

  const leftBrace = `
    M34 9
    H28
    C19 9 17 15 17 23
    V27
    C17 35 12 40 5 41
    C12 42 17 47 17 55
    V59
    C17 67 19 73 28 73
    H34
  `;

  return (
    <svg
      viewBox="0 0 108 84"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* POLISHED COPPER */}

        <linearGradient
          id={`${id}-copper`}
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#75412A" />
          <stop offset="17%" stopColor="#E9B38A" />
          <stop offset="29%" stopColor="#FFE8CF" />
          <stop offset="43%" stopColor="#AF6C44" />
          <stop offset="59%" stopColor="#63351F" />
          <stop offset="76%" stopColor="#E8A87D" />
          <stop offset="89%" stopColor="#F6D0AD" />
          <stop offset="100%" stopColor="#875335" />
        </linearGradient>

        {/* COPPER EDGE REFLECTION */}

        <linearGradient
          id={`${id}-reflection`}
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#FFF3DD" />
          <stop offset="38%" stopColor="#D9A27C" />
          <stop offset="65%" stopColor="#75442C" />
          <stop offset="100%" stopColor="#FFE3BF" />
        </linearGradient>

        {/* GRAPHITE COMPANION */}

        <radialGradient
          id={`${id}-graphite`}
          cx="34%"
          cy="18%"
          r="90%"
        >
          <stop offset="0%" stopColor="#77716D" />
          <stop offset="25%" stopColor="#4B4542" />
          <stop offset="54%" stopColor="#302B29" />
          <stop offset="82%" stopColor="#1B1817" />
          <stop offset="100%" stopColor="#120F0F" />
        </radialGradient>

        {/* ROBOTIC FINGERS */}

        <radialGradient
          id={`${id}-finger`}
          cx="30%"
          cy="20%"
          r="85%"
        >
          <stop offset="0%" stopColor="#88807B" />
          <stop offset="38%" stopColor="#4E4743" />
          <stop offset="100%" stopColor="#211C1A" />
        </radialGradient>

        {/* WARM ILLUMINATED EYES */}

        <linearGradient
          id={`${id}-eye`}
          x1="0%"
          y1="0%"
          x2="0%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#FFFBEA" />
          <stop offset="100%" stopColor="#FFE3B0" />
        </linearGradient>

        <filter
          id={`${id}-eyeGlow`}
          x="-70%"
          y="-100%"
          width="240%"
          height="300%"
        >
          <feGaussianBlur
            stdDeviation="1.6"
            result="blur"
          />

          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* LEFT AND RIGHT METALLIC CURLY BRACES */}

      {[false, true].map((mirrored) => (
        <g
          key={String(mirrored)}
          transform={
            mirrored
              ? "translate(108 0) scale(-1 1)"
              : undefined
          }
        >
          {/* Dark physical edge */}

          <path
            d={leftBrace}
            fill="none"
            stroke="#65412E"
            strokeWidth="10.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Metallic body */}

          <path
            d={leftBrace}
            fill="none"
            stroke={paint("copper")}
            strokeWidth="8.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Fine polished reflection */}

          <path
            d={leftBrace}
            fill="none"
            stroke={paint("reflection")}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.85"
            transform="translate(-1.8 -1)"
          />
        </g>
      ))}

      {/* PEEKABOO COMPANION HEAD */}

      <path
        d="
          M24 74
          V66
          C24 45 37 34 54 34
          C71 34 84 45 84 66
          V74
          Z
        "
        fill={paint("graphite")}
        stroke="#38312E"
        strokeWidth="0.7"
      />

      {/* SUBTLE HEAD REFLECTION */}

      <path
        d="M30 51 Q39 37 54 37"
        fill="none"
        stroke="#C9BDB4"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.22"
      />

      {/* HAPPY PEEKABOO EYES */}

      <g fill={paint("eye")}>
        <path
          d="
            M34 57
            Q41 44 49 57
            Q41.5 51 34 57
            Z
          "
          filter={paint("eyeGlow")}
        />

        <path
          d="
            M59 57
            Q67 44 74 57
            Q66.5 51 59 57
            Z
          "
          filter={paint("eyeGlow")}
        />
      </g>

      {/* LEFT AND RIGHT TINY HANDS */}

      {[26, 67].map((x) => (
        <g key={x}>
          {[0, 1, 2].map((finger) => (
            <rect
              key={finger}
              x={x + finger * 4.8}
              y={65 + (finger === 1 ? -1.5 : 0)}
              width="5.8"
              height="12"
              rx="2.9"
              fill={paint("finger")}
              stroke="#292320"
              strokeWidth="0.45"
            />
          ))}
        </g>
      ))}
    </svg>
  );
}