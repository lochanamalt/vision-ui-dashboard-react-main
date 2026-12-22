/*
 * Reading and writing a value in the browser's storage, such as `localStorage` or `sessionStorage`, for a choice or a
 * position a page keeps. Storage is reached through `getStorage` because merely touching it throws when the browser
 * blocks it. Inline `<head>` scripts embed these functions, so each must not reference anything outside itself.
 */

/** Returns the value stored under `key`, or null when nothing is stored or storage is blocked. */
export const readStoredValue = (getStorage: () => Storage, key: string): string | null => {
    try {
        return getStorage().getItem(key);
    } catch (error) {
        // Browsers report blocked storage as a DOMException. That is a visitor setting, not a fault, so the caller
        // falls back to its default; anything else is a real bug and must surface.
        if (error instanceof DOMException) {
            return null;
        }
        throw error;
    }
};

/** Stores `value` under `key`. When storage is blocked or full it lasts only until the page is left. */
export const storeValue = (getStorage: () => Storage, key: string, value: string): void => {
    try {
        getStorage().setItem(key, value);
    } catch (error) {
        // Blocked or full storage (a DOMException) must not stop what the value is for working; anything else is a
        // real bug and must surface.
        if (!(error instanceof DOMException)) {
            throw error;
        }
    }
};
