// The qualifications on the Education timeline.
import { PRESENT, type DateRange } from '../lib/util/dateRange';
import type { Fact } from '../lib/util/placeholder';

/**
 * Each qualification's anchor on the Education page, which other Sections can link to (for example
 * `/education#wsu-phd`).
 */
export type QualificationId = 'wsu-phd' | 'moratuwa-pgdip' | 'ruhuna-bsc' | 'idm-diploma';

/** A degree or school qualification I studied for. */
export interface Qualification {
    readonly id: QualificationId;
    readonly title: string;
    readonly institution: string;
    readonly location: Fact;
    /** The timeline orders qualifications by these, newest start first, so the order below does not matter. */
    readonly dates: DateRange;
    /** One line about it, such as the grade, worded as the CV words it; left out where the CV gives none. */
    readonly detail?: Fact;
}

export const qualifications: readonly Qualification[] = [
    {
        id: 'wsu-phd',
        title: 'Ph.D. in Biological and Agricultural Engineering - Agricultural Automation',
        institution: 'Washington State University (WSU)',
        location: 'Pullman, WA, USA',
        dates: { start: { year: 2024, month: 1 }, end: PRESENT },
        detail: 'CGPA: 4.00/4.00',
    },
    {
        id: 'moratuwa-pgdip',
        title: 'Postgraduate Diploma in Computer Science',
        institution: 'University of Moratuwa',
        location: 'Sri Lanka',
        dates: { start: { year: 2021, month: 1 }, end: { year: 2022, month: 8 } },
        detail: 'OGPA: 3.75/4.20',
    },
    {
        id: 'ruhuna-bsc',
        title: 'B.Sc.(Hons) in Electrical and Information Engineering',
        institution: 'University of Ruhuna',
        location: 'Sri Lanka',
        dates: { start: { year: 2016, month: 1 }, end: { year: 2020, month: 3 } },
        detail: 'OGPA: 3.64/4.00',
    },
    {
        id: 'idm-diploma',
        title: 'Diploma in Software Engineering',
        institution: 'IDM Achievers International Campus',
        location: 'Sri Lanka',
        dates: { start: { year: 2015, month: 2 }, end: { year: 2015, month: 12 } },
    },
];
