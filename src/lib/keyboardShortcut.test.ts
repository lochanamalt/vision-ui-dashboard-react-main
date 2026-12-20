import { describe, expect, it } from 'vitest';
import { APPLE_SEARCH_SHORTCUT, DEFAULT_SEARCH_SHORTCUT, formatSearchShortcut } from './keyboardShortcut';

describe('formatSearchShortcut', () => {
    it.each(['MacIntel', 'iPhone', 'iPad'])('writes the Command key on %s', (platform) => {
        expect(formatSearchShortcut(platform)).toBe(APPLE_SEARCH_SHORTCUT);
    });

    it.each(['Win32', 'Linux x86_64', ''])('writes Ctrl on "%s"', (platform) => {
        expect(formatSearchShortcut(platform)).toBe(DEFAULT_SEARCH_SHORTCUT);
    });
});
