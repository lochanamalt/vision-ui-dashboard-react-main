// The Personal site's Achievements.

/**
 * Each Achievement's anchor on the Achievements page, which other Sections link to (for example
 * `/achievements#agathon-2025`).
 */
export type AchievementId =
    | 'three-minute-thesis-2026'
    | 'agathon-2025'
    | 'sky-of-icarus-2019'
    | 'hackadev-2018'
    | 'hackx-2018'
    | 'xbotix-2017';

/** A placing in a competition, worded as the CV words it. */
export interface Achievement {
    readonly id: AchievementId;
    readonly title: string;
    /** Where the competition was held, such as "WSU, USA". */
    readonly host: string;
    /** The placing, such as "First Runners-up". */
    readonly result: string;
    readonly year: number;
}

/** Newest first; within a year, in the CV's order. */
export const achievements: readonly Achievement[] = [
    {
        id: 'three-minute-thesis-2026',
        title: 'Department Level 3MT Thesis Competition',
        host: 'WSU, USA',
        result: 'Second Runners-up',
        year: 2026,
    },
    {
        id: 'agathon-2025',
        title: 'AgAID Digital AgATHON',
        host: 'WSU, USA',
        result: 'First Runners-up',
        year: 2025,
    },
    {
        id: 'sky-of-icarus-2019',
        title: 'Sky of Icarus Inter-University Drone Competition',
        host: 'Sri Lanka',
        result: 'Second Runners-up',
        year: 2019,
    },
    {
        id: 'hackadev-2018',
        title: 'HackADev National Youth Software Competition',
        host: 'Sri Lanka',
        result: 'Finalist',
        year: 2018,
    },
    {
        id: 'hackx-2018',
        title: 'HackX Inter-University Hackathon',
        host: 'Sri Lanka',
        result: 'Finalist',
        year: 2018,
    },
    {
        id: 'xbotix-2017',
        title: 'XbotiX Inter-University Robotic Competition',
        host: 'Sri Lanka',
        result: 'First Runners-up',
        year: 2017,
    },
];
