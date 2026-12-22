import { describe, expect, it } from 'vitest';
import { orderByStartDate } from '../lib/util/dateRange';
import { qualifications } from './education';

describe('qualifications', () => {
    it('come out newest start date first: the Ph.D., the postgraduate diploma, the B.Sc., then the diploma', () => {
        expect(orderByStartDate(qualifications).map(({ id }) => id)).toEqual([
            'wsu-phd',
            'moratuwa-pgdip',
            'ruhuna-bsc',
            'idm-diploma',
        ]);
    });

    it('each have their own anchor', () => {
        const ids = qualifications.map(({ id }) => id);

        expect(new Set(ids).size).toBe(ids.length);
    });
});
