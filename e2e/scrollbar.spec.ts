import { expect, test, type Page } from '@playwright/test';
import { measureSkillRailAndFrame } from './helpers';

// Playwright hides scrollbars by default, which would hide these bugs: a browser that draws scrollbars, as Chrome does
// with a mouse attached, narrows the page while one shows. Its own file, as a launch option needs its own worker.
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

/** A viewport too short to show the page whole, so the browser draws a scrollbar. */
const SCROLLING_HEIGHT = 300;

/** The width the content card keeps for its slim scrollbar: a 6px thumb in a transparent gutter. */
const CONTENT_SCROLLBAR_GUTTER = 14;

const measureSkillRailHeight = (page: Page): Promise<number> =>
    page.getByRole('tablist').evaluate((rail) => rail.getBoundingClientRect().height);

test.describe('with scrollbars drawn', () => {
    test.skip(({ isMobile }) => isMobile, 'Phones draw scrollbars over the page rather than beside it');

    // A scrollbar narrowing the content card once it had shown would leave the layout narrower, wrapping the rail's
    // taglines. The content card keeps room for its scrollbar, so the rail is laid out the same either way.
    test('lays the Skills rail out the same whether or not a scrollbar has shown', async ({ page }) => {
        const viewport = { width: 1440, height: 700 };
        await page.setViewportSize(viewport);
        await page.goto('/skills');
        const firstHeight = await measureSkillRailHeight(page);

        await page.setViewportSize({ width: viewport.width, height: SCROLLING_HEIGHT });
        await page.setViewportSize(viewport);

        // Close rather than equal, as a re-layout can round a fraction of a pixel differently; a re-wrap moves it a
        // whole line.
        expect(await measureSkillRailHeight(page)).toBeCloseTo(firstHeight, 1);
    });

    // A Full HD laptop at 125% scaling, the most common, a MacBook Air, and shorter and wider browser windows, one wide
    // enough for the larger root font size. At 1440 × 700 the CV's long hardware names wrap too often to fit.
    for (const viewport of [
        { width: 1536, height: 730 },
        { width: 1440, height: 790 },
        { width: 1680, height: 760 },
        { width: 1920, height: 700 },
    ]) {
        test(`keeps the Skills Section inside the content card and the panel as tall as the rail on a ${
            viewport.width
        } × ${viewport.height} screen`, async ({ page }) => {
            await page.setViewportSize(viewport);
            await page.goto('/skills');

            const contentCardInnerRight = await page
                .getByRole('main')
                .evaluate((card) => card.getBoundingClientRect().left + card.clientLeft + card.clientWidth);
            const { railBox, frameBox } = await measureSkillRailAndFrame(page);
            expect(frameBox.x + frameBox.width).toBeLessThanOrEqual(contentCardInnerRight);
            expect(frameBox.height).toBeCloseTo(railBox.height, 0);
        });
    }

    // A wide screen, and a desktop window narrow enough for the Top Navigation Bar.
    for (const viewport of [
        { width: 1440, height: 800 },
        { width: 800, height: 700 },
    ]) {
        test(`keeps the content card's scrollbar to a slim gutter inside its edge at ${viewport.width}px`, async ({
            page,
        }) => {
            await page.setViewportSize(viewport);
            await page.goto('/experience');

            const scrollbarWidth = await page
                .getByRole('main')
                .evaluate((card: HTMLElement) => card.offsetWidth - card.clientWidth - 2 * card.clientLeft);
            expect(scrollbarWidth).toBe(CONTENT_SCROLLBAR_GUTTER);
            expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(
                0,
            );
        });
    }
});
