// The Projects shown as cards in the Projects Section.
import type { Fact, Placeholder } from '../lib/placeholder';
import type { FilterValue } from '../lib/filter';
import type { AchievementId } from './achievement';
import { AI_CYBERSEC_2021_PAPER_URL, AWN_CROPAI_SUNBURN_ARTICLE_URL } from './publication';
import type { RoleId } from './role';
import type { Technology } from './technology';

/** A Project tag: the technology area a Project belongs to, never where the work was done. */
export type ProjectTag =
    'mobile' | 'ai-ml' | 'frontend' | 'backend' | 'cloud-devops' | 'security' | 'data' | 'developer-tools';

/** Every Project tag, in the order the filter offers them. */
export const PROJECT_TAGS: readonly FilterValue<ProjectTag>[] = [
    { id: 'mobile', label: 'Mobile' },
    { id: 'ai-ml', label: 'AI/ML' },
    { id: 'frontend', label: 'Frontend' },
    { id: 'backend', label: 'Backend' },
    { id: 'cloud-devops', label: 'Cloud/DevOps' },
    { id: 'security', label: 'Security' },
    { id: 'data', label: 'Data' },
    { id: 'developer-tools', label: 'Developer Tools' },
];

/**
 * What a Project link leads to: the live Project, a store or marketplace listing, its source, or a paper, article or
 * video about it. A paper is a peer-reviewed publication; an article is any other write-up.
 */
export type ProjectLinkKind =
    'website' | 'play-store' | 'app-store' | 'marketplace' | 'source' | 'paper' | 'article' | 'video';

/**
 * Each Project link kind's label, saying what following it does, in the order a card lists them: from using the
 * Project, to how it was built, to material about it.
 */
export const PROJECT_LINK_LABELS: Readonly<Record<ProjectLinkKind, string>> = {
    website: 'Visit Website',
    'play-store': 'View on Google Play',
    'app-store': 'View on App Store',
    marketplace: 'View on Marketplace',
    source: 'View Source on GitHub',
    paper: 'Read Research Article',
    article: 'Read Article',
    video: 'Watch on YouTube',
};

/** A typed public link on a Project. */
export interface ProjectLink {
    readonly kind: ProjectLinkKind;
    readonly url: Fact;
    /** Replaces its kind's label where that would not say what the link leads to. */
    readonly label?: string;
}

/** A Project's Project type: where it was done, never how much of it the site's owner built. */
export const PROJECT_KIND = { professional: 'professional', volunteer: 'volunteer', personal: 'personal' } as const;

export type ProjectKind = (typeof PROJECT_KIND)[keyof typeof PROJECT_KIND];

/** Each Project type's label. */
export const PROJECT_KIND_LABELS: Readonly<Record<ProjectKind, string>> = {
    professional: 'Professional',
    volunteer: 'Volunteer',
    personal: 'Personal',
};

/** Every Project type, in the order the filter offers them. */
export const PROJECT_KINDS: readonly FilterValue<ProjectKind>[] = Object.values(PROJECT_KIND).map((id) => ({
    id,
    label: PROJECT_KIND_LABELS[id],
}));

/** A Project, built by the site's owner in whole or in part. */
export interface Project {
    /** The card's anchor on the Projects page (for example `/projects#elixir`). */
    readonly id: string;
    /** Professional or Volunteer for a Project done in a paid or volunteer Role; Personal for one done in none. */
    readonly kind: ProjectKind;
    readonly name: string;
    /** Where it was done, for a Project done for an organisation rather than on the owner's own. */
    readonly organisation?: string;
    readonly description: string;
    readonly tags: readonly ProjectTag[];
    readonly techStack: Fact<readonly Technology[]>;
    /** Empty for a Project with nothing public to link to; a Placeholder while the links are still unknown. */
    readonly links: readonly ProjectLink[] | Placeholder;
    /** The Role the Project was done in, linked from its card. */
    readonly roleId?: RoleId;
    /** The Achievement the Project won, linked from its card. */
    readonly achievementId?: AchievementId;
}

// Order is set by hand, by impact: real users and measurable outcomes first, then outside recognition, then the
// personal Projects from the old CV and LinkedIn.
export const projects: readonly Project[] = [
    {
        id: 'awn-cropai',
        kind: PROJECT_KIND.professional,
        name: 'AWN CropAI',
        organisation: 'Washington State University',
        description:
            'A mobile app that uses thermal imaging and computer vision to detect heat stress and quantify fruit ' +
            'color in apple and grape crops. Reached over 470 downloads and received the 2026 ASABE AE50 Award for ' +
            'outstanding innovation in agriculture.',
        tags: ['mobile', 'ai-ml', 'backend'],
        techStack: [
            'Kotlin',
            'Jetpack Compose',
            'Swift',
            'SwiftUI',
            'FLIR Mobile SDKs',
            'Python',
            'FastAPI',
            'PostgreSQL',
            'pytest',
            'Docker',
            'NumPy',
            'Pandas',
            'OpenCV',
            'PyTorch',
        ],
        links: [
            { kind: 'play-store', url: 'https://play.google.com/store/apps/details?id=edu.wsu.weather.fst&hl=en_US' },
            { kind: 'app-store', url: 'https://apps.apple.com/us/app/awn-cropai/id6744830192' },
            {
                kind: 'article',
                label: 'Read Extension Article',
                url: AWN_CROPAI_SUNBURN_ARTICLE_URL,
            },
            { kind: 'video', url: 'https://www.youtube.com/shorts/n_qBsEVDg2U' },
        ],
        roleId: 'wsu',
        achievementId: 'ae50-2026',
    },
    {
        id: 'asgardeo',
        kind: PROJECT_KIND.professional,
        name: 'Asgardeo & WSO2 IS',
        organisation: 'WSO2',
        description:
            'An open-source identity and access management platform providing single sign-on, multi-factor ' +
            'authentication, and support for OAuth 2.0, OpenID Connect, and SAML. Asgardeo is its SaaS ' +
            'counterpart, delivering the same capabilities as a cloud service.',
        tags: ['security', 'frontend', 'backend'],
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
        links: [
            { kind: 'website', label: 'View Product Page', url: 'https://wso2.com/identity-platform/' },
            { kind: 'source', url: 'https://github.com/wso2/product-is' },
        ],
        roleId: 'wso2',
    },
    {
        id: 'elixir',
        kind: PROJECT_KIND.volunteer,
        name: 'Elixir',
        organisation: 'Lanka Software Foundation',
        description:
            'A medical donation matching platform developed with the Sri Lanka Red Cross to address critical ' +
            'medicine shortages during the 2022 economic crisis. The platform facilitated nearly USD 1 million in aid.',
        tags: ['frontend', 'backend'],
        techStack: ['React', 'TypeScript', 'Ballerina', 'Choreo', 'Asgardeo'],
        links: [
            { kind: 'source', url: 'https://github.com/LSFLK-Archive/MedicinesforLK' },
            {
                kind: 'article',
                label: 'Read News Article',
                url: 'https://www.redcross.lk/news/sri-lanka-red-cross-societys-elixir-a-source-of-strength-to-the-health-sector-of-sri-lanka/',
            },
        ],
        roleId: 'lsf',
    },
    {
        id: 'e-pollbook',
        kind: PROJECT_KIND.volunteer,
        name: 'E-Pollbook',
        organisation: 'Lanka Software Foundation',
        description:
            'A real-time voter turnout platform for the Election Commission of Sri Lanka, with live analytics such as ' +
            'peak voting hours and turnout demographics. Piloted in the 2020 parliamentary election.',
        tags: ['backend', 'data'],
        techStack: ['Ballerina', 'Dart', 'MySQL', 'Grafana', 'Flutter'],
        links: [{ kind: 'source', url: 'https://github.com/ECLK/epollbook' }],
        roleId: 'lsf',
    },
    {
        id: 'ntp',
        kind: PROJECT_KIND.professional,
        name: 'Next Gen Trading Platform',
        organisation: 'DirectFN',
        description:
            'A front-to-back stock brokerage management platform built around a high-throughput order and ' +
            'execution management system. It enables brokers to offer online and mobile trading to both retail and ' +
            'institutional clients.',
        tags: ['backend'],
        techStack: ['Java EE', 'TypeScript', 'Angular', 'JBoss', 'Oracle Database', 'Infinispan', 'Cucumber'],
        links: [],
        roleId: 'directfn',
    },
    {
        id: 'ballerina-sublime-text',
        kind: PROJECT_KIND.personal,
        name: 'Ballerina Plugin for Sublime Text 3',
        description:
            'A Sublime Text 3 plugin that brings syntax highlighting and autocompletion to the Ballerina programming ' +
            'language. Published on Sublime Package Control for easy installation by the developer community.',
        tags: ['developer-tools'],
        techStack: ['Sublime Snippets'],
        links: [
            // Its Package Control listing, where the plugin is installed from.
            {
                kind: 'marketplace',
                label: 'View on Package Control',
                url: 'https://packagecontrol.io/packages/Ballerina',
            },
            { kind: 'source', url: 'https://github.com/nipunsampath/ballerina-syntax-for-sublime-text-3' },
        ],
    },
    {
        id: 'snowi',
        kind: PROJECT_KIND.professional,
        name: 'SNOWI',
        organisation: 'Washington State University',
        description:
            'A computer vision system that measures snow depth from live weather station cameras. It replaces manual ' +
            'snow stake readings, enabling continuous monitoring at remote sites without anyone on location.',
        tags: ['ai-ml', 'backend'],
        techStack: ['Python', 'OpenCV', 'Dramatiq', 'Redis', 'NumPy', 'FastAPI', 'PyTorch', 'AWS'],
        links: [],
        roleId: 'wsu',
    },
    {
        id: 'api-security-engine',
        kind: PROJECT_KIND.professional,
        name: 'API Security Engine',
        description:
            'An anomaly detection prototype that runs alongside a web server and learns normal API traffic patterns ' +
            'to detect DoS, DDoS, and token hijacking attacks. Published at AI-Cybersec 2021.',
        tags: ['security', 'ai-ml', 'backend'],
        techStack: ['Python', 'scikit-learn', 'Pandas', 'Flask'],
        links: [{ kind: 'paper', url: AI_CYBERSEC_2021_PAPER_URL }],
        roleId: 'wso2-intern',
    },
    {
        id: 'vision',
        kind: PROJECT_KIND.personal,
        name: 'Vision',
        description:
            'An Android app that helps visually impaired people identify currency notes using computer vision. It ' +
            'announces each note’s value aloud, giving users more independence and confidence during everyday ' +
            'transactions.',
        tags: ['mobile', 'ai-ml'],
        techStack: ['Java', 'Android SDK', 'TensorFlow Lite'],
        links: [{ kind: 'source', url: 'https://github.com/D-N-N/Vision' }],
    },
    {
        id: 'ez-topup',
        kind: PROJECT_KIND.personal,
        name: 'eZ-TopUp',
        description:
            'An Android app that tops up a mobile account by scanning a recharge card with the phone’s camera. It ' +
            'reads the card’s PIN using text recognition and applies the recharge automatically, with no manual ' +
            'typing needed.',
        tags: ['mobile'],
        techStack: ['Java', 'Android SDK'],
        links: [{ kind: 'source', url: 'https://github.com/nipunsampath/eZ-TopUp' }],
    },
    {
        id: 'ai-snake',
        kind: PROJECT_KIND.personal,
        name: 'AI Snake',
        description:
            'A bot that learns to play the classic Snake game using supervised machine learning. It generates its ' +
            'own training data from random moves, labeling each by whether it brings the snake closer to the food, ' +
            'then trains a model to choose the best move.',
        tags: ['ai-ml'],
        techStack: ['Python', 'PyGame', 'TensorFlow', 'NumPy'],
        links: [{ kind: 'source', url: 'https://github.com/nipunsampath/AI_Snake' }],
    },
    {
        id: 'the-fob',
        kind: PROJECT_KIND.personal,
        name: 'The Fob',
        description:
            'An Android password manager, in English and Sinhala, that keeps passwords, credit card details and ' +
            'other sensitive information in a database encrypted with 256-bit AES. It fills in passwords ' +
            'automatically, so users no longer have to remember them.',
        tags: ['mobile', 'security'],
        techStack: ['Java', 'Android SDK', 'SQLCipher'],
        links: [{ kind: 'source', url: 'https://github.com/Ha5h-Code/The-Fob' }],
    },
];
