import { expect, test, type Locator, type Page } from '@playwright/test';
import {
    findBox,
    HEADLINE,
    measureLargestPixelDifference,
    readScreenPixels,
    saveThemeBeforeLoad,
    THEME_SWITCH_NAME,
    THEMES,
    type Box,
} from './helpers';

/*
 * The shell: the side panel (or, below 900px, the Top Navigation Bar) and the content as rounded cards over the
 * background, with only the content card scrolling, inside itself, under a pinned Section heading and Filter.
 */

/** A common laptop screen once the browser's toolbars are drawn. */
const LAPTOP_VIEWPORT = { width: 1440, height: 800 };
/** Too short for the Profile to fit, so it scrolls. */
const SHORT_VIEWPORT = { width: 1440, height: 500 };
// Written out rather than read from the CSS, so the tests check the spacing the spec asks for.
const WIDE_CARD_GAP = 12;
const NARROW_CARD_GAP = 8;
/** Far enough to scroll every tested Section's content under its pinned header. */
const SCROLL_DISTANCE = 600;
// Boxes can land half a pixel apart once the browser rounds their edges.
const SUBPIXEL_TOLERANCE = 1;
/** Sections whose heading is followed by a Filter, with the Filter's first row of chips. */
const FILTERED_SECTIONS = [
    { path: '/projects', firstFilterGroup: 'Type' },
    { path: '/publications', firstFilterGroup: 'Filter by tag' },
] as const;

const findContentCard = (page: Page): Locator => page.getByRole('main');

const findHeading = (page: Page): Locator => page.getByRole('heading', { level: 1 });

/** The Filter directly under the heading, as a whole, once its first row of chips shows. */
const findFilter = (page: Page, firstFilterGroup: string): Locator =>
    findHeading(page)
        .locator('xpath=following-sibling::*[1]')
        .filter({ has: page.getByRole('group', { name: firstFilterGroup, exact: true }) });

const scrollContentCard = (page: Page, distance: number): Promise<void> =>
    findContentCard(page).evaluate((card, top) => card.scrollTo({ top, behavior: 'instant' }), distance);

const readContentCardScrollTop = (page: Page): Promise<number> =>
    findContentCard(page).evaluate((card) => card.scrollTop);

/** How far the document itself could scroll down; 0 when everything fits the window. */
const measureDocumentOverflow = (page: Page): Promise<number> =>
    page.evaluate(() => document.documentElement.scrollHeight - document.documentElement.clientHeight);

/** The content card's inside edge at the top, below its 1px edge, where pinned items sit. */
const measureContentCardInnerTop = (page: Page): Promise<number> =>
    findContentCard(page).evaluate((card) => card.getBoundingClientRect().top + card.clientTop);

/** True when the element hit at the point is the given one or inside it, so that element hides what lies under it. */
const isTopmostAt = (locator: Locator, point: { x: number; y: number }): Promise<boolean> =>
    locator.evaluate((element, { x, y }) => {
        const hit = document.elementFromPoint(x, y);
        return !!hit && element.contains(hit);
    }, point);

const expectSameBox = (actual: Box, expected: Box, description: string): void => {
    for (const edge of ['x', 'y', 'width', 'height'] as const) {
        expect(Math.abs(actual[edge] - expected[edge]), `${description}: ${edge}`).toBeLessThanOrEqual(
            SUBPIXEL_TOLERANCE,
        );
    }
};

// Measures the layout at rest, not while the opening cascade lifts items into place.
test.use({ reducedMotion: 'reduce' });

test.describe('wide screens', () => {
    test.skip(({ isMobile }) => isMobile, 'The side panel card shows from 900px');

    for (const theme of THEMES) {
        test(`floats the side panel and content cards inset from the window in the ${theme} theme`, async ({
            page,
        }) => {
            await saveThemeBeforeLoad(page, theme);
            await page.setViewportSize(LAPTOP_VIEWPORT);
            await page.goto('/experience');

            const panelBox = await findBox(page.getByRole('complementary'));
            const contentBox = await findBox(findContentCard(page));
            const cardHeight = LAPTOP_VIEWPORT.height - 2 * WIDE_CARD_GAP;
            expectSameBox(
                panelBox,
                { x: WIDE_CARD_GAP, y: WIDE_CARD_GAP, width: panelBox.width, height: cardHeight },
                'side panel',
            );
            const contentLeft = panelBox.x + panelBox.width + WIDE_CARD_GAP;
            expectSameBox(
                contentBox,
                {
                    x: contentLeft,
                    y: WIDE_CARD_GAP,
                    width: LAPTOP_VIEWPORT.width - WIDE_CARD_GAP - contentLeft,
                    height: cardHeight,
                },
                'content card',
            );
        });

        test(`scrolls only the content card, leaving the cards in place, in the ${theme} theme`, async ({ page }) => {
            await saveThemeBeforeLoad(page, theme);
            await page.setViewportSize(LAPTOP_VIEWPORT);
            await page.goto('/experience');
            const panel = page.getByRole('complementary');
            const panelBox = await findBox(panel);
            const contentBox = await findBox(findContentCard(page));

            await page.mouse.move(contentBox.x + contentBox.width / 2, contentBox.y + contentBox.height / 2);
            await page.mouse.wheel(0, SCROLL_DISTANCE);

            await expect.poll(() => readContentCardScrollTop(page)).toBeGreaterThan(0);
            expect(await measureDocumentOverflow(page)).toBeLessThanOrEqual(0);
            expect(await page.evaluate(() => window.scrollY)).toBe(0);
            expectSameBox(await findBox(panel), panelBox, 'side panel');
            expectSameBox(await findBox(findContentCard(page)), contentBox, 'content card');
        });
    }

    // Plain scroll keys, and the ones held with a modifier that browsers scroll the page with.
    for (const key of ['PageDown', 'Space', 'ArrowDown', 'End', 'Meta+ArrowDown', 'Control+End', 'Alt+ArrowDown']) {
        test(`scrolls the content card on ${key} straight after load, leaving focus where it was`, async ({ page }) => {
            await page.setViewportSize(LAPTOP_VIEWPORT);
            await page.goto('/experience');

            await page.keyboard.press(key);

            await expect.poll(() => readContentCardScrollTop(page)).toBeGreaterThan(0);
            expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
        });
    }

    test('scrolls the content card on Page Down from a side panel link, keeping focus on the link', async ({
        page,
    }) => {
        await page.setViewportSize(LAPTOP_VIEWPORT);
        await page.goto('/experience');
        await page.keyboard.press('Tab');
        const firstPanelLink = page.getByRole('complementary').getByRole('link').first();
        await expect(firstPanelLink).toBeFocused();

        await page.keyboard.press('PageDown');

        await expect.poll(() => readContentCardScrollTop(page)).toBeGreaterThan(0);
        await expect(firstPanelLink).toBeFocused();
    });

    test('scrolls the content card on Page Down after closing search', async ({ page }) => {
        await page.setViewportSize(LAPTOP_VIEWPORT);
        await page.goto('/experience');
        await page.getByRole('complementary').getByRole('button', { name: 'Search' }).click();
        await expect(page.getByRole('dialog')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(page.getByRole('dialog')).toBeHidden();

        await page.keyboard.press('PageDown');

        await expect.poll(() => readContentCardScrollTop(page)).toBeGreaterThan(0);
    });

    test('leaves Space to the theme switch and typing to the search field, scrolling nothing', async ({ page }) => {
        await page.setViewportSize(LAPTOP_VIEWPORT);
        await page.goto('/experience');
        const themeSwitch = page.getByRole('complementary').getByRole('switch', { name: THEME_SWITCH_NAME });
        const wasDark = await themeSwitch.getAttribute('aria-checked');
        await themeSwitch.focus();

        await page.keyboard.press('Space');
        await expect(themeSwitch).not.toHaveAttribute('aria-checked', wasDark!);
        await page.getByRole('complementary').getByRole('button', { name: 'Search' }).click();
        await page.keyboard.type('aws ');
        await page.keyboard.press('End');

        await expect(page.getByRole('dialog').getByRole('combobox')).toHaveValue('aws ');
        expect(await readContentCardScrollTop(page)).toBe(0);
    });

    test('starts keyboard navigation at the side panel, as before the content card scrolled itself', async ({
        page,
    }) => {
        await page.setViewportSize(LAPTOP_VIEWPORT);
        await page.goto('/experience');

        await page.keyboard.press('Tab');

        await expect(page.getByRole('complementary').getByRole('link').first()).toBeFocused();
    });

    // The content card comes before anything focusable inside it, so a keyboard reaches its scrolling on every Section.
    test('reaches the content card by Tab after the side panel, with a focus outline', async ({ page }) => {
        await page.setViewportSize(LAPTOP_VIEWPORT);
        await page.goto('/skills');
        await page.getByRole('complementary').getByRole('link').last().focus();

        await page.keyboard.press('Tab');

        await expect(findContentCard(page)).toBeFocused();
        await expect(findContentCard(page)).toHaveCSS('outline-style', 'solid');
    });

    test('fits every side panel item in its card on a short laptop screen without scrolling', async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 754 });
        await page.goto('/');

        const overflow = await page
            .getByRole('complementary')
            .evaluate((panel) => panel.scrollHeight - panel.clientHeight);
        expect(overflow).toBeLessThanOrEqual(0);
    });

    test('lets Profile’s name scroll away with its introduction', async ({ page }) => {
        await page.setViewportSize(SHORT_VIEWPORT);
        await page.goto('/');
        const name = findHeading(page);
        const restingBox = await findBox(name);

        await scrollContentCard(page, SCROLL_DISTANCE);

        await expect.poll(async () => (await findBox(name)).y).toBeLessThan(restingBox.y);
    });

    test('prints the content in full, in normal flow', async ({ page }) => {
        await page.setViewportSize(LAPTOP_VIEWPORT);
        await page.goto('/experience');
        await page.emulateMedia({ media: 'print' });

        const content = findContentCard(page);
        await expect(content).toHaveCSS('position', 'static');
        await expect(content).toHaveCSS('overflow-y', 'visible');
    });
});

test.describe('background glow', () => {
    test.use({ reducedMotion: 'no-preference' });

    /** Long enough for a drifting glow to move visibly, or for a still one to show it is not moving. */
    const WATCH_TIME_MS = 600;

    /**
     * Where the background places the glow, in pixels from the window's top-left corner. The glow's irregular shape is
     * not centered on that point, so it is read by placing a probe there rather than from the gradients.
     */
    const readGlowCenter = (page: Page): Promise<{ x: number; y: number }> =>
        page.locator('.backdrop').evaluate((backdrop) => {
            const probe = document.createElement('div');
            probe.style.cssText = 'position: fixed; left: var(--pointer-x); top: var(--pointer-y);';
            backdrop.append(probe);
            const { left, top } = getComputedStyle(probe);
            probe.remove();
            return { x: Number.parseFloat(left), y: Number.parseFloat(top) };
        });

    /**
     * Where the glow is, with the window's size and how wide the page lays out. The glow's resting place is a fraction
     * of the viewport, so a change in any of these explains a glow that moves without being drawn.
     */
    const readGlowState = (page: Page) =>
        Promise.all([
            readGlowCenter(page),
            page.evaluate(() => ({
                innerWidth: window.innerWidth,
                innerHeight: window.innerHeight,
                scrollWidth: document.documentElement.scrollWidth,
            })),
        ]).then(([center, viewport]) => ({ ...center, ...viewport }));

    /** Watches the glow without the pointer moving, keeping what it saw so a failure can say what changed. */
    const watchGlow = async (page: Page) => {
        const before = await readGlowState(page);
        await page.waitForTimeout(WATCH_TIME_MS);
        const after = await readGlowState(page);
        return { isMoving: Math.hypot(after.x - before.x, after.y - before.y) > 1, before, after };
    };

    /** True when the glow moves while the test watches it, without the pointer moving. */
    const isGlowMoving = async (page: Page): Promise<boolean> => (await watchGlow(page)).isMoving;

    test.describe('with a mouse', () => {
        test.skip(({ isMobile }) => isMobile, 'A touch screen has no pointer to follow');

        test('drifts on a first visit, then heads for the pointer once it moves and rests there', async ({ page }) => {
            await page.setViewportSize(LAPTOP_VIEWPORT);
            await page.goto('/experience');
            expect(await isGlowMoving(page)).toBe(true);

            const pointer = { x: 1100, y: 600 };
            await page.mouse.move(pointer.x, pointer.y);

            await expect
                .poll(async () => {
                    const glow = await readGlowCenter(page);
                    return Math.hypot(glow.x - pointer.x, glow.y - pointer.y);
                })
                .toBeLessThan(1);
            expect(await isGlowMoving(page)).toBe(false);
        });

        test('starts on the next page where the pointer followed a Section link, and stays there', async ({ page }) => {
            await page.setViewportSize(LAPTOP_VIEWPORT);
            await page.goto('/experience');
            const link = page.getByRole('complementary').getByRole('link', { name: 'Skills', exact: true });
            const linkBox = await findBox(link);

            await link.click();
            await page.waitForURL('**/skills');

            const glow = await readGlowCenter(page);
            expect(glow.x).toBeCloseTo(linkBox.x + linkBox.width / 2, 0);
            expect(glow.y).toBeCloseTo(linkBox.y + linkBox.height / 2, 0);
            expect(await isGlowMoving(page)).toBe(false);
        });

        test('stays still at the start with reduced motion, even after following a link', async ({ page }) => {
            await page.emulateMedia({ reducedMotion: 'reduce' });
            await page.setViewportSize(LAPTOP_VIEWPORT);
            await page.goto('/experience');
            const start = await readGlowCenter(page);
            expect(await isGlowMoving(page)).toBe(false);

            await page.getByRole('complementary').getByRole('link', { name: 'Skills', exact: true }).click();
            await page.waitForURL('**/skills');

            expect(await readGlowCenter(page)).toEqual(start);
        });
    });

    // Nothing would ever end the drift there, so it would keep the page redrawing for as long as it is open.
    test('stays still on a touch screen', async ({ page, isMobile }) => {
        test.skip(!isMobile, 'Checks a touch screen');
        await page.goto('/experience');

        const { isMoving, before, after } = await watchGlow(page);
        expect(isMoving, `glow moved from ${JSON.stringify(before)} to ${JSON.stringify(after)}`).toBe(false);
    });
});

test.describe('narrow screens', () => {
    test.skip(({ isMobile }) => !isMobile, 'The Top Navigation Bar card shows below 900px');

    for (const theme of THEMES) {
        test(`floats the Top Navigation Bar and content cards inset 8px, 8px apart, in the ${theme} theme`, async ({
            page,
        }) => {
            await saveThemeBeforeLoad(page, theme);
            await page.goto('/experience');
            const viewport = page.viewportSize()!;

            const barBox = await findBox(page.getByRole('banner'));
            const contentBox = await findBox(findContentCard(page));
            const cardWidth = viewport.width - 2 * NARROW_CARD_GAP;
            expectSameBox(
                barBox,
                { x: NARROW_CARD_GAP, y: NARROW_CARD_GAP, width: cardWidth, height: barBox.height },
                'Top Navigation Bar',
            );
            const contentTop = barBox.y + barBox.height + NARROW_CARD_GAP;
            expectSameBox(
                contentBox,
                {
                    x: NARROW_CARD_GAP,
                    y: contentTop,
                    width: cardWidth,
                    height: viewport.height - NARROW_CARD_GAP - contentTop,
                },
                'content card',
            );
        });
    }

    test('scrolls the content card while the document stays still', async ({ page }) => {
        await page.goto('/experience');
        const barBox = await findBox(page.getByRole('banner'));

        await scrollContentCard(page, SCROLL_DISTANCE);

        expect(await readContentCardScrollTop(page)).toBeGreaterThan(0);
        expect(await measureDocumentOverflow(page)).toBeLessThanOrEqual(0);
        expectSameBox(await findBox(page.getByRole('banner')), barBox, 'Top Navigation Bar');
    });

    test('opens the menu as a card lined up with the top of the content card', async ({ page }) => {
        await page.goto('/experience');
        await page.getByRole('button', { name: 'Menu' }).click();

        const menuBox = await findBox(page.getByRole('complementary'));
        const contentBox = await findBox(findContentCard(page));
        const viewport = page.viewportSize()!;
        expect(Math.abs(menuBox.y - contentBox.y)).toBeLessThanOrEqual(SUBPIXEL_TOLERANCE);
        expect(menuBox.x).toBeCloseTo(NARROW_CARD_GAP, 0);
        expect(menuBox.x + menuBox.width).toBeCloseTo(viewport.width - NARROW_CARD_GAP, 0);
        expect(menuBox.y + menuBox.height).toBeLessThanOrEqual(viewport.height - NARROW_CARD_GAP);
    });

    test('shows Profile’s greeting, name and headline in full at load', async ({ page }) => {
        await page.goto('/');
        const contentBox = await findBox(findContentCard(page));

        const greeting = page.getByText("Hi, I'm", { exact: true });
        const headline = page.getByText(HEADLINE, { exact: true }).filter({ visible: true });
        for (const part of [greeting, findHeading(page), headline]) {
            const box = await findBox(part);
            expect(box.y, `${part} starts inside the card`).toBeGreaterThanOrEqual(contentBox.y);
            expect(box.y + box.height, `${part} ends inside the card`).toBeLessThanOrEqual(
                contentBox.y + contentBox.height,
            );
        }
    });

    test('hides content at the seams under the pinned heading and between the heading and the Filter', async ({
        page,
    }) => {
        await page.goto('/projects');
        await scrollContentCard(page, SCROLL_DISTANCE);
        const heading = findHeading(page);
        const filter = findFilter(page, 'Type');
        const headingBox = await findBox(heading);
        const centerX = headingBox.x + headingBox.width / 2;
        const cardInnerTop = await measureContentCardInnerTop(page);

        expect(await isTopmostAt(heading, { x: centerX, y: cardInnerTop + 0.5 })).toBe(true);
        expect(await isTopmostAt(heading, { x: centerX, y: headingBox.y + headingBox.height - 0.5 })).toBe(true);
        expect(await isTopmostAt(filter, { x: centerX, y: headingBox.y + headingBox.height + 0.5 })).toBe(true);
    });
});

// A screen scaled by a fraction, such as a phone at 2.625 or a laptop at 125%, puts the card's clipped top edge part
// way through a pixel, which both the content and the pinned header share.
test.describe('content card top edge on a fractionally scaled screen', () => {
    test.use({ deviceScaleFactor: 2.625 });

    // How far apart two readings of the same pixel may be, per color channel out of 255; text showing through was 9.
    const EDGE_COLOR_TOLERANCE = 2;

    test('shows no text through the edge when a line of it scrolls under there', async ({ page }) => {
        await page.goto('/projects');
        const cardBox = await findBox(findContentCard(page));
        // The edge's straight part, clear of the rounded corners, and the first rows inside it.
        const edge = { x: cardBox.x + 40, y: cardBox.y, width: cardBox.width - 80, height: 3 };
        const atRest = await readScreenPixels(page, edge);

        // Puts the middle of a Project card's title on the card's inner top edge.
        const title = page.getByRole('list', { name: 'Projects', exact: true }).getByRole('heading').nth(3);
        const titleBox = await findBox(title);
        const cardInnerTop = await measureContentCardInnerTop(page);
        await scrollContentCard(page, titleBox.y + titleBox.height / 2 - cardInnerTop);
        const scrolled = await readScreenPixels(page, edge);

        expect(measureLargestPixelDifference(scrolled, atRest)).toBeLessThanOrEqual(EDGE_COLOR_TOLERANCE);
    });
});

// Each theme paints the card's face, and so the header's, with its own sheen, highlight and glow.
for (const theme of THEMES) {
    test.describe(`pinned header in the ${theme} theme`, () => {
        test.beforeEach(({ page }) => saveThemeBeforeLoad(page, theme));

        test('keeps the Section heading at the top of the content card as it scrolls', async ({ page }) => {
            await page.goto('/experience');
            const heading = findHeading(page);
            const restingBox = await findBox(heading);

            await scrollContentCard(page, SCROLL_DISTANCE);

            expect(await readContentCardScrollTop(page)).toBeGreaterThan(0);
            expectSameBox(await findBox(heading), restingBox, 'heading');
            expect(Math.abs(restingBox.y - (await measureContentCardInnerTop(page)))).toBeLessThanOrEqual(
                SUBPIXEL_TOLERANCE,
            );
        });

        for (const { path, firstFilterGroup } of FILTERED_SECTIONS) {
            test(`keeps the heading and Filter at the top of the card on ${path}, hiding content under them`, async ({
                page,
            }) => {
                await page.goto(path);
                const heading = findHeading(page);
                const filter = findFilter(page, firstFilterGroup);
                // The Filter pins under the heading's measured height, which a resize observation sets on a later frame.
                await expect
                    .poll(() =>
                        findContentCard(page).evaluate((card) => card.style.getPropertyValue('--heading-height')),
                    )
                    .not.toBe('');
                const restingHeadingBox = await findBox(heading);
                const restingFilterBox = await findBox(filter);

                await scrollContentCard(page, SCROLL_DISTANCE);

                expect(await readContentCardScrollTop(page)).toBeGreaterThan(0);
                expectSameBox(await findBox(heading), restingHeadingBox, 'heading');
                expectSameBox(await findBox(filter), restingFilterBox, 'Filter');
                // Beside the column as well as in it, as the header spans the card's full width.
                const contentBox = await findBox(findContentCard(page));
                for (const x of [contentBox.x + 4, restingHeadingBox.x + restingHeadingBox.width / 2]) {
                    const headingMiddle = { x, y: restingHeadingBox.y + restingHeadingBox.height / 2 };
                    const filterMiddle = { x, y: restingFilterBox.y + restingFilterBox.height / 2 };
                    expect(await isTopmostAt(heading, headingMiddle), `heading at x=${x}`).toBe(true);
                    expect(await isTopmostAt(filter, filterMiddle), `Filter at x=${x}`).toBe(true);
                }
            });
        }

        test('lands a linked Project card fully below the pinned heading and Filter', async ({ page }) => {
            await page.goto('/projects');
            // From the middle of the list, as the last cards sit where the card cannot scroll any further.
            const cards = page.getByRole('list', { name: 'Projects', exact: true }).locator(':scope > li');
            const cardId = await cards.nth(Math.floor((await cards.count()) / 2)).getAttribute('id');
            expect(cardId).toBeTruthy();

            // From another page, so the anchor opens a fresh load rather than jumping within the page already open.
            await page.goto('/skills');
            await page.goto(`/projects#${cardId}`);

            const filterBox = await findBox(findFilter(page, 'Type'));
            await expect
                .poll(async () => (await findBox(page.locator(`#${cardId}`))).y)
                .toBeGreaterThanOrEqual(filterBox.y + filterBox.height);
            expect(await readContentCardScrollTop(page)).toBeGreaterThan(0);
        });

        test('lands a linked Role fully below the pinned heading', async ({ page }) => {
            await page.goto('/experience');
            const roleId = await page
                .getByRole('list', { name: 'Roles' })
                .locator(':scope > li')
                .last()
                .getAttribute('id');
            expect(roleId).toBeTruthy();

            await page.goto('/skills');
            await page.goto(`/experience#${roleId}`);

            const headingBox = await findBox(findHeading(page));
            await expect
                .poll(async () => (await findBox(page.locator(`#${roleId}`))).y)
                .toBeGreaterThanOrEqual(headingBox.y + headingBox.height);
            expect(await readContentCardScrollTop(page)).toBeGreaterThan(0);
        });
    });
}
