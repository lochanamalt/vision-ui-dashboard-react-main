import { describe, expect, it } from 'vitest';
import { readStoredValue, storeValue } from './storage';

const KEY = 'choice';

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

const getFullStorage = (): Storage => ({
    ...createStorage(),
    setItem: () => {
        throw new DOMException('Storage is full', 'QuotaExceededError');
    },
});

const getBrokenStorage = (): Storage => {
    throw new TypeError('Something unexpected');
};

describe('readStoredValue', () => {
    it('reads the stored value', () => {
        expect(readStoredValue(() => createStorage({ [KEY]: 'dark' }), KEY)).toBe('dark');
    });

    it('reads nothing when nothing is stored', () => {
        expect(readStoredValue(() => createStorage(), KEY)).toBeNull();
    });

    it('reads nothing when storage is blocked', () => {
        expect(readStoredValue(getBlockedStorage, KEY)).toBeNull();
    });

    it('rethrows errors other than blocked storage', () => {
        expect(() => readStoredValue(getBrokenStorage, KEY)).toThrow(TypeError);
    });
});

describe('storeValue', () => {
    it('stores the value so it can be read back', () => {
        const storage = createStorage();
        storeValue(() => storage, KEY, 'dark');
        expect(readStoredValue(() => storage, KEY)).toBe('dark');
    });

    it('does not throw when storage is blocked or full', () => {
        expect(() => storeValue(getBlockedStorage, KEY, 'dark')).not.toThrow();
        expect(() => storeValue(getFullStorage, KEY, 'dark')).not.toThrow();
    });

    it('rethrows errors other than blocked or full storage', () => {
        expect(() => storeValue(getBrokenStorage, KEY, 'dark')).toThrow(TypeError);
    });
});
