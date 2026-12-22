import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { REVEAL_ATTRIBUTE, REVEALED_STATE } from '../src/lib/contentReveal/contentReveal';
import type { Animal } from '../src/lib/notFoundAnimal/notFoundAnimal';
import { saveThemeBeforeLoad, THEMES } from './helpers';

/** An address that is not a Section. */
const UNKNOWN_PATH = '/no-such-page';
/** Both animals the page can show. */
const ANIMALS = ['cat', 'dog'] as const satisfies readonly Animal[];
/** Random numbers that pick each animal: the lower half of the range picks the cat, the upper half the dog. */
const RANDOM_FOR_ANIMAL: Record<Animal, number> = { cat: 0.1, dog: 0.9 };
/** Each animal's idle loop, as the CSS animations that make it up, so a missing part fails the test. */
const IDLE_LOOP_ANIMATIONS: Record<Animal, readonly string[]> = {
    cat: ['tail-swish', 'slow-blink', 'ear-twitch'],
    dog: ['tail-wag', 'pant', 'ear-flop'],
};

/** Makes the page's random pick land on `animal`, by fixing what `Math.random` returns from the first script on. */
const pickAnimalBeforeLoad = async (page: Page, animal: Animal): Promise<void> => {
    await page.addInitScript((random) => (Math.random = () => random), RANDOM_FOR_ANIMAL[animal]);
};

/** The sentence under the heading that names the animal shown. */
const findAnimalLine = (page: Page) =>
    page.getByText(/^The page you’re looking for doesn’t exist\./).filter({ visible: true });

/** The moving parts of the drawing shown, as the names of the CSS animations running on them. */
const listRunningAnimations = (page: Page): Promise<string[]> =>
    page.evaluate(() =>
        document
            .getAnimations()
            .filter((animation) => (animation.effect as KeyframeEffect).target?.closest('svg'))
            .map((animation) => (animation as CSSAnimation).animationName),
    );

test('an unknown address returns 404 and shows the Not-found page', async ({ page }) => {
    const response = await page.goto(UNKNOWN_PATH);

    expect(response?.status()).toBe(404);
    // The owner's name, as the link to Profile names it, so the test needs no name of its own.
    const profileLinkName = await page
        .getByRole('link', { name: /, Profile$/ })
        .first()
        .getAttribute('aria-label');
    const ownerName = profileLinkName!.replace(/, Profile$/, '');
    await expect(page).toHaveTitle(`Page not found · ${ownerName}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
});

for (const animal of ANIMALS) {
    test(`the line names the ${animal} when the ${animal} is picked`, async ({ page }) => {
        await pickAnimalBeforeLoad(page, animal);
        await page.goto(UNKNOWN_PATH);

        await expect(findAnimalLine(page)).toHaveText(
            `The page you’re looking for doesn’t exist. Here’s a ${animal} instead.`,
        );
        await expect(page.locator(`svg.${animal}`)).toBeVisible();
        await expect(page.locator(`svg.${animal === 'cat' ? 'dog' : 'cat'}`)).toBeHidden();
    });
}

test('View Profile leads to Profile', async ({ page }) => {
    await page.goto(UNKNOWN_PATH);

    await page.getByRole('link', { name: 'View Profile' }).click();

    await expect(page).toHaveURL('/');
});

test('Search the site opens the site search', async ({ page }) => {
    await page.goto(UNKNOWN_PATH);

    await page.getByRole('button', { name: 'Search the site' }).click();

    await expect(page.getByRole('dialog', { name: 'Search the site' })).toBeVisible();
});

test('is kept out of search engines, with no canonical URL or Link preview', async ({ page }) => {
    await page.goto(UNKNOWN_PATH);

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await expect(page.locator('meta[property^="og:"], meta[name^="twitter:"]')).toHaveCount(0);
});

test('highlights no Section', async ({ page }) => {
    await page.goto(UNKNOWN_PATH);

    await expect(page.locator('[aria-current="page"]')).toHaveCount(0);
});

for (const animal of ANIMALS) {
    test(`the ${animal} plays its idle loop once it has entered`, async ({ page }) => {
        await pickAnimalBeforeLoad(page, animal);
        await page.goto(UNKNOWN_PATH);

        await expect
            .poll(async () => (await listRunningAnimations(page)).toSorted())
            .toEqual([...IDLE_LOOP_ANIMATIONS[animal]].toSorted());
    });
}

test('the animal stops moving when reduced motion is turned on', async ({ page }) => {
    await page.goto(UNKNOWN_PATH);
    await expect.poll(() => listRunningAnimations(page)).not.toEqual([]);

    await page.emulateMedia({ reducedMotion: 'reduce' });

    await expect.poll(() => listRunningAnimations(page)).toEqual([]);
});

test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('the animal is a still drawing', async ({ page }) => {
        await pickAnimalBeforeLoad(page, 'cat');
        await page.goto(UNKNOWN_PATH);
        // Content reveal stays off, so the animal shows at once rather than entering.
        await expect(page.locator('html')).not.toHaveAttribute(REVEAL_ATTRIBUTE.enabled);
        await expect(page.locator('svg.cat')).toBeVisible();

        // Even with everything the idle loop waits for in place, the reduced-motion rule keeps it still.
        await page.evaluate(
            ({ running, revealed, animated }) => {
                document.documentElement.setAttribute(running, '');
                document.querySelector('svg.cat')!.parentElement!.setAttribute(revealed, animated);
            },
            {
                running: REVEAL_ATTRIBUTE.running,
                revealed: REVEAL_ATTRIBUTE.revealed,
                animated: REVEALED_STATE.animated,
            },
        );
        expect(await listRunningAnimations(page)).toEqual([]);
    });
});

test.describe('with JavaScript off', () => {
    test.use({ javaScriptEnabled: false });

    test('shows the cat and its line', async ({ page }) => {
        await page.goto(UNKNOWN_PATH);

        await expect(findAnimalLine(page)).toHaveText(
            'The page you’re looking for doesn’t exist. Here’s a cat instead.',
        );
        await expect(page.locator('svg.cat')).toBeVisible();
        await expect(page.locator('svg.dog')).toBeHidden();
    });

    test('hides Search the site, as nothing would open the search', async ({ page }) => {
        await page.goto(UNKNOWN_PATH);

        await expect(page.getByRole('link', { name: 'View Profile' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Search the site' })).toBeHidden();
    });
});

for (const theme of THEMES) {
    test(`has no accessibility violations in the ${theme} theme`, async ({ page }) => {
        await saveThemeBeforeLoad(page, theme);
        // A half-faded item could fail the contrast check, so content shows at once.
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto(UNKNOWN_PATH);

        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        const results = await new AxeBuilder({ page }).analyze();
        expect(results.violations).toEqual([]);
    });
}
