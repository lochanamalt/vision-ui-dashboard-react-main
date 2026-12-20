import { describe, expect, it } from 'vitest';
import { orderByStartDate } from '../lib/dateRange';
import { qualifications } from './education';

describe('qualifications', () => {
    it('come out newest start date first: the WSU M.S., the Kelaniya B.Sc., then the Ananda College A/L', () => {
        expect(orderByStartDate(qualifications).map(({ id }) => id)).toEqual(['wsu-msc', 'kelaniya-bsc', 'ananda-al']);
    });

    it('each have their own anchor', () => {
        const ids = qualifications.map(({ id }) => id);

        expect(new Set(ids).size).toBe(ids.length);
    });
});
