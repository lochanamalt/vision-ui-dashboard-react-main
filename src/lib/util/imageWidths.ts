/** Screen pixel densities an image is rendered for, so it stays sharp on each. */
const PIXEL_DENSITIES = [1, 1.5, 2] as const;

/** Returns the widths to render an image shown at `displayWidth` CSS pixels, one per supported pixel density. */
export const calculateRenderedWidths = (displayWidth: number): number[] =>
    PIXEL_DENSITIES.map((density) => displayWidth * density);
