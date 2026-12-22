import { describe, expect, it } from 'vitest';
import { calculateCenteringScrollLeft, formatCategoryPosition, pickSelectedCategoryId } from './skillCategoryRail';

const CATEGORY_IDS = ['skills-languages', 'skills-backend', 'skills-cloud-devops'] as const;

describe('pickSelectedCategoryId', () => {
    it.each(CATEGORY_IDS)('selects the category the hash #%s names', (categoryId) => {
        expect(pickSelectedCategoryId(`#${categoryId}`, CATEGORY_IDS)).toBe(categoryId);
    });

    it('selects the category a percent-encoded hash names', () => {
        expect(pickSelectedCategoryId('#skills-cloud%2Ddevops', CATEGORY_IDS)).toBe('skills-cloud-devops');
    });

    it.each([
        ['an empty hash', ''],
        ['a bare #', '#'],
        ['an unknown category', '#skills-cooking'],
        ['an anchor without its # ', 'skills-backend'],
        ['a malformed escape', '#100%'],
    ])('selects the first category for %s', (_case, hash) => {
        expect(pickSelectedCategoryId(hash, CATEGORY_IDS)).toBe('skills-languages');
    });

    it('fails when there is no category to select', () => {
        expect(() => pickSelectedCategoryId('#skills-languages', [])).toThrow('at least one category');
    });
});

describe('formatCategoryPosition', () => {
    it.each([
        [0, '01'],
        [6, '07'],
        [8, '09'],
        [11, '12'],
    ])('numbers the category at index %i as %s', (index, position) => {
        expect(formatCategoryPosition(index)).toBe(position);
    });
});

describe('calculateCenteringScrollLeft', () => {
    // A 300px strip whose items run 1000px in all.
    const STRIP = { stripWidth: 300, contentWidth: 1000 };

    it('scrolls an item to the middle of the strip', () => {
        expect(calculateCenteringScrollLeft({ ...STRIP, itemStart: 400, itemWidth: 100 })).toBe(300);
    });

    it('stays at the start for an item too near the start to center', () => {
        expect(calculateCenteringScrollLeft({ ...STRIP, itemStart: 20, itemWidth: 100 })).toBe(0);
    });

    it('stops at the end for an item too near the end to center', () => {
        expect(calculateCenteringScrollLeft({ ...STRIP, itemStart: 900, itemWidth: 100 })).toBe(700);
    });

    it('stays put in a strip wide enough to show every item', () => {
        expect(
            calculateCenteringScrollLeft({ stripWidth: 1000, contentWidth: 1000, itemStart: 600, itemWidth: 100 }),
        ).toBe(0);
    });
});
