import { findAnchorTarget } from '../util/anchorTarget';
import { findKeyboardScrollTop } from './keyboardScroll';
import { requireElement } from '../util/requireElement';
import { REDUCED_MOTION_QUERY } from '../util/constants';

/*
 * Wires up the content card, the part of the shell that scrolls inside itself (see SiteLayout):
 * - measures the pinned header, so the Filter pins right under the heading and anchors land below the header;
 * - marks the card once it has scrolled, which shows the header's soft exit;
 * - scrolls it on the scroll keys while focus is outside it, as the page they would scroll no longer does.
 */

/** Set on the card once it has scrolled from the top; SiteLayout shows the pinned header's soft exit then. */
const SCROLLED_ATTRIBUTE = 'data-scrolled';

/** Where a scroll key does something of its own, such as typing, so it is left alone. */
const OWN_KEYS_SELECTOR = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), dialog[open] *';

/** Where Space presses rather than scrolls, as on a button or the theme switch. A link leaves Space to scrolling. */
const OWN_SPACE_SELECTOR = 'button, summary, [role]:not([role="link"])';

const contentCard = requireElement(document.querySelector<HTMLElement>('main.content'), 'Content card', 'its <main>');
const heading = contentCard.querySelector<HTMLElement>(':scope > .column > h1:first-child');
const filter = heading?.nextElementSibling?.matches('.filter') ? (heading.nextElementSibling as HTMLElement) : null;
const reducedMotion = matchMedia(REDUCED_MOTION_QUERY);

// The pinned header repaints the background, glow included, so it follows the pointer; see the shell in `global.css`.
for (const pinnedItem of [heading, filter]) {
    pinnedItem?.setAttribute('data-follows-pointer', 'glow');
}

let pinnedHeaderHeight = 0;

/**
 * True while the page is opening and the reader has not scrolled. The browser scrolls to an anchor before the pinned
 * header has been measured, so until then the anchor is lined up again whenever the header's height changes.
 */
let isAligningAnchor = true;
const stopAligningAnchor = (): void => {
    isAligningAnchor = false;
};
for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    window.addEventListener(type, stopAligningAnchor, { once: true, passive: true });
}
// Two frames after load: a frame runs its animation callbacks before its resize observations, so stopping in the first
// would come before the measurement that frame makes.
window.addEventListener('load', () => requestAnimationFrame(() => requestAnimationFrame(stopAligningAnchor)), {
    once: true,
});

/** Exact heights rather than `offsetHeight`, which rounds to whole pixels and can leave a slit under the heading. */
const measurePinnedHeader = (pinnedHeading: HTMLElement): void => {
    const headingHeight = pinnedHeading.getBoundingClientRect().height;
    pinnedHeaderHeight = headingHeight + (filter?.getBoundingClientRect().height ?? 0);
    contentCard.style.setProperty('--heading-height', `${headingHeight}px`);
    contentCard.style.setProperty('--pinned-header-height', `${pinnedHeaderHeight}px`);
    if (isAligningAnchor) {
        findAnchorTarget()?.scrollIntoView({ block: 'start' });
    }
};

if (heading) {
    // The heading's size follows the screen's width, and the Filter shows only once its own script runs.
    const observer = new ResizeObserver(() => measurePinnedHeader(heading));
    observer.observe(heading);
    if (filter) {
        observer.observe(filter);
    }
}

const markScrolled = (): void => {
    contentCard.toggleAttribute(SCROLLED_ATTRIBUTE, contentCard.scrollTop > 0);
};
contentCard.addEventListener('scroll', markScrolled, { passive: true });
markScrolled();

/**
 * True for a key the browser scrolls the card with by itself, from focus inside the card, or that belongs to where
 * focus is, such as Space on a button or any key in a text field or the open search dialog.
 */
const isHandledElsewhere = (event: KeyboardEvent): boolean => {
    if (event.defaultPrevented) {
        return true;
    }
    const focused = document.activeElement;
    if (!focused || focused === document.body) {
        return false;
    }
    return (
        contentCard.contains(focused) ||
        focused.matches(OWN_KEYS_SELECTOR) ||
        (event.key === ' ' && focused.matches(OWN_SPACE_SELECTOR))
    );
};

/**
 * Scrolls the card on a scroll key pressed while focus is outside it: on the page itself, in the side panel or the Top
 * Navigation Bar, or back on the search button after closing search. The browser would scroll the page, which no longer
 * scrolls. Focus stays where it is, so the next Tab press goes where it would have.
 */
const scrollCardByKey = (event: KeyboardEvent): void => {
    if (isHandledElsewhere(event)) {
        return;
    }
    const top = findKeyboardScrollTop({
        key: event.key,
        isShiftPressed: event.shiftKey,
        isAltPressed: event.altKey,
        isControlPressed: event.ctrlKey,
        isMetaPressed: event.metaKey,
        scrollTop: contentCard.scrollTop,
        clientHeight: contentCard.clientHeight,
        scrollHeight: contentCard.scrollHeight,
        pinnedHeaderHeight,
    });
    if (top === null) {
        return;
    }
    event.preventDefault();
    // A held key repeats too quickly for each step to glide.
    const isInstant = event.repeat || reducedMotion.matches;
    contentCard.scrollTo({ top, behavior: isInstant ? 'instant' : 'smooth' });
};
document.addEventListener('keydown', scrollCardByKey);
