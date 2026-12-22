// Pure logic behind the Skills Section's category rail; the page script only wires it to the DOM and the URL.

/** Decodes a URL hash's anchor id, or returns null when it holds a malformed escape such as `%`. */
const decodeAnchorId = (hash: string): string | null => {
    try {
        return decodeURIComponent(hash.slice(1));
    } catch {
        return null;
    }
};

/**
 * Picks the category the rail selects from the URL's hash: the one whose anchor id the hash names, as a site search
 * result links to, otherwise the first, so a missing, unknown or malformed hash never leaves the panel empty.
 *
 * @param hash The URL's hash, with its leading `#`, or empty.
 * @param categoryIds Every category's anchor id, in the rail's order.
 */
export const pickSelectedCategoryId = (hash: string, categoryIds: readonly string[]): string => {
    const [firstCategoryId] = categoryIds;
    if (firstCategoryId === undefined) {
        throw new RangeError('The category rail needs at least one category to select.');
    }
    if (!hash.startsWith('#')) {
        return firstCategoryId;
    }
    const anchorId = decodeAnchorId(hash);
    return categoryIds.find((categoryId) => categoryId === anchorId) ?? firstCategoryId;
};

/** Numbers a category by its zero-based index in the CV's order, as two digits counting from one, such as "07". */
export const formatCategoryPosition = (index: number): string => String(index + 1).padStart(2, '0');

/** Where an item sits in a strip that scrolls sideways, in pixels along the strip's content. */
export interface StripItemLayout {
    /** How far the item starts from the start of the strip's content, scrolled or not. */
    readonly itemStart: number;
    readonly itemWidth: number;
    /** How much of the strip shows at once. */
    readonly stripWidth: number;
    /** How wide the strip's content is in all. */
    readonly contentWidth: number;
}

/**
 * Returns how far to scroll a strip so the item sits in its middle, or as near as the strip can scroll: an item near
 * either end stops there instead. A strip that shows everything stays at the start.
 */
export const calculateCenteringScrollLeft = ({
    itemStart,
    itemWidth,
    stripWidth,
    contentWidth,
}: StripItemLayout): number => {
    const centeredScrollLeft = itemStart + itemWidth / 2 - stripWidth / 2;
    const maxScrollLeft = Math.max(0, contentWidth - stripWidth);
    return Math.min(Math.max(centeredScrollLeft, 0), maxScrollLeft);
};
