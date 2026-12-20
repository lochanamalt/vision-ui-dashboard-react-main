/** A point in time as precisely as the source material gives it: a month (1–12) of a year, or only the year. */
export interface MonthOrYear {
    readonly year: number;
    readonly month?: number;
}

/** Ends a date range that runs to the present. */
export const PRESENT = 'present';

/** A span of time, open-ended when it runs to the present. */
export interface DateRange {
    readonly start: MonthOrYear;
    readonly end: MonthOrYear | typeof PRESENT;
}

/** Short English month names, as the Resume writes them; index 0 is January. */
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
const MONTHS_PER_YEAR = MONTH_NAMES.length;
const JANUARY = 1;
const PRESENT_LABEL = 'Present';

/** Writes a date range as the Resume does, for example "May 2024 – Aug 2026" or "2020 – Present". */
export const formatDateRange = ({ start, end }: DateRange): string =>
    `${formatMonthOrYear(start)} – ${end === PRESENT ? PRESENT_LABEL : formatMonthOrYear(end)}`;

const formatMonthOrYear = ({ year, month }: MonthOrYear): string =>
    month === undefined ? String(year) : `${MONTH_NAMES[validateMonth(month) - 1]} ${year}`;

/**
 * Orders dated items newest start date first, leaving the given list as it is. A year-only start counts as January of
 * that year, the earliest it could have been.
 */
export const orderByStartDate = <Item extends { readonly dates: DateRange }>(items: readonly Item[]): Item[] =>
    [...items].sort((first, second) => countMonths(second.dates.start) - countMonths(first.dates.start));

const countMonths = ({ year, month = JANUARY }: MonthOrYear): number => year * MONTHS_PER_YEAR + validateMonth(month);

/** Returns the month when it is a whole number from 1 to 12, so a typo in the content fails the build. */
const validateMonth = (month: number): number => {
    if (!Number.isInteger(month) || month < JANUARY || month > MONTHS_PER_YEAR) {
        throw new RangeError(`Month must be a whole number from ${JANUARY} to ${MONTHS_PER_YEAR}, but got ${month}.`);
    }
    return month;
};
