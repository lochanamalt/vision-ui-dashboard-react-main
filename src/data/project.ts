// The Projects shown as cards in the Projects Section.
import type { Fact, Placeholder } from '../lib/util/placeholder';
import type { FilterValue } from '../lib/util/filter';
import type { AchievementId } from './achievement';
import type { RoleId } from './role';
import type { Technology } from './technology';

/** A Project tag: the technology area a Project belongs to, never where the work was done. */
export type ProjectTag = 'ai-ml' | 'computer-vision' | 'iot' | 'embedded' | 'web' | 'cloud';

/** Every Project tag, in the order the filter offers them. */
export const PROJECT_TAGS: readonly FilterValue<ProjectTag>[] = [
    { id: 'ai-ml', label: 'AI/ML' },
    { id: 'computer-vision', label: 'Computer Vision' },
    { id: 'iot', label: 'IoT' },
    { id: 'embedded', label: 'Embedded' },
    { id: 'web', label: 'Web' },
    { id: 'cloud', label: 'Cloud' },
];

/**
 * What a Project link leads to: the live Project, its source, or a paper, article or video about it. A paper is a
 * peer-reviewed publication; an article is any other write-up.
 */
export type ProjectLinkKind = 'website' | 'source' | 'paper' | 'article' | 'video';

/**
 * Each Project link kind's label, saying what following it does, in the order a card lists them: from using the
 * Project, to how it was built, to material about it.
 */
export const PROJECT_LINK_LABELS: Readonly<Record<ProjectLinkKind, string>> = {
    website: 'Visit Website',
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
export const PROJECT_KIND = { researchEngineering: 'research-engineering', personal: 'personal' } as const;

export type ProjectKind = (typeof PROJECT_KIND)[keyof typeof PROJECT_KIND];

/** Each Project type's label. */
export const PROJECT_KIND_LABELS: Readonly<Record<ProjectKind, string>> = {
    'research-engineering': 'Research & Engineering',
    personal: 'Personal',
};

/** Every Project type, in the order the filter offers them. */
export const PROJECT_KINDS: readonly FilterValue<ProjectKind>[] = Object.values(PROJECT_KIND).map((id) => ({
    id,
    label: PROJECT_KIND_LABELS[id],
}));

/** A Project, built by the site's owner in whole or in part. */
export interface Project {
    /** The card's anchor on the Projects page (for example `/projects#chickpeaai`). */
    readonly id: string;
    /** Research & Engineering for a Project done in a Role; Personal for one done in none. */
    readonly kind: ProjectKind;
    readonly name: string;
    /** Where it was done, or who it was done with, for a Project not done on the owner's own. */
    readonly organization?: string;
    readonly description: string;
    readonly tags: readonly ProjectTag[];
    /** Left out where the CV names none. */
    readonly techStack?: Fact<readonly Technology[]>;
    /** Empty for a Project with nothing public to link to; a Placeholder while the links are still unknown. */
    readonly links: readonly ProjectLink[] | Placeholder;
    /** The Role the Project was done in, linked from its card. */
    readonly roleId?: RoleId;
    /** The Achievement the Project won, linked from its card. */
    readonly achievementId?: AchievementId;
}

const WSU = 'Washington State University';

// The research systems first, in the CV's order, then the CV's own Projects in its order.
export const projects: readonly Project[] = [
    {
        id: 'wheat-phenotyping',
        kind: PROJECT_KIND.researchEngineering,
        name: 'IoT Multi-Modal Sensing System for Wheat Breeding',
        organization: WSU,
        description:
            'An IoT multi-modal sensing system integrated with lightweight deep learning models (YOLO, ' +
            'MobileNetV2-DeepLabV3+ models) for continuous, high-throughput field phenotyping in wheat breeding ' +
            'programs.',
        tags: ['iot', 'ai-ml', 'computer-vision'],
        links: [{ kind: 'website', url: 'https://wheat-lens.azurewebsites.net' }],
        roleId: 'wsu',
    },
    {
        id: 'lidar-potato-storage',
        kind: PROJECT_KIND.researchEngineering,
        name: 'LiDAR-Based Potato Storage Sensing System',
        organization: WSU,
        description:
            'A LiDAR-based sensing system with a 3D point cloud processing pipeline for automated early detection of ' +
            'potato diseases in commercial storage facilities, detecting all sinkages due to possible rot.',
        tags: ['iot', 'computer-vision'],
        links: [],
        roleId: 'wsu',
    },
    {
        id: 'chickpeaai',
        kind: PROJECT_KIND.researchEngineering,
        name: 'ChickPeaAI',
        organization: WSU,
        description:
            'A computer vision-based system utilizing an automated ground robot for accurate chickpea pod detection ' +
            'and trait extraction. [Ongoing]',
        tags: ['computer-vision', 'ai-ml'],
        links: [],
        roleId: 'wsu',
    },
    {
        id: 'tuber-ruler',
        kind: PROJECT_KIND.researchEngineering,
        name: 'Tuber Ruler App',
        organization: WSU,
        description:
            'An Android application designed to measure the length-to-width ratio of potato tubers using image ' +
            'processing and machine learning, for real-time potato sizing on the go.',
        tags: ['computer-vision', 'ai-ml'],
        links: [],
        roleId: 'wsu',
    },
    {
        id: 'sleep-classification',
        kind: PROJECT_KIND.personal,
        name: 'Sleep Classification Using XeThru Sensor',
        organization: 'Novelda AS',
        description:
            'Partnering with Novelda AS in Norway, this undergraduate project aimed to improve sleep disorder ' +
            'detection by accurately classifying respiration and movement signals in different sleep stages.',
        tags: ['ai-ml', 'embedded'],
        techStack: ['Python', 'C++', 'ESP32', 'Raspberry Pi'],
        links: [],
    },
    {
        id: 'maritime-surveillance',
        kind: PROJECT_KIND.personal,
        name: 'EO/IR Based Maritime Surveillance System',
        organization: 'Telecommunications Regulatory Commission of Sri Lanka',
        description:
            'This project supports maritime surveillance in detecting violations of maritime policies such as ' +
            'maritime security, fisheries control, and smuggling by effectively identifying objects on the ocean ' +
            'surface.',
        tags: ['computer-vision', 'ai-ml', 'cloud'],
        techStack: ['Python', 'AWS SageMaker'],
        links: [],
    },
    {
        id: 'fingerprint-attendance',
        kind: PROJECT_KIND.personal,
        name: 'Fingerprint Attendance Marking System',
        description:
            'A fingerprint-based attendance tracking system for universities, allowing easy and accurate tracking ' +
            'with real-time access for both lecturers and students.',
        tags: ['embedded', 'web'],
        techStack: ['PHP', 'HTML', 'JavaScript', 'Bootstrap', 'AJAX', 'Arduino'],
        links: [],
    },
    {
        id: 'drug-injector',
        kind: PROJECT_KIND.personal,
        name: 'Automatic Drug Injector',
        description:
            'An automatic drug injection device with a syringe for patients requiring continuous low-dose medication ' +
            'treatment over a certain period of time.',
        tags: ['embedded'],
        techStack: ['Arduino', 'C++'],
        links: [],
    },
    {
        id: 'drowsiness-detector',
        kind: PROJECT_KIND.personal,
        name: 'Drowsiness Detector',
        description:
            'A drowsiness detection system for drivers to prevent accidents. Drowsiness is detected by calculating ' +
            'the eye-aspect ratio, then alerts the driver when the eye-aspect ratio is low.',
        tags: ['computer-vision'],
        techStack: ['Python', 'OpenCV', 'NumPy'],
        links: [],
    },
    {
        id: 'distributed-content-search',
        kind: PROJECT_KIND.personal,
        name: 'Distributed Content Searching Network',
        description:
            'A distributed file-searching network utilizing an unstructured peer-to-peer Gnutella network. Upon file ' +
            'request initiation, the file is searched via query flooding until the file is found. The search result ' +
            'is then sent back to the requesting peer, and if multiple peers have the file, it selects one to ' +
            'receive it.',
        tags: ['cloud'],
        techStack: ['Java', 'Amazon EC2'],
        links: [],
    },
    {
        id: 'stockbot',
        kind: PROJECT_KIND.personal,
        name: 'StockBot: Stock Market Analysis Solution',
        description:
            'An automated solution for the stock market investors to take better investment decisions through the ' +
            'analysis of technical indicators such as MACD, RSI, and Bollinger Bands. Investors can subscribe to ' +
            'companies of their choice, and receive technical indicator updates directly in their Twitter inbox via ' +
            'a Twitter chatbot. This project utilises SaaS applications of AWS.',
        tags: ['cloud', 'web'],
        techStack: ['AWS Lambda', 'Amazon API Gateway', 'Auth0', 'Alpha Vantage API'],
        links: [],
    },
];
