import { describe, expect, it } from 'vitest';
import { orderByStartDate } from '../lib/util/dateRange';
import { roles } from './role';

describe('roles', () => {
    it('come out newest start date first: WSU, then CodeGen twice, then the two internships', () => {
        expect(orderByStartDate(roles).map(({ id }) => id)).toEqual([
            'wsu',
            'codegen-senior',
            'codegen',
            'effective-solutions-intern',
            'ijse-intern',
        ]);
    });

    it('each have their own anchor', () => {
        const ids = roles.map(({ id }) => id);

        expect(new Set(ids).size).toBe(ids.length);
    });
});
