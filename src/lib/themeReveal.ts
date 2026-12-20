/** A point on the screen, in CSS pixels from the viewport's top-left corner. */
export interface ScreenPoint {
    readonly x: number;
    readonly y: number;
}

/** The viewport's size in CSS pixels. */
export interface ViewportSize {
    readonly width: number;
    readonly height: number;
}

/**
 * Returns the radius a circle centered on `origin` must grow to before it covers the whole viewport: the distance to
 * the furthest corner, rounded up so no sliver of the old theme is left at the edge.
 */
export const calculateRevealRadius = (origin: ScreenPoint, viewport: ViewportSize): number => {
    const horizontalReach = Math.max(origin.x, viewport.width - origin.x);
    const verticalReach = Math.max(origin.y, viewport.height - origin.y);
    return Math.ceil(Math.hypot(horizontalReach, verticalReach));
};
