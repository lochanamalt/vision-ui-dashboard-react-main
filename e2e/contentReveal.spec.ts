import { expect, test, type Locator, type Page } from '@playwright/test';
import {
    REVEAL_ATTRIBUTE,
    REVEAL_DELAY_PROPERTY,
    REVEAL_ITEM_SELECTOR,
    REVEALED_STATE,
} from '../src/lib/contentReveal/contentReveal';
import { POINTER_STORAGE_KEY } from '../src/lib/background/pointerFollow';
import { measureLargestPixelDifference, readAverageColor } from './helpers';

/** The script bundle that starts content reveal on every page; Astro names it after the layout that loads it. */
const REVEAL_SCRIPT_URL = '**/_astro/SiteLayout.astro*';
/** Longer than the CSS fallback waits for the reveal script before showing everything anyway. */
const LATE_SCRIPT_DELAY_MS = 2500;

const findRevealItems = (page: Page): Locator => page.locator(REVEAL_ITEM_SELECTOR);

const findProjectCards = (page: Page): Locator =>
    page.getByRole('list', { name: 'Projects', exact: true }).locator(':scope > li');

const findProjectTypeChip = (page: Page, name: string): Locator =>
    page.getByRole('group', { name: 'Type', exact: true }).getByRole('button', { name, exact: true });

/** Waits until the reveal script is running, so the opening cascade has started. */
const waitForReveals = (page: Page): Promise<void> =>
    expect(page.locator('html')).toHaveAttribute(REVEAL_ATTRIBUTE.running, '');

/** Waits until no item is fading out, so a Filter change has settled into its final state. */
const waitForFadeOuts = (page: Page): Promise<void> =>
    expect(page.locator(`[${REVEAL_ATTRIBUTE.leaving}]`)).toHaveCount(0);

const readRevealDelay = (item: Locator): Promise<number> =>
    item.evaluate(
        (element, property) => parseFloat(getComputedStyle(element).getPropertyValue(property)),
        REVEAL_DELAY_PROPERTY,
    );

/** Records the id of every item that starts to fade out, however briefly, from here on. */
const recordFadeOuts = (page: Page): Promise<void> =>
    page.evaluate((leavingAttribute) => {
        const fadedOutIds: string[] = [];
        Object.assign(window, { fadedOutIds });
        new MutationObserver((records) =>
            records
                .map(({ target }) => target as HTMLElement)
                .filter((item) => item.hasAttribute(leavingAttribute))
                .forEach((item) => fadedOutIds.push(item.id)),
        ).observe(document.body, { subtree: true, attributeFilter: [leavingAttribute] });
    }, REVEAL_ATTRIBUTE.leaving);

const readFadedOutIds = (page: Page): Promise<string[]> =>
    page.evaluate(() => (window as unknown as { fadedOutIds: string[] }).fadedOutIds);

test('opens with a cascade of what is on screen and fades in an item below the fold when scrolled to', async ({
    page,
}) => {
    await page.goto('/experience');
    await waitForReveals(page);
    const heading = page.getByRole('heading', { level: 1 });
    const firstRole = page.getByRole('list', { name: 'Roles' }).locator(REVEAL_ITEM_SELECTOR).first();
    const lastRole = findRevealItems(page).last();

    // The heading enters first and the first Role a step after it.
    await expect(heading).toHaveAttribute(REVEAL_ATTRIBUTE.revealed, REVEALED_STATE.animated);
    await expect(firstRole).toHaveAttribute(REVEAL_ATTRIBUTE.revealed, REVEALED_STATE.animated);
    expect(await readRevealDelay(heading)).toBe(0);
    expect(await readRevealDelay(firstRole)).toBeGreaterThan(0);
    await expect(heading).toHaveCSS('opacity', '1');
    await expect(firstRole).toHaveCSS('opacity', '1');
    await expect(lastRole).not.toHaveAttribute(REVEAL_ATTRIBUTE.revealed);
    await expect(lastRole).toHaveCSS('opacity', '0');

    await lastRole.scrollIntoViewIfNeeded();
    await expect(lastRole).toHaveAttribute(REVEAL_ATTRIBUTE.revealed, REVEALED_STATE.animated);
    await expect(lastRole).toHaveCSS('opacity', '1');

    // Scrolling away and back never fades it again.
    await page.getByRole('main').evaluate((contentCard) => contentCard.scrollTo(0, 0));
    await lastRole.scrollIntoViewIfNeeded();
    await expect(lastRole).toHaveAttribute(REVEAL_ATTRIBUTE.revealed, REVEALED_STATE.animated);
    await expect(lastRole).toHaveCSS('opacity', '1');
});

test('shows an anchor target and everything above it at once', async ({ page }) => {
    await page.goto('/experience');
    const targetId = await findRevealItems(page).last().getAttribute('id');
    expect(targetId).toBeTruthy();

    // From another page, so the anchor opens a fresh load rather than jumping within the page already open.
    await page.goto('/skills');
    await page.goto(`/experience#${targetId}`);
    await waitForReveals(page);
    const revealedStates = await findRevealItems(page).evaluateAll(
        (items, revealedAttribute) => items.map((item) => item.getAttribute(revealedAttribute)),
        REVEAL_ATTRIBUTE.revealed,
    );
    expect(revealedStates.every((state) => state === REVEALED_STATE.instant)).toBe(true);
    await expect(page.locator(`#${targetId}`)).toHaveCSS('opacity', '1');
});

test('still opens with the cascade when the URL has a malformed hash', async ({ page }) => {
    await page.goto('/experience#100%');
    await waitForReveals(page);

    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading).toHaveAttribute(REVEAL_ATTRIBUTE.revealed, REVEALED_STATE.animated);
    await expect(heading).toHaveCSS('opacity', '1');
});

test('shows an item at once when the reader tabs into it', async ({ page }) => {
    await page.goto('/projects');
    await waitForReveals(page);
    const cards = findProjectCards(page);
    const lastCard = cards.last();
    await expect(lastCard).not.toHaveAttribute(REVEAL_ATTRIBUTE.revealed);

    // Starts from the last control before the last card, without scrolling, so one Tab press lands in that card.
    const cardCount = await cards.count();
    await cards
        .nth(cardCount - 2)
        .locator('a, button')
        .last()
        .evaluate((control: HTMLElement) => control.focus({ preventScroll: true }));
    await page.keyboard.press('Tab');

    await expect(lastCard.locator(':focus')).toHaveCount(1);
    await expect(lastCard).toHaveAttribute(REVEAL_ATTRIBUTE.revealed, REVEALED_STATE.instant);
    await expect(lastCard).toHaveCSS('opacity', '1');
});

test('leaves an item to its entrance when focus comes from a pointer', async ({ page }) => {
    await page.goto('/projects');
    await waitForReveals(page);
    const lastCard = findProjectCards(page).last();
    await expect(lastCard).not.toHaveAttribute(REVEAL_ATTRIBUTE.revealed);

    // Focus by a click, so the script focus that follows inherits pointer focus rather than counting as keyboard focus.
    // The heading is made focusable for this, as it has no side effects when clicked.
    const heading = page.getByRole('heading', { level: 1 });
    await heading.evaluate((element) => element.setAttribute('tabindex', '-1'));
    await heading.click();
    await expect(heading).toBeFocused();
    await lastCard
        .locator('a, button')
        .first()
        .evaluate((control: HTMLElement) => control.focus({ preventScroll: true }));

    await expect(lastCard.locator(':focus')).toHaveCount(1);
    await expect(lastCard).not.toHaveAttribute(REVEAL_ATTRIBUTE.revealed);
});

test.describe('Projects filter', () => {
    test('fades out every card on screen, then replays the entrance of every card it shows', async ({ page }) => {
        await page.goto('/projects');
        await waitForReveals(page);
        const cards = findProjectCards(page);
        // The cards the reader can see are the ones the opening cascade revealed.
        await expect(cards.first()).toHaveAttribute(REVEAL_ATTRIBUTE.revealed, REVEALED_STATE.animated);
        const onScreenIds = await cards.evaluateAll(
            (items, revealedAttribute) =>
                items.filter((item) => item.hasAttribute(revealedAttribute)).map((item) => item.id),
            REVEAL_ATTRIBUTE.revealed,
        );
        await recordFadeOuts(page);

        await findProjectTypeChip(page, 'Research & Engineering').click();
        const inertWhileFading = await page
            .locator(`[${REVEAL_ATTRIBUTE.leaving}]`)
            .evaluateAll((items) => items.map((item) => ({ id: item.id, isInert: (item as HTMLElement).inert })));
        await waitForFadeOuts(page);

        expect((await readFadedOutIds(page)).toSorted()).toEqual(onScreenIds.toSorted());
        const hiddenIds = await cards.evaluateAll((items) =>
            items.filter((item) => (item as HTMLElement).hidden).map((item) => item.id),
        );
        expect(hiddenIds.length).toBeGreaterThan(0);
        // A card that is going cannot be pressed while it fades; one that stays shown can still take focus.
        expect(inertWhileFading.length).toBeGreaterThan(0);
        for (const { id, isInert } of inertWhileFading) {
            expect(isInert).toBe(hiddenIds.includes(id));
        }
        // The first card stayed shown, so it enters again.
        const firstCard = cards.first();
        expect(hiddenIds).not.toContain(await firstCard.getAttribute('id'));
        await expect(firstCard).toHaveAttribute(REVEAL_ATTRIBUTE.revealed, REVEALED_STATE.animated);
        await expect(firstCard).toHaveCSS('opacity', '1');
    });

    test('hides cards above the screen at once, without fading them', async ({ page }) => {
        await page.goto('/projects');
        await waitForReveals(page);
        const cards = findProjectCards(page);
        const lastCard = cards.last();
        await lastCard.scrollIntoViewIfNeeded();
        await expect(lastCard).toHaveAttribute(REVEAL_ATTRIBUTE.revealed, REVEALED_STATE.animated);
        const aboveScreenIds = await cards.evaluateAll((items) =>
            items.filter((item) => item.getBoundingClientRect().bottom <= 0).map((item) => item.id),
        );
        expect(aboveScreenIds.length).toBeGreaterThan(0);
        await recordFadeOuts(page);

        // Clicked from script, as pressing or focusing the chip would scroll the page back up to the Filter.
        await findProjectTypeChip(page, 'Personal').evaluate((chip: HTMLElement) => chip.click());
        await waitForFadeOuts(page);
        expect(await page.getByRole('main').evaluate((contentCard) => contentCard.scrollTop)).toBeGreaterThan(0);

        const fadedOutIds = await readFadedOutIds(page);
        expect(fadedOutIds.filter((id) => aboveScreenIds.includes(id))).toEqual([]);
    });

    test('settles on the latest selection when it changes during a fade', async ({ page }) => {
        await page.goto('/projects');
        await waitForReveals(page);
        const firstCard = findProjectCards(page).first();
        await expect(firstCard).toHaveAttribute('id', 'wheat-phenotyping');

        await findProjectTypeChip(page, 'Personal').click();
        await expect(firstCard).toHaveAttribute(REVEAL_ATTRIBUTE.leaving, '');
        await page.getByRole('button', { name: 'Clear' }).click();
        await waitForFadeOuts(page);

        await expect(firstCard).toHaveJSProperty('hidden', false);
        await expect(firstCard).toHaveJSProperty('inert', false);
        await expect(firstCard).toHaveCSS('opacity', '1');
    });
});

test.describe('Publications filter', () => {
    test('fades out every entry on screen, then replays the entrance of every entry it shows', async ({ page }) => {
        await page.goto('/publications');
        await waitForReveals(page);
        const entries = page.getByRole('list', { name: 'Publications', exact: true }).locator(':scope > li');
        await expect(entries.first()).toHaveAttribute(REVEAL_ATTRIBUTE.revealed, REVEALED_STATE.animated);
        // Entries have no ids, so they are told apart by their position in the list.
        const readOnScreenPositions = () =>
            entries.evaluateAll(
                (items, revealedAttribute) =>
                    items.flatMap((item, position) => (item.hasAttribute(revealedAttribute) ? [position] : [])),
                REVEAL_ATTRIBUTE.revealed,
            );
        const onScreenPositions = await readOnScreenPositions();
        await recordFadeOuts(page);

        await page
            .getByRole('group', { name: 'Filter by tag' })
            .getByRole('button', { name: 'Published', exact: true })
            .click();
        await waitForFadeOuts(page);

        expect(await readFadedOutIds(page)).toHaveLength(onScreenPositions.length);
        const shownEntries = entries.locator(':scope:not([hidden])');
        expect(await shownEntries.count()).toBeLessThan(await entries.count());
        const firstShown = shownEntries.first();
        await expect(firstShown).toHaveAttribute(REVEAL_ATTRIBUTE.revealed, REVEALED_STATE.animated);
        await expect(firstShown).toHaveCSS('opacity', '1');
    });
});

test('shows everything after a short wait if the reveal script fails to load', async ({ page }) => {
    await page.route(REVEAL_SCRIPT_URL, (route) => route.abort());
    await page.goto('/experience');
    await expect(page.locator('html')).toHaveAttribute(REVEAL_ATTRIBUTE.enabled, '');
    await expect(page.locator('html')).not.toHaveAttribute(REVEAL_ATTRIBUTE.running);

    const lastRole = findRevealItems(page).last();
    await lastRole.scrollIntoViewIfNeeded();
    await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('opacity', '1');
    await expect(lastRole).toHaveCSS('opacity', '1');
});

test('shows everything at once when reduced motion is turned on after the reveal script failed', async ({ page }) => {
    await page.route(REVEAL_SCRIPT_URL, (route) => route.abort());
    await page.goto('/experience');
    const lastRole = findRevealItems(page).last();
    await expect(lastRole).toHaveCSS('opacity', '0');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(lastRole).toHaveCSS('opacity', '1');
});

test('keeps what the fallback showed when the reveal script starts late', async ({ page }) => {
    await page.route(REVEAL_SCRIPT_URL, async (route) => {
        await new Promise((resolve) => setTimeout(resolve, LATE_SCRIPT_DELAY_MS));
        await route.continue();
    });
    await page.goto('/experience', { waitUntil: 'commit' });
    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading).toHaveCSS('opacity', '1');

    await waitForReveals(page);
    await expect(heading).toHaveAttribute(REVEAL_ATTRIBUTE.revealed, REVEALED_STATE.instant);
    await expect(heading).toHaveCSS('opacity', '1');
});

test.describe('pinned heading and Filter', () => {
    /** How far apart two readings of the same spot may be, per color channel out of 255; the misplaced face was 5. */
    const COLOR_TOLERANCE = 1;
    /** How long the face may take to stop changing; a mobile screenshot alone can take seconds on a busy machine. */
    const FACE_SETTLE_TIMEOUT_MS = 10_000;

    /**
     * The average color of a strip inside the pinned heading, clear of its text, once its entrance has ended: what the
     * card's face, repainted behind the header, looks like there.
     *
     * Read until two back-to-back readings agree, as on a slow machine the face can be repainted a frame or more after the
     * entrance's animation ends. A face painted wrong but steady, as the misplaced one was, still settles and fails.
     */
    const readHeaderFaceColor = async (page: Page): Promise<number[]> => {
        const heading = page.getByRole('heading', { level: 1 });
        await expect(heading).toHaveCSS('opacity', '1');
        await expect.poll(() => heading.evaluate((element) => element.getAnimations().length)).toBe(0);
        const cardBox = (await page.getByRole('main').boundingBox())!;
        const headingBox = (await heading.boundingBox())!;
        const strip = {
            x: cardBox.x + cardBox.width * 0.6,
            y: headingBox.y + headingBox.height * 0.25,
            width: 40,
            height: headingBox.height * 0.5,
        };
        let reading: number[] = [];
        await expect
            .poll(
                async () => {
                    const firstReading = await readAverageColor(page, strip);
                    reading = await readAverageColor(page, strip);
                    return measureLargestPixelDifference(reading, firstReading);
                },
                { message: 'the face behind the heading should stop changing', timeout: FACE_SETTLE_TIMEOUT_MS },
            )
            .toBeLessThanOrEqual(COLOR_TOLERANCE);
        return reading;
    };

    // Chromium once painted it as the plain page color, without the glow, until the pointer moved.
    test('paints the card face behind the heading once it has faded in, without the pointer moving', async ({
        page,
    }) => {
        // Carried over from a page before at the glow's start, so it rests there rather than drifting, as with reduced
        // motion below.
        await page.addInitScript(
            ([key, start]) => sessionStorage.setItem(key, start),
            [POINTER_STORAGE_KEY, JSON.stringify({ x: 0.5, y: 0.3 })],
        );
        await page.goto('/projects');
        await waitForReveals(page);
        const afterEntrance = await readHeaderFaceColor(page);

        // With reduced motion nothing enters, so the face is painted once, at rest.
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.reload();
        const atRest = await readHeaderFaceColor(page);

        afterEntrance.forEach((value, channel) => {
            expect(Math.abs(value - atRest[channel]), `channel ${channel}`).toBeLessThanOrEqual(COLOR_TOLERANCE);
        });
    });

    /** Records every `translate` the heading and the Filter are drawn at, frame by frame, from here on. */
    const recordTranslates = (page: Page): Promise<void> =>
        page.evaluate(() => {
            const heading = document.querySelector('main h1')!;
            const translates = new Set<string>();
            Object.assign(window, { translates });
            const record = (): void => {
                for (const element of [heading, heading.nextElementSibling!]) {
                    translates.add(getComputedStyle(element).translate);
                }
                requestAnimationFrame(record);
            };
            record();
        });

    test('fade in with the content but never lift', async ({ page }) => {
        // As soon as the heading exists, while the opening cascade is still under way.
        await page.goto('/projects', { waitUntil: 'domcontentloaded' });
        await recordTranslates(page);
        await waitForReveals(page);
        const heading = page.getByRole('heading', { level: 1 });
        const filter = page.getByRole('group', { name: 'Type', exact: true });

        await expect(heading).toHaveAttribute(REVEAL_ATTRIBUTE.revealed, REVEALED_STATE.animated);
        await expect(heading).toHaveCSS('opacity', '1');
        await expect(filter).toBeVisible();
        const translates = await page.evaluate(() => [
            ...(window as unknown as { translates: Set<string> }).translates,
        ]);
        expect(translates).toEqual(['none']);
    });

    test('still show when the reveal script is late', async ({ page }) => {
        await page.route(REVEAL_SCRIPT_URL, async (route) => {
            await new Promise((resolve) => setTimeout(resolve, LATE_SCRIPT_DELAY_MS));
            await route.continue();
        });
        await page.goto('/projects', { waitUntil: 'commit' });

        await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('opacity', '1');
        await waitForReveals(page);
        await expect(page.getByRole('group', { name: 'Type', exact: true })).toBeVisible();
        await expect(page.locator('main h1 + .filter')).toHaveCSS('opacity', '1');
    });
});

test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('shows every item at once', async ({ page }) => {
        await page.goto('/experience');
        await expect(page.getByRole('main')).toBeVisible();
        await expect(page.locator('html')).not.toHaveAttribute(REVEAL_ATTRIBUTE.enabled);
        await expect(findRevealItems(page).last()).toHaveCSS('opacity', '1');
    });
});

test.describe('with JavaScript off', () => {
    test.use({ javaScriptEnabled: false });

    test('shows every item', async ({ page }) => {
        await page.goto('/experience');
        const opacities = await findRevealItems(page).evaluateAll((items) =>
            items.map((item) => getComputedStyle(item).opacity),
        );
        expect(opacities.length).toBeGreaterThan(0);
        expect(opacities.every((opacity) => opacity === '1')).toBe(true);
    });
});

test('opts into page transitions that hold the side panel and Top Navigation Bar still', async ({ page }) => {
    await page.goto('/experience');
    const hasPageTransition = await page.evaluate(() => {
        const findRules = (rules: CSSRuleList): CSSRule[] =>
            [...rules].flatMap((rule) => [
                rule,
                ...('cssRules' in rule ? findRules(rule.cssRules as CSSRuleList) : []),
            ]);
        return [...document.styleSheets]
            .flatMap((sheet) => findRules(sheet.cssRules))
            .some((rule) => rule.cssText.startsWith('@view-transition') && rule.cssText.includes('auto'));
    });
    expect(hasPageTransition).toBe(true);
    await expect(page.locator('#site-panel')).toHaveCSS('view-transition-name', 'side-panel');
    await expect(page.locator('.top-navigation-bar')).toHaveCSS('view-transition-name', 'top-navigation-bar');
});
