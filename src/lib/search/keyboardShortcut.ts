/**
 * The search shortcut as Apple devices write it, where the Command key takes the place of Ctrl. A thin space keeps
 * the two apart without the width of a full one.
 */
export const APPLE_SEARCH_SHORTCUT = '⌘\u2009K';
/** The search shortcut as every other platform writes it. */
export const DEFAULT_SEARCH_SHORTCUT = 'Ctrl K';

const APPLE_PLATFORM_PATTERN = /mac|iphone|ipad|ipod/i;

/** Returns the search shortcut as the visitor's platform, named as `navigator.platform` names it, writes it. */
export const formatSearchShortcut = (platform: string): string =>
    APPLE_PLATFORM_PATTERN.test(platform) ? APPLE_SEARCH_SHORTCUT : DEFAULT_SEARCH_SHORTCUT;
