import type { Locator, Page } from '@playwright/test';
import { DARK_THEME, LIGHT_THEME, THEME_STORAGE_KEY, type Theme } from '../src/lib/theme/theme';

/*
 * Helpers and facts more than one spec needs. Facts are written out rather than imported from the site, so the tests
 * check what the spec asks for, not whatever the code says.
 */

/** Both themes, light first. */
export const THEMES = [LIGHT_THEME, DARK_THEME] as const;

/** Each theme's name as the site shows it, such as in the theme switch's tooltip. */
export const THEME_NAMES: Readonly<Record<Theme, string>> = {
    [LIGHT_THEME]: 'Light theme',
    [DARK_THEME]: 'Dark theme',
};

/** The theme switch's accessible name, which stays the dark theme's name whichever theme is shown. */
export const THEME_SWITCH_NAME = THEME_NAMES[DARK_THEME];

/** The Profile headline under the name. */
export const HEADLINE = 'PhD Candidate | Agricultural Automation · IoT · Computer Vision';

/** An element's laid-out box, in CSS pixels from the viewport's top-left corner. */
export type Box = NonNullable<Awaited<ReturnType<Locator['boundingBox']>>>;

/** The element's laid-out box, failing the test if it has none. */
export const findBox = async (locator: Locator): Promise<Box> => {
    const box = await locator.boundingBox();
    if (!box) {
        throw new Error(`${locator} must be laid out to measure its position`);
    }
    return box;
};

/**
 * The Skills Section's rail and the frame its shown panel scrolls in, as laid out, for checks that the frame matches
 * the rail.
 */
export const measureSkillRailAndFrame = async (page: Page): Promise<{ railBox: Box; frameBox: Box }> => ({
    railBox: await findBox(page.getByRole('tablist')),
    // The frame is the panel's parent, as it has no role of its own.
    frameBox: await findBox(page.getByRole('tabpanel').locator('..')),
});

/** Saves `theme` as the visitor's choice before every page load, so the page starts in it. */
export const saveThemeBeforeLoad = async (page: Page, theme: Theme): Promise<void> => {
    await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [THEME_STORAGE_KEY, theme] as const);
};

/** The pixels of a part of the screen, as red, green, blue and alpha out of 255 each, row by row. */
export const readScreenPixels = async (page: Page, clip: Box): Promise<number[]> => {
    const screenshot = await page.screenshot({ clip });
    return page.evaluate(async (base64) => {
        const image = new Image();
        image.src = `data:image/png;base64,${base64}`;
        await image.decode();
        const canvas = new OffscreenCanvas(image.width, image.height);
        const context = canvas.getContext('2d')!;
        context.drawImage(image, 0, 0);
        return [...context.getImageData(0, 0, image.width, image.height).data];
    }, screenshot.toString('base64'));
};

/**
 * The average color of a part of the screen, as red, green and blue out of 255: what the reader sees there, whatever
 * paints it, for checks that a surface hides what lies under it.
 */
export const readAverageColor = async (page: Page, clip: Box): Promise<number[]> => {
    const pixels = await readScreenPixels(page, clip);
    const sums = [0, 0, 0];
    for (let index = 0; index < pixels.length; index += 4) {
        sums.forEach((_, channel) => (sums[channel] += pixels[index + channel]));
    }
    return sums.map((sum) => sum / (pixels.length / 4));
};

/** The largest difference between two readings of the same pixels in any one color channel, out of 255. */
export const measureLargestPixelDifference = (first: readonly number[], second: readonly number[]): number =>
    Math.max(...first.map((value, index) => Math.abs(value - second[index])));
