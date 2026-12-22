// The Personal site's Publications.
import { placeholder, type Fact } from '../lib/util/placeholder';
import type { FilterValue } from '../lib/util/filter';

/** A Publication's review status, exactly as the CV states it. */
export const REVIEW_STATUS = { published: 'published', submitted: 'submitted' } as const;

export type ReviewStatus = (typeof REVIEW_STATUS)[keyof typeof REVIEW_STATUS];

/** A Publication's only Tag is its review status. */
export type PublicationTag = ReviewStatus;

/** Every Publication tag, in the order the filter offers them. */
export const PUBLICATION_TAGS: readonly FilterValue<PublicationTag>[] = [
    { id: 'published', label: 'Published' },
    { id: 'submitted', label: 'Submitted' },
];

/** A peer-reviewed paper listing me as an author. */
export interface Publication {
    /** In the order the paper lists them, each written as the CV writes it. */
    readonly authors: Fact<readonly string[]>;
    readonly title: Fact;
    /** Exactly as the CV states it; never upgrade "Submitted" before the CV does. */
    readonly status: ReviewStatus;
    /** The journal, once the CV names one; a submitted paper may have none yet. */
    readonly venue?: string;
    readonly year: number;
    /** Where the published paper can be read. A submitted paper has no public copy, so it has none. */
    readonly url?: Fact;
}

/** Newest first; within a year, in the CV's order. */
export const publications: readonly Publication[] = [
    {
        authors: ['Marasinghe, L.', 'Sankaran, S.'],
        title: 'Multi-modal Scanning System for Early Potato Rot Detection in Commercial Storage Facilities',
        status: REVIEW_STATUS.submitted,
        year: 2026,
    },
    {
        authors: ['Marasinghe, L.', 'Paiboonvorachat, C.', 'Carter, A.H.', 'Sankaran, S.'],
        title:
            'IoT-Powered Phenomics: Development and Application of Continuous, High-Throughput Field Phenotyping ' +
            'Systems with Lightweight Deep Learning Models in Wheat Breeding Programs',
        status: REVIEW_STATUS.submitted,
        year: 2026,
    },
    {
        authors: ['Andriamihajasoa, T.F.', 'Marasinghe, L.T.', 'McGee, R.J.', 'Sankaran, S.'],
        title:
            'Development and evaluation of a smart crop stress monitoring and management system for applications in ' +
            'controlled environment',
        status: REVIEW_STATUS.published,
        venue: 'Discover Agriculture',
        year: 2026,
        url: placeholder('URL of the Discover Agriculture paper on smart crop stress monitoring'),
    },
];
