import { readStoredValue } from '../util/storage';

/** A position on screen, in CSS pixels from the viewport's top-left corner. */
export interface Point {
    readonly x: number;
    readonly y: number;
}

/** The size of the viewport the glow moves in, in CSS pixels. */
export interface Viewport {
    readonly width: number;
    readonly height: number;
}

/** How far the glow moves toward the pointer on each animation frame, as a fraction of the distance left. */
export const POINTER_FOLLOW_EASING = 0.08;

/** Closer than this to the pointer on both axes, in CSS pixels, the glow stops on it rather than easing further. */
export const POINTER_FOLLOW_SETTLE_DISTANCE = 0.5;

/** Where the glow is drawn on one animation frame as it eases after the pointer. */
export interface PointerFollowStep {
    /** Where the glow is drawn on this frame. */
    readonly point: Point;
    /** True once the glow has reached the pointer, so no further frame is needed until the pointer moves. */
    readonly isSettled: boolean;
    /** Where the glow is drawn, from −1 at the viewport's left or top edge through 0 at its center to 1 opposite. */
    readonly normalized: Point;
}

/** A viewport with no size, as in some previews, has no edges to measure from, so everything sits at its center. */
const normalize = (position: number, length: number): number => (length > 0 ? (position / length) * 2 - 1 : 0);

/**
 * Returns where the glow sits before the pointer moves on a page: where it last was, or with reduced motion or on a
 * first visit the start `global.css` sets.
 *
 * @param viewport The viewport's size.
 * @param fraction How far across and down, as fractions of the viewport's width and height.
 */
export const findPointerFollowStart = ({ width, height }: Viewport, fraction: Point): Point => ({
    x: width * fraction.x,
    y: height * fraction.y,
});

/**
 * How far the glow's irregular shape turns, in degrees, as it crosses the whole viewport across and down. Different on
 * each axis, so moving either way turns it. `global.css` works out the start's turn with the same numbers.
 */
export const GLOW_TURN_PER_VIEWPORT = { x: 270, y: 180 } as const;

/**
 * Returns how far the glow's shape is turned, in degrees, where it sits. Tied to where the glow is rather than to
 * time, so it turns only while the glow moves and shows the same face at the same spot on every page.
 *
 * @param fraction Where the glow is, as fractions of the way across and down the viewport.
 */
export const findGlowTurn = (fraction: Point): number =>
    fraction.x * GLOW_TURN_PER_VIEWPORT.x + fraction.y * GLOW_TURN_PER_VIEWPORT.y;

const clampToUnit = (value: number): number => Math.min(Math.max(value, 0), 1);

/**
 * The waves the glow drifts along while it has no pointer to follow, each as a share of the viewport's width or
 * height and a period in milliseconds. Two waves on each axis, with periods that never line up, so the path never
 * visibly repeats.
 */
const DRIFT_WAVES = {
    x: [
        { amplitude: 0.25, periodMs: 23_000 },
        { amplitude: 0.08, periodMs: 9_700 },
    ],
    y: [
        { amplitude: 0.15, periodMs: 17_000 },
        { amplitude: 0.05, periodMs: 7_300 },
    ],
} as const;

const sumWaves = (waves: readonly { amplitude: number; periodMs: number }[], elapsedMs: number): number =>
    waves.reduce((sum, { amplitude, periodMs }) => sum + amplitude * Math.sin((2 * Math.PI * elapsedMs) / periodMs), 0);

/**
 * Returns where the glow drifts to while there is no pointer to follow, such as on a first visit before the pointer
 * has moved: a slow, aimless path that starts where the glow rests and stays inside the viewport.
 *
 * @param elapsedMs How long the glow has been drifting.
 * @param origin Where the glow rests, and so where the drift starts.
 * @param viewport The viewport's size.
 */
export const findDriftPoint = (elapsedMs: number, origin: Point, { width, height }: Viewport): Point => ({
    x: Math.min(Math.max(origin.x + width * sumWaves(DRIFT_WAVES.x, elapsedMs), 0), width),
    y: Math.min(Math.max(origin.y + height * sumWaves(DRIFT_WAVES.y, elapsedMs), 0), height),
});

/**
 * Returns a point as fractions of the way across and down the viewport, from 0 to 1, so it can be placed again in a
 * viewport of another size. A point outside the viewport, where the pointer left it, is kept to its edges.
 */
export const toViewportFraction = (point: Point, { width, height }: Viewport): Point => ({
    x: width > 0 ? clampToUnit(point.x / width) : 0.5,
    y: height > 0 ? clampToUnit(point.y / height) : 0.5,
});

const easeToward = (from: number, to: number): number => from + (to - from) * POINTER_FOLLOW_EASING;

const isWithinSettleDistance = (point: Point, target: Point): boolean =>
    Math.abs(target.x - point.x) < POINTER_FOLLOW_SETTLE_DISTANCE &&
    Math.abs(target.y - point.y) < POINTER_FOLLOW_SETTLE_DISTANCE;

/**
 * Returns where the background glow sits on the next animation frame as it eases after the pointer.
 *
 * @param current Where the glow is now.
 * @param target Where the pointer is.
 * @param viewport The viewport's size.
 */
export const followPointer = ({
    current,
    target,
    viewport,
}: {
    current: Point;
    target: Point;
    viewport: Viewport;
}): PointerFollowStep => {
    const eased = { x: easeToward(current.x, target.x), y: easeToward(current.y, target.y) };
    const isSettled = isWithinSettleDistance(eased, target);
    const point = isSettled ? target : eased;
    return {
        point,
        isSettled,
        normalized: { x: normalize(point.x, viewport.width), y: normalize(point.y, viewport.height) },
    };
};

/** The `sessionStorage` key holding where the glow was heading when the last page closed, so the next starts there. */
export const POINTER_STORAGE_KEY = 'pointer-position';

/**
 * Returns a saved position, as fractions across and down the viewport, or null when nothing valid is saved. Storage
 * is anyone's to write, so anything that is not two numbers from 0 to 1 is ignored. Embedded in the inline `<head>`
 * script, so it must not reference anything outside itself.
 */
export const parseSavedPointer = (saved: string | null): Point | null => {
    if (saved === null) {
        return null;
    }
    let parsed: unknown;
    try {
        parsed = JSON.parse(saved);
    } catch {
        return null;
    }
    const isFraction = (value: unknown): value is number =>
        typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1;
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        return null;
    }
    const { x, y } = parsed as Record<string, unknown>;
    return isFraction(x) && isFraction(y) ? { x, y } : null;
};

/** Returns a position, as fractions across and down the viewport, in the form `parseSavedPointer` reads back. */
export const formatSavedPointer = ({ x, y }: Point): string => JSON.stringify({ x, y });

/**
 * Source of the inline `<head>` script that starts the glow where it was heading when the last page in the tab closed,
 * before the first paint, so moving between Sections never throws it back to the start. With reduced motion it stays
 * at the start. It sets the start fractions `global.css` places the glow and the shadows from.
 */
export const INITIAL_POINTER_SCRIPT = `(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }
    const parseSavedPointer = ${parseSavedPointer};
    const readStoredValue = ${readStoredValue};
    const fraction = parseSavedPointer(readStoredValue(() => sessionStorage, ${JSON.stringify(POINTER_STORAGE_KEY)}));
    if (fraction) {
        document.documentElement.style.setProperty('--pointer-start-x', String(fraction.x));
        document.documentElement.style.setProperty('--pointer-start-y', String(fraction.y));
    }
})();`;
