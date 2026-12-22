import { PREFERS_DARK_QUERY } from '../util/constants';
import { readStoredValue } from '../util/storage';

export const LIGHT_THEME = 'light';
export const DARK_THEME = 'dark';

/** The colour theme applied to the whole site through the root element's `data-theme`. */
export type Theme = typeof LIGHT_THEME | typeof DARK_THEME;

/** Returns the saved theme when there is a valid one, otherwise the theme matching the system preference. */
export const resolveTheme = (saved: string | null, prefersDark: boolean): Theme =>
    saved === LIGHT_THEME || saved === DARK_THEME ? saved : prefersDark ? DARK_THEME : LIGHT_THEME;

/** Each theme's name as the site shows it, such as in the theme switch's tooltip. */
export const THEME_LABELS: Readonly<Record<Theme, string>> = {
    [LIGHT_THEME]: 'Light theme',
    [DARK_THEME]: 'Dark theme',
};

/** Returns the theme the switch turns `theme` into. */
export const toggleTheme = (theme: Theme): Theme => (theme === DARK_THEME ? LIGHT_THEME : DARK_THEME);

/** The `localStorage` key holding the visitor's chosen theme. */
export const THEME_STORAGE_KEY = 'theme';

/**
 * Source of the inline `<head>` script that sets `data-theme` on the root element before first paint, so the page never
 * flashes the wrong theme. It embeds the theme names, `resolveTheme` and `readStoredValue`, which therefore must not
 * reference anything else outside themselves.
 */
export const INITIAL_THEME_SCRIPT = `(() => {
    const LIGHT_THEME = ${JSON.stringify(LIGHT_THEME)};
    const DARK_THEME = ${JSON.stringify(DARK_THEME)};
    const resolveTheme = ${resolveTheme};
    const readStoredValue = ${readStoredValue};
    const saved = readStoredValue(() => localStorage, ${JSON.stringify(THEME_STORAGE_KEY)});
    const prefersDark = matchMedia(${JSON.stringify(PREFERS_DARK_QUERY)}).matches;
    document.documentElement.dataset.theme = resolveTheme(saved, prefersDark);
})();`;
