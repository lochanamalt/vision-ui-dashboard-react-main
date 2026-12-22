import { describe, expect, it } from 'vitest';
import { TECHNOLOGY_ICONS, type TechnologyWithIcon } from './technologyIcons';

/** Technologies with no published logo, or only a wordmark unreadable at chip size. */
const GENERIC_SYMBOL_TECHNOLOGIES: readonly TechnologyWithIcon[] = ['AJAX', 'Alpha Vantage API'];

describe('TECHNOLOGY_ICONS', () => {
    // The site draws its generic symbols as lines, while the logos it carries are mostly filled shapes, so a filled
    // icon here would be a product's logo slipped in.
    it.each(GENERIC_SYMBOL_TECHNOLOGIES)('draws %s as a generic line symbol, not a logo', (technology) => {
        expect(TECHNOLOGY_ICONS[technology].isStroked).toBe(true);
    });
});
