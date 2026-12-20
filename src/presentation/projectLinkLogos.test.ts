import { describe, expect, it } from 'vitest';
import { calculateContrastRatio, MIN_GRAPHIC_CONTRAST } from '../lib/contrast';
import { PROJECT_LINK_LOGOS } from './projectLinkLogos';
import { pickThemeLogoColors } from './skillLogos';
import { SKILL_PILL_BACKGROUNDS } from './skillPill';

const brandColors = Object.entries(PROJECT_LINK_LOGOS).flatMap(([kind, logo]) =>
    'brandColor' in logo && logo.brandColor !== undefined ? [[kind, logo.brandColor] as const] : [],
);

describe('PROJECT_LINK_LOGOS', () => {
    // A link chip's dark background, `--surface`, is the same colour as the Skills Section's dark pill.
    it.each(brandColors)('draws the %s link so it stands out 3:1 from a dark theme chip', (_kind, brandColor) => {
        expect(
            calculateContrastRatio(pickThemeLogoColors(brandColor).dark, SKILL_PILL_BACKGROUNDS.dark),
        ).toBeGreaterThanOrEqual(MIN_GRAPHIC_CONTRAST);
    });

    it('draws the App Store, Source and Video links in their brand colours', () => {
        expect(PROJECT_LINK_LOGOS['app-store']).toHaveProperty('brandColor', '#000000');
        expect(PROJECT_LINK_LOGOS.source).toHaveProperty('brandColor', '#181717');
        expect(PROJECT_LINK_LOGOS.video).toHaveProperty('brandColor', '#FF0000');
    });
});
