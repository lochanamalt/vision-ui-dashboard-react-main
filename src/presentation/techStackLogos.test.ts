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
        expect(TECH_STACK_LOGOS.Choreo).toHaveProperty('brandColor', '#535CEB');
        expect(TECH_STACK_LOGOS['FLIR Mobile SDKs']).toHaveProperty('brandColor', '#000000');
        expect(TECH_STACK_LOGOS.Groovy).toHaveProperty('brandColor', '#4298B8');
        expect(TECH_STACK_LOGOS.Infinispan).toHaveProperty('brandColor', '#599FC6');
        expect(TECH_STACK_LOGOS.JBoss).toHaveProperty('brandColor', '#EE0000');
    });

    // Each has black that would disappear on a dark theme chip, so that theme has a copy with it in white.
    it.each(['Asgardeo', 'Dramatiq'] as const)(
        'draws %s as artwork, with its own copy for the dark theme',
        (technology) => {
            expect(TECH_STACK_LOGOS[technology]).toHaveProperty('artwork');
            expect(TECH_STACK_LOGOS[technology]).toHaveProperty('darkArtwork');
        },
    );

    it.each(['OSGi', 'PyGame', 'SQLCipher'] as const)(
        'draws %s as artwork in its own colours, with no copy for the dark theme',
        (technology) => {
            expect(TECH_STACK_LOGOS[technology]).toHaveProperty('artwork');
            expect(TECH_STACK_LOGOS[technology]).not.toHaveProperty('darkArtwork');
        },
    );
});
