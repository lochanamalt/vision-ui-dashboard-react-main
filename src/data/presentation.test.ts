import { describe, expect, it } from 'vitest';
import { identity } from './profile';
import { presentations } from './presentation';

describe('presentations', () => {
    it('are listed newest first', () => {
        const years = presentations.map(({ year }) => year);

        expect(years).toEqual([...years].sort((first, second) => second - first));
    });

    it.each(presentations)('name the owner among the authors of "$title"', ({ authors }) => {
        expect(authors.some((author) => identity.citationNames.includes(author))).toBe(true);
    });
});
