import { describe, expect, it } from 'vitest';
import { findKeyboardScrollTop, type KeyboardScrollState } from './keyboardScroll';

/** A card 600px tall showing 3000px of content, scrolled 1000px down, with a 100px pinned header. */
const STATE: KeyboardScrollState = {
    key: 'ArrowDown',
    isShiftPressed: false,
    isAltPressed: false,
    isControlPressed: false,
    isMetaPressed: false,
    scrollTop: 1000,
    clientHeight: 600,
    scrollHeight: 3000,
    pinnedHeaderHeight: 100,
};

describe('findKeyboardScrollTop', () => {
    it('scrolls 40px down on the down arrow and 40px up on the up arrow', () => {
        expect(findKeyboardScrollTop({ ...STATE, key: 'ArrowDown' })).toBe(1040);
        expect(findKeyboardScrollTop({ ...STATE, key: 'ArrowUp' })).toBe(960);
    });

    // 500px shows below the header; a page is all of it but 40px, as 12.5% of it would keep more than 40px in view.
    it('pages by what shows below the pinned header, keeping 40px in view, on Page Down, Page Up and Space', () => {
        expect(findKeyboardScrollTop({ ...STATE, key: 'PageDown' })).toBe(1460);
        expect(findKeyboardScrollTop({ ...STATE, key: ' ' })).toBe(1460);
        expect(findKeyboardScrollTop({ ...STATE, key: 'PageUp' })).toBe(540);
        expect(findKeyboardScrollTop({ ...STATE, key: ' ', isShiftPressed: true })).toBe(540);
    });

    // 200px shows below the header; a page is 87.5% of it, 175px, keeping 25px in view rather than 40px.
    it('pages by 87.5% of a short view, keeping only 12.5% of it in view', () => {
        expect(findKeyboardScrollTop({ ...STATE, key: 'PageDown', clientHeight: 300 })).toBe(1175);
    });

    it('goes to the top on Home and to the bottom on End', () => {
        expect(findKeyboardScrollTop({ ...STATE, key: 'Home' })).toBe(0);
        expect(findKeyboardScrollTop({ ...STATE, key: 'End' })).toBe(2400);
    });

    it('stops at the top and at the bottom rather than going past them', () => {
        expect(findKeyboardScrollTop({ ...STATE, key: 'ArrowUp', scrollTop: 10 })).toBe(0);
        expect(findKeyboardScrollTop({ ...STATE, key: 'PageDown', scrollTop: 2300 })).toBe(2400);
    });

    it('goes to the ends on ⌘↑ and ⌘↓, as on macOS, and on Ctrl+Home and Ctrl+End', () => {
        expect(findKeyboardScrollTop({ ...STATE, key: 'ArrowUp', isMetaPressed: true })).toBe(0);
        expect(findKeyboardScrollTop({ ...STATE, key: 'ArrowDown', isMetaPressed: true })).toBe(2400);
        expect(findKeyboardScrollTop({ ...STATE, key: 'Home', isControlPressed: true })).toBe(0);
        expect(findKeyboardScrollTop({ ...STATE, key: 'End', isControlPressed: true })).toBe(2400);
    });

    it('pages on ⌥↑ and ⌥↓, as on macOS', () => {
        expect(findKeyboardScrollTop({ ...STATE, key: 'ArrowDown', isAltPressed: true })).toBe(1460);
        expect(findKeyboardScrollTop({ ...STATE, key: 'ArrowUp', isAltPressed: true })).toBe(540);
    });

    it('leaves other keys held with Ctrl, ⌘ or ⌥, such as Ctrl+Page Down for the next tab, to the browser', () => {
        expect(findKeyboardScrollTop({ ...STATE, key: 'PageDown', isControlPressed: true })).toBeNull();
        expect(findKeyboardScrollTop({ ...STATE, key: ' ', isMetaPressed: true })).toBeNull();
        expect(findKeyboardScrollTop({ ...STATE, key: 'End', isAltPressed: true })).toBeNull();
    });

    it('leaves a key that does not scroll, such as Tab or a letter, to the browser', () => {
        expect(findKeyboardScrollTop({ ...STATE, key: 'Tab' })).toBeNull();
        expect(findKeyboardScrollTop({ ...STATE, key: 'k' })).toBeNull();
    });
});
