// The Service activities in the Service Section.

/** A position or contribution in academic service, leadership or outreach, worded as the CV words it. */
export interface ServiceActivity {
    readonly title: string;
    readonly organization: string;
    /** When, exactly as the CV writes it, such as "May 2026 – Present" or "2024, 2025". */
    readonly when: string;
    /** The latest year it ran in, which orders the list. */
    readonly latestYear: number;
}

/** Newest first by the latest year each ran in; within a year, in the CV's order. */
export const serviceActivities: readonly ServiceActivity[] = [
    {
        title: 'Vice President',
        organization: 'ASABE Student Engineering Board, Washington State University (WSU)',
        when: 'May 2026 – Present',
        latestYear: 2026,
    },
    {
        title: 'Organizing Committee Member',
        organization: 'Plant Science Symposium (Vylor Symposia Series), WSU',
        when: '2026',
        latestYear: 2026,
    },
    {
        title: 'Competition Judge',
        organization:
            'Product Development Team Activity, Washington State FFA Food Science and Technology Career Development ' +
            'Event, WSU',
        when: '2025',
        latestYear: 2025,
    },
    {
        title: 'Department & Lab Representative',
        organization: 'CAHNRS Lab Crawl Research Showcase, WSU',
        when: 'February 2025',
        latestYear: 2025,
    },
    {
        title: 'Phenomics Lab Representative',
        organization: 'STEM Research Opportunity Fair, Office of Undergraduate Research, WSU',
        when: '2024, 2025',
        latestYear: 2025,
    },
    {
        title: 'Mentor',
        organization: 'Summer undergraduate research interns, Phenomics Lab, WSU',
        when: '2024, 2025',
        latestYear: 2025,
    },
    {
        title: 'Secretary',
        organization: 'IEEE Student Branch, University of Ruhuna, Sri Lanka',
        when: 'June 2019 – June 2020',
        latestYear: 2020,
    },
    {
        title: 'Organizing Committee Member',
        organization:
            'IEEE Eminence v1.0 (Inter-Faculty Women in Engineering Design Competition), University of Ruhuna, ' +
            'Sri Lanka',
        when: '2019',
        latestYear: 2019,
    },
    {
        title: 'Organizing Committee Member',
        organization: 'Shield of Code v1.0 (Inter-Faculty Hackathon), University of Ruhuna, Sri Lanka',
        when: '2019',
        latestYear: 2019,
    },
    {
        title: 'Secretary',
        organization: 'IEEE Industrial Applications Society, University of Ruhuna, Sri Lanka',
        when: 'June 2018 – May 2019',
        latestYear: 2019,
    },
    {
        title: 'Volunteer Mathematics Instructor',
        organization: 'SOS Charity Seminar Series, Sri Lanka',
        when: '2018',
        latestYear: 2018,
    },
    {
        title: 'Organizing Committee Member',
        organization: 'IEEE Day, University of Ruhuna, Sri Lanka',
        when: '2017',
        latestYear: 2017,
    },
];
