import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { roles, type RoleId } from '../src/data/role';
import type { Technology } from '../src/data/technology';
import { FILTER_ATTRIBUTE } from '../src/lib/filter';
import { isPlaceholder } from '../src/lib/placeholder';
import { findPublishedSections, type SectionId } from '../src/lib/sections';
import { orderTechStack } from '../src/lib/techStackOrder';
import { DARK_THEME, LIGHT_THEME, THEME_STORAGE_KEY, type Theme } from '../src/lib/theme';
import { findBox, HEADLINE, saveThemeBeforeLoad, THEMES, type Box } from './helpers';

const publishedSections = findPublishedSections();
/** The bare domain every canonical and link preview URL points at, whichever host the page was served from. */
const SITE_URL = 'https://lochana-marasinghe.com';
// Written out rather than imported, so the tests check the size the spec asks for, not whatever the code says.
const LINK_PREVIEW_IMAGE_SIZE = { width: 1200, height: 630 };
// A PNG's IHDR chunk always comes first, after the 8-byte signature and its own 8-byte header, and opens with the
// image's width then height, each a 4-byte big-endian integer.
const PNG_WIDTH_OFFSET = 16;
const PNG_HEIGHT_OFFSET = 20;

/** Tall enough that the whole Profile intro is in view at every tested width. */
const VIEWPORT_HEIGHT = 900;
/**
 * The narrowest window where the Top Navigation Bar shows the full name on one line beside its buttons: 421px as
 * measured on macOS, plus 4px for the wider text Chromium lays out on Linux. One pixel narrower, it shows the first
 * name and the CV as a word instead of an icon.
 */
const FULL_NAME_FITS_FROM_WIDTH_PX = 425;
/** A window where the Top Navigation Bar shows the first name and the worded CV. */
const WORDED_CV_WIDTH_PX = FULL_NAME_FITS_FROM_WIDTH_PX - 1;
/**
 * The narrowest window where the first name still fits beside the worded CV without an ellipsis: 330px as measured
 * on macOS, rounded up for the wider text Chromium lays out on Linux.
 */
const FIRST_NAME_FITS_FROM_WIDTH_PX = 340;
/** The narrowest phone width the layout is checked at. */
const NARROWEST_PHONE_WIDTH_PX = 320;
// 899 and 900 straddle the breakpoint where the side panel collapses into the Top Navigation Bar; 1279 and 1280 the
// one where the Profile stops stacking.
/** Widths where the Profile stacks the Photo above the summary. */
const STACKED_WIDTHS = [320, 899, 900, 1279];
/** Widths where the Profile sets the Photo beside the summary, from the narrowest to the widest breakpoint. */
const SIDE_BY_SIDE_WIDTHS = [1280, 1440, 1920];
const PROFILE_WIDTHS = [...STACKED_WIDTHS, ...SIDE_BY_SIDE_WIDTHS];
const GREETING_FONT_SIZE_REM = 1.5;
/** Long enough for the headline to finish typing, with room to spare on a slow machine. */
const TYPING_TIMEOUT_MS = 10_000;
const SUMMARY =
    'I build IoT sensing and computer vision systems that help breeders and growers monitor crops in the field and ' +
    'in storage. As a PhD candidate in the Phenomics Lab at Washington State University, I deployed lightweight deep ' +
    'learning models on field camera networks for wheat breeding and a LiDAR system for early detection of potato ' +
    'rot in commercial storage.';
/**
 * What a 1440×900 laptop screen leaves the page once the browser's own toolbars are drawn; short enough to fall under
 * the `--height-small` breakpoint.
 */
const SHORT_LAPTOP_VIEWPORT = { width: 1440, height: 754 };
/** A full HD screen, taller than the Profile at every width it is shown beside the side panel. */
const TALL_DESKTOP_VIEWPORT = { width: 1920, height: 1080 };
const FOCUS_AREA_ICON_NAMES = ['Agricultural Automation', 'IoT', 'Computer Vision'] as const;
/** The Contact links, in the order they are shown. */
const CONTACT_LINKS = [
    { name: 'Email', handle: 'lochana.marasingha@wsu.edu', url: 'mailto:lochana.marasingha@wsu.edu' },
    { name: 'LinkedIn', handle: 'lochana-marasinghe', url: 'https://www.linkedin.com/in/lochana-marasinghe' },
    { name: 'GitHub', handle: 'lochanamalt', url: 'https://github.com/lochanamalt' },
] as const;
/** The Contact links the Contact Section lists: all of the CV's own. */
const CONTACT_SECTION_LINKS = CONTACT_LINKS;
const CONTACT_INTRO =
    'I’d be glad to hear about research collaborations, agricultural technology, or anything on this site. Send me a ' +
    'message here or reach out through the links below.';
// The search dialog's widest size, and the gutter it keeps on each side of a narrow screen. The site asks for 1rem (16px
// below 1920px), but browsers cap a modal dialog at `max-width: calc(100% - 6px - 2em)`, which is stricter and leaves
// 3px more on each side.
const SEARCH_DIALOG_DESKTOP_WIDTH = 720;
const SEARCH_DIALOG_MIN_NARROW_GUTTER = 16;
const SEARCH_DIALOG_MAX_NARROW_GUTTER = 19;
// Centered boxes can land half a pixel apart once the browser rounds their edges.
const SUBPIXEL_TOLERANCE = 1;
/** Digits grouped like a phone number, with or without a country code, such as +1 509 555 0123 or (509) 555-0123. */
const PHONE_NUMBER_PATTERN = /(?:\+\d{1,3}[\s.-]?)?\(?\d{2,4}\)?[\s.-]?\d{3}[\s.-]?\d{3,4}\b/;
/** A Role and one technology in its tech stack, to ask for that technology's name. */
const SAMPLE_TECH_STACK_CHIP = { roleId: 'codegen-senior', technology: 'Spring Boot' } as const satisfies {
    readonly roleId: RoleId;
    readonly technology: Technology;
};
// 1439 and 1440 straddle the breakpoint where each Role's tech stack moves into a column of its own.
/** Widths where each Role's tech stack sits below it. */
const TECH_STACK_BELOW_WIDTHS = [320, 899, 900, 1439];
/** Widths where each Role's tech stack has a column beside it. */
const TECH_STACK_BESIDE_WIDTHS = [1440, 1920];
/** Java EE's tech stack chip shares the Java logo's orange, which stands out on a dark chip as it is. */
const JAVA_ORANGE = 'rgb(231, 111, 0)';
/** PHP's brand purple, which stands out on a dark chip as it is. */
const PHP_PURPLE = 'rgb(119, 123, 180)';
/** What search results and Link previews show for each Section. */
const SEARCH_LISTINGS: Readonly<Record<SectionId, SearchListing>> = {
    profile: {
        title: `Lochana Marasinghe · ${HEADLINE}`,
        description:
            'Lochana Marasinghe is a PhD candidate at Washington State University building IoT sensing and computer ' +
            'vision systems for agriculture.',
    },
    experience: {
        title: 'Experience · Lochana Marasinghe',
        description:
            'Lochana Marasinghe’s research and industry experience: each Role, what it involved and the tech stack it ' +
            'used.',
    },
    publications: {
        title: 'Publications · Lochana Marasinghe',
        description: 'Lochana Marasinghe’s publications, each with its review status and, once published, its journal.',
    },
    presentations: {
        title: 'Presentations · Lochana Marasinghe',
        description: 'Lochana Marasinghe’s oral, poster and field day presentations, each with where it was given.',
    },
    projects: {
        title: 'Projects · Lochana Marasinghe',
        description:
            'Systems Lochana Marasinghe has built, by Project type and Tag, each with its tech stack and links.',
    },
    achievements: {
        title: 'Achievements · Lochana Marasinghe',
        description: 'Lochana Marasinghe’s competition results, each with where it was held and its year.',
    },
    service: {
        title: 'Service · Lochana Marasinghe',
        description: 'Lochana Marasinghe’s academic service, leadership and outreach.',
    },
    skills: {
        title: 'Skills · Lochana Marasinghe',
        description: 'The tools, hardware, languages and concepts Lochana Marasinghe works with, grouped by category.',
    },
    education: {
        title: 'Education · Lochana Marasinghe',
        description: 'Lochana Marasinghe’s education: each qualification with its institution, place and dates.',
    },
    contact: {
        title: 'Contact · Lochana Marasinghe',
        description: 'Get in touch with Lochana Marasinghe: send a message, or reach out by email, LinkedIn or GitHub.',
    },
};
const HIGHLIGHT_TITLES = ['3 years in industry', '4.00 CGPA'] as const;
const HIGHLIGHT_DESCRIPTIONS = [
    'Building production web software as a software engineer before moving into agricultural research.',
    'In a Ph.D. in Biological and Agricultural Engineering at Washington State University.',
] as const;

/** The theme switch for the current layout: the side panel's on desktop, the Top Navigation Bar's on mobile. */
const findVisibleThemeSwitch = (page: Page): Locator =>
    page.getByRole('switch', { name: 'Dark theme', exact: true }).filter({ visible: true });

/**
 * Everything on a page that a person, a screen reader or a link preview could read: the title, the meta tags, the text
 * of every element whether shown or hidden, and the attributes that name things. Scripts and styles are left out.
 */
const collectReadableText = (page: Page): Promise<string> =>
    page.evaluate(() => {
        const body = document.body.cloneNode(true) as HTMLElement;
        body.querySelectorAll('script, style').forEach((element) => element.remove());
        const metaContents = [...document.querySelectorAll('meta[content]')].map(
            (meta) => meta.getAttribute('content') ?? '',
        );
        const namingAttributes = [...document.querySelectorAll('[aria-label], [title], [alt]')].flatMap((element) =>
            ['aria-label', 'title', 'alt'].map((name) => element.getAttribute(name) ?? ''),
        );
        return [document.title, ...metaContents, body.textContent ?? '', ...namingAttributes].join('\n');
    });

interface SearchListing {
    readonly title: string;
    readonly description: string;
}

interface HeadTags extends SearchListing {
    readonly canonical: string;
}

/** Reads an attribute the element must have, failing on its absence rather than on a null used later. */
const readRequiredAttribute = async (locator: Locator, name: string): Promise<string> => {
    const value = await locator.getAttribute(name);
    expect(value, `${locator} has no ${name} attribute`).not.toBeNull();
    return value ?? '';
};

/** Finds a page's Open Graph (`property`) or Twitter card (`name`) meta tag by its key. */
const findMetaTag = (page: Page, key: string): Locator => page.locator(`meta[property="${key}"], meta[name="${key}"]`);

/** The tags a search engine indexes a page by. */
const readHeadTags = async (page: Page): Promise<HeadTags> => ({
    title: await page.title(),
    description: await readRequiredAttribute(page.locator('meta[name="description"]'), 'content'),
    canonical: await readRequiredAttribute(page.locator('link[rel="canonical"]'), 'href'),
});

const readPngSize = (png: Buffer): { width: number; height: number } => ({
    width: png.readUInt32BE(PNG_WIDTH_OFFSET),
    height: png.readUInt32BE(PNG_HEIGHT_OFFSET),
});

/** Records every console error or warning and uncaught exception the page produces. */
const collectConsoleProblems = (page: Page): string[] => {
    const problems: string[] = [];
    page.on('console', (message) => {
        if (message.type() === 'error' || message.type() === 'warning') {
            problems.push(`${message.type()}: ${message.text()}`);
        }
    });
    page.on('pageerror', (error) => problems.push(`uncaught: ${error.message}`));
    return problems;
};

// A saved choice selects the theme, so each Section is visited in each theme.
for (const theme of THEMES) {
    test.describe(`${theme} theme`, () => {
        test.beforeEach(({ page }) => saveThemeBeforeLoad(page, theme));

        for (const section of publishedSections) {
            test(`${section.label} renders with no console problems or accessibility violations`, async ({ page }) => {
                const consoleProblems = collectConsoleProblems(page);
                // A half-faded item could fail the contrast check, so content shows at once.
                await page.emulateMedia({ reducedMotion: 'reduce' });
                await page.goto(section.path);

                await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
                await expect(page.getByRole('main')).toBeVisible();
                const results = await new AxeBuilder({ page }).analyze();
                expect(results.violations).toEqual([]);
                expect(consoleProblems).toEqual([]);
            });
        }
    });
}

test.describe('search and Link previews', () => {
    for (const section of publishedSections) {
        test(`${section.label} has its title, description and canonical URL`, async ({ page }) => {
            await page.goto(section.path);

            expect(await readHeadTags(page)).toEqual({
                ...SEARCH_LISTINGS[section.id],
                canonical: `${SITE_URL}${section.path}`,
            });
        });

        test(`${section.label} has Open Graph and Twitter card tags with absolute URLs`, async ({ page }) => {
            await page.goto(section.path);

            const head = await readHeadTags(page);
            await expect(findMetaTag(page, 'og:title')).toHaveAttribute('content', head.title);
            await expect(findMetaTag(page, 'og:description')).toHaveAttribute('content', head.description);
            await expect(findMetaTag(page, 'og:url')).toHaveAttribute('content', head.canonical);
            await expect(findMetaTag(page, 'og:type')).toHaveAttribute('content', 'website');
            await expect(findMetaTag(page, 'og:image')).toHaveAttribute('content', new RegExp(`^${SITE_URL}/`));
            await expect(findMetaTag(page, 'og:image:width')).toHaveAttribute(
                'content',
                String(LINK_PREVIEW_IMAGE_SIZE.width),
            );
            await expect(findMetaTag(page, 'og:image:height')).toHaveAttribute(
                'content',
                String(LINK_PREVIEW_IMAGE_SIZE.height),
            );
            await expect(findMetaTag(page, 'og:image:alt')).toHaveAttribute('content', /\S/);
            await expect(findMetaTag(page, 'twitter:card')).toHaveAttribute('content', 'summary_large_image');
            await expect(findMetaTag(page, 'twitter:title')).toHaveAttribute('content', head.title);
            await expect(findMetaTag(page, 'twitter:description')).toHaveAttribute('content', head.description);
            await expect(findMetaTag(page, 'twitter:image')).toHaveAttribute(
                'content',
                await readRequiredAttribute(findMetaTag(page, 'og:image'), 'content'),
            );
        });
    }

    test('gives every Section a title and description of its own', async ({ page }) => {
        const heads: HeadTags[] = [];
        for (const section of publishedSections) {
            await page.goto(section.path);
            heads.push(await readHeadTags(page));
        }

        expect(new Set(heads.map((head) => head.title)).size).toBe(publishedSections.length);
        expect(new Set(heads.map((head) => head.description)).size).toBe(publishedSections.length);
    });

    test('drops the query string from the canonical URL of a filtered page', async ({ page }) => {
        await page.goto('/projects?tags=iot');

        expect((await readHeadTags(page)).canonical).toBe(`${SITE_URL}/projects`);
    });

    test('serves the Link preview image at the size the spec asks for', async ({ page, request }) => {
        await page.goto('/');
        const imageUrl = new URL(await readRequiredAttribute(findMetaTag(page, 'og:image'), 'content'));

        const response = await request.get(imageUrl.pathname);
        expect(response.ok()).toBe(true);
        expect(response.headers()['content-type']).toBe('image/png');
        expect(readPngSize(await response.body())).toEqual(LINK_PREVIEW_IMAGE_SIZE);
    });

    test('lists every Section in the sitemap', async ({ request }) => {
        const response = await request.get('/sitemap.xml');

        expect(response.ok()).toBe(true);
        const locations = [...(await response.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
        expect(locations).toEqual(publishedSections.map((section) => `${SITE_URL}${section.path}`));
    });

    test('points crawlers to the sitemap from robots.txt', async ({ request }) => {
        const response = await request.get('/robots.txt');

        expect(response.ok()).toBe(true);
        expect(await response.text()).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
    });

    test('serves every icon a page links to', async ({ page, request }) => {
        await page.goto('/');
        const icons = page.locator('link[rel="icon"], link[rel="apple-touch-icon"]');
        const hrefs = await icons.evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));

        expect(hrefs).toEqual(['/favicon.ico', '/favicon.svg', '/favicon-192.png', '/apple-touch-icon.png']);
        for (const href of hrefs) {
            const response = await request.get(href);
            expect(response.ok(), href).toBe(true);
            expect(response.headers()['content-type'], href).toMatch(/^image\//);
        }
    });

    test('gives search engines the Photo in every crop from the Profile structured data', async ({ page, request }) => {
        await page.goto('/');
        const structuredData = JSON.parse(
            (await page.locator('script[type="application/ld+json"]').textContent()) ?? '',
        );

        expect(structuredData['@type']).toBe('ProfilePage');
        expect(structuredData.mainEntity.image).toHaveLength(3);
        for (const imageUrl of structuredData.mainEntity.image as string[]) {
            expect(imageUrl).toMatch(new RegExp(`^${SITE_URL}/`));
            const response = await request.get(new URL(imageUrl).pathname);
            expect(response.ok(), imageUrl).toBe(true);
            expect(response.headers()['content-type'], imageUrl).toBe('image/jpeg');
        }
    });
});

// The device's own width, then, on mobile, one where the Top Navigation Bar shows the CV as a word, not an icon.
for (const viewportWidth of [undefined, WORDED_CV_WIDTH_PX]) {
    const atWidth = viewportWidth === undefined ? '' : ` at ${viewportWidth}px`;
    const title = `Download CV is visible and downloads the CV under its own filename${atWidth}`;
    test(title, async ({ page, isMobile }) => {
        if (viewportWidth !== undefined) {
            test.skip(!isMobile, 'Only the Top Navigation Bar changes the CV’s form by width');
            await page.setViewportSize({ width: viewportWidth, height: VIEWPORT_HEIGHT });
        }
        await page.goto('/');

        const cvLink = page.getByRole('link', { name: 'Download CV' }).filter({ visible: true });
        await expect(cvLink).toHaveCount(1);
        // Headless Chromium downloads PDFs regardless; real browsers open them inline without this attribute.
        await expect(cvLink).toHaveAttribute('download');
        const [download] = await Promise.all([page.waitForEvent('download'), cvLink.click()]);
        expect(download.suggestedFilename()).toBe('Lochana_Academic_CV.pdf');
    });
}

test.describe('Profile', () => {
    test('greets the visitor above the name, keeping the heading exactly the name', async ({ page }) => {
        await page.goto('/');

        const heading = page.getByRole('heading', { level: 1 });
        await expect(heading).toHaveText('Lochana Marasinghe', { useInnerText: true });
        const greeting = page.getByText("Hi, I'm", { exact: true });
        await expect(greeting).toBeVisible();
        const [greetingBox, headingBox] = await Promise.all([findBox(greeting), findBox(heading)]);
        expect(greetingBox.y + greetingBox.height).toBeLessThanOrEqual(headingBox.y);
    });

    test('sets the greeting in the monospace label font at 1.5rem', async ({ page }) => {
        await page.goto('/');

        const { fontFamily, fontSizeInRem } = await page.getByText("Hi, I'm", { exact: true }).evaluate((greeting) => {
            const rootFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
            const style = getComputedStyle(greeting);
            return { fontFamily: style.fontFamily, fontSizeInRem: parseFloat(style.fontSize) / rootFontSize };
        });
        expect(fontFamily).toContain('monospace');
        expect(fontSizeInRem).toBe(GREETING_FONT_SIZE_REM);
    });

    test('shows the headline under the name', async ({ page }) => {
        await page.goto('/');

        await expect(page.getByRole('main').locator('.headline')).toBeVisible();
        await expect(page.getByRole('main').locator('.headline')).toMatchAriaSnapshot(
            `- paragraph: ${JSON.stringify(HEADLINE)}`,
        );
    });

    test('gives screen readers the whole headline while it is being typed', async ({ page }) => {
        await page.goto('/');
        const headline = page.getByRole('main').locator('.headline');

        await expect(headline).toHaveAttribute('data-typing');
        await expect(headline).toMatchAriaSnapshot(`- paragraph: ${JSON.stringify(HEADLINE)}`);
    });

    test('types the headline out once, then leaves it as plain text', async ({ page }) => {
        await page.goto('/');
        const headline = page.getByRole('main').locator('.headline');

        await expect(headline.locator('.headline-typed')).toHaveText(/^.+$/);
        await expect(headline).not.toHaveAttribute('data-typing', { timeout: TYPING_TIMEOUT_MS });
        await expect(headline.locator('span')).toHaveCount(0);
        await expect(headline).toHaveText(HEADLINE);
    });

    test('shows the whole headline at once when motion is reduced', async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto('/');
        const headline = page.getByRole('main').locator('.headline');

        await expect(headline).toHaveText(HEADLINE);
        await expect(headline).not.toHaveAttribute('data-typing');
        await expect(headline.locator('span')).toHaveCount(0);
    });

    test('shows the approved summary in full', async ({ page }) => {
        await page.goto('/');

        await expect(findProfileSummary(page)).toHaveText(SUMMARY);
    });

    test('shows the Photo as an optimised image described for screen readers', async ({ page }) => {
        await page.goto('/');

        const photo = findProfilePhoto(page);
        await expect(photo).toBeVisible();
        await expect(photo).toHaveAccessibleName(/smiling/);
        await expect(photo).toHaveAttribute('src', /^\/_astro\/.+\.webp$/);
    });

    test('does not ship the original Photo', async ({ request }) => {
        const response = await request.get('/photo.png');

        expect(response.status()).toBe(404);
    });

    test.describe('at every width', () => {
        test.skip(({ isMobile }) => isMobile, 'Checks widths independently of the device');
        // Measures the layout at rest, not while the opening cascade lifts the Photo and summary into place.
        test.use({ reducedMotion: 'reduce' });

        for (const width of STACKED_WIDTHS) {
            test(`stacks the Photo above the summary at ${width}px`, async ({ page }) => {
                await openProfileAt(page, width);

                const { photoBox, summaryBox } = await measurePhotoAndSummary(page);
                expect(photoBox.y + photoBox.height).toBeLessThanOrEqual(summaryBox.y);
            });

            test(`centres the Photo over the summary at ${width}px`, async ({ page }) => {
                await openProfileAt(page, width);

                const { photoBox, summaryBox } = await measurePhotoAndSummary(page);
                const photoCentre = photoBox.x + photoBox.width / 2;
                expect(photoCentre).toBeCloseTo(summaryBox.x + summaryBox.width / 2, 0);
            });
        }

        // The narrowest side-by-side width, where the summary has the least room.
        test('keeps the summary readable beside the Photo at 1280px', async ({ page }) => {
            await openProfileAt(page, SIDE_BY_SIDE_WIDTHS[0]);

            // Averages over every line, the short last one included, so it slightly understates a full line.
            const charactersPerLine = await findProfileSummary(page).evaluate((summary) => {
                const text = document.createRange();
                text.selectNodeContents(summary);
                const lineTops = new Set([...text.getClientRects()].map((line) => Math.round(line.top)));
                return (summary.textContent ?? '').length / lineTops.size;
            });
            expect(charactersPerLine).toBeGreaterThanOrEqual(MIN_READABLE_CHARACTERS_PER_LINE);
        });

        for (const width of SIDE_BY_SIDE_WIDTHS) {
            test(`sets the Photo beside the summary at ${width}px`, async ({ page }) => {
                await openProfileAt(page, width);

                const { photoBox, summaryBox } = await measurePhotoAndSummary(page);
                expect(summaryBox.x + summaryBox.width).toBeLessThanOrEqual(photoBox.x);
                expect(photoBox.y).toBeLessThan(summaryBox.y + summaryBox.height);
                expect(summaryBox.y).toBeLessThan(photoBox.y + photoBox.height);
            });
        }

        for (const width of SIDE_BY_SIDE_WIDTHS) {
            test(`centres the Photo against the summary, Highlights and Profile actions at ${width}px`, async ({
                page,
            }) => {
                await openProfileAt(page, width);

                const [{ photoBox, summaryBox }, highlightsBox, actionsBox] = await Promise.all([
                    measurePhotoAndSummary(page),
                    findBox(findProfileHighlights(page)),
                    findBox(findProfileActions(page)),
                ]);
                expect(highlightsBox.x + highlightsBox.width).toBeLessThanOrEqual(photoBox.x);
                expect(actionsBox.x + actionsBox.width).toBeLessThanOrEqual(photoBox.x);
                const columnCentre = (summaryBox.y + actionsBox.y + actionsBox.height) / 2;
                expect(Math.abs(photoBox.y + photoBox.height / 2 - columnCentre)).toBeLessThanOrEqual(
                    CENTRING_TOLERANCE_PX,
                );
            });
        }

        for (const width of PROFILE_WIDTHS) {
            test(`reads summary, then Highlights, then Profile actions at ${width}px`, async ({ page }) => {
                await openProfileAt(page, width);

                const [summaryBox, highlightsBox, actionsBox] = await Promise.all([
                    findBox(findProfileSummary(page)),
                    findBox(findProfileHighlights(page)),
                    findBox(findProfileActions(page)),
                ]);
                expect(highlightsBox.y).toBeGreaterThanOrEqual(summaryBox.y + summaryBox.height);
                expect(actionsBox.y).toBeGreaterThanOrEqual(highlightsBox.y + highlightsBox.height);
            });
        }

        test('fits both Highlights on one row once there is room', async ({ page }) => {
            await openProfileAt(page, 1440);

            const highlights = findProfileHighlights(page);
            const [firstBox, secondBox] = await Promise.all([
                findBox(highlights.getByText(HIGHLIGHT_TITLES[0], { exact: true })),
                findBox(highlights.getByText(HIGHLIGHT_TITLES[1], { exact: true })),
            ]);
            expect(secondBox.y).toBe(firstBox.y);
        });

        test('centres each Highlight and gives both the same size', async ({ page }) => {
            await openProfileAt(page, 1440);

            const cards = findProfileHighlights(page).locator('> *');
            for (const card of await cards.all()) {
                await expect(card).toHaveCSS('text-align', 'center');
            }
            const [firstBox, secondBox] = await Promise.all([findBox(cards.nth(0)), findBox(cards.nth(1))]);
            expect(secondBox.height).toBe(firstBox.height);
            await expect(cards.nth(1).locator('strong')).toHaveCSS(
                'font-size',
                await cards
                    .nth(0)
                    .locator('strong')
                    .evaluate((title) => getComputedStyle(title).fontSize),
            );
        });

        test('keeps the Profile actions smaller than the Highlights', async ({ page }) => {
            await openProfileAt(page, 1440);

            const [highlightBox, actionBox] = await Promise.all([
                // A Highlight is a link only once its Section is published, so each card is found as a direct child.
                findBox(findProfileHighlights(page).locator('> *').first()),
                findBox(findProfileActions(page).getByRole('link').first()),
            ]);
            expect(actionBox.height).toBeLessThan(highlightBox.height);
        });
    });

    test('shows exactly two Highlights: years in industry and the Ph.D. CGPA', async ({ page }) => {
        await page.goto('/');

        const highlights = findProfileHighlights(page);
        await expect(highlights.locator('strong')).toHaveText([...HIGHLIGHT_TITLES]);
        await expect(highlights.locator('span')).toHaveText([...HIGHLIGHT_DESCRIPTIONS]);
    });

    test('offers email, LinkedIn, GitHub and My Projects as Profile actions, in that order', async ({ page }) => {
        await page.goto('/');

        const links = findProfileActions(page).getByRole('link');
        await expect(links).toHaveText(['Email', 'LinkedIn', 'GitHub', 'My Projects']);
        const expectedUrls = [
            'mailto:lochana.marasingha@wsu.edu',
            'https://www.linkedin.com/in/lochana-marasinghe',
            'https://github.com/lochanamalt',
            '/projects',
        ];
        for (const [index, url] of expectedUrls.entries()) {
            await expect(links.nth(index)).toHaveAttribute('href', url);
        }
    });

    test('shows a floating chat button that opens Contact', async ({ page }) => {
        await page.goto('/');

        const fab = page.getByRole('link', { name: 'Send a message' });
        await expect(fab).toBeVisible();
        const position = await fab.evaluate((element) => getComputedStyle(element).position);
        expect(position).toBe('fixed');
        await fab.click();
        await expect(page).toHaveURL(/\/contact$/);
    });

    test('shows the floating chat button only on Profile', async ({ page }) => {
        await page.goto('/contact');

        await expect(page.getByRole('link', { name: 'Send a message' })).toHaveCount(0);
    });
});

/**
 * Below this many characters a line, a paragraph reads as a narrow column rather than prose. It is 35 rather than 40
 * to leave room for wider fallback fonts, such as the CI runner's.
 */
const MIN_READABLE_CHARACTERS_PER_LINE = 35;

/** The brand marks fill their 24×24 grid, so a Contact link icon drawn shorter looks undersized beside them. */
const MIN_CONTACT_LINK_ICON_HEIGHT = 20;

/** Allows for sub-pixel rounding when comparing two centres. */
const CENTRING_TOLERANCE_PX = 1;

const openProfileAt = async (page: Page, width: number): Promise<void> => {
    await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
    await page.goto('/');
};

const findProfilePhoto = (page: Page): Locator => page.getByRole('img', { name: /^Lochana Marasinghe / });

const findProfileSummary = (page: Page): Locator => page.getByText(/^I build IoT sensing /);

const findProfileHighlights = (page: Page): Locator => page.getByRole('region', { name: 'Highlights' });

const findProfileActions = (page: Page): Locator => page.getByRole('list', { name: 'Profile actions' });

const findSidePanel = (page: Page): Locator => page.getByRole('complementary');

/** How far the content card, which scrolls inside itself, could scroll down; 0 when the Section fits it. */
const measureContentCardOverflow = (page: Page): Promise<number> =>
    page.getByRole('main').evaluate((card) => card.scrollHeight - card.clientHeight);

/** The Focus area icons in the side panel, in the order they are shown. */
const findFocusAreaIcons = (page: Page): Locator =>
    findSidePanel(page).getByRole('list', { name: 'Focus areas' }).getByRole('button');

/** The Contact links in the side panel, in the order they are shown. */
const findContactLinks = (page: Page): Locator =>
    findSidePanel(page).getByRole('list', { name: 'Contact links' }).getByRole('link');

const measurePhotoAndSummary = async (page: Page): Promise<{ photoBox: Box; summaryBox: Box }> => {
    const [photoBox, summaryBox] = await Promise.all([
        findBox(findProfilePhoto(page)),
        findBox(findProfileSummary(page)),
    ]);
    return { photoBox, summaryBox };
};

/** The Publications list's entries, leaving out the tag pills nested inside each one. */
const findPublicationEntries = (page: Page): Locator =>
    page
        .getByRole('list', { name: 'Publications' })
        .getByRole('listitem')
        .filter({ has: page.getByRole('heading') });

const expectShownCount = async (page: Page, count: string): Promise<void> => {
    await expect(page.getByText(count, { exact: true })).toBeVisible();
};

test.describe('Publications', () => {
    test('shows every Publication with its review status exactly as the CV states it', async ({ page }) => {
        await page.goto('/publications');

        const expectedTags = [['Submitted'], ['Submitted'], ['Published']];
        const entries = findPublicationEntries(page);
        await expect(entries).toHaveCount(expectedTags.length);
        for (const [index, tags] of expectedTags.entries()) {
            await expect(entries.nth(index).getByRole('list', { name: 'Tags' }).getByRole('listitem')).toHaveText(tags);
        }
    });

    test('bolds Lochana’s name in every author list', async ({ page }) => {
        await page.goto('/publications');

        await expect(findPublicationEntries(page).locator('.authors strong')).toHaveText([
            'Marasinghe, L.',
            'Marasinghe, L.',
            'Marasinghe, L.T.',
        ]);
    });

    test('names the journal of a published Publication, and leaves a submitted one unlinked', async ({ page }) => {
        await page.goto('/publications');
        const entries = findPublicationEntries(page);

        const published = entries.filter({ hasText: 'Discover Agriculture' });
        await expect(published.getByRole('heading')).toBeVisible();

        const submitted = entries.filter({ hasText: 'Early Potato Rot Detection' });
        await expect(submitted.getByRole('heading')).toBeVisible();
        await expect(submitted.getByRole('link')).toHaveCount(0);
    });

    test('filters by any selected tag, keeping the selection and count in step with the URL', async ({ page }) => {
        await page.goto('/publications');
        const tagFilter = page.getByRole('group', { name: 'Filter by tag' });
        const entries = findPublicationEntries(page);
        const clearButton = page.getByRole('button', { name: 'Clear', includeHidden: true });
        await expect(clearButton).toBeHidden();

        await tagFilter.getByRole('button', { name: 'Submitted' }).click();
        await expect(clearButton).toBeVisible();
        await expect(entries.filter({ visible: true })).toHaveCount(2);
        await expectShownCount(page, '2 of 3 publications');
        await expect(page).toHaveURL('/publications?tags=submitted');

        // Selected after Submitted, but the URL keeps the fixed tag order so a selection always has the same link.
        await tagFilter.getByRole('button', { name: 'Published' }).click();
        await expect(entries.filter({ visible: true })).toHaveCount(3);
        await expect(page).toHaveURL('/publications?tags=published,submitted');

        await clearButton.click();
        await expect(clearButton).toBeHidden();
        // Clear hides itself, so focus must land on a chip instead of being dropped to the page.
        await expect(tagFilter.getByRole('button').first()).toBeFocused();
        await expect(entries.filter({ visible: true })).toHaveCount(3);
        await expectShownCount(page, '3 of 3 publications');
        await expect(page).toHaveURL('/publications');
        await expect(tagFilter.getByRole('button', { pressed: true })).toHaveCount(0);
    });

    test('restores the selection from the URL, ignoring unknown and duplicate tags', async ({ page }) => {
        await page.goto('/publications?tags=submitted,no-such-tag,submitted');

        await expect(page.getByRole('button', { name: 'Submitted', pressed: true })).toBeVisible();
        await expect(findPublicationEntries(page).filter({ visible: true })).toHaveCount(2);
        await expectShownCount(page, '2 of 3 publications');
        await expect(page).toHaveURL('/publications?tags=submitted');
    });

    test('does not announce the count on load when nothing is selected', async ({ page }) => {
        // The count is a live region, so rewriting it on load would make some screen readers read it out unprompted.
        const countSelector = `[${FILTER_ATTRIBUTE.count}]`;
        await page.addInitScript((selector) => {
            // Parsing only adds the count's text; replacing it is what removes the old text node.
            new MutationObserver((mutations) => {
                const isCountReplaced = mutations.some(
                    (mutation) =>
                        mutation.target instanceof Element &&
                        mutation.target.matches(selector) &&
                        mutation.removedNodes.length > 0,
                );
                if (isCountReplaced) {
                    document.documentElement.dataset.countChanged = 'true';
                }
            }).observe(document, { childList: true, subtree: true });
        }, countSelector);
        await page.goto('/publications');

        // Guards the observer against a stale selector, which would let this test pass without watching anything.
        await expect(page.locator(countSelector)).toHaveText('3 of 3 publications');
        await expect(page.locator('html')).not.toHaveAttribute('data-count-changed');
    });

    test.describe('with JavaScript off', () => {
        test.use({ javaScriptEnabled: false });

        test('shows every Publication and no filter', async ({ page }) => {
            await page.goto('/publications?tags=submitted');

            await expect(findPublicationEntries(page).filter({ visible: true })).toHaveCount(3);
            await expect(page.getByRole('group', { name: 'Filter by tag' })).toBeHidden();
        });
    });
});

test.describe('Experience', () => {
    test('shows every Role’s tech stack as chips named after each technology, grouped by category', async ({
        page,
    }) => {
        await page.goto('/experience');

        for (const { id, techStack } of roles) {
            const technologies = techStack === undefined || isPlaceholder(techStack) ? [] : orderTechStack(techStack);
            const chips = findTechStack(page, id).getByRole('button');
            await expect(chips, `${id}'s tech stack`).toHaveCount(technologies.length);
            for (const [index, technology] of technologies.entries()) {
                await expect(chips.nth(index)).toHaveAccessibleName(technology);
            }
        }
    });

    test('groups each Role’s tech stack by category, languages first and tools last', async ({ page }) => {
        await page.goto('/experience');

        const chips = findTechStack(page, 'effective-solutions-intern').getByRole('button');
        const technologies = ['HTML', 'JavaScript', 'MySQL', 'Node.js', 'Bitbucket'];
        await expect(chips).toHaveCount(technologies.length);
        for (const [index, technology] of technologies.entries()) {
            await expect(chips.nth(index)).toHaveAccessibleName(technology);
        }
    });

    test('shows the research Role’s advisor and dissertation focus, and no tech stack, as the CV names none', async ({
        page,
    }) => {
        await page.goto('/experience');

        const role = page.locator('#wsu');
        await expect(role.getByText('Advisor: Sindhuja Sankaran (Ph.D.)')).toBeVisible();
        await expect(
            role.getByText('Dissertation focus: IoT-based sensor systems in agricultural applications.'),
        ).toBeVisible();
        await expect(findTechStack(page, 'wsu')).toHaveCount(0);
    });

    test('draws each Role’s tech stack in its brand colours, as the Projects page does', async ({ page }) => {
        await page.goto('/experience');

        const color = await readIconColor(
            findTechStack(page, 'codegen').getByRole('button', { name: 'Java EE', exact: true }),
        );

        expect(color).toBe(JAVA_ORANGE);
    });

    test('shows no technology’s name until one is asked for', async ({ page }) => {
        await page.goto('/experience');

        await expectSampleTechnologyNameShown(page, false);
    });

    test.describe('on a desktop', () => {
        test.skip(({ isMobile }) => isMobile, 'Checks widths, hover and keyboard focus independently of the device');

        test('shows a technology’s name as a tooltip on hover', async ({ page }) => {
            await page.goto('/experience');

            await findSampleTechStackChip(page).hover();
            await expectSampleTechnologyNameShown(page, true);
        });

        test('shows a technology’s name as a tooltip on keyboard focus', async ({ page }) => {
            await page.goto('/experience');

            await findSampleTechStackChip(page).focus();
            await expectSampleTechnologyNameShown(page, true);
        });

        for (const width of TECH_STACK_BESIDE_WIDTHS) {
            test(`sets the tech stack in a column beside the Role at ${width}px`, async ({ page }) => {
                await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
                await page.goto('/experience');

                const { bulletsBox, techStackBox } = await measureBulletsAndTechStack(page);
                expect(techStackBox.x).toBeGreaterThanOrEqual(bulletsBox.x + bulletsBox.width);
            });
        }

        for (const width of TECH_STACK_BELOW_WIDTHS) {
            test(`sets the tech stack below the Role at ${width}px`, async ({ page }) => {
                await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
                await page.goto('/experience');

                const { bulletsBox, techStackBox } = await measureBulletsAndTechStack(page);
                expect(techStackBox.y).toBeGreaterThanOrEqual(bulletsBox.y + bulletsBox.height);
            });
        }
    });

    test.describe('on a touch screen', () => {
        test.use({ hasTouch: true });

        test('shows a technology’s name as a tooltip on tap', async ({ page }) => {
            await page.goto('/experience');

            await findSampleTechStackChip(page).tap();
            await expectSampleTechnologyNameShown(page, true);
        });
    });
});

test.describe('Education', () => {
    test('shows every qualification, newest first, with its institution, place, dates and detail', async ({ page }) => {
        await page.goto('/education');

        const expectedQualifications = [
            {
                title: 'Ph.D. in Biological and Agricultural Engineering - Agricultural Automation',
                details: [
                    'Washington State University (WSU)',
                    'Pullman, WA, USA',
                    'Jan 2024 – Present',
                    'CGPA: 4.00/4.00',
                ],
            },
            {
                title: 'Postgraduate Diploma in Computer Science',
                details: ['University of Moratuwa', 'Sri Lanka', 'Jan 2021 – Aug 2022', 'OGPA: 3.75/4.20'],
            },
            {
                title: 'B.Sc.(Hons) in Electrical and Information Engineering',
                details: ['University of Ruhuna', 'Sri Lanka', 'Jan 2016 – Mar 2020', 'OGPA: 3.64/4.00'],
            },
            {
                title: 'Diploma in Software Engineering',
                details: ['IDM Achievers International Campus', 'Sri Lanka', 'Feb 2015 – Dec 2015'],
            },
        ];
        const entries = page.getByRole('list', { name: 'Qualifications' }).getByRole('listitem');
        await expect(entries).toHaveCount(expectedQualifications.length);
        for (const [index, { title, details }] of expectedQualifications.entries()) {
            const entry = entries.nth(index);
            await expect(entry.getByRole('heading', { level: 2 })).toHaveText(title);
            for (const detail of details) {
                await expect(entry.getByText(detail, { exact: true })).toBeVisible();
            }
        }
    });

    test('is linked in the navigation', async ({ page }) => {
        await page.goto('/');

        // Included while hidden, as the navigation sits behind the menu button on mobile.
        await expect(
            page
                .getByRole('navigation', { name: 'Sections', includeHidden: true })
                .getByRole('link', { name: 'Education', includeHidden: true }),
        ).toHaveAttribute('href', '/education');
    });
});

test.describe('Contact', () => {
    test('leads with the intro, then the CV’s Contact links with their label and handle', async ({ page }) => {
        await page.goto('/contact');

        await expect(page.getByRole('main').getByText(CONTACT_INTRO, { exact: true })).toBeVisible();
        const links = page.getByRole('main').getByRole('list', { name: 'Contact links' }).getByRole('link');
        await expect(links).toHaveCount(CONTACT_SECTION_LINKS.length);
        for (const [index, { name, handle, url }] of CONTACT_SECTION_LINKS.entries()) {
            await expect(links.nth(index)).toHaveAccessibleName(`${name} ${handle}`);
            await expect(links.nth(index)).toHaveAttribute('href', url);
        }
    });

    test('offers the Contact form with a labelled Name, Email and Message, all required', async ({ page }) => {
        await page.goto('/contact');

        const form = page.getByRole('form', { name: 'Contact form' });
        for (const name of ['Name', 'Email', 'Message']) {
            await expect(form.getByRole('textbox', { name, exact: true })).toHaveAttribute('required');
        }
        await expect(form.getByRole('button', { name: 'Send Message' })).toBeVisible();
    });

    test('copies the email address and announces it', async ({ page, context }) => {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await page.goto('/contact');

        await page.getByRole('button', { name: 'Copy email address' }).click();

        await expect(page.getByRole('status').filter({ hasText: 'Email address copied' })).toBeAttached();
        expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(CONTACT_SECTION_LINKS[0].handle);
    });

    test('leaves only the email link when the Clipboard API is unavailable', async ({ page }) => {
        await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
        await page.goto('/contact');

        await expect(page.getByRole('button', { name: 'Copy email address' })).toHaveCount(0);
        await expect(page.getByRole('main').getByRole('link', { name: /^Email/ })).toHaveAttribute(
            'href',
            CONTACT_SECTION_LINKS[0].url,
        );
    });

    test('is linked in the navigation', async ({ page }) => {
        await page.goto('/');

        // Included while hidden, as the navigation sits behind the menu button on mobile.
        await expect(
            page
                .getByRole('navigation', { name: 'Sections', includeHidden: true })
                .getByRole('link', { name: 'Contact', includeHidden: true }),
        ).toHaveAttribute('href', '/contact');
    });

    // A phone number never belongs on the site.
    for (const section of publishedSections) {
        test(`shows no phone number on ${section.label}`, async ({ page }) => {
            await page.goto(section.path);

            await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
            expect(await collectReadableText(page)).not.toMatch(PHONE_NUMBER_PATTERN);
        });
    }

    test.describe('at every width', () => {
        test.skip(({ isMobile }) => isMobile, 'Checks widths independently of the device');

        const measureLinksAndForm = async (page: Page, width: number): Promise<{ linksBox: Box; formBox: Box }> => {
            await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
            await page.goto('/contact');
            const [linksBox, formBox] = await Promise.all([
                findBox(page.getByRole('main').getByRole('list', { name: 'Contact links' })),
                findBox(page.getByRole('form', { name: 'Contact form' })),
            ]);
            return { linksBox, formBox };
        };

        for (const width of STACKED_WIDTHS) {
            test(`stacks the Contact form below the Contact links at ${width}px`, async ({ page }) => {
                const { linksBox, formBox } = await measureLinksAndForm(page, width);

                expect(linksBox.y + linksBox.height).toBeLessThanOrEqual(formBox.y);
            });
        }

        for (const width of SIDE_BY_SIDE_WIDTHS) {
            test(`sets the Contact form beside the Contact links at ${width}px`, async ({ page }) => {
                const { linksBox, formBox } = await measureLinksAndForm(page, width);

                expect(linksBox.x + linksBox.width).toBeLessThanOrEqual(formBox.x);
            });
        }
    });
});

test.describe('Achievements', () => {
    test('shows every competition result, newest first, with where it was held, the placing and the year', async ({
        page,
    }) => {
        await page.goto('/achievements');

        const expectedAchievements = [
            {
                id: 'three-minute-thesis-2026',
                title: 'Department Level 3MT Thesis Competition',
                details: ['WSU, USA', 'Second Runners-up', '2026'],
            },
            { id: 'agathon-2025', title: 'AgAID Digital AgATHON', details: ['WSU, USA', 'First Runners-up', '2025'] },
            {
                id: 'sky-of-icarus-2019',
                title: 'Sky of Icarus Inter-University Drone Competition',
                details: ['Sri Lanka', 'Second Runners-up', '2019'],
            },
            {
                id: 'hackadev-2018',
                title: 'HackADev National Youth Software Competition',
                details: ['Sri Lanka', 'Finalist', '2018'],
            },
            { id: 'hackx-2018', title: 'HackX Inter-University Hackathon', details: ['Sri Lanka', 'Finalist', '2018'] },
            {
                id: 'xbotix-2017',
                title: 'XbotiX Inter-University Robotic Competition',
                details: ['Sri Lanka', 'First Runners-up', '2017'],
            },
        ];
        const entries = page.getByRole('list', { name: 'Achievements' }).getByRole('listitem');
        await expect(entries).toHaveCount(expectedAchievements.length);
        for (const [index, { id, title, details }] of expectedAchievements.entries()) {
            const entry = entries.nth(index);
            await expect(entry).toHaveAttribute('id', id);
            await expect(entry.getByRole('heading', { level: 2 })).toHaveText(title);
            for (const detail of details) {
                await expect(entry.getByText(detail, { exact: true })).toBeVisible();
            }
        }
    });

    test('is linked in the navigation', async ({ page }) => {
        await page.goto('/');

        // Included while hidden, as the navigation sits behind the menu button on mobile.
        await expect(
            page
                .getByRole('navigation', { name: 'Sections', includeHidden: true })
                .getByRole('link', { name: 'Achievements', includeHidden: true }),
        ).toHaveAttribute('href', '/achievements');
    });
});

test.describe('Presentations', () => {
    test('shows every Presentation, newest first, with its kind, title, authors and where it was given', async ({
        page,
    }) => {
        await page.goto('/presentations');

        const entries = page.getByRole('list', { name: 'Presentations' }).getByRole('listitem');
        await expect(entries).toHaveCount(3);
        await expect(entries.locator('.badge')).toHaveText(['Oral', 'Presenter', 'Poster']);
        await expect(entries.getByRole('heading', { level: 2 })).toHaveText([
            'IoT-Powered Phenomics: Development and Application of Continuous, High-Throughput Field Phenotyping ' +
                'Systems in Wheat Breeding Programs',
            'Tuber Ruler App: Real-time potato sizing on the go',
            'IoT Powered Phenomics: Continuous Crop Performance Monitoring in Wheat Breeding',
        ]);
        await expect(entries.locator('cite')).toHaveText([
            'ASABE Annual International Meeting',
            'WSU Potato Field Day, WSU Othello Research Unit, Othello, WA',
            'WSU Plant Science Symposium',
        ]);
        await expect(entries.locator('strong')).toHaveText(Array(3).fill('Lochana Marasinghe'));
    });

    test('links no Presentation and offers no filter', async ({ page }) => {
        await page.goto('/presentations');

        await expect(page.getByRole('main').getByRole('link')).toHaveCount(0);
        await expect(page.getByRole('group', { name: /filter/i })).toHaveCount(0);
    });
});

test.describe('Service', () => {
    test('shows every Service activity, newest first, with its organization and when it ran', async ({ page }) => {
        await page.goto('/service');

        const entries = page.getByRole('list', { name: 'Service activities' }).getByRole('listitem');
        await expect(entries).toHaveCount(12);
        await expect(entries.first().getByRole('heading', { level: 2 })).toHaveText('Vice President');
        await expect(
            entries.first().getByText('ASABE Student Engineering Board, Washington State University (WSU)'),
        ).toBeVisible();
        await expect(entries.first().getByText('May 2026 – Present', { exact: true })).toBeVisible();
        await expect(entries.last().getByText('IEEE Day, University of Ruhuna, Sri Lanka')).toBeVisible();
    });
});

test.describe('Projects', () => {
    test('shows every Project as a card: the research systems, then the CV’s own, each in the CV’s order', async ({
        page,
    }) => {
        await page.goto('/projects');

        await expect(findProjectCards(page).getByRole('heading', { level: 2 })).toHaveText([
            'IoT Multi-Modal Sensing System for Wheat Breeding',
            'LiDAR-Based Potato Storage Sensing System',
            'ChickPeaAI',
            'Tuber Ruler App',
            'Sleep Classification Using XeThru Sensor',
            'EO/IR Based Maritime Surveillance System',
            'Fingerprint Attendance Marking System',
            'Automatic Drug Injector',
            'Drowsiness Detector',
            'Distributed Content Searching Network',
            'StockBot: Stock Market Analysis Solution',
        ]);
    });

    test("labels every card with its Project type, in the card's header", async ({ page }) => {
        await page.goto('/projects');

        const typeById = {
            'wheat-phenotyping': 'Research & Engineering',
            'lidar-potato-storage': 'Research & Engineering',
            chickpeaai: 'Research & Engineering',
            'tuber-ruler': 'Research & Engineering',
            'sleep-classification': 'Personal',
            'maritime-surveillance': 'Personal',
            'fingerprint-attendance': 'Personal',
            'drug-injector': 'Personal',
            'drowsiness-detector': 'Personal',
            'distributed-content-search': 'Personal',
            stockbot: 'Personal',
        };
        for (const [id, type] of Object.entries(typeById)) {
            await expect(page.locator(`#${id} header`).getByText(type, { exact: true })).toBeVisible();
        }
    });

    test('names the organization a Project was done at', async ({ page }) => {
        await page.goto('/projects');

        await expect(
            page.locator('#chickpeaai').getByText('Washington State University', { exact: true }),
        ).toBeVisible();
    });

    test('leaves the tech stack off a Project whose tech stack the CV does not name', async ({ page }) => {
        await page.goto('/projects');

        const card = page.locator('#chickpeaai');
        await expect(card.getByText('Tech stack', { exact: true })).toHaveCount(0);
        await expect(card.getByRole('list', { name: 'Tech stack' })).toHaveCount(0);
    });

    test('links the wheat phenotyping system to its website', async ({ page }) => {
        await page.goto('/projects');

        const links = page.locator('#wheat-phenotyping').getByRole('list', { name: 'Links' });
        await expect(links.getByRole('link')).toHaveText(['Visit Website']);
        await expect(links.getByRole('link', { name: 'Visit Website' })).toHaveAttribute(
            'href',
            'https://wheat-lens.azurewebsites.net',
        );
        // Every link shows its kind's icon, hidden from assistive technology as the label names it.
        await expect(links.locator('a svg[aria-hidden="true"]')).toHaveCount(1);
    });

    test.describe('on a desktop', () => {
        test.skip(({ isMobile }) => isMobile, 'Checks hover and keyboard focus independently of the device');

        test('names each Project link by a tooltip, shown on hover and on keyboard focus', async ({ page }) => {
            await page.goto('/projects');

            const links = page.locator('#wheat-phenotyping').getByRole('list', { name: 'Links' });
            await expectTooltipShown(links, 'Visit Website', false);

            await links.getByRole('link', { name: 'Visit Website' }).hover();
            await expectTooltipShown(links, 'Visit Website', true);

            await page.mouse.move(0, 0);
            await links.getByRole('link', { name: 'Visit Website' }).focus();
            await expectTooltipShown(links, 'Visit Website', true);
        });
    });

    test('leaves the links off a Project with nothing to link to, without a badge for it', async ({ page }) => {
        await page.goto('/projects');

        const card = page.locator('#lidar-potato-storage');
        await expect(card.getByText('Links', { exact: true })).toHaveCount(0);
        await expect(card.getByText('Private', { exact: true })).toHaveCount(0);
    });

    test('lines up the Tech stack and Links labels of the cards that share a row', async ({ page }) => {
        await page.setViewportSize(TALL_DESKTOP_VIEWPORT);
        await page.goto('/projects');

        const cards = await findProjectCards(page).evaluateAll((elements) =>
            elements.map((card) => {
                const findLabelTop = (text: string) =>
                    Array.from(card.querySelectorAll('.label'))
                        .find((label) => label.textContent?.trim() === text)
                        ?.getBoundingClientRect().top;
                return {
                    top: card.getBoundingClientRect().top,
                    techStackTop: findLabelTop('Tech stack'),
                    linksTop: findLabelTop('Links'),
                };
            }),
        );
        const rows = Map.groupBy(cards, (card) => Math.round(card.top));
        expect(Math.max(...Array.from(rows.values(), (row) => row.length))).toBeGreaterThan(1);
        for (const row of rows.values()) {
            for (const key of ['techStackTop', 'linksTop'] as const) {
                const tops = row.flatMap((card) => (card[key] === undefined ? [] : [Math.round(card[key])]));
                expect(new Set(tops).size, `${key} in the row at ${row[0].top}px`).toBeLessThanOrEqual(1);
            }
        }
    });

    test('fits the longest tech stack on one row on a laptop screen, where the grid has three columns', async ({
        page,
    }) => {
        await page.setViewportSize(SHORT_LAPTOP_VIEWPORT);
        await page.goto('/projects');

        const chipTops = await page
            .locator('#fingerprint-attendance')
            .getByRole('list', { name: 'Tech stack' })
            .getByRole('listitem')
            .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().top));
        expect(chipTops).toHaveLength(6);
        expect(chipTops.every((top) => top === chipTops[0])).toBe(true);
    });

    test('links each research system to its Role, and no Personal Project to one', async ({ page }) => {
        await page.goto('/projects');

        await expect(page.locator('#chickpeaai a[href="/experience#wsu"]')).toHaveCount(1);
        await expect(page.locator('#stockbot a[href^="/experience"]')).toHaveCount(0);
    });

    test('draws each Project’s tech stack in its brand colours', async ({ page }) => {
        await page.goto('/projects');

        const color = await readIconColor(
            page.locator('#fingerprint-attendance').getByRole('button', { name: 'PHP', exact: true }),
        );

        expect(color).toBe(PHP_PURPLE);
    });

    test('shows each Project’s tech stack as chips named after each technology', async ({ page }) => {
        await page.goto('/projects');

        const chips = page
            .locator('#drowsiness-detector')
            .getByRole('list', { name: 'Tech stack' })
            .getByRole('button');
        await expect(chips).toHaveCount(3);
        await expect(chips.first()).toHaveAccessibleName('Python');
    });

    test('groups each Project’s tech stack by category, languages first and tools last', async ({ page }) => {
        await page.goto('/projects');

        const chips = page
            .locator('#fingerprint-attendance')
            .getByRole('list', { name: 'Tech stack' })
            .getByRole('button');
        const technologies = ['PHP', 'HTML', 'JavaScript', 'Bootstrap', 'AJAX', 'Arduino'];
        await expect(chips).toHaveCount(technologies.length);
        for (const [index, technology] of technologies.entries()) {
            await expect(chips.nth(index)).toHaveAccessibleName(technology);
        }
    });

    test('is linked in the navigation', async ({ page }) => {
        await page.goto('/');

        // Included while hidden, as the navigation sits behind the menu button on mobile.
        await expect(
            page
                .getByRole('navigation', { name: 'Sections', includeHidden: true })
                .getByRole('link', { name: 'Projects', includeHidden: true }),
        ).toHaveAttribute('href', '/projects');
    });

    test.describe('filter', () => {
        test('offers every Project type and Tag, in their fixed order', async ({ page }) => {
            await page.goto('/projects');

            await expect(findProjectTypeChips(page)).toHaveText(['Research & Engineering', 'Personal']);
            await expect(findProjectTagChips(page)).toHaveText([
                'AI/ML',
                'Computer Vision',
                'IoT',
                'Embedded',
                'Web',
                'Cloud',
            ]);
        });

        test('shows Projects with any selected value in each row, keeping the count and the URL in step', async ({
            page,
        }) => {
            await page.goto('/projects');
            const clearButton = page.getByRole('button', { name: 'Clear', includeHidden: true });

            await findProjectFilterChip(page, 'Type', 'Research & Engineering').click();
            await expectShownProjects(page, ['wheat-phenotyping', 'lidar-potato-storage', 'chickpeaai', 'tuber-ruler']);
            await expect(page).toHaveURL('/projects?type=research-engineering');

            // A type and a Tag together show only the Projects that match both.
            await findProjectFilterChip(page, 'Technology', 'IoT').click();
            await expectShownProjects(page, ['wheat-phenotyping', 'lidar-potato-storage']);
            await expectShownCount(page, '2 of 11 projects');
            await expect(page).toHaveURL('/projects?type=research-engineering&tags=iot');

            // Within a row any selected Tag matches, and the URL keeps the fixed order whatever the order of clicks.
            await findProjectFilterChip(page, 'Technology', 'AI/ML').click();
            await expectShownProjects(page, ['wheat-phenotyping', 'lidar-potato-storage', 'chickpeaai', 'tuber-ruler']);
            await expect(page).toHaveURL('/projects?type=research-engineering&tags=ai-ml,iot');

            await clearButton.click();
            await expect(clearButton).toBeHidden();
            await expect(findProjectTypeChips(page).first()).toBeFocused();
            await expect(findProjectCards(page).filter({ visible: true })).toHaveCount(11);
            await expectShownCount(page, '11 of 11 projects');
            await expect(page).toHaveURL('/projects');
            await expect(page.getByRole('button', { pressed: true })).toHaveCount(0);
        });

        test("toggles a chip from a card's type badge or Tag pill, keeping both pressed states in step", async ({
            page,
        }) => {
            await page.goto('/projects');
            // Included while hidden, as the type picked later filters the wheat system out.
            const visionPill = page
                .locator('#wheat-phenotyping')
                .getByRole('button', { name: 'Computer Vision', exact: true, includeHidden: true });
            const visionChip = findProjectFilterChip(page, 'Technology', 'Computer Vision');

            await visionPill.click();
            await expect(visionPill).toBeFocused();
            await expect(visionPill).toHaveAttribute('aria-pressed', 'true');
            await expect(visionChip).toHaveAttribute('aria-pressed', 'true');
            await expectShownProjects(page, [
                'wheat-phenotyping',
                'lidar-potato-storage',
                'chickpeaai',
                'tuber-ruler',
                'maritime-surveillance',
                'drowsiness-detector',
            ]);
            await expect(page).toHaveURL('/projects?tags=computer-vision');

            const personalBadge = page
                .locator('#drowsiness-detector')
                .getByRole('button', { name: 'Personal', exact: true });
            await personalBadge.click();
            await expect(personalBadge).toBeFocused();
            await expect(findProjectFilterChip(page, 'Type', 'Personal')).toHaveAttribute('aria-pressed', 'true');
            await expectShownProjects(page, ['maritime-surveillance', 'drowsiness-detector']);
            await expectShownCount(page, '2 of 11 projects');
            await expect(page).toHaveURL('/projects?type=personal&tags=computer-vision');

            // Turning Computer Vision off from another card's pill releases every such toggle, the wheat system's too.
            const drowsinessPill = page
                .locator('#drowsiness-detector')
                .getByRole('button', { name: 'Computer Vision', exact: true });
            await drowsinessPill.click();
            await expect(drowsinessPill).toBeFocused();
            await expect(drowsinessPill).toHaveAttribute('aria-pressed', 'false');
            await expect(visionChip).toHaveAttribute('aria-pressed', 'false');
            await expect(visionPill).toHaveAttribute('aria-pressed', 'false');
            await expect(page).toHaveURL('/projects?type=personal');
        });

        test("moves focus to the chip when a card's own pill filters that card out", async ({ page }) => {
            await page.goto('/projects?tags=computer-vision,embedded');

            // The drug injector is tagged Embedded only, so turning Embedded off leaves it matching nothing selected.
            await page.locator('#drug-injector').getByRole('button', { name: 'Embedded', exact: true }).click();
            await expect(page.locator('#drug-injector')).toBeHidden();
            await expect(findProjectFilterChip(page, 'Technology', 'Embedded')).toBeFocused();
        });

        for (const theme of THEMES) {
            test(`keeps a pressed badge's colours, and pressed badges and Tag pills their size and contrast, in the ${theme} theme`, async ({
                page,
            }) => {
                await saveThemeBeforeLoad(page, theme);
                // A card fading back in could fail the contrast check, so content shows at once.
                await page.emulateMedia({ reducedMotion: 'reduce' });
                await page.goto('/projects');
                const card = page.locator('#drowsiness-detector');
                const badge = card.getByRole('button', { name: 'Personal', exact: true });
                const toggles = [badge, card.getByRole('button', { name: 'Computer Vision', exact: true })];
                const readColors = () =>
                    badge.evaluate((element) => {
                        const { color, backgroundColor } = getComputedStyle(element);
                        return { color, backgroundColor };
                    });
                const idleBadgeColors = await readColors();
                // Sizes only: filtering moves the card up the page.
                const measureSizes = () =>
                    Promise.all(
                        toggles.map(async (toggle) => {
                            const { width, height } = await findBox(toggle);
                            return { width, height };
                        }),
                    );
                const idleSizes = await measureSizes();

                for (const toggle of toggles) {
                    await toggle.click();
                    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
                }

                // Measured after the mouse moves off and focus leaves, so neither hover nor the focus ring counts.
                await page.mouse.move(0, 0);
                await page.locator('h1').click();
                expect(await measureSizes()).toEqual(idleSizes);
                // The badge keeps its own colours when pressed; its chip shows the selection.
                expect(await readColors()).toEqual(idleBadgeColors);
                const results = await new AxeBuilder({ page })
                    .include('#drowsiness-detector')
                    .withRules(['color-contrast'])
                    .analyze();
                expect(results.violations).toEqual([]);
            });
        }

        test('restores the selection from the URL, ignoring unknown and duplicate ids', async ({ page }) => {
            await page.goto('/projects?type=personal,no-such-type,personal&tags=cloud,no-such-tag,web');

            await expect(findProjectTypeChips(page).and(page.getByRole('button', { pressed: true }))).toHaveText([
                'Personal',
            ]);
            await expect(findProjectTagChips(page).and(page.getByRole('button', { pressed: true }))).toHaveText([
                'Web',
                'Cloud',
            ]);
            await expectShownProjects(page, [
                'maritime-surveillance',
                'fingerprint-attendance',
                'distributed-content-search',
                'stockbot',
            ]);
            await expectShownCount(page, '4 of 11 projects');
            await expect(page).toHaveURL('/projects?type=personal&tags=web,cloud');
        });

        test.describe('with JavaScript off', () => {
            test.use({ javaScriptEnabled: false });

            test('shows every Project, no filter, and the badges and Tags as plain labels', async ({ page }) => {
                await page.goto('/projects?type=personal&tags=iot');

                await expect(findProjectCards(page).filter({ visible: true })).toHaveCount(11);
                await expect(page.getByRole('group', { name: 'Type' })).toBeHidden();
                const wheat = page.locator('#wheat-phenotyping');
                await expect(wheat.getByText('Research & Engineering', { exact: true })).toBeVisible();
                await expect(wheat.getByText('IoT', { exact: true })).toBeVisible();
                await expect(wheat.getByRole('button', { name: /^(Research & Engineering|IoT)$/ })).toHaveCount(0);
            });
        });
    });
});

test.describe('Skills', () => {
    test('shows every skill from the CV on its category’s card, in the CV’s order', async ({ page }) => {
        await page.goto('/skills');

        const expectedCategories = [
            {
                name: 'Machine Learning & Data',
                skills: ['PyTorch', 'scikit-learn', 'NumPy', 'Pandas', 'OpenCV', 'Open3D', 'CloudCompare', 'QGIS'],
            },
            {
                name: 'Sensor Fusion & Hardware',
                skills: [
                    'LiDAR Lite optical distance measurement sensor',
                    'Thermal Cameras (FLIR, MLX90640)',
                    'Raspberry Pi RGB and NoIR camera modules',
                    'Raspberry Pi',
                    'Arduino',
                    'ESP32',
                ],
            },
            { name: 'Programming Languages', skills: ['Python', 'R', 'Java', 'C++', 'TypeScript', 'JavaScript'] },
            {
                name: 'Cloud Native',
                skills: ['Microsoft Azure', 'Google Cloud Platform', 'Amazon Web Services', 'Docker'],
            },
            { name: 'Version Controlling', skills: ['Git', 'GitHub', 'GitLab'] },
            { name: 'Databases', skills: ['MySQL', 'InfluxDB', 'Redis', 'Neo4j', 'Elasticsearch'] },
            {
                name: 'Concepts',
                skills: [
                    'OOP',
                    'SOLID principles',
                    'Agile',
                    'Data Structures and Algorithms',
                    'Design Patterns',
                    'ACID',
                    'RESTful API',
                ],
            },
            { name: 'Licenses', skills: ['FAA Part 107 Certified Remote Pilot'] },
        ];
        const main = page.getByRole('main');
        await expect(main.getByRole('heading', { level: 2 })).toHaveText(expectedCategories.map(({ name }) => name));
        for (const { name, skills } of expectedCategories) {
            const card = main.getByRole('region', { name, exact: true });
            await expect(card.getByRole('list', { name, exact: true }).getByRole('listitem')).toHaveText(skills);
        }
    });

    test('shows a logo on every pill except hardware with no logo, the concepts and the license', async ({ page }) => {
        await page.goto('/skills');

        const pills = page.getByRole('main').getByRole('listitem');
        await expect(pills.filter({ hasNot: page.locator('svg') })).toHaveText([
            'CloudCompare',
            'LiDAR Lite optical distance measurement sensor',
            'Thermal Cameras (FLIR, MLX90640)',
            'Raspberry Pi RGB and NoIR camera modules',
            'OOP',
            'SOLID principles',
            'Agile',
            'Data Structures and Algorithms',
            'Design Patterns',
            'ACID',
            'RESTful API',
            'FAA Part 107 Certified Remote Pilot',
        ]);
    });

    // Pandas' navy disappears on the dark theme's pill, so that theme shows it white, as Pandas does on dark
    // backgrounds.
    const WHITE = 'rgb(255, 255, 255)';
    const PANDAS_NAVY = 'rgb(19, 7, 84)';
    for (const [theme, shownPart, hiddenPart] of [
        [LIGHT_THEME, PANDAS_NAVY, WHITE],
        [DARK_THEME, WHITE, PANDAS_NAVY],
    ] as const) {
        test.describe(`in the ${theme} theme`, () => {
            test.beforeEach(({ page }) => saveThemeBeforeLoad(page, theme));

            test(`draws Pandas’ dark parts in ${shownPart}`, async ({ page }) => {
                await page.goto('/skills');

                const shownFills = await page
                    .getByRole('main')
                    .getByText('Pandas', { exact: true })
                    .locator('svg:visible path')
                    .evaluateAll((parts) => parts.map((part) => getComputedStyle(part).fill));
                expect(shownFills).toContain(shownPart);
                expect(shownFills).not.toContain(hiddenPart);
            });
        });
    }

    // The full-colour logos, as one flat colour would lose their gradients and separate parts.
    for (const skill of ['Python', 'OpenCV', 'scikit-learn', 'Pandas']) {
        test(`draws ${skill}’s logo in its own colours`, async ({ page }) => {
            await page.goto('/skills');

            const colors = await page
                .getByRole('main')
                .getByText(skill, { exact: true })
                .locator('svg [fill^="#"], svg [stroke^="#"], svg [stop-color]')
                .evaluateAll((parts) =>
                    parts.flatMap((part) =>
                        ['fill', 'stroke', 'stop-color'].flatMap(
                            (name) => part.getAttribute(name)?.toLowerCase() ?? [],
                        ),
                    ),
                );
            expect(new Set(colors).size).toBeGreaterThanOrEqual(2);
        });
    }

    test.describe('at every width', () => {
        test.skip(({ isMobile }) => isMobile, 'Checks widths independently of the device');

        // The widest narrow width, then each breakpoint's edges above it.
        for (const [width, columnCount] of [
            [899, 1],
            [900, 3],
            [1279, 3],
            [1439, 3],
            [1440, 4],
            [1920, 4],
        ] as const) {
            test(`lays the cards out in ${columnCount} column(s) at ${width}px`, async ({ page }) => {
                await page.setViewportSize({ width, height: 900 });
                await page.goto('/skills');

                const cardLefts = await page
                    .getByRole('main')
                    .getByRole('region')
                    .evaluateAll((cards) => cards.map((card) => Math.round(card.getBoundingClientRect().left)));
                expect(new Set(cardLefts).size).toBe(columnCount);
            });
        }

        // Common short laptop screens. Narrower than these, such as 1366 × 768 or 1280 × 720, the cards are too tall to
        // fit.
        for (const [width, height] of [
            [1536, 730],
            [1440, 799],
            [1920, 799],
        ] as const) {
            test(`fits every card in the content card on a ${width} × ${height} screen without scrolling`, async ({
                page,
            }) => {
                await page.setViewportSize({ width, height });
                await page.goto('/skills');

                expect(await measureContentCardOverflow(page)).toBeLessThanOrEqual(0);
            });
        }
    });

    test('is linked in the navigation', async ({ page }) => {
        await page.goto('/');

        // Included while hidden, as the navigation sits behind the menu button on mobile.
        await expect(
            page
                .getByRole('navigation', { name: 'Sections', includeHidden: true })
                .getByRole('link', { name: 'Skills', includeHidden: true }),
        ).toHaveAttribute('href', '/skills');
    });
});

/** The colour an icon chip's icon is drawn in. */
const readIconColor = (chip: Locator): Promise<string> =>
    chip
        .locator('svg')
        .first()
        .evaluate((icon) => getComputedStyle(icon).color);

/** Every Project's card on the Projects page, in the order shown. */
const findProjectCards = (page: Page): Locator =>
    page.getByRole('list', { name: 'Projects', exact: true }).getByRole('article');

/** The Projects filter's chips in one of its rows, in the order offered. */
const findProjectFilterChips = (page: Page, row: 'Type' | 'Technology'): Locator =>
    page.getByRole('group', { name: row, exact: true }).getByRole('button');

const findProjectTypeChips = (page: Page): Locator => findProjectFilterChips(page, 'Type');

const findProjectTagChips = (page: Page): Locator => findProjectFilterChips(page, 'Technology');

/** One chip in a row of the Projects filter. */
const findProjectFilterChip = (page: Page, row: 'Type' | 'Technology', name: string): Locator =>
    page.getByRole('group', { name: row, exact: true }).getByRole('button', { name, exact: true });

/** Expects exactly these Projects' cards to be shown, by their ids, in the order set by hand. */
const expectShownProjects = async (page: Page, ids: readonly string[]): Promise<void> => {
    const shownCards = page.getByRole('list', { name: 'Projects', exact: true }).locator(':scope > li:visible');
    await expect.poll(() => shownCards.evaluateAll((cards) => cards.map((card) => card.id))).toEqual(ids);
};

/** A Role's tech stack on the Experience page. */
const findTechStack = (page: Page, roleId: RoleId): Locator =>
    page.locator(`#${roleId}`).getByRole('list', { name: 'Tech stack' });

const findSampleTechStackChip = (page: Page): Locator =>
    findTechStack(page, SAMPLE_TECH_STACK_CHIP.roleId).getByRole('button', {
        name: SAMPLE_TECH_STACK_CHIP.technology,
        exact: true,
    });

const expectSampleTechnologyNameShown = async (page: Page, isShown: boolean): Promise<void> => {
    await expectTooltipShown(
        findTechStack(page, SAMPLE_TECH_STACK_CHIP.roleId),
        SAMPLE_TECH_STACK_CHIP.technology,
        isShown,
    );
};

/** The sample Role's bullets and its tech stack, to compare where each is laid out. */
const measureBulletsAndTechStack = async (page: Page): Promise<{ bulletsBox: Box; techStackBox: Box }> => {
    const role = page.locator(`#${SAMPLE_TECH_STACK_CHIP.roleId}`);
    const [bulletsBox, techStackBox] = await Promise.all([
        findBox(role.getByRole('list').first()),
        findBox(findTechStack(page, SAMPLE_TECH_STACK_CHIP.roleId)),
    ]);
    return { bulletsBox, techStackBox };
};

test.describe('mobile menu', () => {
    test.skip(({ isMobile }) => !isMobile, 'The menu only exists below 900px');

    test('opens the Section list, closes on Escape and navigates', async ({ page }) => {
        await page.goto('/');
        const menuButton = page.getByRole('button', { name: 'Menu' });
        const sectionNav = page.getByRole('navigation', { name: 'Sections' });

        await expect(sectionNav).toBeHidden();
        await menuButton.click();
        await expect(menuButton).toHaveAttribute('aria-expanded', 'true');
        await expect(sectionNav).toBeVisible();

        await page.keyboard.press('Escape');
        await expect(sectionNav).toBeHidden();
        await expect(menuButton).toBeFocused();

        await page.keyboard.press('Enter');
        await expect(sectionNav).toBeVisible();
        await page.keyboard.press('Tab');
        await expect(sectionNav.getByRole('link', { name: 'Profile' })).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL('/');
    });

    const SEARCH_OPENERS = [
        {
            how: 'the Search button',
            openSearch: (page: Page) => page.getByRole('banner').getByRole('button', { name: 'Search' }).click(),
        },
        { how: 'Ctrl+K', openSearch: (page: Page) => page.keyboard.press('Control+K') },
    ];

    for (const { how, openSearch } of SEARCH_OPENERS) {
        test(`closes when ${how} opens the search, staying closed once the search closes`, async ({ page }) => {
            await page.goto('/');
            const menuButton = page.getByRole('button', { name: 'Menu' });
            await menuButton.click();
            await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible();

            await openSearch(page);
            const searchDialog = page.getByRole('dialog', { name: 'Search the site' });
            await expect(searchDialog).toBeVisible();
            await expect(menuButton).toHaveAttribute('aria-expanded', 'false');

            await page.keyboard.press('Escape');
            await expect(searchDialog).toBeHidden();
            await expect(page.getByRole('navigation', { name: 'Sections' })).toBeHidden();
        });
    }

    test('shows only the Section list, leaving out the page controls and Contact links', async ({ page }) => {
        await page.goto('/');
        await page.getByRole('button', { name: 'Menu' }).click();

        await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible();
        const panel = findSidePanel(page);
        for (const control of [
            panel.getByRole('button', { name: 'Search', includeHidden: true }),
            panel.getByRole('button', { name: 'Copy link', exact: true, includeHidden: true }),
            panel.getByRole('switch', { name: 'Dark theme', includeHidden: true }),
        ]) {
            await expect(control).toHaveCount(1);
            await expect(control).toBeHidden();
        }
        // Included while hidden, so the check fails if the list is missing rather than passing because it is.
        const contactLinkList = findSidePanel(page).getByRole('list', { name: 'Contact links', includeHidden: true });
        await expect(contactLinkList).toHaveCount(1);
        await expect(contactLinkList).toBeHidden();
    });
});

/** The side of every square icon button, such as the theme switch and the menu button. */
const ICON_BUTTON_SIZE_PX = 40;

/** Space between the top of the content card under the Top Navigation Bar and a Section's content: 1rem. */
const GAP_BELOW_TOP_NAVIGATION_BAR_PX = 16;

/**
 * The name in the Top Navigation Bar, which links to Profile and is named in full even while showing the first name.
 */
const findTopNavigationBarName = (page: Page): Locator =>
    page.getByRole('banner').getByRole('link', { name: 'Lochana Marasinghe, Profile' });

test.describe('Top Navigation Bar', () => {
    test.skip(({ isMobile }) => !isMobile, 'The Top Navigation Bar only exists below 900px');

    const FULL_NAME = 'Lochana Marasinghe';
    const FIRST_NAME = 'Lochana';
    // The two widths either side of the switch, and the narrowest where the first name fits without an ellipsis.
    const BAR_BY_WIDTH = [
        { width: FIRST_NAME_FITS_FROM_WIDTH_PX, name: FIRST_NAME, isCvWorded: true },
        { width: 360, name: FIRST_NAME, isCvWorded: true },
        { width: WORDED_CV_WIDTH_PX, name: FIRST_NAME, isCvWorded: true },
        { width: FULL_NAME_FITS_FROM_WIDTH_PX, name: FULL_NAME, isCvWorded: false },
        { width: 899, name: FULL_NAME, isCvWorded: false },
    ];

    /** How far the element's content runs past its box, leaving out the tooltips that hang below by design. */
    const measureOverflow = (element: Locator) =>
        element.evaluate((node) => {
            const tooltips = [...node.querySelectorAll<HTMLElement>('[data-tooltip]')];
            tooltips.forEach((tooltip) => (tooltip.style.display = 'none'));
            const measured = {
                width: node.scrollWidth - node.clientWidth,
                height: node.scrollHeight - node.clientHeight,
            };
            tooltips.forEach((tooltip) => tooltip.style.removeProperty('display'));
            return measured;
        });

    for (const { width, name: nameText, isCvWorded } of BAR_BY_WIDTH) {
        const cvForm = isCvWorded ? 'the word CV' : 'a download icon';
        test(`shows ${nameText} on one line and ${cvForm} at ${width}px, with nothing cut off`, async ({
            page,
        }) => {
            await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
            await page.goto('/projects');
            const name = findTopNavigationBarName(page);

            // innerText, as the hidden form of the name is still in the text content.
            await expect(name).toHaveText(nameText, { useInnerText: true });
            const renderedLineCount = await name.evaluate((element) => {
                // Text nodes only, as a range over the whole link would also count the boxes of the spans around them.
                const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
                const lineTops = new Set<number>();
                for (let node = walker.nextNode(); node; node = walker.nextNode()) {
                    const range = document.createRange();
                    range.selectNodeContents(node);
                    for (const rect of range.getClientRects()) {
                        if (rect.width > 0) lineTops.add(Math.round(rect.top));
                    }
                }
                return lineTops.size;
            });
            expect(renderedLineCount).toBe(1);

            // Named the same in both forms, so only its size and text tell them apart.
            const cvLink = page
                .getByRole('banner')
                .getByRole('link', { name: 'Download CV' })
                .filter({ visible: true });
            await expect(cvLink).toHaveCount(1);
            const cvBox = await findBox(cvLink);
            expect(cvBox.height).toBe(ICON_BUTTON_SIZE_PX);
            if (isCvWorded) {
                await expect(cvLink).toHaveText('CV');
                expect(cvBox.width).toBeGreaterThan(ICON_BUTTON_SIZE_PX);
            } else {
                expect(cvBox.width).toBe(ICON_BUTTON_SIZE_PX);
            }

            for (const element of [name, page.getByRole('banner')]) {
                const overflow = await measureOverflow(element);
                expect(overflow, `${await element.evaluate((node) => node.className)} overflows`).toEqual({
                    width: 0,
                    height: 0,
                });
            }
        });
    }

    // Narrower than the first name needs, so it may end in an ellipsis, but the bar's buttons must still fit.
    test(`keeps every button inside the bar at ${NARROWEST_PHONE_WIDTH_PX}px`, async ({ page }) => {
        await page.setViewportSize({ width: NARROWEST_PHONE_WIDTH_PX, height: VIEWPORT_HEIGHT });
        await page.goto('/projects');
        const bar = page.getByRole('banner');

        expect(await measureOverflow(bar)).toEqual({ width: 0, height: 0 });
        const barBox = await findBox(bar);
        for (const button of await bar.locator('a, button').filter({ visible: true }).all()) {
            const box = await findBox(button);
            expect(box.x).toBeGreaterThanOrEqual(barBox.x);
            expect(box.x + box.width).toBeLessThanOrEqual(barBox.x + barBox.width);
        }
    });

    test('opens the site search from its Search button, with focus in the search field', async ({ page }) => {
        await page.goto('/projects');
        await page.getByRole('banner').getByRole('button', { name: 'Search' }).click();

        const searchDialog = page.getByRole('dialog', { name: 'Search the site' });
        await expect(searchDialog).toBeVisible();
        await expect(searchDialog.getByRole('combobox', { name: 'Search' })).toBeFocused();
    });

    test('links the name to Profile', async ({ page }) => {
        await page.goto('/projects');
        await findTopNavigationBarName(page).click();

        await expect(page).toHaveURL('/');
    });

    test('starts every Section 1rem inside the content card below it', async ({ page }) => {
        for (const section of publishedSections) {
            await page.goto(section.path);
            const gap = await page.getByRole('main').evaluate((main) => {
                const column = main.firstElementChild!;
                const contentTop = column.getBoundingClientRect().top + parseFloat(getComputedStyle(column).paddingTop);
                return contentTop - (main.getBoundingClientRect().top + main.clientTop);
            });
            expect(gap, section.label).toBe(GAP_BELOW_TOP_NAVIGATION_BAR_PX);
        }
    });
});

test.describe('desktop layout', () => {
    test.skip(({ isMobile }) => isMobile, 'Checks widths and keyboard use independently of the device');
    // Measures the layout at rest, not while the opening cascade lifts headings into place.
    test.use({ reducedMotion: 'reduce' });

    // 899 and 900 straddle the breakpoint where the side panel collapses into the Top Navigation Bar.
    for (const width of [320, 768, 899, 900, 1024, 1440, 1920]) {
        test(`has no horizontal scrolling at ${width}px`, async ({ page }) => {
            await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
            for (const section of publishedSections) {
                await page.goto(section.path);
                const overflow = await page.evaluate(
                    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
                );
                expect(overflow, `${section.label} overflows at ${width}px`).toBeLessThanOrEqual(0);
            }
        });
    }

    test('fits the Profile on a short laptop screen without scrolling', async ({ page }) => {
        await page.setViewportSize(SHORT_LAPTOP_VIEWPORT);
        await page.goto('/');

        expect(await measureContentCardOverflow(page)).toBeLessThanOrEqual(0);
    });

    test('centres the Profile vertically on a screen taller than it', async ({ page }) => {
        await page.setViewportSize(TALL_DESKTOP_VIEWPORT);
        await page.goto('/');

        const profileBox = await findBox(page.getByRole('main').getByRole('article'));
        const spaceBelow = TALL_DESKTOP_VIEWPORT.height - (profileBox.y + profileBox.height);
        expect(Math.abs(profileBox.y - spaceBelow)).toBeLessThanOrEqual(CENTRING_TOLERANCE_PX);
    });

    // Experience is taller than the screen, so its heading marks the top; a shorter Section must not sit lower.
    test('starts a Section shorter than the screen at the top, where Experience starts', async ({ page }) => {
        await page.setViewportSize(TALL_DESKTOP_VIEWPORT);
        await page.goto('/experience');
        const experienceHeadingBox = await findBox(page.getByRole('heading', { level: 1 }));
        await page.goto('/education');
        const educationHeadingBox = await findBox(page.getByRole('heading', { level: 1 }));

        expect(educationHeadingBox.y).toBe(experienceHeadingBox.y);
    });

    test('shows a visible focus outline when navigating by keyboard', async ({ page }) => {
        await page.goto('/');
        await page.keyboard.press('Tab');

        const outlineStyle = await page.evaluate(() =>
            document.activeElement ? getComputedStyle(document.activeElement).outlineStyle : 'none',
        );
        expect(outlineStyle).not.toBe('none');
    });
});

test.describe('side panel', () => {
    test.skip(({ isMobile }) => isMobile, 'Below 900px the side panel shows only the Section list');

    test('shows "PhD Candidate" followed by the Focus area icons', async ({ page }) => {
        await page.goto('/');

        const jobTitle = findSidePanel(page).getByText('PhD Candidate', { exact: true });
        await expect(jobTitle).toBeVisible();
        const icons = findFocusAreaIcons(page);
        await expect(icons).toHaveCount(FOCUS_AREA_ICON_NAMES.length);
        for (const [index, name] of FOCUS_AREA_ICON_NAMES.entries()) {
            await expect(icons.nth(index)).toHaveAccessibleName(name);
        }
        const [jobTitleBox, firstIconBox] = await Promise.all([findBox(jobTitle), findBox(icons.first())]);
        expect(firstIconBox.y).toBeGreaterThanOrEqual(jobTitleBox.y + jobTitleBox.height);
    });

    test('shows no Focus area tooltip until one is asked for', async ({ page }) => {
        await page.goto('/');

        for (const name of FOCUS_AREA_ICON_NAMES) {
            await expectTooltipShown(findSidePanel(page), name, false);
        }
    });

    test('shows an icon name as a tooltip on hover', async ({ page }) => {
        await page.goto('/');

        await findFocusAreaIcons(page).nth(2).hover();
        await expectTooltipShown(findSidePanel(page), FOCUS_AREA_ICON_NAMES[2], true);
    });

    test('keeps the tooltip shown while the pointer moves onto it', async ({ page }) => {
        await page.goto('/');
        const name = FOCUS_AREA_ICON_NAMES[2];
        await findFocusAreaIcons(page).nth(2).hover();
        await expectTooltipShown(findSidePanel(page), name, true);

        const tooltipBox = await findBox(findTooltip(findSidePanel(page), name));
        await page.mouse.move(tooltipBox.x + tooltipBox.width / 2, tooltipBox.y + tooltipBox.height / 2, {
            steps: 10,
        });
        await expectTooltipShown(findSidePanel(page), name, true);
    });

    test('shows an icon name as a tooltip on keyboard focus', async ({ page }) => {
        await page.goto('/');

        await findFocusAreaIcons(page).nth(2).focus();
        await expectTooltipShown(findSidePanel(page), FOCUS_AREA_ICON_NAMES[2], true);
    });

    test('shows every Contact link under Download CV, named and linked', async ({ page }) => {
        await page.goto('/');

        const links = findContactLinks(page);
        await expect(links).toHaveCount(CONTACT_LINKS.length);
        for (const [index, { name, url }] of CONTACT_LINKS.entries()) {
            await expect(links.nth(index)).toHaveAccessibleName(name);
            await expect(links.nth(index)).toHaveAttribute('href', url);
        }
        const [cvBox, firstLinkBox] = await Promise.all([
            findBox(findSidePanel(page).getByRole('link', { name: 'Download CV' })),
            findBox(links.first()),
        ]);
        expect(firstLinkBox.y).toBeGreaterThanOrEqual(cvBox.y + cvBox.height);
    });

    test('spreads the Contact links evenly across the width of Download CV', async ({ page }) => {
        await page.goto('/');

        const [cvBox, linkBoxes] = await Promise.all([
            findBox(findSidePanel(page).getByRole('link', { name: 'Download CV' })),
            findContactLinks(page)
                .all()
                .then((links) => Promise.all(links.map(findBox))),
        ]);
        const lastLinkBox = linkBoxes[linkBoxes.length - 1];
        const spaceBefore = linkBoxes[0].x - cvBox.x;
        const spaceAfter = cvBox.x + cvBox.width - (lastLinkBox.x + lastLinkBox.width);
        const spacesBetween = linkBoxes
            .slice(1)
            .map((box, index) => box.x - (linkBoxes[index].x + linkBoxes[index].width));
        expect(Math.abs(spaceBefore - spaceAfter)).toBeLessThanOrEqual(CENTRING_TOLERANCE_PX);
        for (const space of spacesBetween) {
            expect(Math.abs(space - spacesBetween[0])).toBeLessThanOrEqual(CENTRING_TOLERANCE_PX);
        }
        // Each icon has equal space around it, so neighbours sit further apart than the row's ends are from the edges.
        expect(spacesBetween[0]).toBeGreaterThan(spaceBefore);
    });

    test('shows a Contact link name as a tooltip on hover and on keyboard focus', async ({ page }) => {
        await page.goto('/');
        const links = findContactLinks(page);
        for (const { name } of CONTACT_LINKS) {
            await expectTooltipShown(findSidePanel(page), name, false);
        }

        await links.nth(1).hover();
        await expectTooltipShown(findSidePanel(page), CONTACT_LINKS[1].name, true);
        await links.nth(2).focus();
        await expectTooltipShown(findSidePanel(page), CONTACT_LINKS[2].name, true);
    });

    test('draws every Contact link icon at about the same height', async ({ page }) => {
        await page.goto('/');

        // Measured on the icons' 24×24 grid, counting a stroked icon's line width, which drawing adds to its outline.
        const drawnHeights = await findContactLinks(page)
            .locator('svg path')
            .evaluateAll((paths: SVGPathElement[]) =>
                paths.map((path) => {
                    const style = getComputedStyle(path);
                    const strokeWidth = style.stroke === 'none' ? 0 : parseFloat(style.strokeWidth);
                    return path.getBBox().height + strokeWidth;
                }),
            );
        expect(drawnHeights).toHaveLength(CONTACT_LINKS.length);
        for (const height of drawnHeights) {
            expect(height).toBeGreaterThanOrEqual(MIN_CONTACT_LINK_ICON_HEIGHT);
        }
    });

    for (const section of publishedSections) {
        test(`shows the Photo's square crop, linking to Profile, on ${section.label}`, async ({ page }) => {
            await page.goto(section.path);

            const profileLink = findSidePanel(page).getByRole('link', {
                name: 'Lochana Marasinghe, Profile',
                exact: true,
            });
            await expect(profileLink).toHaveAttribute('href', '/');
            const photo = profileLink.locator('img');
            await expect(photo).toBeVisible();
            // The link's name already says whose photo it is.
            await expect(photo).toHaveAttribute('alt', '');
            await expect(photo).toHaveAttribute('src', /^\/_astro\/.+\.webp$/);
            const photoBox = await findBox(photo);
            expect(photoBox.width).toBeCloseTo(photoBox.height, 0);
        });
    }

    test('fits the side panel on a short laptop screen without scrolling', async ({ page }) => {
        await page.setViewportSize(SHORT_LAPTOP_VIEWPORT);
        await page.goto('/');

        const overflow = await findSidePanel(page).evaluate((panel) => panel.scrollHeight - panel.clientHeight);
        expect(overflow).toBeLessThanOrEqual(0);
    });

    // 900px is the narrowest side panel; at 1920px it widens, with a larger root font.
    for (const width of [900, 1920]) {
        test(`keeps "PhD Candidate" on one line at ${width}px`, async ({ page }) => {
            await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
            await page.goto('/');

            const lineCount = await findSidePanel(page)
                .getByText('PhD Candidate', { exact: true })
                .evaluate((jobTitle) => {
                    const range = document.createRange();
                    range.selectNodeContents(jobTitle);
                    return new Set([...range.getClientRects()].map((line) => Math.round(line.top))).size;
                });
            expect(lineCount).toBe(1);
        });

        test(`fits the Focus area icons on one row inside the panel at ${width}px`, async ({ page }) => {
            await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
            await page.goto('/');

            const panelBox = await findBox(findSidePanel(page));
            const iconBoxes = await Promise.all((await findFocusAreaIcons(page).all()).map(findBox));
            for (const iconBox of iconBoxes) {
                expect(iconBox.y).toBe(iconBoxes[0].y);
                expect(iconBox.x + iconBox.width).toBeLessThanOrEqual(panelBox.x + panelBox.width);
            }
        });

        // Covering nothing keeps the Section list readable while an icon's name shows.
        test(`keeps every Focus area tooltip inside the panel and clear of the Section list at ${width}px`, async ({
            page,
        }) => {
            await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
            await page.goto('/');

            const [panelBox, sectionListBox] = await Promise.all([
                findBox(findSidePanel(page)),
                findBox(page.getByRole('navigation', { name: 'Sections' })),
            ]);
            for (const [index, name] of FOCUS_AREA_ICON_NAMES.entries()) {
                await findFocusAreaIcons(page).nth(index).hover();
                const tooltipBox = await findBox(findTooltip(findSidePanel(page), name));
                expect(tooltipBox.x).toBeGreaterThanOrEqual(panelBox.x);
                expect(tooltipBox.x + tooltipBox.width).toBeLessThanOrEqual(panelBox.x + panelBox.width);
                expect(tooltipBox.y + tooltipBox.height).toBeLessThanOrEqual(sectionListBox.y);
            }
        });

        // Shown above the icons, clear of the browser's link preview at the bottom of the window.
        test(`shows every Contact link tooltip above its icon, inside the panel, at ${width}px`, async ({ page }) => {
            await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
            await page.goto('/');

            const panelBox = await findBox(findSidePanel(page));
            for (const [index, { name }] of CONTACT_LINKS.entries()) {
                const link = findContactLinks(page).nth(index);
                await link.hover();
                const [tooltipBox, linkBox] = await Promise.all([
                    findBox(findTooltip(findSidePanel(page), name)),
                    findBox(link),
                ]);
                expect(tooltipBox.x).toBeGreaterThanOrEqual(panelBox.x);
                expect(tooltipBox.x + tooltipBox.width).toBeLessThanOrEqual(panelBox.x + panelBox.width);
                expect(tooltipBox.y + tooltipBox.height).toBeLessThanOrEqual(linkBox.y);
            }
        });
    }

    // A Contact link tooltip covers part of Download CV, so it must be dismissible in place (WCAG 1.4.13).
    test('hides a Contact link tooltip on Escape until the link is left and returned to', async ({ page }) => {
        await page.goto('/');
        const link = findContactLinks(page).first();
        const name = CONTACT_LINKS[0].name;

        await link.focus();
        await expectTooltipShown(findSidePanel(page), name, true);
        await page.keyboard.press('Escape');
        await expectTooltipShown(findSidePanel(page), name, false);

        await link.blur();
        await link.focus();
        await expectTooltipShown(findSidePanel(page), name, true);
    });

    test.describe('on a touch screen', () => {
        test.use({ hasTouch: true });

        test('shows an icon name as a tooltip on tap', async ({ page }) => {
            await page.goto('/');

            await findFocusAreaIcons(page).first().tap();
            await expectTooltipShown(findSidePanel(page), FOCUS_AREA_ICON_NAMES[0], true);
        });
    });
});

/** The tooltip naming `name`, inside `scope`. */
const findTooltip = (scope: Locator, name: string): Locator => scope.getByText(name, { exact: true });

/** Checks the tooltip's opacity, as Playwright counts a transparent element as visible. */
const expectTooltipShown = async (scope: Locator, name: string, isShown: boolean): Promise<void> => {
    await expect(findTooltip(scope, name)).toHaveCSS('opacity', isShown ? '1' : '0');
};

test.describe('theme switch', () => {
    // A light system theme proves the dark default does not come from the system preference.
    test.use({ colorScheme: 'light' });

    test('is announced as "Dark theme" and toggles the theme from the keyboard', async ({ page }) => {
        await page.goto('/');
        const themeSwitch = findVisibleThemeSwitch(page);
        const root = page.locator('html');

        await expect(themeSwitch).toHaveCount(1);
        await expect(themeSwitch).toHaveAttribute('aria-checked', 'true');

        await themeSwitch.focus();
        await page.keyboard.press('Space');
        await expect(themeSwitch).toHaveAttribute('aria-checked', 'false');
        await expect(root).toHaveAttribute('data-theme', LIGHT_THEME);

        await page.keyboard.press('Enter');
        await expect(themeSwitch).toHaveAttribute('aria-checked', 'true');
        await expect(root).toHaveAttribute('data-theme', DARK_THEME);
    });

    test('reveals the new theme in a circle growing from the switch', async ({ page }) => {
        await page.goto('/');
        const themeSwitch = findVisibleThemeSwitch(page);
        const switchBox = await themeSwitch.boundingBox();
        // Read in the same task as the click, so the reveal cannot have ended before it is checked.
        const reveal = await themeSwitch.evaluate((element) => {
            element.dispatchEvent(new MouseEvent('click'));
            const root = document.documentElement;
            return {
                isRevealing: 'themeRevealing' in root.dataset,
                x: root.style.getPropertyValue('--theme-reveal-x'),
                y: root.style.getPropertyValue('--theme-reveal-y'),
            };
        });

        expect(reveal).toEqual({
            isRevealing: true,
            x: `${(switchBox?.x ?? 0) + (switchBox?.width ?? 0) / 2}px`,
            y: `${(switchBox?.y ?? 0) + (switchBox?.height ?? 0) / 2}px`,
        });
        const root = page.locator('html');
        await expect(root).toHaveAttribute('data-theme', LIGHT_THEME);
        await expect(root).not.toHaveAttribute('data-theme-revealing');
    });

    test('switches the theme at once, without the reveal, when reduced motion is preferred', async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto('/');
        const state = await findVisibleThemeSwitch(page).evaluate((element) => {
            element.dispatchEvent(new MouseEvent('click'));
            const root = document.documentElement;
            return { theme: root.dataset.theme, isRevealing: 'themeRevealing' in root.dataset };
        });

        expect(state).toEqual({ theme: LIGHT_THEME, isRevealing: false });
    });

    test('alternates the theme on quick presses during a reveal', async ({ page }) => {
        await page.goto('/');
        await findVisibleThemeSwitch(page).evaluate((element) => {
            element.dispatchEvent(new MouseEvent('click'));
            element.dispatchEvent(new MouseEvent('click'));
        });
        const root = page.locator('html');

        await expect(root).not.toHaveAttribute('data-theme-revealing');
        await expect(root).toHaveAttribute('data-theme', DARK_THEME);
        expect(await page.evaluate((key) => localStorage.getItem(key), THEME_STORAGE_KEY)).toBe(DARK_THEME);
    });

    test('shows only the icon of the theme a press switches to', async ({ page }) => {
        await page.goto('/');
        const themeSwitch = findVisibleThemeSwitch(page);

        // Its only text is its tooltip's, which shows only on hover or focus.
        await expect(themeSwitch).toHaveText(await themeSwitch.locator('[data-tooltip]').innerText());
        await expect(themeSwitch.locator('.sun')).toBeVisible();
        await expect(themeSwitch.locator('.moon')).toBeHidden();

        await themeSwitch.click();
        await expect(themeSwitch.locator('.moon')).toBeVisible();
        await expect(themeSwitch.locator('.sun')).toBeHidden();
    });

    test('sits in the side panel between the Section list and the divider, or in the Top Navigation Bar', async ({
        page,
        isMobile,
    }) => {
        await page.goto('/');
        const themeSwitch = findVisibleThemeSwitch(page);

        if (isMobile) {
            await expect(page.getByRole('banner').getByRole('switch', { name: 'Dark theme' })).toBeVisible();
            return;
        }
        await expect(findSidePanel(page).getByRole('switch', { name: 'Dark theme' })).toBeVisible();
        const switchBox = await themeSwitch.boundingBox();
        const dividerBox = await findSidePanel(page).getByRole('separator').boundingBox();
        expect((switchBox?.y ?? 0) + (switchBox?.height ?? 0)).toBeLessThan(dividerBox?.y ?? 0);
    });

    test('shows the dark theme from first paint on every page while no choice is saved', async ({ page }) => {
        await recordThemeAtFirstPaint(page);

        for (const section of publishedSections) {
            await page.goto(section.path);
            await expectThemeFromFirstPaint(page, DARK_THEME);
        }
    });

    test('ignores system theme changes while no choice is saved', async ({ page }) => {
        await page.goto('/');
        const root = page.locator('html');

        await page.emulateMedia({ colorScheme: 'dark' });
        await page.emulateMedia({ colorScheme: 'light' });
        await expect(root).toHaveAttribute('data-theme', DARK_THEME);
        await expect(findVisibleThemeSwitch(page)).toBeChecked();
    });

    test('keeps a saved choice when the system theme changes', async ({ page }) => {
        await page.goto('/');
        const root = page.locator('html');
        await findVisibleThemeSwitch(page).click();
        await expect(root).toHaveAttribute('data-theme', LIGHT_THEME);

        await page.emulateMedia({ colorScheme: 'dark' });
        await expect(root).toHaveAttribute('data-theme', LIGHT_THEME);
    });

    test('keeps the choice across reload and navigation without flashing the wrong theme', async ({ page }) => {
        await recordThemeAtFirstPaint(page);
        await page.goto('/');
        await findVisibleThemeSwitch(page).click();

        await page.reload();
        await expectThemeFromFirstPaint(page, LIGHT_THEME);
        for (const section of publishedSections) {
            await page.goto(section.path);
            await expectThemeFromFirstPaint(page, LIGHT_THEME);
        }
    });

    test('still renders and switches when storage is blocked', async ({ page }) => {
        await page.addInitScript(() => {
            Object.defineProperty(window, 'localStorage', {
                get: () => {
                    throw new DOMException('Storage is disabled', 'SecurityError');
                },
            });
        });
        const consoleProblems = collectConsoleProblems(page);
        await page.goto('/');
        const root = page.locator('html');

        await expect(root).toHaveAttribute('data-theme', DARK_THEME);
        await findVisibleThemeSwitch(page).click();
        await expect(root).toHaveAttribute('data-theme', LIGHT_THEME);
        expect(consoleProblems).toEqual([]);
    });
});

/**
 * Records on the root element the theme at first paint and the switches' state once parsed. Nothing paints before
 * <body> exists, so the theme at that moment is the one the visitor first sees. Once <main> is parsed both switches
 * exist but deferred module scripts have not run, so their state then is what a screen reader can announce straight
 * away.
 */
const recordThemeAtFirstPaint = async (page: Page): Promise<void> => {
    await page.addInitScript(() => {
        new MutationObserver((_, observer) => {
            const root = document.documentElement;
            if (document.body && root.dataset.themeAtFirstPaint === undefined) {
                root.dataset.themeAtFirstPaint = root.dataset.theme;
            }
            if (document.querySelector('main')) {
                root.dataset.switchStatesWhenParsed = [...document.querySelectorAll('[role="switch"]')]
                    .map((themeSwitch) => themeSwitch.getAttribute('aria-checked'))
                    .join(' ');
                observer.disconnect();
            }
        }).observe(document, { childList: true, subtree: true });
    });
};

const expectThemeFromFirstPaint = async (page: Page, theme: Theme): Promise<void> => {
    const root = page.locator('html');
    const isDark = String(theme === DARK_THEME);
    await expect(root).toHaveAttribute('data-theme-at-first-paint', theme);
    await expect(root).toHaveAttribute('data-switch-states-when-parsed', `${isDark} ${isDark}`);
    await expect(root).toHaveAttribute('data-theme', theme);
    await expect(findVisibleThemeSwitch(page)).toHaveAttribute('aria-checked', isDark);
};

test.describe('page controls', () => {
    test('centers search, copy link and the theme switch, in that order, as a row on desktop', async ({
        page,
        isMobile,
    }) => {
        test.skip(isMobile, 'Below 900px the theme switch is in the Top Navigation Bar');
        await page.goto('/');
        const panel = findSidePanel(page);
        const boxes = await Promise.all(
            [
                panel.getByRole('button', { name: 'Search' }),
                panel.getByRole('button', { name: 'Copy link', exact: true }),
                panel.getByRole('switch', { name: 'Dark theme' }),
            ].map(async (control) => (await control.boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 }),
        );
        const dividerBox = (await panel.getByRole('separator').boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 };

        expect(new Set(boxes.map((box) => box.y)).size).toBe(1);
        expect(boxes.map((box) => box.x)).toEqual(
            [...boxes.map((box) => box.x)].sort((first, second) => first - second),
        );
        const rowCenter = (boxes[0].x + boxes[2].x + boxes[2].width) / 2;
        expect(Math.abs(rowCenter - (dividerBox.x + dividerBox.width / 2))).toBeLessThanOrEqual(1);
    });

    test('shows the search bar’s label in full and keeps the row inside the side panel', async ({ page, isMobile }) => {
        test.skip(isMobile, 'The page controls are not shown below 900px');
        await page.goto('/');
        const panel = findSidePanel(page);
        const label = panel.getByRole('button', { name: 'Search' }).getByText('Search…');

        await expect(label).toBeVisible();
        expect(await label.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
        expect(await panel.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
    });

    for (const { platform, shortcutText, isLabelShown } of [
        { platform: 'MacIntel', shortcutText: '⌘\u2009K', isLabelShown: true },
        { platform: 'Win32', shortcutText: 'Ctrl K', isLabelShown: false },
    ]) {
        test(`shows the search shortcut on ${platform} only where the search bar has room`, async ({
            page,
            isMobile,
        }) => {
            test.skip(isMobile, 'The page controls are not shown below 900px');
            await page.addInitScript((name) => {
                Object.defineProperty(navigator, 'platform', { get: () => name });
            }, platform);
            await page.goto('/');
            const searchBar = findSidePanel(page).getByRole('button', { name: 'Search' });
            const shortcut = searchBar.locator('kbd');
            const label = searchBar.getByText('Search…');

            await expect(shortcut).toBeHidden();
            // The side panel widens from 1920px, leaving the search bar room for its shortcut. ⌘ K fits beside the
            // label; the wider Ctrl K takes the label's place.
            await page.setViewportSize({ width: 1920, height: 1080 });
            await expect(shortcut).toBeVisible();
            await expect(shortcut).toHaveText(shortcutText);
            if (isLabelShown) {
                await expect(label).toBeVisible();
                expect(await label.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
            } else {
                await expect(label).toBeHidden();
            }
        });
    }

    test('names each icon-only control in a tooltip on focus, which Escape dismisses', async ({ page, isMobile }) => {
        test.skip(isMobile, 'The page controls are not shown below 900px');
        await page.goto('/');
        const panel = findSidePanel(page);

        for (const [control, text] of [
            [panel.getByRole('button', { name: 'Copy link', exact: true }), 'Copy link'],
            // The dark theme is shown by default, so the switch offers the light one.
            [panel.getByRole('switch', { name: 'Dark theme' }), 'Light theme'],
        ] as const) {
            const tooltip = control.locator('[data-tooltip]');
            await control.focus();

            await expect(tooltip).toHaveText(text);
            await expect(tooltip).toHaveCSS('opacity', '1');
            await page.keyboard.press('Escape');
            await expect(tooltip).toHaveCSS('opacity', '0');
        }
    });

    test('names the theme a press switches to in the theme switch’s tooltip', async ({ page }) => {
        await page.goto('/');
        const themeSwitch = findVisibleThemeSwitch(page);
        const tooltip = themeSwitch.locator('[data-tooltip]');

        await expect(tooltip).toHaveText('Light theme');
        await themeSwitch.click();
        await expect(tooltip).toHaveText('Dark theme');
        // Its own label still names it, whatever the tooltip says.
        await expect(themeSwitch).toHaveAccessibleName('Dark theme');
    });
});

test.describe('copy page link', () => {
    test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

    test('copies the page’s canonical URL and confirms it', async ({ page, isMobile }) => {
        test.skip(isMobile, 'The page controls are not shown below 900px');
        await page.goto('/projects');
        const panel = findSidePanel(page);

        await panel.getByRole('button', { name: 'Copy link', exact: true }).click();

        await expect(panel.getByRole('status').filter({ hasText: 'Link copied' })).toHaveCount(1);
        expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`${SITE_URL}/projects`);
    });
});

test.describe('site search', () => {
    test('finds a Project from the search button and opens its card', async ({ page, isMobile }) => {
        test.skip(isMobile, 'The page controls are not shown below 900px');
        await page.goto('/');
        await findSidePanel(page).getByRole('button', { name: 'Search' }).click();
        const field = page.getByRole('combobox', { name: 'Search' });

        await expect(field).toBeFocused();
        await field.fill('ChickPeaAI');
        const firstResult = page.getByRole('listbox', { name: 'Results' }).getByRole('option').first();
        await expect(firstResult).toContainText('ChickPeaAI');
        await expect(firstResult).toContainText('Project');
        await expect(firstResult).toHaveAttribute('aria-selected', 'true');

        await page.keyboard.press('Enter');
        await expect(page).toHaveURL('/projects#chickpeaai');
        await expect(page.getByRole('dialog', { name: 'Search the site' })).toBeHidden();
    });

    test('carries typing into the search bar on into the search’s own field', async ({ page, isMobile }) => {
        test.skip(isMobile, 'The page controls are not shown below 900px');
        await page.goto('/');
        await findSidePanel(page).getByRole('button', { name: 'Search' }).focus();

        await page.keyboard.type('pytorch');

        await expect(page.getByRole('combobox', { name: 'Search' })).toHaveValue('pytorch');
        await expect(page.getByRole('option').first()).toContainText('PyTorch');
    });

    for (const [opening, openSearch] of [
        [
            'the search bar is clicked',
            (page: Page) => findSidePanel(page).getByRole('button', { name: 'Search' }).click(),
        ],
        [
            'typing into the search bar',
            async (page: Page) => {
                await findSidePanel(page).getByRole('button', { name: 'Search' }).focus();
                await page.keyboard.type('k');
            },
        ],
        ['Ctrl+K or ⌘K', (page: Page) => page.keyboard.press('ControlOrMeta+k')],
    ] as const) {
        test(`closes on Escape and on its Esc button after opening by ${opening}`, async ({ page, isMobile }) => {
            test.skip(isMobile, 'The page controls are not shown below 900px');
            await page.goto('/');
            const dialog = page.getByRole('dialog', { name: 'Search the site' });

            await openSearch(page);
            await expect(dialog).toBeVisible();
            await page.keyboard.press('Escape');
            await expect(dialog).toBeHidden();

            await openSearch(page);
            await expect(dialog).toBeVisible();
            await dialog.getByRole('button', { name: 'Close search' }).click();
            await expect(dialog).toBeHidden();
        });
    }

    test('opens 720px wide on a desktop screen', async ({ page, isMobile }) => {
        test.skip(isMobile, 'The desktop width is checked on the desktop project');
        await page.setViewportSize({ width: 1440, height: VIEWPORT_HEIGHT });
        await page.goto('/');
        const dialog = page.getByRole('dialog', { name: 'Search the site' });

        await page.keyboard.press('ControlOrMeta+k');
        await expect(dialog).toBeVisible();

        expect((await findBox(dialog)).width).toBe(SEARCH_DIALOG_DESKTOP_WIDTH);
    });

    test('fills a narrow screen less a gutter of about 1rem each side, with no sideways scrolling', async ({
        page,
        isMobile,
    }) => {
        test.skip(!isMobile, 'The narrow width is checked on the mobile project');
        await page.goto('/');
        const dialog = page.getByRole('dialog', { name: 'Search the site' });

        await page.keyboard.press('ControlOrMeta+k');
        await expect(dialog).toBeVisible();

        const viewportWidth = page.viewportSize()?.width ?? 0;
        const box = await findBox(dialog);
        const leftGutter = box.x;
        const rightGutter = viewportWidth - box.x - box.width;
        expect(leftGutter).toBeGreaterThanOrEqual(SEARCH_DIALOG_MIN_NARROW_GUTTER);
        expect(leftGutter).toBeLessThanOrEqual(SEARCH_DIALOG_MAX_NARROW_GUTTER);
        expect(Math.abs(leftGutter - rightGutter)).toBeLessThanOrEqual(SUBPIXEL_TOLERANCE);
        expect(
            await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
        ).toBe(true);
    });

    test('opens on Ctrl+K or ⌘K and closes on Escape', async ({ page }) => {
        await page.goto('/');
        const dialog = page.getByRole('dialog', { name: 'Search the site' });

        await page.keyboard.press('ControlOrMeta+k');
        await expect(dialog).toBeVisible();
        await expect(page.getByRole('combobox', { name: 'Search' })).toBeFocused();

        await page.keyboard.press('Escape');
        await expect(dialog).toBeHidden();
    });

    test('moves through the results with the arrow keys, wrapping at the ends', async ({ page }) => {
        await page.goto('/');
        await page.keyboard.press('ControlOrMeta+k');
        const field = page.getByRole('combobox', { name: 'Search' });
        await field.fill('python');
        const options = page.getByRole('option');
        const count = await options.count();

        await page.keyboard.press('ArrowDown');
        await expect(field).toHaveAttribute('aria-activedescendant', (await options.nth(1).getAttribute('id')) ?? '');
        await page.keyboard.press('ArrowUp');
        await page.keyboard.press('ArrowUp');
        await expect(options.nth(count - 1)).toHaveAttribute('aria-selected', 'true');
    });

    test('says when nothing matches', async ({ page }) => {
        await page.goto('/');
        await page.keyboard.press('ControlOrMeta+k');
        await page.getByRole('combobox', { name: 'Search' }).fill('zzzz');

        await expect(page.getByRole('dialog')).toContainText('No results for “zzzz”');
        await expect(page.getByRole('combobox', { name: 'Search' })).toHaveAttribute('aria-expanded', 'false');
    });

    test('has no accessibility violations while open with results', async ({ page }) => {
        await page.goto('/');
        await page.keyboard.press('ControlOrMeta+k');
        await page.getByRole('combobox', { name: 'Search' }).fill('pytorch');
        await expect(page.getByRole('option').first()).toBeVisible();

        const results = await new AxeBuilder({ page }).include('[data-search-dialog]').analyze();
        expect(results.violations).toEqual([]);
    });
});
