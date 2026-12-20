import { siApple, siGithub, siYoutube, type SimpleIcon } from 'simple-icons';
import googlePlayLogo from '../assets/link-logos/google-play.svg';
import marketplaceLogo from '../assets/link-logos/marketplace.svg';
import type { ProjectLinkKind } from '../data/project';
import type { SkillLogo } from './skillLogos';

/** A site's mark in its brand colour. */
const fromSimpleIcons = (icon: SimpleIcon): SkillLogo => ({
    icon: { path: icon.path, isStroked: false },
    brandColor: `#${icon.hex}`,
});

/**
 * Each Project link kind's logo, in its own colours as the tech stack above it is. The stores, source and video show
 * the marks of the sites they are on (Google Play, the App Store, GitHub and YouTube), and a marketplace a full-colour
 * picture of checked stock; the rest are generic line symbols drawn for the site, in the accent.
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
    // `simple-icons` draws Google Play in grey, so its four colours come as artwork.
    'play-store': { artwork: googlePlayLogo },
    'app-store': fromSimpleIcons(siApple),
    // Boxes on a pallet under a magnifying glass with a tick, drawn for the site in full colour like Google Play's.
    marketplace: { artwork: marketplaceLogo },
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
