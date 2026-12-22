/** What decides where a scroll key moves a scrolling box to. */
export interface KeyboardScrollState {
    /** The key pressed, as `KeyboardEvent.key` names it. */
    readonly key: string;
    readonly isShiftPressed: boolean;
    readonly isAltPressed: boolean;
    readonly isControlPressed: boolean;
    readonly isMetaPressed: boolean;
    readonly scrollTop: number;
    readonly clientHeight: number;
    readonly scrollHeight: number;
    /** The height of the header pinned to the top of the box, which hides what scrolls under it. */
    readonly pinnedHeaderHeight: number;
}

/** How far the arrow keys scroll, as Chromium and Firefox do. */
const LINE_STEP = 40;

/** A page scrolls at least this much of what is in view, as a fraction of it, as Chromium does. */
const PAGE_FRACTION = 0.875;

/** A page keeps at most this much of what was in view, in pixels, as Chromium does. */
const MAX_PAGE_OVERLAP = 40;

/** What shows below the pinned header, less a little overlap so the reader keeps their place: 40px at most. */
const measurePageStep = ({ clientHeight, pinnedHeaderHeight }: KeyboardScrollState): number => {
    const visibleHeight = clientHeight - pinnedHeaderHeight;
    return Math.max(visibleHeight * PAGE_FRACTION, visibleHeight - MAX_PAGE_OVERLAP);
};

/**
 * Returns where a scroll key moves a scrolling box to, the way the browser would scroll the page, or null for a key
 * that does not scroll.
 */
export const findKeyboardScrollTop = (state: KeyboardScrollState): number | null => {
    const unclampedTop = findUnclampedScrollTop(state);
    if (unclampedTop === null) {
        return null;
    }
    const maxScrollTop = Math.max(0, state.scrollHeight - state.clientHeight);
    return Math.min(Math.max(unclampedTop, 0), maxScrollTop);
};

/** ⌘↑ and ⌘↓ on macOS. */
const KEYS_WITH_META: Readonly<Record<string, string>> = { ArrowUp: 'Home', ArrowDown: 'End' };
/** Ctrl+Home and Ctrl+End on Windows and Linux. */
const KEYS_WITH_CONTROL: Readonly<Record<string, string>> = { Home: 'Home', End: 'End' };
/** ⌥↑ and ⌥↓ on macOS. */
const KEYS_WITH_ALT: Readonly<Record<string, string>> = { ArrowUp: 'PageUp', ArrowDown: 'PageDown' };

/**
 * Returns the plain scroll key a key held with Ctrl, ⌘ or ⌥ stands for, as browsers read them, or null for any other
 * such combination, which belongs to the browser or the system, such as Ctrl+Page Down for the next tab.
 */
const resolveModifiedKey = ({
    key,
    isAltPressed,
    isControlPressed,
    isMetaPressed,
}: KeyboardScrollState): string | null => {
    if (isMetaPressed) {
        return KEYS_WITH_META[key] ?? null;
    }
    if (isControlPressed) {
        return KEYS_WITH_CONTROL[key] ?? null;
    }
    if (isAltPressed) {
        return KEYS_WITH_ALT[key] ?? null;
    }
    return key;
};

const findUnclampedScrollTop = (state: KeyboardScrollState): number | null => {
    const { isShiftPressed, scrollTop, scrollHeight } = state;
    switch (resolveModifiedKey(state)) {
        case 'ArrowDown':
            return scrollTop + LINE_STEP;
        case 'ArrowUp':
            return scrollTop - LINE_STEP;
        case 'PageDown':
            return scrollTop + measurePageStep(state);
        case 'PageUp':
            return scrollTop - measurePageStep(state);
        case ' ':
            return scrollTop + (isShiftPressed ? -1 : 1) * measurePageStep(state);
        case 'Home':
            return 0;
        case 'End':
            return scrollHeight;
        default:
            return null;
    }
};
