// The Roles on the Experience timeline.
import { PRESENT, type DateRange } from '../lib/dateRange';
import type { Fact } from '../lib/placeholder';
import type { Technology } from './technology';

/** Whether a Role was paid work or volunteering. */
export const ROLE_KIND = { work: 'work', volunteer: 'volunteer' } as const;

export type RoleKind = (typeof ROLE_KIND)[keyof typeof ROLE_KIND];

/** Each Role's anchor on the Experience page, which other Sections link to (for example `/experience#wso2-intern`). */
export type RoleId = 'wsu' | 'wso2' | 'directfn' | 'lsf' | 'wso2-intern';

/** One project within a Role worked on project by project, with what I did on it. */
export interface RoleProject {
    readonly name: string;
    /** The timeline orders a Role's projects by these, newest start first. */
    readonly dates: DateRange;
    readonly bullets: readonly Fact[];
}

interface RoleDetails {
    readonly id: RoleId;
    /** A volunteer Role carries a "Volunteer" badge. */
    readonly kind: RoleKind;
    readonly title: string;
    readonly organisation: string;
    readonly location: Fact;
    /** The timeline orders Roles by these, newest start first, so the order below does not matter. */
    readonly dates: DateRange;
    readonly techStack: Fact<readonly Technology[]>;
}

/**
 * A position I held at an organisation, paid or volunteer. What I did there is one list of bullets, or, for a Role
 * worked on project by project, grouped by project so each project's years are shown once.
 */
export type Role = RoleDetails & ({ readonly bullets: readonly Fact[] } | RoleByProject);

/** A Role worked on project by project, its bullets grouped under each project. */
export type RoleByProject = RoleDetails & { readonly projects: readonly RoleProject[] };

/** Tells a Role grouped by project apart from one with a single list of bullets. */
export const isRoleByProject = (role: Role): role is RoleByProject => 'projects' in role;

export const roles: readonly Role[] = [
    {
        id: 'wsu',
        kind: ROLE_KIND.work,
        title: 'Graduate Research Assistant',
        organisation: 'Washington State University (Biological Systems Engineering & AgWeatherNet)',
        location: 'Pullman, WA',
        dates: { start: { year: 2024, month: 5 }, end: { year: 2026, month: 8 } },
        bullets: [
            'Led a two-person team in developing AWN CropAI, a mobile app that uses thermal imaging to monitor and ' +
                'forecast crop heat stress, reaching over 470 downloads and receiving ASABE’s 2026 AE50 Outstanding ' +
                'Innovations Award.',
            'Owned end-to-end development of the AWN CropAI application, spanning native Android and iOS apps, ' +
                'backend, database, DevOps, and maintenance.',
            'Made thermal image processing over 8x faster (3 s to 0.35 s) by redesigning the app’s computer vision ' +
                'pipeline, providing growers near real-time results in the field.',
            'Produced more precise apple segmentation boundaries in AWN CropAI by modifying the YOLO11 ' +
                'architecture, raising mask mAP@50-95 from 73.6% to 75.8% (averaged over four training runs, ' +
                'statistically significant).',
            'Integrated USB and wireless FLIR thermal cameras into AWN CropAI and built an opt-in pipeline that has ' +
                'crowdsourced over 2,000 field images to train segmentation and fruit temperature forecasting models.',
            'Collaborated with four commercial growers to beta test AWN CropAI and incorporate their feedback, ' +
                'conducted training sessions on the app and thermal imaging, and presented the app at grower ' +
                'outreach events.',
            'Built frontend features for the AgWeatherNet (AWN) web portal revamp, serving over 28,000 registered ' +
                'users and 14.8 million page views per year.',
            'Built scheduled pipelines that ingest third-party weather data to extend AWN station coverage, and ' +
                'integrated USDA soil survey data (SSURGO) into its nutrient management system.',
            'Redesigned SNOWI, a system that measures snow depth from live weather station cameras, with a worker ' +
                'pool architecture that improved its performance and fault tolerance.',
            'Identified and reported authentication vulnerabilities, leading to fixes that protected AWN user ' +
                'accounts and data.',
        ],
        techStack: [
            'Python',
            'TypeScript',
            'Kotlin',
            'Jetpack Compose',
            'Swift',
            'SwiftUI',
            'FastAPI',
            'React',
            'PostgreSQL',
            'Redis',
            'PyTorch',
            'OpenCV',
            'pytest',
            'Docker',
            'AWS',
        ],
    },
    {
        id: 'wso2',
        kind: ROLE_KIND.work,
        title: 'Software Engineer',
        organisation: 'WSO2',
        location: 'Colombo, Sri Lanka',
        dates: { start: { year: 2022, month: 5 }, end: { year: 2024, month: 1 } },
        bullets: [
            'Built frontend and backend features for WSO2 Identity Server (WSO2 IS) and Asgardeo, IAM products ' +
                'securing over 1 billion identities, and resolved production incidents during on-call rotations.',
            'Implemented OAuth 2.0 client credentials authentication for callChoreo, an adaptive authentication ' +
                'function that lets login flows in WSO2 IAM products securely call external APIs.',
            'Designed and developed React user interfaces for the SMS OTP and Identity Verification Provider ' +
                'features, including dynamically generated UIs that adapt to each provider’s configuration.',
            'Maintained the Asgardeo and WSO2 IS client SDKs across web, mobile, and server platforms, used by ' +
                'developers to add authentication and authorization to their apps.',
            'Resolved bugs in the B2B capabilities introduced in the major WSO2 IS 7.0 release.',
            'Conducted feasibility analyses for integrating third-party consent management providers with WSO2 IAM ' +
                'products to help customers meet privacy compliance requirements.',
        ],
        techStack: [
            'Java',
            'TypeScript',
            'React',
            'Redux',
            'Spring',
            'OSGi',
            'Azure',
            'Jenkins',
            'Docker',
            'Kubernetes',
        ],
    },
    {
        id: 'directfn',
        kind: ROLE_KIND.work,
        title: 'Software Engineer',
        organisation: 'DirectFN',
        location: 'Colombo, Sri Lanka',
        dates: { start: { year: 2021, month: 6 }, end: { year: 2022, month: 5 } },
        bullets: [
            'Implemented new features for the Order Management System (OMS) of DirectFN’s Next Generation Trading ' +
                'Platform (NTP), including parent and child order cancellation for advanced orders.',
            'Developed the NTP API test framework with Cucumber, providing reusable test steps that let the QA team ' +
                'write their own automated API tests.',
            'Refactored the Back Office Server’s frontend services and the OMS test client, and fixed bugs across ' +
                'both systems.',
            'Helped onboard new OMS engineers and advised delivery and client app teams on NTP core components.',
        ],
        techStack: [
            'Java EE',
            'TypeScript',
            'Angular',
            'JBoss',
            'Infinispan',
            'Oracle Database',
            'FIX Protocol',
            'Cucumber',
        ],
    },
    {
        id: 'lsf',
        kind: ROLE_KIND.volunteer,
        title: 'Volunteer Software Developer',
        organisation: 'Lanka Software Foundation',
        location: 'Colombo, Sri Lanka',
        // Volunteered project by project rather than continuously, so the range spans the first and the latest.
        dates: { start: { year: 2020 }, end: PRESENT },
        projects: [
            {
                name: 'Elixir',
                dates: { start: { year: 2022 }, end: { year: 2023 } },
                bullets: [
                    'Implemented donor portal authentication using the Asgardeo React SDK.',
                    'Served as the liaison between the Asgardeo and Lanka Software Foundation (LSF) teams on all ' +
                        'identity and access management (IAM) matters.',
                    'Fixed bugs across the donor and admin portals.',
                ],
            },
            {
                name: 'E-Pollbook',
                dates: { start: { year: 2020 }, end: { year: 2021 } },
                bullets: [
                    'Developed utilities that import the Election Commission’s voter records and polling station ' +
                        'documents into the E-Pollbook database.',
                    'Built voter analytics dashboards with Grafana.',
                    'Implemented automatic derivation of voters’ date of birth and gender from their national ' +
                        'identity card numbers.',
                    'Normalized the prototype database schema to reduce redundancy and improve data integrity.',
                ],
            },
        ],
        techStack: ['Ballerina', 'TypeScript', 'React', 'Asgardeo', 'Choreo', 'MySQL', 'Grafana'],
    },
    {
        id: 'wso2-intern',
        kind: ROLE_KIND.work,
        title: 'Intern Software Engineer',
        organisation: 'WSO2',
        location: 'Colombo, Sri Lanka',
        dates: { start: { year: 2019, month: 9 }, end: { year: 2020, month: 2 } },
        bullets: [
            'Researched and developed unsupervised machine learning models that detect cyberattacks from API traffic ' +
                'patterns, resulting in a co-authored paper at AI-Cybersec 2021.',
            'Built an API traffic simulator that generates normal user traffic and common attack patterns ' +
                'to test and evaluate the detection models.',
        ],
        techStack: ['Python', 'NumPy', 'scikit-learn', 'Flask', 'JMeter', 'Groovy'],
    },
];
