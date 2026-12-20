// The Personal site's Publications.
import type { Fact } from '../lib/placeholder';
import type { FilterValue } from '../lib/filter';

/** A Publication's review status, exactly as the source material states it. */
export const REVIEW_STATUS = { published: 'published', underReview: 'under-review' } as const;

export type ReviewStatus = (typeof REVIEW_STATUS)[keyof typeof REVIEW_STATUS];

/** Each Publication carries exactly one tag from each group. */
export const REVIEW_STATUSES: readonly ReviewStatus[] = Object.values(REVIEW_STATUS);
export const VENUE_TYPES = ['journal', 'workshop', 'extension-outreach'] as const;

export type VenueType = (typeof VENUE_TYPES)[number];
export type PublicationTag = ReviewStatus | VenueType;

/** Every Publication tag, in the order the filter offers them: review statuses, then venue types. */
export const PUBLICATION_TAGS: readonly FilterValue<PublicationTag>[] = [
    { id: 'published', label: 'Published' },
    { id: 'under-review', label: 'Under review' },
    { id: 'journal', label: 'Journal' },
    { id: 'workshop', label: 'Workshop' },
    { id: 'extension-outreach', label: 'Extension outreach' },
];

/** A paper listing me as an author. */
export interface Publication {
    /** In the order the paper lists them, each written as the Resume writes it. */
    readonly authors: Fact<readonly string[]>;
    readonly title: Fact;
    /**
     * Exactly one review status and one venue type. The review status is exactly as the source material states it;
     * never upgrade "Under review" before the source material does.
     */
    readonly tags: readonly PublicationTag[];
    readonly venue: string;
    readonly year: number;
    /** Where the published paper can be read. A paper under review has no public copy, so it has none. */
    readonly url?: Fact;
}

// Projects link to these papers too, so each URL is kept in one place.
export const AI_CYBERSEC_2021_PAPER_URL = 'https://ceur-ws.org/Vol-3125/paper9.pdf';
export const AWN_CROPAI_SUNBURN_ARTICLE_URL =
    'https://treefruit.wsu.edu/article/awn-cropai-ai-powered-sunburn-risk-assessment-and-fruit-color-tracking-app/';

export const publications: readonly Publication[] = [
    {
        authors: ['N. Thennakoon', 'D. Bhalekar', 'M. Keller', 'L. Khot'],
        title:
            'A computationally efficient pipeline for smartphone-based fruit surface temperature estimation in ' +
            'apples and grapes',
        tags: ['under-review', 'journal'],
        venue: 'Precision Agriculture',
        year: 2026,
    },
    {
        authors: ['N. Thennakoon', 'S. Jarugula', 'D. Bhalekar', 'R. Naidu', 'L. Khot'],
        title:
            'Early detection of grapevine leafroll disease in Merlot using hyperspectral imaging, salient ' +
            'wavelength selection, and random forest',
        tags: ['under-review', 'journal'],
        venue: 'American Journal of Enology and Viticulture',
        year: 2026,
    },
    {
        authors: ['K. Dadallage', 'A. Brees', 'N. Thennakoon', 'L. Khot'],
        title:
            'Real-time RGB imagery-based snow-depth monitoring for water resource management: An IoT and deep ' +
            'learning framework for regional mesonet deployments',
        tags: ['under-review', 'journal'],
        venue: 'IEEE Internet of Things Journal',
        year: 2026,
    },
    {
        authors: ['N. Thennakoon', 'D. Bhalekar', 'B. Sallato', 'L. Khot'],
        title: 'From Invasive to Infrared: Tools for Quantifying Heat Stress in Apples',
        tags: ['published', 'extension-outreach'],
        venue: 'WSU Fruit Matters',
        year: 2026,
        url: 'https://treefruit.wsu.edu/?p=43732',
    },
    {
        authors: ['N. Thennakoon', 'D. Bhalekar', 'J. Oliver', 'L. Khot'],
        title: 'From Probes to Pixels: Evaluating Tools for Measuring Grape Heat Stress',
        tags: ['published', 'extension-outreach'],
        venue: 'WSU Viticulture & Enology Extension News (VEEN)',
        year: 2026,
        url: 'https://wine.wsu.edu/viticulture-enology-extension-news-spring-2026/#Probes',
    },
    {
        authors: ['N. Thennakoon', 'L. Khot', 'M. Keller', 'G. Hoheisel'],
        title: 'AWN CropAI: AI-Powered Heat Stress Assessment and Fruit Color Tracking App',
        tags: ['published', 'extension-outreach'],
        venue: 'WSU Viticulture & Enology Extension News (VEEN)',
        year: 2026,
        url: 'https://wine.wsu.edu/viticulture-enology-extension-news-spring-2026/#CropAI',
    },
    {
        authors: ['N. Thennakoon', 'L. Khot'],
        title: 'AWN CropAI: AI-Powered Sunburn Risk Assessment and Fruit Color Tracking App',
        tags: ['published', 'extension-outreach'],
        venue: 'WSU Fruit Matters',
        year: 2025,
        url: AWN_CROPAI_SUNBURN_ARTICLE_URL,
    },
    {
        authors: [
            'A. Ifthikar',
            'N. Thennakoon',
            'S. Malalgoda',
            'H. Moraliyage',
            'T. Jayawickrama',
            'T. Madushanka',
            'S. Hettiarachchi',
        ],
        title: 'A Novel Anomaly Detection Approach to Secure APIs from Cyberattacks',
        tags: ['published', 'workshop'],
        venue: 'AI-Cybersec 2021',
        year: 2021,
        url: AI_CYBERSEC_2021_PAPER_URL,
    },
];
