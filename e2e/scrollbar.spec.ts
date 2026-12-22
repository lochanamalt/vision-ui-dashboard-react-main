import { expect, test, type Page } from '@playwright/test';

// Playwright hides scrollbars by default, which would hide these bugs: a browser that draws scrollbars, as Chrome does
// with a mouse attached, narrows the page while one shows. Its own file, as a launch option needs its own worker.
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

/** A viewport too short to show the page whole, so the browser draws a scrollbar. */
const SCROLLING_HEIGHT = 300;

/** The width the content card keeps for its slim scrollbar: a 6px thumb in a transparent gutter. */
const CONTENT_SCROLLBAR_GUTTER = 14;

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

    // At this size the cards fit only while no scrollbar narrows them, so once one had shown they stayed taller. The
    // content card keeps room for its scrollbar, so they are laid out the same either way.
    test('lays the Skills cards out the same whether or not a scrollbar has shown', async ({ page }) => {
        const viewport = { width: 1440, height: 700 };
        await page.setViewportSize(viewport);
        await page.goto('/skills');
        const firstHeight = await measureSkillCardHeight(page);

        await page.setViewportSize({ width: viewport.width, height: SCROLLING_HEIGHT });
        await page.setViewportSize(viewport);

        // Close rather than equal, as a re-layout can round a fraction of a pixel differently; a re-wrap moves it a
        // whole row.
        expect(await measureSkillCardHeight(page)).toBeCloseTo(firstHeight, 1);
    });

    // A Full HD laptop at 125% scaling, the most common, a MacBook Air, and shorter and wider browser windows, one wide
    // enough for the larger root font size. At 1440 × 700 the CV's long hardware names wrap too often to fit.
    for (const viewport of [
        { width: 1536, height: 730 },
        { width: 1440, height: 790 },
        { width: 1680, height: 760 },
        { width: 1920, height: 700 },
    ]) {
        test(`fills the content card with the Skills cards on a ${viewport.width} × ${viewport.height} screen`, async ({
            page,
        }) => {
            await page.setViewportSize(viewport);
            await page.goto('/skills');
            const contentCard = page.getByRole('main');

            const { overflow, innerBottom } = await contentCard.evaluate((card) => ({
                overflow: card.scrollHeight - card.clientHeight,
                innerBottom: card.getBoundingClientRect().top + card.clientTop + card.clientHeight,
            }));
            const lastCard = await contentCard.getByRole('region').last().boundingBox();
            expect(overflow).toBeLessThanOrEqual(0);
            expect(innerBottom - lastCard!.y - lastCard!.height).toBeLessThanOrEqual(MAX_SPACE_UNDER_SKILL_CARDS);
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
