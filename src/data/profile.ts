// Identity and the Profile's content.
import type { ImageMetadata } from 'astro';
import photoPortrait from '../assets/photo-portrait.jpg';
import photoSquare from '../assets/photo-square.jpg';
import type { SectionId } from '../lib/sections';
import type { AchievementId } from './achievement';

/** The Photo, in the two crops the Personal site shows. */
export interface Photo {
    /** 4:5, keeping the mountain behind me; shown on Profile. */
    readonly portrait: ImageMetadata;
    /** Head and shoulders; shown in the side panel on every Section. */
    readonly square: ImageMetadata;
    /** Alt text describing the picture the crops come from. */
    readonly description: string;
}

/** The kinds of software I build, named in the headline in this order. */
export const FOCUS_AREAS = ['Full-Stack', 'Mobile', 'Computer Vision'] as const;

export type FocusArea = (typeof FOCUS_AREAS)[number];

export interface Identity {
    readonly name: string;
    /** Shown in place of the name where it does not fit, as in the Top Navigation Bar on narrow phones. */
    readonly initials: string;
    /** The job title the headline opens with; the side panel shows it alone, followed by the Focus area icons. */
    readonly jobTitle: string;
    readonly headline: string;
    /** How author lists name my name, so Publications can pick it out. */
    readonly citationName: string;
    readonly resumePath: string;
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

const jobTitle = 'Software Engineer';

export const identity: Identity = {
    name: 'Nipun Thennakoon',
    initials: 'NT',
    jobTitle,
    headline: `${jobTitle} | ${FOCUS_AREAS.join(' · ')}`,
    citationName: 'N. Thennakoon',
    resumePath: '/Nipun_Thennakoon_Resume.pdf',
    photo: {
        portrait: photoPortrait,
        square: photoSquare,
        description: 'Nipun Thennakoon sitting on a rocky ridge in front of Mount Rainier',
    },
};

export const summary =
    'I design and ship full-stack, mobile and computer vision software with Python, TypeScript, Java, Kotlin and ' +
    'Swift. My latest, AWN CropAI, is an award-winning mobile app that uses thermal imaging and computer vision to ' +
    'help apple and grape growers in the U.S. spot heat stress early and protect their crops.';

export const highlights: readonly Highlight[] = [
    {
        title: '4+ years',
        description:
            'Building production software, from enterprise identity platforms and trading systems to mobile ' +
            'computer vision.',
        section: 'experience',
    },
    {
        title: 'ASABE AE50 Award – 2026',
        description:
            'Awarded by the American Society of Agricultural and Biological Engineers for AWN CropAI, one of the ' +
            "year's top innovations in agriculture.",
        section: 'achievements',
        achievement: 'ae50-2026',
    },
];
