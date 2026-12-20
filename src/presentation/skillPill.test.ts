import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SKILL_PILL_BACKGROUNDS } from './skillPill';

const GLOBAL_STYLES = readFileSync(join(import.meta.dirname, '..', 'styles', 'global.css'), 'utf8');
const DARK_THEME_STYLES = GLOBAL_STYLES.slice(GLOBAL_STYLES.indexOf(":root[data-theme='dark'] {"));

/** The value a custom property takes in the first rule of `styles` that sets it. */
const findToken = (styles: string, name: string): string | undefined =>
    new RegExp(`${name}:\\s*([^;]+);`).exec(styles)?.[1].trim();

describe('SKILL_PILL_BACKGROUNDS', () => {
    it('match the light theme’s --pill-bg in global.css', () => {
        expect(SKILL_PILL_BACKGROUNDS.light).toBe(findToken(GLOBAL_STYLES, '--pill-bg'));
    });

    it('match the dark theme’s --pill-bg in global.css', () => {
        expect(SKILL_PILL_BACKGROUNDS.dark).toBe(findToken(DARK_THEME_STYLES, '--pill-bg'));
    });
});
