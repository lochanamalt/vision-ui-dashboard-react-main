import { expect, test, type Page } from '@playwright/test';

// Playwright hides scrollbars by default, which would hide these bugs: a browser that draws scrollbars, as Chrome does
// with a mouse attached, narrows the page while one shows. Its own file, as a launch option needs its own worker.
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

/** A viewport too short to show the page whole, so the browser draws a scrollbar. */
const SCROLLING_HEIGHT = 300;

/** The column's bottom padding with a little slack, rather than a band of empty space under the cards. */
const MAX_SPACE_UNDER_SKILL_CARDS = 48;

const measureSkillCardHeight = (page: Page): Promise<number> =>
    page
        .getByRole('main')
        .getByRole('region')
        .first()
        .evaluate((card) => card.getBoundingClientRect().height);

test.describe('with scrollbars drawn', () => {
    test.skip(({ isMobile }) => isMobile, 'Phones draw scrollbars over the page rather than beside it');

    // At this size the cards fit only while no scrollbar narrows them, so once one had shown they stayed taller.
    test('lays the Skills cards out the same whether or not a scrollbar has shown', async ({ page }) => {
        const viewport = { width: 1440, height: 700 };
        await page.setViewportSize(viewport);
        await page.goto('/skills');
        const firstHeight = await measureSkillCardHeight(page);

        await page.setViewportSize({ width: viewport.width, height: SCROLLING_HEIGHT });
        await page.setViewportSize(viewport);

        expect(await measureSkillCardHeight(page)).toBe(firstHeight);
    });

    // A Full HD laptop at 125% scaling, the most common, a MacBook Air, and shorter and wider browser windows, one wide
    // enough for the larger root font size. At 1440 × 700 the CV's long hardware names wrap too often to fit.
    for (const viewport of [
        { width: 1536, height: 730 },
        { width: 1440, height: 790 },
        { width: 1680, height: 760 },
        { width: 1920, height: 700 },
    ]) {
        test(`fills a ${viewport.width} × ${viewport.height} screen with the Skills cards`, async ({ page }) => {
            await page.setViewportSize(viewport);
            await page.goto('/skills');

            const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
            const lastCard = await page.getByRole('main').getByRole('region').last().boundingBox();
            expect(pageHeight).toBeLessThanOrEqual(viewport.height);
            expect(viewport.height - lastCard!.y - lastCard!.height).toBeLessThanOrEqual(MAX_SPACE_UNDER_SKILL_CARDS);
        });
    }
});
