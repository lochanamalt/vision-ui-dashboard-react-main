import { describe, expect, it } from 'vitest';
import { calculateContrastRatio, MIN_GRAPHIC_CONTRAST } from '../../lib/util/contrast';
import { pickThemeLogoColors, SKILL_LOGOS } from './skillLogos';
import { SKILL_TILE_BACKGROUNDS } from './skillTile';

const brandColors = Object.entries(SKILL_LOGOS).flatMap(([skill, logo]) =>
    logo && 'brandColor' in logo && logo.brandColor !== undefined ? [[skill, logo.brandColor] as const] : [],
);

describe('pickThemeLogoColors', () => {
    it.each(brandColors)('draws %s in its exact brand colour in the light theme', (_skill, brandColor) => {
        expect(pickThemeLogoColors(brandColor).light).toBe(brandColor);
    });

    it.each(brandColors)('draws %s so it stands out 3:1 from the dark theme’s tile', (_skill, brandColor) => {
        expect(
            calculateContrastRatio(pickThemeLogoColors(brandColor).dark, SKILL_TILE_BACKGROUNDS.dark),
        ).toBeGreaterThanOrEqual(MIN_GRAPHIC_CONTRAST);
    });

    // Pandas navy is too dark for the dark theme's tile; JavaScript yellow is clear on it.
    it('changes a brand colour in the dark theme only where it would not stand out', () => {
        expect(pickThemeLogoColors('#150458').dark).not.toBe('#150458');
        expect(pickThemeLogoColors('#f7df1e').dark).toBe('#f7df1e');
    });
});
