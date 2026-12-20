import { describe, expect, it } from 'vitest';
import {
    DARK_THEME,
    LIGHT_THEME,
    readSavedTheme,
    resolveTheme,
    saveTheme,
    THEME_STORAGE_KEY as KEY,
    toggleTheme,
} from './theme';

const createStorage = (entries: Record<string, string> = {}): Storage => {
    const values = new Map(Object.entries(entries));
    return {
        get length() {
            return values.size;
        },
        clear: () => values.clear(),
        getItem: (key) => values.get(key) ?? null,
        key: (index) => [...values.keys()][index] ?? null,
        removeItem: (key) => void values.delete(key),
        setItem: (key, value) => void values.set(key, value),
    };
};

const getBlockedStorage = (): Storage => {
    throw new DOMException('Storage is disabled', 'SecurityError');
};

const getBrokenStorage = (): Storage => {
    throw new TypeError('Something unexpected');
};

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

describe('readSavedTheme', () => {
    it('reads the saved value', () => {
        expect(readSavedTheme(() => createStorage({ [KEY]: DARK_THEME }), KEY)).toBe(DARK_THEME);
    });

    it('reads nothing when nothing is saved', () => {
        expect(readSavedTheme(() => createStorage(), KEY)).toBeNull();
    });

    it('reads nothing when storage is blocked', () => {
        expect(readSavedTheme(getBlockedStorage, KEY)).toBeNull();
    });

    it('rethrows errors other than blocked storage', () => {
        expect(() => readSavedTheme(getBrokenStorage, KEY)).toThrow(TypeError);
    });
});

describe('saveTheme', () => {
    it('saves the theme so it can be read back', () => {
        const storage = createStorage();
        saveTheme(() => storage, KEY, DARK_THEME);
        expect(readSavedTheme(() => storage, KEY)).toBe(DARK_THEME);
    });

    it('does not throw when storage is blocked', () => {
        expect(() => saveTheme(getBlockedStorage, KEY, DARK_THEME)).not.toThrow();
    });

    it('rethrows errors other than blocked or full storage', () => {
        expect(() => saveTheme(getBrokenStorage, KEY, DARK_THEME)).toThrow(TypeError);
    });
});
