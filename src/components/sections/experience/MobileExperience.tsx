'use client';

import { useRef } from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic';

import {
    motion,
    useReducedMotion,
    useScroll,
    useTransform,
} from 'motion/react';

import styles from './ExperienceAlloy.module.css';
import archiveStyles from '../credentials/CredentialArchive.module.css';
import MobileCredentials from '../credentials/MobileCredentials';

const PlexusNetworkSpin = dynamic(
    () => import('@/components/originkit/plexus-network-spin'),
    { ssr: false },
);

const experiences = [
  {
    period: 'Aug 2026 — Present',
    type: 'Work',
    role: 'Software Engineer Intern',
    organisation: 'Source Code Limited',
    description:
      'Contributing to requirements analysis, application design, technical documentation and software development, with a focus on translating business requirements into practical solutions.',
    logo: '/images/experience/source-code-logo.png',
    logoAlt: 'Source Code Limited logo',
    active: true,
  },
  {
    period: '2024 — Present',
    type: 'University',
    role: 'BSc (Hons) Information Technology',
    organisation: 'SLIIT · Software Engineering',
    description:
      'Building experience across software engineering, databases, web and mobile development, UX, testing, and collaborative software projects.',
    logo: '/images/experience/sliit-logo.png',
    logoAlt: 'SLIIT logo',
    active: false,
  },
  {
    period: '2016 — 2022',
    type: 'School',
    role: 'Baduriya Central College',
    organisation: 'Mawanella',
    description:
      'Completed my secondary education before beginning my path into software engineering.',
    logo: '/images/experience/baduriya-central-college-logo.png',
    logoAlt: 'Baduriya Central College logo',
    active: false,
  },
] as const;

const ATMOSPHERE = [
    'radial-gradient(ellipse 75% 95% at 93% 76%, rgba(88,38,48,0.65) 0%, rgba(88,38,48,0.31) 45%, transparent 78%)',
    'radial-gradient(ellipse 75% 80% at 8% 10%, rgba(59,41,35,0.32), transparent 73%)',
    'linear-gradient(123deg,#171311 0%,#222123 28%,#3B2923 58%,#582630 83%,#582630 100%)',
].join(',');

const IDENTITIES = [
    {
        label: 'Professional practice',
        material: 'copper',
        metalClass: 'alloy-text-copper',
        accent: '#D6A787',
        outer: styles.workOuter,
        inner: styles.workInner,
        bezel: styles.workBezel,
        outerSize: {
            width: 'min(61vw,235px)',
            height: 'min(61vw,235px)',
        },
        innerSize: {
            width: 'min(57vw,220px)',
            height: 'min(57vw,220px)',
        },
        bezelSize: {
            width: 'min(52vw,202px)',
        },
    },
    {
        label: 'Academic journey',
        material: 'titanium',
        metalClass: 'alloy-text-titanium',
        accent: '#A7ADB5',
        outer: styles.universityOuter,
        inner: styles.universityInner,
        bezel: styles.universityBezel,
        outerSize: {
            width: 'min(61vw,235px)',
            height: 'min(68vw,265px)',
        },
        innerSize: {
            width: 'min(55vw,214px)',
            height: 'min(62vw,242px)',
        },
        bezelSize: {
            width: 'min(50vw,195px)',
            height: 'min(56vw,218px)',
        },
    },
    {
        label: 'Early foundations',
        material: 'champagne',
        metalClass: 'alloy-text-champagne',
        accent: '#E7D2B2',
        outer: styles.schoolOuter,
        inner: styles.schoolInner,
        bezel: styles.schoolBezel,
        outerSize: {
            width: 'min(63vw,245px)',
            height: 'min(64vw,250px)',
        },
        innerSize: {
            width: 'min(57vw,220px)',
            height: 'min(58vw,226px)',
        },
        bezelSize: {
            width: 'min(51vw,198px)',
        },
    },
] as const;

// Individual mobile Experience chapter.

function MobileExperienceChapter({
    item,
    index,
    animated,
}: {
    item: (typeof experiences)[number];
    index: number;
    animated: boolean;
}) {
    const ref = useRef<HTMLElement>(null);
    const identity = IDENTITIES[index];

    const { scrollYProgress: enter } = useScroll({
        target: ref,
        offset: ['start end', 'start 25%'],
    });

    const { scrollYProgress: leave } = useScroll({
        target: ref,
        offset: ['end 20%', 'end start'],
    });

    const entryX = useTransform(
        enter,
        [0, 1],
        [34, 0],
    );

    const exitX = useTransform(
        leave,
        [0, 1],
        [0, -26],
    );

    const x = useTransform(
        () => entryX.get() + exitX.get(),
    );

    const scale = useTransform(
        enter,
        [0, 1],
        [0.91, 1],
    );

    return (
        <article
            ref={ref}
            data-material={identity.material}
            className={
                styles.chapter +
                ' relative min-w-0 px-6 py-12'
            }
        >
            <motion.div
                className="
                    mx-auto flex min-h-[72svh]
                    max-w-[540px] flex-col
                    justify-center
                "
                style={animated ? { x } : undefined}
            >

                {/* Original metallic organisation exhibit */}

                <motion.div
                    className={
                        styles.exhibit +
                        ' relative mx-auto flex h-[min(76vw,290px)] w-full items-center justify-center'
                    }
                    style={animated ? { scale } : undefined}
                >
                    <div
                        aria-hidden="true"
                        className={styles.ambientLight}
                    />

                    <div
                        aria-hidden="true"
                        className={
                            styles.frame + ' ' +
                            styles.framePrimary + ' ' +
                            identity.outer
                        }
                        style={identity.outerSize}
                    />

                    <div
                        aria-hidden="true"
                        className={
                            styles.frame + ' ' +
                            styles.frameSecondary + ' ' +
                            identity.inner
                        }
                        style={identity.innerSize}
                    />

                    <div
                        className={
                            styles.logoBezel + ' ' +
                            identity.bezel
                        }
                        style={identity.bezelSize}
                    >
                        <div className={styles.logoInset}>
                            <Image
                                src={item.logo}
                                alt={item.logoAlt}
                                fill
                                sizes="(max-width: 420px) 52vw, 202px"
                                className={styles.logoImage}
                            />
                        </div>
                    </div>

                    {index === 0 ? (
                        <>
                            <span
                                aria-hidden="true"
                                className={
                                    styles.corner + ' ' +
                                    styles.cornerTop
                                }
                            />

                            <span
                                aria-hidden="true"
                                className={
                                    styles.corner + ' ' +
                                    styles.cornerBottom
                                }
                            />
                        </>
                    ) : (
                        <div
                            aria-hidden="true"
                            className={styles.exhibitBase}
                        >
                            <span className={styles.baseJoint} />
                        </div>
                    )}
                </motion.div>

                {/* Original editorial information */}

                <div className="relative mt-5 min-w-0">
                    <div className="flex items-center gap-3">
                        <span
                            aria-hidden="true"
                            className={styles.identityMarker}
                        />

                        <div className="flex flex-col gap-2">
                            <span
                                className={
                                    styles.chapterLabel +
                                    ' font-pogonia text-[10px] uppercase tracking-[0.18em]'
                                }
                            >
                                {identity.label}
                            </span>

                            <span
                                aria-hidden="true"
                                className={styles.labelRule}
                            />
                        </div>
                    </div>

                    <p
                        className="
                            mt-5 flex items-center gap-2
                            font-pogonia text-[13px]
                            text-[#F6F0E7]/80
                        "
                    >
                        <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full"
                            style={{
                                backgroundColor: identity.accent,
                            }}
                        />

                        {item.period}
                    </p>

                    <h3
                        className={
                            identity.metalClass +
                            ' mt-3 w-fit max-w-full font-belyga text-[clamp(2.5rem,10vw,4rem)] leading-[1.04] tracking-[-0.045em]'
                        }
                    >
                        {item.role}
                    </h3>

                    <p
                        className={
                            styles.organisation +
                            ' mt-4 font-pogonia text-[18px] leading-snug'
                        }
                    >
                        {item.organisation}
                    </p>

                    <div
                        aria-hidden="true"
                        className={styles.editorialRail + ' mt-5'}
                    />

                    <p
                        className="
                            mt-5 font-pogonia text-[14px]
                            leading-[1.75] text-[#F6F0E7]/85
                        "
                    >
                        {item.description}
                    </p>
                </div>
            </motion.div>
        </article>
    );
}

export default function MobileExperience() {
    const sectionRef = useRef<HTMLElement>(null);
    const introRef = useRef<HTMLDivElement>(null);
    const journeyRef = useRef<HTMLDivElement>(null);
    const credentialRef = useRef<HTMLElement>(null);

    const reducedMotion = Boolean(useReducedMotion());

    // Original blooming panel entrance.

    const { scrollYProgress: entrance } = useScroll({
        target: sectionRef,
        offset: ['start end', 'start start'],
    });

    const bloom = useTransform(
        entrance,
        [0, 0.28, 0.58, 0.82, 1],
        [
            'inset(44% 45% round 28px)',
            'inset(36% 35% round 34px)',
            'inset(22% 18% round 30px)',
            'inset(7% 5% round 18px)',
            'inset(0% 0% round 0px)',
        ],
    );

    // BUILT / BECOMING split.

    const { scrollYProgress: openingExit } = useScroll({
        target: introRef,
        offset: ['start start', 'end end'],
    });

    const builtX = useTransform(
        openingExit,
        [0, 0.34, 0.92, 1],
        ['0vw', '0vw', '-80vw', '-80vw'],
    );

    const becomingX = useTransform(
        openingExit,
        [0, 0.34, 0.92, 1],
        ['0vw', '0vw', '80vw', '80vw'],
    );

    const openingOpacity = useTransform(
        openingExit,
        [0, 0.40, 0.92, 1],
        [1, 1, 0, 0],
    );

    const journeyOpacity = useTransform(
        openingExit,
        [0, 0.34, 0.50, 0.88, 1],
        [0, 0, 0.38, 1, 1],
    );

    const headerOpacity = useTransform(
        openingExit,
        [0, 0.65, 0.90, 1],
        [0, 0, 1, 1],
    );

    const headerBackground = useTransform(
        openingExit,
        [0, 0.72, 0.94, 1],
        [
            'rgba(33,28,27,0)',
            'rgba(33,28,27,0)',
            'rgba(33,28,27,1)',
            'rgba(33,28,27,1)',
        ],
    );

    // Continuous journey progress.

    const { scrollYProgress: journey } = useScroll({
        target: journeyRef,
        offset: ['start start', 'end end'],
    });

    const plexusX = useTransform(
        journey,
        [0, 0.5, 1],
        ['0%', '12%', '-10%'],
    );

    const plexusY = useTransform(
        journey,
        [0, 0.5, 1],
        ['0%', '-8%', '5%'],
    );

    const plexusOpacity = useTransform(
        entrance,
        [0.28, 0.8, 1],
        [0, 0.42, 0.55],
    );

    const { scrollYProgress: credentialEntrance } = useScroll({
        target: credentialRef,
        offset: ['start end', 'start 35%'],
    });

    const archiveOpacity = useTransform(
        credentialEntrance,
        [0, 0.20, 0.75, 1],
        [0, 0.08, 0.90, 1],
    );

    const frameInterval = useTransform(() => {
        const entry = entrance.get();
        const archive = credentialEntrance.get();

        return entry < 0.28 || archive >= 1
            ? -1
            : 1000 / 30;
    });

    return (
        <section
            ref={sectionRef}
            id="experience"
            aria-labelledby="mobile-experience-heading"
            className="
                portfolio-rose-canvas relative z-0
                grid min-w-0 grid-cols-1
                overflow-x-clip text-[#F6F0E7]
            "
        >

            {/* Single persistent atmospheric stage */}

            <div
                aria-hidden="true"
                className="
                    pointer-events-none
                    relative min-w-0
                "
                style={{ gridArea: reducedMotion ? '1 / 1' : '1 / 1 / 3 / 2' }}
            >
                <div
                    className="
                        sticky top-0 h-svh w-full
                        overflow-hidden
                    "
                >
                    <motion.div
                        className="absolute inset-0 overflow-hidden"
                        style={{
                            background: ATMOSPHERE,
                            clipPath: reducedMotion
                                ? 'none'
                                : bloom,
                        }}
                    >
                        {!reducedMotion && (
                            <motion.div
                                className="
                                    pointer-events-none
                                    absolute inset-0
                                "
                                style={{
                                    x: plexusX,
                                    y: plexusY,
                                    opacity: plexusOpacity,
                                    maskImage:
                                        'radial-gradient(ellipse at 50% 50%, black 40%, transparent 92%)',
                                }}
                            >
                                <PlexusNetworkSpin
                                    frameInterval={frameInterval}
                                    background="transparent"
                                    baseColor="#B98765"
                                    nodeColor="#E7D2B2"
                                    speed={44}
                                    scale={145}
                                    density={280}
                                    linkDistance={22}
                                    depth={100}
                                    hover={0}
                                />
                            </motion.div>
                        )}
                        {!reducedMotion && (
                            <motion.div
                                className={archiveStyles.surface}
                                style={{
                                    opacity: archiveOpacity,
                                }}
                            />
                        )}
                    </motion.div>
                </div>
            </div>

            {/* Opening and naturally scrolling chapters */}

            <div
                className={
                    reducedMotion
                        ? 'relative z-10 min-w-0'
                        : 'relative z-10 grid min-w-0 grid-cols-1'
                }
                style={{ gridArea: '1 / 1' }}
            >
                <div
                    ref={introRef}
                    className={
                        reducedMotion
                            ? 'relative h-[72svh]'
                            : 'pointer-events-none relative z-20 h-[178svh]'
                    }
                    style={{
                        gridArea: reducedMotion
                            ? undefined
                            : '1 / 1',
                    }}
                >
                    <div
                        className={
                            reducedMotion
                                ? 'relative h-full'
                                : 'sticky top-0 h-svh overflow-hidden'
                        }
                    >
                        <motion.div
                            className="
                                absolute inset-0 flex flex-col
                                justify-between overflow-hidden
                                px-6 pb-10 pt-24
                            "
                            style={{
                                clipPath: reducedMotion
                                    ? 'none'
                                    : bloom,
                                opacity: reducedMotion
                                    ? 1
                                    : openingOpacity,
                            }}
                        >
                            <div
                                className="
                                    font-pogonia text-[11px]
                                    uppercase tracking-[0.17em]
                                    text-[#E7D2B2]
                                "
                            >
                                Experience

                                <div className="mt-4 h-px bg-[#E7D2B2]/30" />
                            </div>

                            <h2
                                id="mobile-experience-heading"
                                className="
                                    min-w-0 font-belyga
                                    leading-[1]
                                    tracking-[-0.055em]
                                "
                            >
                                <motion.span
                                    className="
                                        block w-fit
                                        alloy-text-champagne
                                        text-[clamp(4rem,18vw,7rem)]
                                    "
                                    style={
                                        reducedMotion
                                            ? undefined
                                            : { x: builtX }
                                    }
                                >
                                    BUILT.
                                </motion.span>

                                <motion.span
                                    className="
                                        mt-4 block w-fit max-w-full
                                        alloy-text-copper
                                        text-[clamp(2.4rem,10vw,4.8rem)]
                                    "
                                    style={
                                        reducedMotion
                                            ? undefined
                                            : { x: becomingX }
                                    }
                                >
                                    BECOMING.
                                </motion.span>
                            </h2>

                            <div
                                aria-hidden="true"
                                className="h-px w-full bg-[#E7D2B2]/65"
                            />
                        </motion.div>
                    </div>
                </div>

                {/* Experience chapters */}

                <motion.div
                    ref={journeyRef}
                    className={
                        reducedMotion
                            ? 'relative min-w-0 pb-10'
                            : 'relative z-10 mt-[72svh] min-w-0 pb-10'
                    }
                    style={{
                        gridArea: reducedMotion
                            ? undefined
                            : '1 / 1',
                        opacity: reducedMotion
                            ? 1
                            : journeyOpacity,
                    }}
                >
                    <motion.div
                        className="sticky top-0 z-20 px-6 pb-4 pt-6"
                        style={{
                            opacity: reducedMotion
                                ? 1
                                : headerOpacity,
                            backgroundColor: reducedMotion
                                ? '#211C1B'
                                : headerBackground,
                        }}
                    >
                        <div
                            className="
                                font-pogonia text-[10px]
                                uppercase tracking-[0.12em]
                                text-[#CDC1B4]
                            "
                        >
                            The journey so far
                        </div>

                        <div className="mt-4 h-px bg-[#CDC1B4]/20">
                            <motion.div
                                aria-hidden="true"
                                className="
                                    h-[2px] w-full origin-left
                                    bg-gradient-to-r
                                    from-[#E7D2B2] to-[#C38A60]
                                "
                                style={{
                                    scaleX: reducedMotion
                                        ? 1
                                        : journey,
                                }}
                            />
                        </div>
                    </motion.div>

                    {experiences.map((item, index) => (
                        <MobileExperienceChapter
                            key={item.organisation}
                            item={item}
                            index={index}
                            animated={!reducedMotion}
                        />
                    ))}
                </motion.div>
            </div>

            <section
                ref={credentialRef}
                id="credentials"
                aria-label="Professional credentials"
                className="relative z-10 min-w-0"
                style={{ gridArea: '2 / 1' }}
            >
                <MobileCredentials
                    progress={credentialEntrance}
                    reducedMotion={reducedMotion}
                />
            </section>
        </section>
    );
}
