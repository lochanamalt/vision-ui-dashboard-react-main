import { describe, expect, it } from 'vitest';
import { calculateContrastRatio, MIN_GRAPHIC_CONTRAST } from '../../lib/util/contrast';
import { PROJECT_LINK_LOGOS } from './projectLinkLogos';
import { pickThemeLogoColors } from '../skills/skillLogos';
import { SKILL_TILE_BACKGROUNDS } from '../skills/skillTile';

const brandColors = Object.entries(PROJECT_LINK_LOGOS).flatMap(([kind, logo]) =>
    'brandColor' in logo && logo.brandColor !== undefined ? [[kind, logo.brandColor] as const] : [],
);

describe('PROJECT_LINK_LOGOS', () => {
    // A link chip's dark background, `--surface`, is the same color as the Skills Section's dark tile.
    it.each(brandColors)('draws the %s link so it stands out 3:1 from a dark theme chip', (_kind, brandColor) => {
        expect(
            calculateContrastRatio(pickThemeLogoColors(brandColor).dark, SKILL_TILE_BACKGROUNDS.dark),
        ).toBeGreaterThanOrEqual(MIN_GRAPHIC_CONTRAST);
    });

    it('draws the Source and Video links in their brand colours', () => {
        expect(PROJECT_LINK_LOGOS.source).toHaveProperty('brandColor', '#181717');
        expect(PROJECT_LINK_LOGOS.video).toHaveProperty('brandColor', '#FF0000');
    });
});
