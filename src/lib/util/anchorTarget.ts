/** Returns the element the URL's hash names, if any. A malformed hash names nothing rather than failing. */
export const findAnchorTarget = (): Element | null => {
    const encodedId = location.hash.slice(1);
    if (!encodedId) {
        return null;
    }
    try {
        return document.getElementById(decodeURIComponent(encodedId));
    } catch {
        return document.getElementById(encodedId);
    }
};
