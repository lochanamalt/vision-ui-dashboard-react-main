export const LIGHT_THEME = 'light';
export const DARK_THEME = 'dark';

/** The colour theme applied to the whole site through the root element's `data-theme`. */
export type Theme = typeof LIGHT_THEME | typeof DARK_THEME;

/**
 * Returns the saved theme when there is a valid one, otherwise the dark theme. The system preference is deliberately
 * ignored until the light theme is finished (see the Decisions in `docs/resources/requirements.md`).
 */
export const resolveTheme = (saved: string | null): Theme =>
    saved === LIGHT_THEME || saved === DARK_THEME ? saved : DARK_THEME;

/** Each theme's name as the site shows it, such as in the theme switch's tooltip. */
export const THEME_LABELS: Readonly<Record<Theme, string>> = {
    [LIGHT_THEME]: 'Light theme',
    [DARK_THEME]: 'Dark theme',
};

/** Returns the theme the switch turns `theme` into. */
export const toggleTheme = (theme: Theme): Theme => (theme === DARK_THEME ? LIGHT_THEME : DARK_THEME);

/**
 * Returns the value saved under `key`, or null when nothing is saved or storage is blocked. Storage is reached through
 * `getStorage` because merely touching `localStorage` throws when the browser blocks it.
 */
export const readSavedTheme = (getStorage: () => Storage, key: string): string | null => {
    try {
        return getStorage().getItem(key);
    } catch (error) {
        // Browsers report blocked storage as a DOMException. That is a visitor setting, not a fault, so fall back to
        // the default theme; anything else is a real bug and must surface.
        if (error instanceof DOMException) {
            return null;
        }
        throw error;
    }
};

/** Saves the theme under `key`. When storage is blocked or full the choice lasts only until the page is left. */
export const saveTheme = (getStorage: () => Storage, key: string, theme: Theme): void => {
    try {
        getStorage().setItem(key, theme);
    } catch (error) {
        // Blocked or full storage (a DOMException) must not stop the switch working: the theme is still applied to the
        // page. Anything else is a real bug and must surface.
        if (!(error instanceof DOMException)) {
            throw error;
        }
    }
};

/** The `localStorage` key holding the visitor's chosen theme. */
export const THEME_STORAGE_KEY = 'theme';

/**
 * Source of the inline `<head>` script that sets `data-theme` on the root element before first paint, so the page never
 * flashes the wrong theme. It embeds the theme names and the functions above, which therefore must not reference
 * anything else outside themselves.
 */
export const INITIAL_THEME_SCRIPT = `(() => {
    const LIGHT_THEME = ${JSON.stringify(LIGHT_THEME)};
    const DARK_THEME = ${JSON.stringify(DARK_THEME)};
    const resolveTheme = ${resolveTheme};
    const readSavedTheme = ${readSavedTheme};
    const saved = readSavedTheme(() => localStorage, ${JSON.stringify(THEME_STORAGE_KEY)});
    document.documentElement.dataset.theme = resolveTheme(saved);
})();`;
