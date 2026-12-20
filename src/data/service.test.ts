import { describe, expect, it } from 'vitest';
import { serviceActivities } from './service';

describe('serviceActivities', () => {
    it('are listed newest first by the latest year each ran in', () => {
        const years = serviceActivities.map(({ latestYear }) => latestYear);

        expect(years).toEqual([...years].sort((first, second) => second - first));
    });

    it('include all twelve on the CV', () => {
        expect(serviceActivities).toHaveLength(12);
    });
});
