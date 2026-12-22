import type { Theme } from '../../lib/theme/theme';

/**
 * The fill of the Skills Section's tiles in each theme, `--skill-tile-bg` in `src/styles/global.css`, so logo colors
 * can be checked against it when the site is built. A test keeps the two in step.
 */
export const SKILL_TILE_BACKGROUNDS: Readonly<Record<Theme, string>> = {
    light: '#ffffff',
    dark: '#0f1535',
};
