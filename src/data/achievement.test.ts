import { describe, expect, it } from 'vitest';
import { achievements } from './achievement';

describe('achievements', () => {
    it('each have their own anchor', () => {
        const ids = achievements.map(({ id }) => id);

        expect(new Set(ids).size).toBe(ids.length);
    });

    it('are listed newest first', () => {
        const years = achievements.map(({ year }) => year);

        expect(years).toEqual([...years].sort((first, second) => second - first));
    });
});
