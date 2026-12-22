// Identity and the Profile's content.
import type { ImageMetadata } from 'astro';
import photo from '../assets/photo.png';
import type { SectionId } from '../lib/sections/sections';
import type { AchievementId } from './achievement';

/** The Photo, in the two crops the Personal site shows. */
export interface Photo {
    /** 4:5; shown on Profile. */
    readonly portrait: ImageMetadata;
    /** Head and shoulders; shown in the side panel on every Section. */
    readonly square: ImageMetadata;
    /** Alt text describing the picture the crops come from. */
    readonly description: string;
}

/** The fields I work in, named in the headline in this order. */
export const FOCUS_AREAS = ['Agricultural Automation', 'IoT', 'Computer Vision'] as const;

export type FocusArea = (typeof FOCUS_AREAS)[number];

export interface Identity {
    readonly name: string;
    /** Shown in place of the name where it does not fit, as in the Top Navigation Bar on narrow phones. */
    readonly initials: string;
    /** The title the headline opens with; the side panel shows it alone, followed by the Focus area icons. */
    readonly jobTitle: string;
    readonly headline: string;
    /** How author lists name me, so Publications and Presentations can pick out each form the CV uses. */
    readonly citationNames: readonly string[];
    readonly cvPath: string;
    readonly photo: Photo;
}

/**
 * A headline fact on the Profile, pointing at the Section that backs it up, or at the one Achievement it is about so
 * its link lands on it. Only a Highlight pointing at Achievements can name an Achievement.
 */
export type Highlight = {
    readonly title: string;
    readonly description: string;
} & (
    | { readonly section: SectionId; readonly achievement?: never }
    | { readonly section: 'achievements'; readonly achievement: AchievementId }
);

const jobTitle = 'PhD Candidate';

export const identity: Identity = {
    name: 'Lochana Marasinghe',
    initials: 'LM',
    jobTitle,
    headline: `${jobTitle} | ${FOCUS_AREAS.join(' · ')}`,
    citationNames: ['Marasinghe, L.T.', 'Marasinghe, L.', 'Lochana Marasinghe'],
    cvPath: '/Lochana_Academic_CV.pdf',
    photo: {
        // One square picture serves both crops until a portrait one is supplied.
        portrait: photo,
        square: photo,
        description: 'Lochana Marasinghe smiling, in front of a softly blurred hallway',
    },
};

export const summary =
    'I build IoT sensing and computer vision systems that help breeders and growers monitor crops in the field and ' +
    'in storage. As a PhD candidate in the Phenomics Lab at Washington State University, I deployed lightweight deep ' +
    'learning models on field camera networks for wheat breeding and a LiDAR system for early detection of potato ' +
    'rot in commercial storage.';

export const highlights: readonly Highlight[] = [
    {
        title: '3 years in industry',
        description:
            'Building production web software as a software engineer before moving into agricultural research.',
        section: 'experience',
    },
    {
        title: '4.00 CGPA',
        description: 'In a Ph.D. in Biological and Agricultural Engineering at Washington State University.',
        section: 'education',
    },
];
