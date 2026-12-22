import { describe, expect, it } from 'vitest';
import { DARK_THEME, LIGHT_THEME, resolveTheme, toggleTheme } from './theme';

describe('resolveTheme', () => {
    it('falls back to the dark theme when no theme is saved', () => {
        expect(resolveTheme(null)).toBe(DARK_THEME);
    });

    it('returns the saved theme', () => {
        expect(resolveTheme(LIGHT_THEME)).toBe(LIGHT_THEME);
        expect(resolveTheme(DARK_THEME)).toBe(DARK_THEME);
    });

    it('ignores a saved value that is not a theme', () => {
        expect(resolveTheme('sepia')).toBe(DARK_THEME);
    });
});

describe('toggleTheme', () => {
    it('turns each theme into the other', () => {
        expect(toggleTheme(DARK_THEME)).toBe(LIGHT_THEME);
        expect(toggleTheme(LIGHT_THEME)).toBe(DARK_THEME);
    });
});
