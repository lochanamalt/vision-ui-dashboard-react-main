import { describe, expect, it } from 'vitest';
import { formatDateRange, orderByStartDate, PRESENT, type DateRange } from './dateRange';

const datedAs = (name: string, dates: DateRange) => ({ name, dates });

describe('formatDateRange', () => {
    it('writes a closed range of months as the Resume does', () => {
        expect(formatDateRange({ start: { year: 2024, month: 5 }, end: { year: 2026, month: 8 } })).toBe(
            'May 2024 – Aug 2026',
        );
    });

    it('ends an open-ended range with "Present"', () => {
        expect(formatDateRange({ start: { year: 2024, month: 5 }, end: PRESENT })).toBe('May 2024 – Present');
    });

    it('writes only the year when the source material gives no month', () => {
        expect(formatDateRange({ start: { year: 2020 }, end: PRESENT })).toBe('2020 – Present');
    });

    it.each([0, 13, 5.5])('rejects month %s, which is not a month from 1 to 12', (month) => {
        expect(() => formatDateRange({ start: { year: 2024, month }, end: PRESENT })).toThrow(RangeError);
    });
});

describe('orderByStartDate', () => {
    it('puts the newest start first, whatever the end dates', () => {
        const older = datedAs('older', { start: { year: 2021, month: 6 }, end: PRESENT });
        const newer = datedAs('newer', { start: { year: 2022, month: 5 }, end: { year: 2024, month: 1 } });

        expect(orderByStartDate([older, newer]).map(({ name }) => name)).toEqual(['newer', 'older']);
    });

    it('breaks a tie on the year by month, counting a year-only start as the start of that year', () => {
        const yearOnly = datedAs('year only', { start: { year: 2020 }, end: PRESENT });
        const march = datedAs('March', { start: { year: 2020, month: 3 }, end: PRESENT });
        const september = datedAs('September', { start: { year: 2020, month: 9 }, end: PRESENT });

        expect(orderByStartDate([yearOnly, march, september]).map(({ name }) => name)).toEqual([
            'September',
            'March',
            'year only',
        ]);
    });

    it('rejects a start month that is not a month from 1 to 12', () => {
        const misdated = datedAs('misdated', { start: { year: 2020, month: 13 }, end: PRESENT });
        const dated = datedAs('dated', { start: { year: 2020, month: 3 }, end: PRESENT });

        expect(() => orderByStartDate([misdated, dated])).toThrow(RangeError);
    });
});
