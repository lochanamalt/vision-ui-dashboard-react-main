import type { Theme } from '../lib/theme';

/**
 * The background of the Skills Section's pills in each theme, `--pill-bg` in `src/styles/global.css`, so logo colours
 * can be checked against it when the site is built. A test keeps the two in step.
 */
export const SKILL_PILL_BACKGROUNDS: Readonly<Record<Theme, string>> = {
    light: '#dcd6ff',
    dark: '#0f1535',
};
