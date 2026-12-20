import { describe, expect, it } from 'vitest';
import { calculateContrastRatio, MIN_GRAPHIC_CONTRAST } from '../lib/contrast';
import { pickThemeLogoColors } from './skillLogos';
import { SKILL_PILL_BACKGROUNDS } from './skillPill';
import { TECH_STACK_LOGOS } from './techStackLogos';

const brandColors = Object.entries(TECH_STACK_LOGOS).flatMap(([technology, logo]) =>
    'brandColor' in logo && logo.brandColor !== undefined ? [[technology, logo.brandColor] as const] : [],
);

describe('TECH_STACK_LOGOS', () => {
    // A tech stack chip's dark background, `--surface`, is the same colour as the Skills Section's dark pill.
    it.each(brandColors)('draws %s so it stands out 3:1 from a dark theme chip', (_technology, brandColor) => {
        expect(
            calculateContrastRatio(pickThemeLogoColors(brandColor).dark, SKILL_PILL_BACKGROUNDS.dark),
        ).toBeGreaterThanOrEqual(MIN_GRAPHIC_CONTRAST);
    });

    it('draws the technologies no skill supplies in their brand colors', () => {
        expect(TECH_STACK_LOGOS['Spring Boot']).toHaveProperty('brandColor', '#6DB33F');
        expect(TECH_STACK_LOGOS.PHP).toHaveProperty('brandColor', '#777BB4');
        expect(TECH_STACK_LOGOS['AWS Lambda']).toHaveProperty('brandColor', '#ff9900');
    });

    it.each(['AJAX', 'Alpha Vantage API'] as const)('draws %s as a generic symbol in the accent', (technology) => {
        expect(TECH_STACK_LOGOS[technology]).not.toHaveProperty('brandColor');
    });
});
