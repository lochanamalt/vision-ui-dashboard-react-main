import {
    findDriftPoint,
    findGlowTurn,
    findPointerFollowStart,
    followPointer,
    formatSavedPointer,
    parseSavedPointer,
    POINTER_STORAGE_KEY,
    toViewportFraction,
    type Point,
} from './pointerFollow';
import { readStoredValue, storeValue } from '../util/storage';
import { REDUCED_MOTION_QUERY } from '../util/constants';

/*
 * Eases the background glow after the pointer and writes where it is to the elements marked `data-follows-pointer`:
 * the position in pixels and how far its shape is turned there to `glow` surfaces, and the position from −1 to 1 to
 * `shadow` cards (see the shell in `global.css`). The frame loop runs only while the glow is catching up, and never
 * with reduced motion, where everything stays at the start `global.css` sets. Where the pointer led the glow is saved
 * as the page closes, so the next page in the tab starts it there (see INITIAL_POINTER_SCRIPT). With nothing saved, as
 * on a first visit, the glow drifts aimlessly until the pointer first moves, where a mouse or trackpad can move it; a
 * touch screen sends no pointer moves to end the drift, so there the glow stays still.
 */

const GLOW_SELECTOR = '[data-follows-pointer~="glow"]';
const SHADOW_SELECTOR = '[data-follows-pointer~="shadow"]';
const GLOW_PROPERTIES = ['--pointer-x', '--pointer-y', '--glow-turn'] as const;
const SHADOW_PROPERTIES = ['--pointer-normalized-x', '--pointer-normalized-y'] as const;
/** The start the inline `<head>` script carries over from the last page, set on the root. */
const START_PROPERTIES = ['--pointer-start-x', '--pointer-start-y'] as const;

const reducedMotion = matchMedia(REDUCED_MOTION_QUERY);
const hasHoveringPointer = matchMedia('(hover: hover)');

const readViewport = () => ({ width: window.innerWidth, height: window.innerHeight });

/** Where the glow starts, from the fractions the page's CSS places it at, so the two never disagree. */
const findStart = (): Point => {
    const rootStyle = getComputedStyle(document.documentElement);
    const [x, y] = START_PROPERTIES.map((property) => Number.parseFloat(rootStyle.getPropertyValue(property)));
    return findPointerFollowStart(readViewport(), { x, y });
};

let current: Point = findStart();
let target: Point = current;
/** The animation frame the next step is drawn on, or 0 while the glow is at rest. */
let pendingFrameId = 0;
/** Looked up again each time the glow starts moving, as the content card's script marks its pinned header later. */
let glowSurfaces: HTMLElement[] = [];
let shadowCards: HTMLElement[] = [];
/** True once the pointer has moved on this page, so where the glow heads is worth carrying to the next one. */
let hasSeenPointer = false;
/** While the glow drifts, where it started and when, in animation-frame time; null once it follows the pointer. */
let drift: { origin: Point; startTime: number | null } | null = null;

const findMarked = (selector: string): HTMLElement[] => [...document.querySelectorAll<HTMLElement>(selector)];

const writeProperties = (elements: readonly HTMLElement[], properties: readonly string[], values: string[]): void =>
    elements.forEach((element) =>
        properties.forEach((property, index) => element.style.setProperty(property, values[index])),
    );

const draw = (time: DOMHighResTimeStamp): void => {
    const viewport = readViewport();
    if (drift) {
        drift.startTime ??= time;
        target = findDriftPoint(time - drift.startTime, drift.origin, viewport);
    }
    const { point, isSettled, normalized } = followPointer({ current, target, viewport });
    current = point;
    const turn = findGlowTurn(toViewportFraction(point, viewport));
    writeProperties(glowSurfaces, GLOW_PROPERTIES, [`${point.x}px`, `${point.y}px`, `${turn.toFixed(2)}deg`]);
    writeProperties(shadowCards, SHADOW_PROPERTIES, [normalized.x.toFixed(3), normalized.y.toFixed(3)]);
    // A drifting glow never settles: it keeps going until the pointer takes over.
    pendingFrameId = isSettled && !drift ? 0 : requestAnimationFrame(draw);
};

const startDrawing = (): void => {
    if (!pendingFrameId) {
        glowSurfaces = findMarked(GLOW_SELECTOR);
        shadowCards = findMarked(SHADOW_SELECTOR);
        pendingFrameId = requestAnimationFrame(draw);
    }
};

const followTo = ({ clientX, clientY }: PointerEvent): void => {
    if (reducedMotion.matches) {
        return;
    }
    drift = null;
    hasSeenPointer = true;
    target = { x: clientX, y: clientY };
    startDrawing();
};

/** True when nothing carried over from the last page says where the glow should be. */
const hasNothingSaved = (): boolean =>
    parseSavedPointer(readStoredValue(() => sessionStorage, POINTER_STORAGE_KEY)) === null;

const startDrifting = (): void => {
    if (reducedMotion.matches || !hasHoveringPointer.matches || !hasNothingSaved()) {
        return;
    }
    drift = { origin: current, startTime: null };
    startDrawing();
};

/** Turning reduced motion on mid-visit puts the glow and the shadows straight back at the start. */
const returnToStart = (): void => {
    if (!reducedMotion.matches) {
        return;
    }
    cancelAnimationFrame(pendingFrameId);
    pendingFrameId = 0;
    drift = null;
    for (const element of findMarked('[data-follows-pointer]')) {
        [...GLOW_PROPERTIES, ...SHADOW_PROPERTIES].forEach((property) => element.style.removeProperty(property));
    }
    START_PROPERTIES.forEach((property) => document.documentElement.style.removeProperty(property));
    current = findStart();
    target = current;
};

/**
 * Keeps where the pointer led the glow for the next page in the tab, usually where the reader just clicked a link. A
 * drift is not kept, so the next page drifts on its own until the pointer moves there.
 */
const saveTarget = (): void => {
    if (hasSeenPointer) {
        const fraction = toViewportFraction(target, readViewport());
        storeValue(() => sessionStorage, POINTER_STORAGE_KEY, formatSavedPointer(fraction));
    }
};

window.addEventListener('pointermove', followTo, { passive: true });
window.addEventListener('pagehide', saveTarget);
reducedMotion.addEventListener('change', returnToStart);
startDrifting();
