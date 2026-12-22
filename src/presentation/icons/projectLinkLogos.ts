import { siGithub, siYoutube } from 'simple-icons';
import type { ProjectLinkKind } from '../../data/project';
import { fromSimpleIcons, type SkillLogo } from '../skills/skillLogos';

/**
 * Each Project link kind's logo, in its own colours as the tech stack above it is. Source and video show the marks of
 * the sites they are on (GitHub and YouTube); the rest are generic line symbols drawn for the site, in the accent.
 */
export const PROJECT_LINK_LOGOS: Readonly<Record<ProjectLinkKind, SkillLogo>> = {
    // A globe.
    website: {
        icon: {
            path:
                'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18zM3 12h18M12 3c2.5 2.5 3.75 5.5 3.75 9S14.5 18.5 12 21M12 3c-2.5 ' +
                '2.5-3.75 5.5-3.75 9S9.5 18.5 12 21',
            isStroked: true,
        },
    },
    source: fromSimpleIcons(siGithub),
    // A page with a folded corner and lines of text.
    paper: { icon: { path: 'M14 3H6v18h12V7zM14 3v4h4M9 12h6M9 16h6', isStroked: true } },
    // A folded newspaper, with a picture and lines of text.
    article: {
        icon: {
            path: 'M7 4h13v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8h4M7 4v14a2 2 0 0 1-2 2M10 8h7v3h-7zM10 14h7M10 17h4',
            isStroked: true,
        },
    },
    video: fromSimpleIcons(siYoutube),
};
