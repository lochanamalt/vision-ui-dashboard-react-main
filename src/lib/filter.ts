// Pure logic behind a Section's filter, shared by every Section that has one. A filter has one or more rows, such as
// Projects' Project type and Project tag rows, and each Section passes its own; the page script only wires it to the
// DOM and the URL.

/** One entry in a row's fixed list: the id used in URLs and data, and the label shown to visitors. */
export interface FilterValue<Id extends string> {
    readonly id: Id;
    readonly label: string;
}

/** How a Section defines one row of its filter. */
export interface FilterRowDefinition<Parameter extends string = string> {
    /** The query parameter holding the row's selection, for example "tags". */
    readonly parameter: Parameter;
    /** Names the row: shown beside its chips when there are several rows, or read out only when there is one. */
    readonly label: string;
    /** The row's fixed list; only the values some item has are offered. */
    readonly values: readonly FilterValue<string>[];
}

/** One row of a filter: the query parameter holding its selection, and the ids it offers in their fixed order. */
export interface FilterRow {
    readonly parameter: string;
    readonly valueIds: readonly string[];
}

/** One value of one row: what a chip or an item's toggle stands for. */
export interface FilterValueRef {
    readonly parameter: string;
    readonly valueId: string;
}

/** The ids selected in one row. A row with nothing selected does not filter. */
export interface RowSelection {
    readonly parameter: string;
    readonly selected: readonly string[];
}

/** The selection in every row of a filter, in the rows' order. */
export type FilterSelection = readonly RowSelection[];

/** An item's values in each row, keyed by the row's parameter. */
export type ItemValues<Parameter extends string = string> = Readonly<Record<Parameter, readonly string[]>>;

const VALUE_ID_SEPARATOR = ',';

const ITEM_VALUE_SEPARATOR = ' ';

/** Keeps the known ids in `requestedIds`, in the fixed order, so one selection always has one URL. */
const keepKnownIds = (requestedIds: readonly string[], knownIds: readonly string[]): string[] =>
    knownIds.filter((id) => requestedIds.includes(id));

/** Reads each row's selection from its own query parameter, ignoring unknown and duplicate ids. */
export const parseFilterSelection = (query: URLSearchParams, rows: readonly FilterRow[]): FilterSelection =>
    rows.map(({ parameter, valueIds }) => ({
        parameter,
        selected: keepKnownIds((query.get(parameter) ?? '').split(VALUE_ID_SEPARATOR), valueIds),
    }));

/**
 * Turns one value on or off, from its chip or from an item's toggle. Each row stays in its fixed order, so the URL does
 * not depend on the order of clicks. An unknown row or value leaves the selection as it was.
 */
export const toggleFilterValue = (
    rows: readonly FilterRow[],
    selection: FilterSelection,
    { parameter, valueId }: FilterValueRef,
): FilterSelection =>
    rows.map((row) => {
        const selected = selection.find((rowSelection) => rowSelection.parameter === row.parameter)?.selected ?? [];
        if (row.parameter !== parameter) {
            return { parameter: row.parameter, selected };
        }
        const isTurningOn = !selected.includes(valueId);
        return {
            parameter: row.parameter,
            selected: row.valueIds.filter((id) => (id === valueId ? isTurningOn : selected.includes(id))),
        };
    });

/** Tells whether a value is selected in its row, which is when its chip and any item toggles for it are pressed. */
export const isValueSelected = (selection: FilterSelection, { parameter, valueId }: FilterValueRef): boolean =>
    selection.some((row) => row.parameter === parameter && row.selected.includes(valueId));

/** Tells whether two chips or toggles stand for the same value of the same row. */
export const isSameFilterValue = (first: FilterValueRef, second: FilterValueRef): boolean =>
    first.parameter === second.parameter && first.valueId === second.valueId;

/** Tells whether any row has a selection, which is when there is something to clear. */
export const isAnythingSelected = (selection: FilterSelection): boolean =>
    selection.some(({ selected }) => selected.length > 0);

/**
 * Returns the page's href with each row's selection in its own query parameter, keeping other parameters and the hash.
 * Ids are URL-safe slugs, so each list is written unencoded (`tags=mobile,ai-ml`) to stay readable when shared.
 */
export const buildFilterHref = (url: URL, selection: FilterSelection): string => {
    const otherParameters = new URLSearchParams(url.search);
    selection.forEach(({ parameter }) => otherParameters.delete(parameter));
    const queryParts = [
        otherParameters.toString(),
        ...selection
            .filter(({ selected }) => selected.length > 0)
            .map(({ parameter, selected }) => `${parameter}=${selected.join(VALUE_ID_SEPARATOR)}`),
    ];
    const query = queryParts.filter(Boolean).join('&');
    return `${url.pathname}${query ? `?${query}` : ''}${url.hash}`;
};

/**
 * Tells whether an item is shown: it has any selected value in each row that has a selection, so rows combine with
 * AND. A row with nothing selected does not filter.
 */
export const matchesFilter = (itemValues: ItemValues, selection: FilterSelection): boolean =>
    selection.every(
        ({ parameter, selected }) =>
            selected.length === 0 || (itemValues[parameter] ?? []).some((id) => selected.includes(id)),
    );

/** The live count shown beside the filter, for example "3 of 8 publications". */
export const describeMatchCount = (shownCount: number, totalCount: number, pluralNoun: string): string =>
    `${shownCount} of ${totalCount} ${pluralNoun}`;

/** An item's own values from a row's fixed list, in that list's order, for showing them on the item. */
export const pickItemValues = <Id extends string>(
    values: readonly FilterValue<Id>[],
    itemIds: readonly Id[],
): FilterValue<Id>[] => values.filter(({ id }) => itemIds.includes(id));

/**
 * The values at least one item has in a row, in the fixed list's order, so the filter never offers a chip that shows
 * nothing. `itemValues` holds each item's values in that row.
 */
export const findUsedValues = <Id extends string>(
    values: readonly FilterValue<Id>[],
    itemValues: readonly (readonly Id[])[],
): FilterValue<Id>[] => pickItemValues(values, itemValues.flat());

/**
 * The data attributes the filter's markup and script share: on the filter itself, on its rows and parts, and on the
 * items and item toggles it reaches inside the list.
 */
export const FILTER_ATTRIBUTE = {
    /** Marks the filter, holding the id of the list it filters. */
    listId: 'data-filter-list-id',
    /** What the items are called in the count, for example "publications". */
    pluralNoun: 'data-filter-plural-noun',
    /** Marks a row, holding its query parameter. */
    row: 'data-filter-row',
    count: 'data-filter-count',
    clear: 'data-filter-clear',
    /** Marks an item the filter shows or hides. */
    item: 'data-filter-item',
    chip: 'data-filter-chip',
    /** Marks an item's own label for one of its values, which the script turns into a toggle for that value's chip. */
    toggle: 'data-filter-toggle',
    /** On a chip or toggle: the row and value it stands for. */
    parameter: 'data-filter-parameter',
    value: 'data-filter-value',
} as const;

/** The data attribute holding an item's values in one row, such as `data-filter-values-tags`. */
const formatValuesAttributeName = (parameter: string): string => `data-filter-values-${parameter}`;

const formatValueRefAttributes = ({ parameter, valueId }: FilterValueRef): Record<string, string> => ({
    [FILTER_ATTRIBUTE.parameter]: parameter,
    [FILTER_ATTRIBUTE.value]: valueId,
});

/** The data attributes on a chip: the chip marker and the value it stands for. */
export const formatChipAttributes = (valueRef: FilterValueRef): Record<string, string> => ({
    [FILTER_ATTRIBUTE.chip]: '',
    ...formatValueRefAttributes(valueRef),
});

/**
 * The data attributes on an item's label for one of its values, such as a Project's type badge, so the script turns it
 * into a toggle for that value's chip.
 */
export const formatToggleAttributes = (valueRef: FilterValueRef): Record<string, string> => ({
    [FILTER_ATTRIBUTE.toggle]: '',
    ...formatValueRefAttributes(valueRef),
});

const requireAttribute = (readAttribute: (name: string) => string | null, name: string): string => {
    const value = readAttribute(name);
    if (!value) {
        throw new Error(`Filter chip or toggle is missing its ${name} attribute.`);
    }
    return value;
};

/** Reads the value a chip or toggle stands for back from its data attributes, through `readAttribute`. */
export const readFilterValueRef = (readAttribute: (name: string) => string | null): FilterValueRef => ({
    parameter: requireAttribute(readAttribute, FILTER_ATTRIBUTE.parameter),
    valueId: requireAttribute(readAttribute, FILTER_ATTRIBUTE.value),
});

/**
 * The data attributes an item carries so the filter can show or hide it: the item marker, and its values in each row
 * (`data-filter-tags="mobile ai-ml"`).
 */
export const formatItemAttributes = (itemValues: ItemValues): Record<string, string> => ({
    [FILTER_ATTRIBUTE.item]: '',
    ...Object.fromEntries(
        Object.entries(itemValues).map(([parameter, ids]) => [
            formatValuesAttributeName(parameter),
            ids.join(ITEM_VALUE_SEPARATOR),
        ]),
    ),
});

/** Reads an item's values in each row back from its data attributes, through `readAttribute`. */
export const readItemValues = (
    readAttribute: (name: string) => string | null,
    rows: readonly FilterRow[],
): ItemValues =>
    Object.fromEntries(
        rows.map(({ parameter }) => [
            parameter,
            (readAttribute(formatValuesAttributeName(parameter)) ?? '').split(ITEM_VALUE_SEPARATOR).filter(Boolean),
        ]),
    );
