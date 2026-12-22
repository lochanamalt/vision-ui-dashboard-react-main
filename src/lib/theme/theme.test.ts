import { describe, expect, it } from 'vitest';
import { DARK_THEME, LIGHT_THEME, resolveTheme, toggleTheme } from './theme';

describe('resolveTheme', () => {
    it('follows the system preference when no theme is saved', () => {
        expect(resolveTheme(null, true)).toBe(DARK_THEME);
        expect(resolveTheme(null, false)).toBe(LIGHT_THEME);
    });

    it('prefers the saved theme over the system preference', () => {
        expect(resolveTheme(LIGHT_THEME, true)).toBe(LIGHT_THEME);
        expect(resolveTheme(DARK_THEME, false)).toBe(DARK_THEME);
    });

    it('ignores a saved value that is not a theme', () => {
        expect(resolveTheme('sepia', true)).toBe(DARK_THEME);
        expect(resolveTheme('sepia', false)).toBe(LIGHT_THEME);
    });
});

describe('toggleTheme', () => {
    it('turns each theme into the other', () => {
        expect(toggleTheme(DARK_THEME)).toBe(LIGHT_THEME);
        expect(toggleTheme(LIGHT_THEME)).toBe(DARK_THEME);
    });
});
