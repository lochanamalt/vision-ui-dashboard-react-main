// The Personal site's Achievements.
import type { Fact } from '../lib/placeholder';

/**
 * Each Achievement's anchor on the Achievements page, which other Sections link to (for example
 * `/achievements#ae50-2026`).
 */
export type AchievementId =
    | 'ae50-2026'
    | 'three-minute-thesis-2026'
    | 'ai-use-case-showdown-2025'
    | 'digital-agathon-2025'
    | 'gke-architecting'
    | 'ml-on-google-cloud'
    | 'dip-in-devops'
    | 'cryptography';

export const ACHIEVEMENT_KIND = {
    award: 'award',
    competitionResult: 'competition-result',
    certification: 'certification',
} as const;

/** An award, or a placing in a competition, with what it was for. */
export interface Award {
    readonly id: AchievementId;
    readonly kind: typeof ACHIEVEMENT_KIND.award | typeof ACHIEVEMENT_KIND.competitionResult;
    readonly title: string;
    readonly issuer: string;
    readonly year: number;
    /** Worded as the source material words it. */
    readonly description: string;
}

/** A course certification, named as the source material names it. */
export interface Certification {
    readonly id: AchievementId;
    readonly kind: typeof ACHIEVEMENT_KIND.certification;
    readonly title: string;
    readonly issuer: Fact;
    readonly year: Fact<number>;
}

/** An award, competition result or certification. */
export type Achievement = Award | Certification;

/** Tells a certification apart from an award or competition result, which say what they were for. */
export const isCertification = (achievement: Achievement): achievement is Certification =>
    achievement.kind === ACHIEVEMENT_KIND.certification;

/**
 * Awards and competition results newest first, with the AE50 ahead of the 3MT as the more important award, then the
 * certifications, in the order set here.
 */
export const achievements: readonly Achievement[] = [
    {
        id: 'ae50-2026',
        kind: ACHIEVEMENT_KIND.award,
        title: 'AE50 Outstanding Innovations Award',
        issuer: 'American Society of Agricultural and Biological Engineers (ASABE)',
        year: 2026,
        description:
            'AWN CropAI was named one of 2026’s best innovations in agricultural, food, and biological systems, ' +
            'alongside products from industry leaders John Deere, Case IH, and CLAAS.',
    },
    {
        id: 'three-minute-thesis-2026',
        kind: ACHIEVEMENT_KIND.competitionResult,
        title: 'Three Minute Thesis (3MT) Competition, First Runner-Up',
        issuer: 'Department of Biological Systems Engineering, Washington State University',
        year: 2026,
        description:
            'Placed first runner-up with the talk “AWN CropAI: Real-Time Fruit and Canopy Intelligence on Your ' +
            'Smartphone”, presenting one of my research objectives in three minutes to the department’s students, ' +
            'faculty, and staff.',
    },
    {
        id: 'ai-use-case-showdown-2025',
        kind: ACHIEVEMENT_KIND.competitionResult,
        title: 'AI Use Case Showdown 2025, Finalist',
        issuer: 'NCW Tech Alliance',
        year: 2025,
        description:
            'Reached the finals with AWN CropAI, a mobile app that uses thermal imaging and computer vision to detect ' +
            'heat stress and quantify fruit color in apple and grape crops.',
    },
    {
        id: 'digital-agathon-2025',
        kind: ACHIEVEMENT_KIND.competitionResult,
        title: 'Digital AgATHON Winner',
        issuer: 'AgAID Institute, Washington State University',
        year: 2025,
        description:
            'Won the Crop Residue Prediction Challenge with a mobile app that estimates crop residue cover from ' +
            'ground-level field images.',
    },
    {
        id: 'gke-architecting',
        kind: ACHIEVEMENT_KIND.certification,
        title: 'Architecting with Google Kubernetes Engine',
        issuer: 'Google Cloud on Coursera',
        year: 2020,
    },
    {
        id: 'ml-on-google-cloud',
        kind: ACHIEVEMENT_KIND.certification,
        title: 'Machine Learning on Google Cloud',
        issuer: 'Google Cloud on Coursera',
        year: 2020,
    },
    {
        id: 'dip-in-devops',
        kind: ACHIEVEMENT_KIND.certification,
        title: 'Diploma in DevOps Engineering - Kubernetes, Docker and Google Cloud',
        issuer: 'Alison',
        year: 2020,
    },
    {
        id: 'cryptography',
        kind: ACHIEVEMENT_KIND.certification,
        title: 'Understanding Cryptography and Its Role in Digital Communications',
        issuer: 'Alison',
        year: 2020,
    },
];
