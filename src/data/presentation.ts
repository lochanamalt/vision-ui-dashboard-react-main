// The Personal site's Presentations.

/** What kind of Presentation it was, as the CV labels it. */
export const PRESENTATION_KIND = { oral: 'oral', poster: 'poster', presenter: 'presenter' } as const;

export type PresentationKind = (typeof PRESENTATION_KIND)[keyof typeof PRESENTATION_KIND];

/** Each Presentation kind's label, shown as its badge. */
export const PRESENTATION_KIND_LABELS: Readonly<Record<PresentationKind, string>> = {
    oral: 'Oral',
    poster: 'Poster',
    presenter: 'Presenter',
};

/** A talk, poster or demonstration I gave at a meeting, field day or symposium. */
export interface Presentation {
    readonly kind: PresentationKind;
    /** In the order the CV lists them, each written as the CV writes it. */
    readonly authors: readonly string[];
    readonly title: string;
    /** Where it was given, without the year. */
    readonly event: string;
    readonly year: number;
}

/** Newest first; within a year, in the CV's order. */
export const presentations: readonly Presentation[] = [
    {
        kind: PRESENTATION_KIND.oral,
        authors: ['Lochana Marasinghe', 'Chamaporn Paiboonvorachat', 'Arron H. Carter', 'Sindhuja Sankaran'],
        title:
            'IoT-Powered Phenomics: Development and Application of Continuous, High-Throughput Field Phenotyping ' +
            'Systems in Wheat Breeding Programs',
        event: 'ASABE Annual International Meeting',
        year: 2026,
    },
    {
        kind: PRESENTATION_KIND.presenter,
        authors: ['Lochana Marasinghe', 'Chamaporn Paiboonvorachat', 'Sindhuja Sankaran'],
        title: 'Tuber Ruler App: Real-time potato sizing on the go',
        event: 'WSU Potato Field Day, WSU Othello Research Unit, Othello, WA',
        year: 2026,
    },
    {
        kind: PRESENTATION_KIND.poster,
        authors: [
            'Lochana Marasinghe',
            'Arron H. Carter',
            'Michael O. Pumphrey',
            'Vishal Jeyam',
            'Sindhuja Sankaran',
        ],
        title: 'IoT Powered Phenomics: Continuous Crop Performance Monitoring in Wheat Breeding',
        event: 'WSU Plant Science Symposium',
        year: 2025,
    },
];
