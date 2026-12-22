/**
 * The attributes content reveal works through. CSS cannot import these, so the reveal rules in `global.css` spell out
 * the same names.
 */
export const REVEAL_ATTRIBUTE = {
    /** Marks a repeated item, such as a Role or a Project card, that fades in the first time the reader sees it. */
    item: 'data-reveal',
    /** Set on an item once it is revealed, to one of the REVEALED_STATE values. */
    revealed: 'data-revealed',
    /**
     * Set on the root before the first paint, unless the visitor prefers reduced motion, so items start hidden and
     * enter as the reader sees them. If the reveal script never starts, CSS shows them anyway after a short wait.
     */
    enabled: 'data-reveal-enabled',
    /** Set on the root once the reveal script is running, which turns off that fallback. */
    running: 'data-reveal-running',
    /** Set on an item while it fades out before being hidden, for example by a Filter change. */
    leaving: 'data-reveal-leaving',
} as const;

/** How an item was revealed: shown at once, or faded in. `global.css` spells out `animated` too. */
export const REVEALED_STATE = {
    instant: 'instant',
    animated: 'animated',
} as const;

/** Selects every item that fades in the first time the reader sees it. */
export const REVEAL_ITEM_SELECTOR = `[${REVEAL_ATTRIBUTE.item}]`;

/** The CSS animation an item plays while it fades out; `global.css` defines it. */
export const CONCEAL_ANIMATION_NAME = 'content-conceal';

/** The CSS animation that shows items anyway if the reveal script is late or never starts; `global.css` defines it. */
export const REVEAL_FALLBACK_ANIMATION_NAME = 'content-reveal-fallback';

/** The inline <head> script that turns reveals on before the first paint, so content on screen can enter too. */
export const INITIAL_REVEAL_SCRIPT = `(() => {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
        document.documentElement.setAttribute(${JSON.stringify(REVEAL_ATTRIBUTE.enabled)}, '');
    }
})();`;

/** The attribute to spread onto an item that fades in the first time the reader sees it. */
export const REVEAL_ITEM_ATTRIBUTES = { [REVEAL_ATTRIBUTE.item]: '' } as const;

/** The custom property carrying an item's stagger delay to the reveal animation. */
export const REVEAL_DELAY_PROPERTY = '--reveal-delay';

/** How long after the previous item each item entering the viewport together starts to fade in. */
export const REVEAL_STAGGER_STEP_MS = 70;

/** The latest any item entering together may start, six steps in, so a long row never keeps the reader waiting. */
export const REVEAL_STAGGER_CAP_MS = 6 * REVEAL_STAGGER_STEP_MS;

/**
 * Returns how long an item waits before it starts to fade in, from its position among the items entering the viewport
 * together: each one starts a step after the one before, up to the cap.
 *
 * @param position The item's zero-based position, in document order, among the items entering together.
 */
export const calculateRevealDelay = (position: number): number => {
    if (!Number.isInteger(position) || position < 0) {
        throw new RangeError(`A reveal position must be a whole number of at least 0, not ${position}.`);
    }
    return Math.min(position * REVEAL_STAGGER_STEP_MS, REVEAL_STAGGER_CAP_MS);
};
