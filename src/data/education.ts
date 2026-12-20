// The qualifications on the Education timeline.
import type { DateRange } from '../lib/dateRange';
import type { Fact } from '../lib/placeholder';

/**
 * Each qualification's anchor on the Education page, which other Sections can link to (for example
 * `/education#wsu-msc`).
 */
export type QualificationId = 'wsu-msc' | 'kelaniya-bsc' | 'ananda-al';

/** A degree or school qualification I studied for. */
export interface Qualification {
    readonly id: QualificationId;
    readonly title: string;
    readonly institution: string;
    readonly location: Fact;
    /** The timeline orders qualifications by these, newest start first, so the order below does not matter. */
    readonly dates: DateRange;
    /** One line about it, such as the final grade or the subjects, worded as the source material words it. */
    readonly detail: Fact;
    /** The title of the thesis written for it, where it has one. */
    readonly thesis?: string;
}

export const qualifications: readonly Qualification[] = [
    {
        id: 'wsu-msc',
        title: 'M.S. in Biological and Agricultural Engineering',
        institution: 'Washington State University',
        location: 'Pullman, WA',
        dates: { start: { year: 2024, month: 5 }, end: { year: 2026, month: 12 } },
        detail: 'GPA: 3.77/4.00',
        thesis:
            'Spectral and Thermal Imaging with Machine Learning for Biotic and Abiotic Stress Monitoring in Apple ' +
            'and Grape Production',
    },
    {
        id: 'kelaniya-bsc',
        title: 'B.Sc. (Hons.) in Software Engineering',
        institution: 'University of Kelaniya',
        location: 'Colombo, Sri Lanka',
        dates: { start: { year: 2017, month: 3 }, end: { year: 2021, month: 3 } },
        detail: 'GPA: 3.90/4.00 (First Class)',
    },
    {
        id: 'ananda-al',
        title: 'General Certificate of Education (Advanced Level)',
        institution: 'Ananda College',
        location: 'Chilaw, Sri Lanka',
        dates: { start: { year: 2012, month: 2 }, end: { year: 2015, month: 8 } },
        detail: 'Physical Science Stream',
    },
];
