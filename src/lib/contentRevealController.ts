import {
    calculateRevealDelay,
    CONCEAL_ANIMATION_NAME,
    REVEAL_ATTRIBUTE,
    REVEAL_DELAY_PROPERTY,
    REVEAL_FALLBACK_ANIMATION_NAME,
    REVEAL_ITEM_SELECTOR,
    REVEALED_STATE,
} from './contentReveal';

/*
 * Fades items in the first time the reader sees them: those on screen as the page opens, in a cascade, and the rest as
 * the reader scrolls to them. The inline <head> script hides them before the first paint only where this can run; if
 * this script is late or fails to start, CSS shows them anyway after a short wait.
 */

/** Items start to fade once a little of them shows above the bottom of the screen, so the reader sees it happen. */
const OBSERVER_OPTIONS: IntersectionObserverInit = { rootMargin: '0px 0px -8% 0px', threshold: 0.05 };

let observer: IntersectionObserver | undefined;
/** Counts Filter changes, so a sequence a newer change has overtaken stops rather than undoing the newer one. */
let filterChangeCount = 0;

const findItems = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>(REVEAL_ITEM_SELECTOR)];

const isRevealed = (item: Element): boolean => item.hasAttribute(REVEAL_ATTRIBUTE.revealed);

/** False for an item that takes no space, such as one a Filter hides. */
const isRendered = (item: Element): boolean => item.getClientRects().length > 0;

/** True for an item at least partly on screen. */
const isInViewport = (item: Element): boolean => {
    const { top, bottom } = item.getBoundingClientRect();
    return top < window.innerHeight && bottom > 0;
};

const compareDocumentOrder = (first: Element, second: Element): number =>
    first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;

const findAnimations = (item: Element, animationName: string): CSSAnimation[] =>
    item
        .getAnimations()
        .filter(
            (animation): animation is CSSAnimation =>
                animation instanceof CSSAnimation && animation.animationName === animationName,
        );

/** True once the CSS fallback has shown an item because this script started late. */
const isShownByFallback = (item: Element): boolean =>
    findAnimations(item, REVEAL_FALLBACK_ANIMATION_NAME).some(({ playState }) => playState === 'finished');

const showAtOnce = (item: HTMLElement): void => {
    observer?.unobserve(item);
    item.setAttribute(REVEAL_ATTRIBUTE.revealed, REVEALED_STATE.instant);
};

const fadeIn = (item: HTMLElement, position: number): void => {
    observer?.unobserve(item);
    item.style.setProperty(REVEAL_DELAY_PROPERTY, `${calculateRevealDelay(position)}ms`);
    item.setAttribute(REVEAL_ATTRIBUTE.revealed, REVEALED_STATE.animated);
};

/** Forgets that an item was revealed and waits for the reader to see it again, so it replays its entrance. */
const resetReveal = (item: HTMLElement): void => {
    item.removeAttribute(REVEAL_ATTRIBUTE.revealed);
    item.style.removeProperty(REVEAL_DELAY_PROPERTY);
    observer?.observe(item);
};

/** Returns the element the URL's hash names, if any. A malformed hash names nothing rather than failing. */
const findAnchorTarget = (): Element | null => {
    const encodedId = location.hash.slice(1);
    if (!encodedId) {
        return null;
    }
    try {
        return document.getElementById(decodeURIComponent(encodedId));
    } catch {
        return document.getElementById(encodedId);
    }
};

/** True for an item that is, holds, sits inside, or comes before the given element. */
const isAtOrBefore = (item: Element, target: Element): boolean =>
    item.contains(target) || target.contains(item) || compareDocumentOrder(item, target) < 0;

/**
 * Shows the anchor target and every item before it at once, so a page opened at an anchor lands on content that is
 * already there rather than on a blank space filling in. Goes by document order, as the browser may scroll to the
 * anchor only after this runs.
 */
const showItemsUpToAnchor = (): void => {
    const target = findAnchorTarget();
    if (!target) {
        return;
    }
    findItems()
        .filter((item) => !isRevealed(item) && isAtOrBefore(item, target))
        .forEach(showAtOnce);
};

const fadeInEnteringItems = (entries: IntersectionObserverEntry[]): void =>
    entries
        .filter(({ isIntersecting }) => isIntersecting)
        .map(({ target }) => target as HTMLElement)
        .sort(compareDocumentOrder)
        .forEach(fadeIn);

/**
 * Keyboard focus never lands on an item the reader cannot see. Focus from a pointer is left alone: the reader is
 * already looking at the item, and snapping it into place mid-press would move it out from under the pointer.
 */
const showFocusedItem = ({ target }: FocusEvent): void => {
    if (!(target instanceof Element) || !target.matches(':focus-visible')) {
        return;
    }
    const item = target.closest<HTMLElement>(REVEAL_ITEM_SELECTOR);
    if (item && !isRevealed(item)) {
        showAtOnce(item);
    }
};

const start = (): void => {
    const root = document.documentElement;
    // The inline <head> script leaves reveals off with reduced motion or without IntersectionObserver.
    if (!root.hasAttribute(REVEAL_ATTRIBUTE.enabled)) {
        return;
    }
    observer = new IntersectionObserver(fadeInEnteringItems, OBSERVER_OPTIONS);
    showItemsUpToAnchor();
    // Items the fallback has already shown stay shown, rather than vanishing to enter a second time.
    const items = findItems().filter((item) => !isRevealed(item));
    const shownByFallback = new Set(items.filter(isShownByFallback));
    items.forEach((item) => (shownByFallback.has(item) ? showAtOnce(item) : observer?.observe(item)));
    root.setAttribute(REVEAL_ATTRIBUTE.running, '');
    document.addEventListener('focusin', showFocusedItem);
    window.addEventListener('hashchange', showItemsUpToAnchor);
};

const waitForFadeOuts = async (items: readonly Element[]): Promise<void> => {
    const fadeOuts = items.flatMap((item) => findAnimations(item, CONCEAL_ANIMATION_NAME));
    // A fade-out that a newer change cancels rejects `finished`; that change then sets the final state instead.
    await Promise.allSettled(fadeOuts.map(({ finished }) => finished));
};

/**
 * Shows the given items and hides the rest after a Filter change. Every item on screen fades out, then each shown
 * item replays its entrance: those in view in a cascade, the rest when the reader scrolls to them. Items that are
 * going cannot be pressed while they fade. Before reveals start, or when they are off, the change applies at once.
 *
 * @param items Every item the Filter controls.
 * @param shownItems The items the new selection shows.
 */
export const showFilteredItems = async (
    items: readonly HTMLElement[],
    shownItems: ReadonlySet<HTMLElement>,
): Promise<void> => {
    const changeCount = ++filterChangeCount;
    // Every layout read comes before any write, so the change costs one layout rather than one per item.
    const itemsOnScreen = observer
        ? items.filter((item) => isRevealed(item) && isRendered(item) && isInViewport(item))
        : [];
    itemsOnScreen.forEach((item) => {
        item.setAttribute(REVEAL_ATTRIBUTE.leaving, '');
        item.inert = !shownItems.has(item);
    });
    await waitForFadeOuts(items);
    if (changeCount !== filterChangeCount) {
        return;
    }
    items.forEach((item) => {
        item.removeAttribute(REVEAL_ATTRIBUTE.leaving);
        item.inert = false;
        item.hidden = !shownItems.has(item);
        if (item.hidden) {
            observer?.unobserve(item);
        } else if (observer) {
            resetReveal(item);
        }
    });
};

// A module script runs once the page is parsed, before any other module that imports this one, such as the Filter.
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
} else {
    start();
}
