import { describe, expect, it } from 'vitest';
import {
    buildFilterHref,
    describeMatchCount,
    FILTER_ATTRIBUTE,
    findUsedValues,
    formatChipAttributes,
    formatItemAttributes,
    formatToggleAttributes,
    isAnythingSelected,
    isValueSelected,
    matchesFilter,
    parseFilterSelection,
    isSameFilterValue,
    pickItemValues,
    readFilterValueRef,
    readItemValues,
    toggleFilterValue,
    type FilterRow,
    type FilterValue,
} from './filter';

type Colour = 'red' | 'green' | 'blue';

const COLOURS: readonly FilterValue<Colour>[] = [
    { id: 'red', label: 'Red' },
    { id: 'green', label: 'Green' },
    { id: 'blue', label: 'Blue' },
];
const COLOUR_IDS: readonly Colour[] = ['red', 'green', 'blue'];

const SHAPE_IDS = ['circle', 'square'] as const;
const ROWS: readonly FilterRow[] = [
    { parameter: 'shape', valueIds: SHAPE_IDS },
    { parameter: 'colour', valueIds: COLOUR_IDS },
];

describe('parseFilterSelection', () => {
    it('reads each row from its own parameter, in the fixed list order so one selection has one URL', () => {
        const query = new URLSearchParams('colour=blue,red&shape=square');
        expect(parseFilterSelection(query, ROWS)).toEqual([
            { parameter: 'shape', selected: ['square'] },
            { parameter: 'colour', selected: ['red', 'blue'] },
        ]);
    });

    it('ignores unknown and duplicate ids, and unknown parameters', () => {
        const query = new URLSearchParams('shape=circle,hexagon,circle&colour=red,,red&size=large');
        expect(parseFilterSelection(query, ROWS)).toEqual([
            { parameter: 'shape', selected: ['circle'] },
            { parameter: 'colour', selected: ['red'] },
        ]);
    });

    it('selects nothing in a row whose parameter is missing', () => {
        expect(parseFilterSelection(new URLSearchParams('colour=green'), ROWS)).toEqual([
            { parameter: 'shape', selected: [] },
            { parameter: 'colour', selected: ['green'] },
        ]);
    });
});

describe('buildFilterHref', () => {
    it('writes each row with a selection to its own parameter, readably and alongside other parameters', () => {
        const url = new URL('https://example.com/projects?ref=cv&colour=red#top');
        const selection = [
            { parameter: 'shape', selected: ['circle', 'square'] },
            { parameter: 'colour', selected: ['green'] },
        ];
        expect(buildFilterHref(url, selection)).toBe('/projects?ref=cv&shape=circle,square&colour=green#top');
    });

    it('drops the parameter of a row with nothing selected', () => {
        const url = new URL('https://example.com/projects?shape=circle&colour=red');
        const selection = [
            { parameter: 'shape', selected: [] },
            { parameter: 'colour', selected: ['red'] },
        ];
        expect(buildFilterHref(url, selection)).toBe('/projects?colour=red');
    });

    it('round-trips a selection in both rows through the URL', () => {
        const selection = [
            { parameter: 'shape', selected: ['square'] },
            { parameter: 'colour', selected: ['red', 'blue'] },
        ];
        const href = buildFilterHref(new URL('https://example.com/projects'), selection);
        expect(parseFilterSelection(new URL(href, 'https://example.com').searchParams, ROWS)).toEqual(selection);
    });
});

describe('isAnythingSelected', () => {
    it('tells whether any row has a selection', () => {
        expect(
            isAnythingSelected([
                { parameter: 'shape', selected: [] },
                { parameter: 'colour', selected: ['red'] },
            ]),
        ).toBe(true);
        expect(
            isAnythingSelected([
                { parameter: 'shape', selected: [] },
                { parameter: 'colour', selected: [] },
            ]),
        ).toBe(false);
    });
});

describe('isValueSelected', () => {
    const selection = [
        { parameter: 'shape', selected: ['circle'] },
        { parameter: 'colour', selected: ['red'] },
    ];

    it('tells whether a value is selected in its own row, so its chip and toggles show as pressed', () => {
        expect(isValueSelected(selection, { parameter: 'colour', valueId: 'red' })).toBe(true);
        expect(isValueSelected(selection, { parameter: 'colour', valueId: 'blue' })).toBe(false);
        expect(isValueSelected(selection, { parameter: 'shape', valueId: 'red' })).toBe(false);
    });
});

describe('matchesFilter', () => {
    const redSquare = { shape: ['square'], colour: ['red'] };
    const select = (shapes: readonly string[], colours: readonly string[]) => [
        { parameter: 'shape', selected: shapes },
        { parameter: 'colour', selected: colours },
    ];

    it('matches an item with any selected value in a row', () => {
        expect(matchesFilter(redSquare, select([], ['blue', 'red']))).toBe(true);
    });

    it('rejects an item with none of the values selected in a row', () => {
        expect(matchesFilter(redSquare, select([], ['blue', 'green']))).toBe(false);
    });

    it('matches only an item that matches every row with a selection', () => {
        expect(matchesFilter(redSquare, select(['square'], ['red']))).toBe(true);
        expect(matchesFilter(redSquare, select(['circle'], ['red']))).toBe(false);
        expect(matchesFilter(redSquare, select(['square'], ['blue']))).toBe(false);
    });

    it('matches every item while nothing is selected', () => {
        expect(matchesFilter(redSquare, select([], []))).toBe(true);
        expect(matchesFilter({}, select([], []))).toBe(true);
    });

    it('rejects an item with no values in a row that has a selection', () => {
        expect(matchesFilter({ colour: ['red'] }, select(['square'], []))).toBe(false);
    });
});

describe('toggleFilterValue', () => {
    const selection = [
        { parameter: 'shape', selected: ['circle'] },
        { parameter: 'colour', selected: ['blue'] },
    ];

    it('turns an unselected value on, keeping the fixed list order whatever the order of clicks', () => {
        expect(toggleFilterValue(ROWS, selection, { parameter: 'colour', valueId: 'red' })).toEqual([
            { parameter: 'shape', selected: ['circle'] },
            { parameter: 'colour', selected: ['red', 'blue'] },
        ]);
    });

    it('turns a selected value off, leaving the other row alone', () => {
        expect(toggleFilterValue(ROWS, selection, { parameter: 'shape', valueId: 'circle' })).toEqual([
            { parameter: 'shape', selected: [] },
            { parameter: 'colour', selected: ['blue'] },
        ]);
    });

    it('ignores an unknown value or row', () => {
        expect(toggleFilterValue(ROWS, selection, { parameter: 'colour', valueId: 'purple' })).toEqual(selection);
        expect(toggleFilterValue(ROWS, selection, { parameter: 'size', valueId: 'circle' })).toEqual(selection);
    });
});

describe('describeMatchCount', () => {
    it('says how many items are shown out of the total', () => {
        expect(describeMatchCount(3, 8, 'publications')).toBe('3 of 8 publications');
    });
});

describe('findUsedValues', () => {
    it('lists only the values some item has in a row, in the fixed list order', () => {
        expect(findUsedValues(COLOURS, [['blue'], [], ['blue', 'red']])).toEqual([
            { id: 'red', label: 'Red' },
            { id: 'blue', label: 'Blue' },
        ]);
    });

    it('lists nothing when no item has a value in the row', () => {
        expect(findUsedValues(COLOURS, [[], []])).toEqual([]);
    });
});

describe('pickItemValues', () => {
    it("gives an item's values their labels, in the fixed list order", () => {
        expect(pickItemValues(COLOURS, ['blue', 'red'])).toEqual([
            { id: 'red', label: 'Red' },
            { id: 'blue', label: 'Blue' },
        ]);
    });
});

describe('formatItemAttributes and readItemValues', () => {
    it("round-trip an item's values in every row through its data attributes", () => {
        const attributes = formatItemAttributes({ shape: ['square'], colour: ['red', 'blue'] });
        const readAttribute = (name: string): string | null => attributes[name] ?? null;
        expect(readItemValues(readAttribute, ROWS)).toEqual({ shape: ['square'], colour: ['red', 'blue'] });
    });

    it('read an item with no values in a row, or no attribute for it, as having none', () => {
        const attributes = formatItemAttributes({ colour: [] });
        const readAttribute = (name: string): string | null => attributes[name] ?? null;
        expect(readItemValues(readAttribute, ROWS)).toEqual({ shape: [], colour: [] });
    });

    it('mark the item as one the filter shows or hides', () => {
        expect(formatItemAttributes({ colour: [] })).toHaveProperty(FILTER_ATTRIBUTE.item);
    });
});

describe('isSameFilterValue', () => {
    it('tells whether two chips or toggles stand for the same value of the same row', () => {
        const red = { parameter: 'colour', valueId: 'red' };
        expect(isSameFilterValue(red, { parameter: 'colour', valueId: 'red' })).toBe(true);
        expect(isSameFilterValue(red, { parameter: 'colour', valueId: 'blue' })).toBe(false);
        expect(isSameFilterValue(red, { parameter: 'shape', valueId: 'red' })).toBe(false);
    });
});

describe('formatChipAttributes, formatToggleAttributes and readFilterValueRef', () => {
    const red = { parameter: 'colour', valueId: 'red' };
    const readFrom =
        (attributes: Record<string, string>) =>
        (name: string): string | null =>
            attributes[name] ?? null;

    it('round-trip the value a chip stands for, marking it as a chip', () => {
        const attributes = formatChipAttributes(red);
        expect(attributes).toHaveProperty(FILTER_ATTRIBUTE.chip);
        expect(readFilterValueRef(readFrom(attributes))).toEqual(red);
    });

    it("round-trip the value an item's toggle stands for, marking it as a toggle", () => {
        const attributes = formatToggleAttributes(red);
        expect(attributes).toHaveProperty(FILTER_ATTRIBUTE.toggle);
        expect(readFilterValueRef(readFrom(attributes))).toEqual(red);
    });

    it('fail clearly for an element that does not say which value it stands for', () => {
        expect(() => readFilterValueRef(readFrom({}))).toThrow(/data-filter-parameter/);
    });
});
