'use client';

import type { CSSProperties } from 'react';
import type { Brain } from '@phosphor-icons/react';

import { ArrowUpRight } from 'lucide-react';

import {
    motion,
    useTransform,
} from 'motion/react';

import type { MotionValue } from 'motion/react';

import styles from './CredentialArchive.module.css';


/* ============================================================
   DATA MODEL
   ============================================================ */

type Metal = 'champagne' | 'copper' | 'titanium' | 'rose';

export type ArchiveCredential = {
    title: string;
    issuer: string;
    issued: string;
    category: string;
    kind: string;
    description: string;
    credentialUrl: string;
    icon: typeof Brain;
    accent: string;
    secondaryAccent: string;
    metal?: Metal;
    pathway?: string;
    stage?: number;
};

type ArchiveGroup = {
    key: string;
    title: string;
    issuer: string;
    metal: Metal;
    icon: ArchiveCredential['icon'];
    pathway: boolean;
    credentials: ArchiveCredential[];
};


/* ============================================================
   ALLOY MATERIALS
   ============================================================ */

const MATERIALS = {
    champagne: {
        light: '#FFF0CE',
        highlight: '#E7D2B2',
        middle: '#A89170',
        shadow: '#514231',
        dark: '#292019',
        glow: 'rgba(231,210,178,0.16)',
        textClass: 'alloy-text-champagne',
    },

    copper: {
        light: '#FFD2AC',
        highlight: '#C38A60',
        middle: '#A76340',
        shadow: '#573021',
        dark: '#2D1B16',
        glow: 'rgba(195,138,96,0.17)',
        textClass: 'alloy-text-copper',
    },

    titanium: {
        light: '#F0F4FA',
        highlight: '#A7ADB5',
        middle: '#747B85',
        shadow: '#3C4148',
        dark: '#1D2026',
        glow: 'rgba(167,173,181,0.16)',
        textClass: 'alloy-text-titanium',
    },

    rose: {
        light: '#FFD9E1',
        highlight: '#D3A0AE',
        middle: '#925464',
        shadow: '#582630',
        dark: '#2D171F',
        glow: 'rgba(135,60,72,0.20)',
        textClass: 'alloy-text-rose',
    },
} satisfies Record<Metal, {
    light: string;
    highlight: string;
    middle: string;
    shadow: string;
    dark: string;
    glow: string;
    textClass: string;
}>;


/* ============================================================
   AUTOMATIC PATHWAY GROUPING
   ============================================================ */

function groupCredentials(
    credentials: readonly ArchiveCredential[],
): ArchiveGroup[] {

    const groups = new Map<string, ArchiveGroup>();

    [...credentials].reverse().forEach((credential) => {

        const key = credential.pathway
            ? `${credential.issuer}-${credential.pathway}`
            : credential.credentialUrl;

        const existing = groups.get(key);

        if (existing) {
            existing.credentials.push(credential);
            return;
        }

        groups.set(key, {
            key,
            title: credential.pathway ?? credential.title,
            issuer: credential.issuer,
            metal: credential.metal ?? 'champagne',
            icon: credential.icon,
            pathway: Boolean(credential.pathway),
            credentials: [credential],
        });

    });

    return Array.from(groups.values()).map((group) => ({
        ...group,
        credentials: group.credentials.sort(
            (a, b) => (a.stage ?? 0) - (b.stage ?? 0),
        ),
    }));
}


/* ============================================================
   SCULPTED CREDENTIAL INSIGNIA
   ============================================================ */

function AlloyInsignia({
    group,
}: {
    group: ArchiveGroup;
}) {

    const Icon = group.icon;

    return (
        <div
            className={styles.insignia}
            aria-hidden="true"
        >
            <div className={styles.insigniaDepth}>

                <div className={styles.insigniaRim}>

                    <div className={styles.insigniaBevel}>

                        <div className={styles.insigniaFace}>

                            <div className={styles.faceTexture} />

                            <Icon
                                weight="duotone"
                                className={styles.insigniaIcon}
                            />

                        </div>

                    </div>

                </div>

            </div>

            <div className={styles.insigniaHighlight} />

        </div>
    );
}


/* ============================================================
   LEARNING PATHWAY STAGE
   ============================================================ */

function PathwayStage({
    credential,
}: {
    credential: ArchiveCredential;
}) {
    return (
        <a
            href={credential.credentialUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View certificate: ${credential.title}`}
            className={styles.stage}
        >

            <div className={styles.stageConnector} />

            <div className={styles.stageTop}>

                <h5 className={`font-belyga ${styles.stageTitle}`}>
                    {credential.stage
                        ? `Stage ${credential.stage}`
                        : credential.title}
                </h5>

                <ArrowUpRight
                    size={15}
                    className={styles.stageArrow}
                    aria-hidden="true"
                />

            </div>

            <div className={styles.stageFooter}>
                <span>{credential.issued}</span>
            </div>

        </a>
    );
}

/* ============================================================
   ARCHIVE ENTRY
   ============================================================ */

function ArchiveEntry({
    group,
}: {
    group: ArchiveGroup;
}) {

    const material = MATERIALS[group.metal];

    const first = group.credentials[0];

    const materialStyle = {
        '--metal-light': material.light,
        '--metal-highlight': material.highlight,
        '--metal-middle': material.middle,
        '--metal-shadow': material.shadow,
        '--metal-dark': material.dark,
        '--metal-glow': material.glow,
    } as CSSProperties;

    return (
        <article
            className={styles.entry}
            style={materialStyle}
        >

            <div
                className={styles.entryRail}
                aria-hidden="true"
            />

            <AlloyInsignia group={group} />

            <div className={styles.entryContent}>

                <div className={styles.entryMeta}>

                    <span className={styles.issuer}>
                        {group.issuer}
                    </span>

                    {group.pathway && (
                        <>
                            <span className={styles.metaDot} />
                            <span>Learning pathway</span>
                        </>
                    )}

                </div>

                <h4
                    className={`
            font-belyga
            ${styles.entryTitle}
            ${material.textClass}
          `}
                >
                    {group.title}
                </h4>

                {group.pathway && (

                    <div className={styles.pathway}>

                        {group.credentials.map((credential) => (
                            <PathwayStage
                                key={credential.credentialUrl}
                                credential={credential}
                            />
                        ))}

                    </div>

                )}

            </div>

{!group.pathway && (

  <div className={styles.entryActions}>

    <span className={styles.issued}>
      {first.issued}
    </span>

    <a
      href={first.credentialUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`View credential: ${first.title}`}
      className={styles.viewLink}
    >

      <span className={styles.arrowButton}>
        <ArrowUpRight size={18} aria-hidden="true" />
      </span>

    </a>

  </div>

)}

        </article>
    );
}


/* ============================================================
   ARCHIVE CONTENT

   Normal document flow.
   No internal scrollbar.
   No fixed content height.
   ============================================================ */

export function CredentialArchive({
    credentials,
}: {
    credentials: readonly ArchiveCredential[];
}) {

    const groups = groupCredentials(credentials);

    const issuerCount = new Set(
        credentials.map((credential) => credential.issuer),
    ).size;

    return (
        <div className={styles.archiveContent}>

            <header className={styles.archiveHeader}>

                <div>

                    <div className={styles.eyebrow}>
                        Continued learning
                        <span />
                    </div>

                    <h3
                        className={`
              font-belyga
              alloy-text-champagne
              ${styles.heading}
            `}
                    >
                        Credentials
                    </h3>

                </div>

                <div className={styles.statistics}>

                    <div>

                        <span className="alloy-text-champagne">
                            {String(credentials.length).padStart(2, '0')}
                        </span>

                        <small>Credentials</small>

                    </div>

                    <div className={styles.statDivider} />

                    <div>

                        <span className="alloy-text-copper">
                            {String(issuerCount).padStart(2, '0')}
                        </span>

                        <small>Issuers</small>

                    </div>

                </div>

            </header>

            <div className={styles.headerRail} />

            <div className={styles.collection}>

                {groups.map((group) => (

                    <ArchiveEntry
                        key={group.key}
                        group={group}
                    />

                ))}

            </div>

        </div>
    );
}


/* ============================================================
   CINEMATIC HANDOFF

   Enters from the right during the final Experience chapter.

   The negative overlap allows the archive to occupy the
   final pinned viewport. Its natural document position
   takes over once the Experience pin releases.
   ============================================================ */

export function AnimatedCredentialArchive({
    credentials,
    progress,
    pinProgress,
}: {
    credentials: readonly ArchiveCredential[];
    progress: MotionValue<number>;
    pinProgress: MotionValue<number>;
}) {

    const lift = useTransform(
        pinProgress,
        (value) => `calc(var(--archive-travel) * ${value - 1})`,
    );

    const x = useTransform(
        progress,
        [0.705, 0.755],
        ['105vw', '0vw'],
    );

    const opacity = useTransform(
        progress,
        [0.705, 0.755],
        [0, 1],
    );

    const visibility = useTransform(
        progress,
        (value) => value < 0.705
            ? 'hidden' as const
            : 'visible' as const,
    );

    const pointerEvents = useTransform(
        progress,
        (value) => value < 0.755
            ? 'none' as const
            : 'auto' as const,
    );

    return (
        <motion.section
            aria-label="Professional credentials"
            className={styles.animatedArchive}
            style={{
                y: lift,
                opacity,
                visibility,
                pointerEvents,
            }}
        >

            <div
                className={styles.surface}
                aria-hidden="true"
            />

            <motion.div
                className={styles.movingContent}
                style={{ x }}
            >

                <CredentialArchive credentials={credentials} />

            </motion.div>

        </motion.section>
    );
}