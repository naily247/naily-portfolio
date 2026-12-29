'use client';

import {
    ShieldCheck,
    Database,
    Brain,
} from '@phosphor-icons/react';

import {
    motion,
    useTransform,
} from 'motion/react';

import type { MotionValue } from 'motion/react';

import { CredentialArchive } from './CredentialArchive';
import type { ArchiveCredential } from './CredentialArchive';

import archiveStyles from './CredentialArchive.module.css';
import styles from './MobileCredentials.module.css';

// Original credential data from the locked desktop.

const credentials: readonly ArchiveCredential[] = [
  {
    title: 'Introduction to Cybersecurity',
    issuer: 'Cisco',
    issued: 'Jun 2026',
    category: 'Cybersecurity',
    kind: 'badge',
    description:
      'Foundations of cybersecurity, digital threats, and protecting connected systems.',
    credentialUrl:
      'https://www.credly.com/badges/bf2e9830-db08-4f0e-9c2a-25e23a485b11',
    icon: ShieldCheck,
    accent: '#A7ADB5',
    secondaryAccent: '#C38A60',
    metal: 'titanium',
  },
  {
    title: 'MongoDB Atlas Administrator Path',
    issuer: 'MongoDB, Inc.',
    issued: 'Oct 2026',
    category: 'Database Administration',
    kind: 'certificate',
    description:
      'Completed the MongoDB Atlas Administrator learning path.',
    credentialUrl:
      '/certificates/mongodb-atlas-administrator-path.pdf',
    icon: Database,
    accent: '#C38A60',
    secondaryAccent: '#9A4D48',
    metal: 'copper',
  },
  {
    title: 'AI/ML Engineer – Stage 1',
    issuer: 'SLIIT',
    issued: 'Dec 2026',
    category: 'Artificial Intelligence & Machine Learning',
    kind: 'certificate',
    description:
      'AI/ML foundations, neural networks, computer vision and NLP using Python, TensorFlow and Keras.',
    credentialUrl:
      'https://code.sliit.org/certificates/vcmanupgzg',
    icon: Brain,
    accent: '#E7D2B2',
    secondaryAccent: '#9A4D48',
    metal: 'champagne',
    pathway: 'AI/ML Engineer',
    stage: 1,
  },
  {
    title: 'AI/ML Engineer – Stage 2',
    issuer: 'SLIIT',
    issued: 'Dec 2026',
    category: 'Machine Learning & Linear Regression',
    kind: 'certificate',
    description:
      'Machine learning concepts and linear regression.',
    credentialUrl:
      'https://code.sliit.org/certificates/xvskp4gdnz',
    icon: Brain,
    accent: '#D6A787',
    secondaryAccent: '#9A4D48',
    metal: 'champagne',
    pathway: 'AI/ML Engineer',
    stage: 2,
  },
  {
    title: 'AI/ML Engineer – Stage 3',
    issuer: 'SLIIT',
    issued: 'Dec 2026',
    category: 'Machine Learning & Cluster Analysis',
    kind: 'certificate',
    description:
      'Machine learning and cluster analysis.',
    credentialUrl:
      'https://code.sliit.org/certificates/dmy4id6bqj',
    icon: Brain,
    accent: '#E7D2B2',
    secondaryAccent: '#C38A60',
    metal: 'champagne',
    pathway: 'AI/ML Engineer',
    stage: 3,
  },
];

export default function MobileCredentials({
    progress,
    reducedMotion,
}: {
    progress: MotionValue<number>;
    reducedMotion: boolean;
}) {
    const x = useTransform(
        progress,
        [0, 0.35, 1],
        [18, 10, 0],
    );

    return (
        <div className="relative min-w-0 font-pogonia text-[#F6F0E7]">

            {reducedMotion && (
                <div
                    aria-hidden="true"
                    className={archiveStyles.surface}
                />
            )}

            <motion.div
                className={styles.archive}
                style={
                    reducedMotion
                        ? undefined
                        : { x }
                }
            >
                <CredentialArchive
                    credentials={credentials}
                />
            </motion.div>

        </div>
    );
}
