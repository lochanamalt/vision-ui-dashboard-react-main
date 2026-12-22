import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SKILL_TILE_BACKGROUNDS } from './skillTile';

const GLOBAL_STYLES = readFileSync(join(import.meta.dirname, '..', '..', 'styles', 'global.css'), 'utf8');
const DARK_THEME_STYLES = GLOBAL_STYLES.slice(GLOBAL_STYLES.indexOf(":root[data-theme='dark'] {"));

/** The value a custom property takes in the first rule of `styles` that sets it. */
const findToken = (styles: string, name: string): string | undefined =>
    new RegExp(`${name}:\\s*([^;]+);`).exec(styles)?.[1].trim();

describe('SKILL_TILE_BACKGROUNDS', () => {
    it('match the light theme’s --skill-tile-bg in global.css', () => {
        expect(SKILL_TILE_BACKGROUNDS.light).toBe(findToken(GLOBAL_STYLES, '--skill-tile-bg'));
    });

    it('match the dark theme’s --skill-tile-bg in global.css', () => {
        expect(SKILL_TILE_BACKGROUNDS.dark).toBe(findToken(DARK_THEME_STYLES, '--skill-tile-bg'));
    });
});
