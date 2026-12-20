import { expect, test, type Locator, type Page } from '@playwright/test';
import { calculateContrastRatio } from '../src/lib/contrast';
import { DARK_THEME, LIGHT_THEME, THEME_STORAGE_KEY, type Theme } from '../src/lib/theme';

const THEMES = [LIGHT_THEME, DARK_THEME] as const;
/** WCAG 1.4.3's minimum contrast for body-size text. */
const AA_TEXT_CONTRAST = 4.5;
/** The colours text is set in directly on the page background. */
const TEXT_COLOR_TOKENS = ['--text', '--muted', '--accent'] as const;
/** The colours the page glow is drawn in; each is its brightest where it is drawn. */
const GLOW_COLOR_TOKENS = ['--glow-primary', '--glow-secondary'] as const;
/** Far enough to scroll well down a long Section. */
const LONG_SCROLL_PX = 1500;

/** The decorative glow behind the page, which has no role or name to find it by. */
const findPageGlow = (page: Page): Locator => page.locator('[data-page-glow]');

const saveThemeBeforeLoad = async (page: Page, theme: Theme): Promise<void> => {
    await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [THEME_STORAGE_KEY, theme] as const);
};

/** The element's laid-out box, failing the test if it has none. */
const findBox = async (locator: Locator): Promise<NonNullable<Awaited<ReturnType<Locator['boundingBox']>>>> => {
    const box = await locator.boundingBox();
    if (!box) {
        throw new Error(`${locator} must be laid out to measure its position`);
    }
    return box;
};

/** Reads custom properties set on the root element, as the current theme resolves them. */
const readRootTokens = <Token extends string>(page: Page, tokens: readonly Token[]): Promise<Record<Token, string>> =>
    page.evaluate((names) => {
        const style = getComputedStyle(document.documentElement);
        return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name).trim()]));
    }, tokens) as Promise<Record<Token, string>>;

/** Each token's colour as the browser writes it in computed styles, such as `rgb(222, 225, 255)`. */
const readComputedColors = <Token extends string>(
    page: Page,
    tokens: readonly Token[],
): Promise<Record<Token, string>> =>
    page.evaluate((names) => {
        const probe = document.body.appendChild(document.createElement('span'));
        const colors = names.map((name) => {
            probe.style.color = `var(${name})`;
            return [name, getComputedStyle(probe).color];
        });
        probe.remove();
        return Object.fromEntries(colors);
    }, tokens) as Promise<Record<Token, string>>;

for (const theme of THEMES) {
    test.describe(`page glow in the ${theme} theme`, () => {
        test.beforeEach(({ page }) => saveThemeBeforeLoad(page, theme));

        test('stays still behind the content as a long Section scrolls', async ({ page }) => {
            await page.goto('/publications');

            const glow = findPageGlow(page);
            const boxBeforeScrolling = await findBox(glow);
            await page.evaluate((distance) => window.scrollTo(0, distance), LONG_SCROLL_PX);
            await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

            expect(await findBox(glow)).toEqual(boxBeforeScrolling);
            // The body's width leaves out the scrollbar's gutter, where the browser draws over the page anyway.
            const visibleArea = await page.evaluate(() => ({
                width: document.body.clientWidth,
                height: window.innerHeight,
            }));
            expect(boxBeforeScrolling).toEqual({ x: 0, y: 0, ...visibleArea });
        });

        // The contrast check below reads the tokens, so it holds only while the glow is drawn in them.
        test('is drawn in the glow colours', async ({ page }) => {
            await page.goto('/');

            const glowImage = await findPageGlow(page).evaluate((glow) => getComputedStyle(glow).backgroundImage);
            const glowColors = await readComputedColors(page, GLOW_COLOR_TOKENS);
            for (const token of GLOW_COLOR_TOKENS) {
                expect(glowImage, token).toContain(glowColors[token]);
            }
        });

        // axe cannot measure text over a gradient, so the glow's own colours are checked against the text colours.
        test('keeps body, muted and accent text at AA contrast over every glow colour', async ({ page }) => {
            await page.goto('/');

            const colors = await readRootTokens(page, [...TEXT_COLOR_TOKENS, ...GLOW_COLOR_TOKENS]);
            for (const glowToken of GLOW_COLOR_TOKENS) {
                for (const textToken of TEXT_COLOR_TOKENS) {
                    const ratio = calculateContrastRatio(colors[textToken], colors[glowToken]);
                    expect(ratio, `${textToken} on ${glowToken}`).toBeGreaterThanOrEqual(AA_TEXT_CONTRAST);
                }
            }
        });
    });
}
