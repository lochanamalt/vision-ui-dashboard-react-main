import { expect, test, type Locator, type Page } from '@playwright/test';
import { DARK_THEME, LIGHT_THEME } from '../src/lib/theme/theme';
import { findBox, measureSkillRailAndFrame, saveThemeBeforeLoad } from './helpers';

// The CV's Skills, word for word and in its order, each category with the tagline the site gives it.
const EXPECTED_CATEGORIES = [
    {
        name: 'Machine Learning & Data',
        tagline: 'Models, vision & 3D data',
        skills: ['PyTorch', 'scikit-learn', 'NumPy', 'Pandas', 'OpenCV', 'Open3D', 'CloudCompare', 'QGIS'],
    },
    {
        name: 'Sensor Fusion & Hardware',
        tagline: 'Sensors, cameras & boards',
        skills: [
            'LiDAR Lite optical distance measurement sensor',
            'Thermal Cameras (FLIR, MLX90640)',
            'Raspberry Pi RGB and NoIR camera modules',
            'Raspberry Pi',
            'Arduino',
            'ESP32',
        ],
    },
    {
        name: 'Programming Languages',
        tagline: 'Code across the stack',
        skills: ['Python', 'R', 'Java', 'C++', 'TypeScript', 'JavaScript'],
    },
    {
        name: 'Cloud Native',
        tagline: 'Hosting & containers',
        skills: ['Microsoft Azure', 'Google Cloud Platform', 'Amazon Web Services', 'Docker'],
    },
    { name: 'Version Controlling', tagline: 'Tracking code changes', skills: ['Git', 'GitHub', 'GitLab'] },
    {
        name: 'Databases',
        tagline: 'Storing & querying data',
        skills: ['MySQL', 'InfluxDB', 'Redis', 'Neo4j', 'Elasticsearch'],
    },
    {
        name: 'Concepts',
        tagline: 'Principles behind the code',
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
    { name: 'Licenses', tagline: 'Certified to fly drones', skills: ['FAA Part 107 Certified Remote Pilot'] },
];

/** The Skills Section's rail items, in the rail's order. */
const findSkillCategoryTabs = (page: Page): Locator =>
    page.getByRole('tablist', { name: 'Skill categories' }).getByRole('tab');

/** A skill's tile in the Skills Section, whether or not its category's panel shows. */
const findSkillTile = (page: Page, skill: string): Locator =>
    page
        .getByRole('main')
        .getByRole('listitem', { includeHidden: true })
        .filter({ has: page.getByText(skill, { exact: true }) });

test.describe('Skills', () => {
    test('shows every skill from the CV in its category’s panel, in the CV’s order', async ({ page }) => {
        await page.goto('/skills');

        const tabs = findSkillCategoryTabs(page);
        await expect(tabs).toHaveCount(EXPECTED_CATEGORIES.length);
        for (const [index, { name, tagline, skills }] of EXPECTED_CATEGORIES.entries()) {
            await expect(tabs.nth(index)).toHaveAccessibleName(name);
            await tabs.nth(index).click();
            const panel = page.getByRole('tabpanel', { name, exact: true });
            await expect(panel.getByRole('heading', { level: 2 })).toHaveText(name);
            await expect(tabs.nth(index)).toHaveAccessibleDescription(new RegExp(`^${tagline}`));
            await expect(panel).toContainText(tagline);
            // As assistive technology reads it, without the initial a logo-less tile shows in its logo's place.
            await expect(panel.getByRole('list', { name, exact: true })).toMatchAriaSnapshot(
                [
                    `- list ${JSON.stringify(name)}:`,
                    '  - /children: equal',
                    ...skills.map((skill) => `  - listitem: ${JSON.stringify(skill)}`),
                ].join('\n'),
            );
        }
    });

    test('shows a logo on every tile except hardware with no logo of its own, concepts and the license', async ({
        page,
    }) => {
        await page.goto('/skills');

        const tiles = page.getByRole('main').getByRole('listitem', { includeHidden: true });
        // Each ends with the skill's name, after the initial shown in the logo's place.
        await expect(tiles.filter({ hasNot: page.locator('svg') })).toHaveText(
            [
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
            ].map((skill) => new RegExp(`${skill.replaceAll(/[()]/g, '\\$&')}$`)),
        );
    });

    test('shows the first category on opening, with its position, count and every other panel hidden', async ({
        page,
    }) => {
        await page.goto('/skills');

        const firstTab = findSkillCategoryTabs(page).first();
        await expect(firstTab).toHaveAttribute('aria-selected', 'true');
        await expect(firstTab).toContainText('01');
        await expect(firstTab).toHaveAccessibleDescription(
            new RegExp(` ${EXPECTED_CATEGORIES[0].skills.length} skills$`),
        );
        await expect(page.getByRole('tabpanel')).toHaveCount(1);
        await expect(page.getByRole('tabpanel', { name: 'Machine Learning & Data', exact: true })).toContainText(
            'Area 01 / 08',
        );
    });

    test('shows only the clicked category’s panel, marks its rail item selected and shares it in the URL', async ({
        page,
    }) => {
        await page.goto('/skills');

        await findSkillCategoryTabs(page).getByText('Concepts', { exact: true }).click();

        await expect(page.getByRole('tab', { name: 'Concepts', exact: true })).toHaveAttribute('aria-selected', 'true');
        await expect(page.getByRole('tab', { selected: true })).toHaveCount(1);
        await expect(page.getByRole('tabpanel')).toHaveCount(1);
        await expect(page.getByRole('tabpanel', { name: 'Concepts', exact: true })).toContainText('Area 07 / 08');
        await expect(page).toHaveURL(/\/skills#skills-concepts$/);
    });

    test('replaces the URL on selecting a category rather than adding to the history', async ({ page }) => {
        await page.goto('/');
        await page.goto('/skills');
        const historyLength = await page.evaluate(() => history.length);

        await findSkillCategoryTabs(page).getByText('Version Controlling', { exact: true }).click();
        await findSkillCategoryTabs(page).getByText('Databases', { exact: true }).click();

        expect(await page.evaluate(() => history.length)).toBe(historyLength);
    });

    test('moves along the rail with ↑, ↓, Home and End, wrapping at either end', async ({ page }) => {
        await page.goto('/skills');
        const tabs = findSkillCategoryTabs(page);
        await tabs.first().focus();

        for (const [key, name] of [
            ['ArrowUp', 'Licenses'],
            ['ArrowDown', 'Machine Learning & Data'],
            ['ArrowDown', 'Sensor Fusion & Hardware'],
            ['End', 'Licenses'],
            ['ArrowDown', 'Machine Learning & Data'],
            ['ArrowDown', 'Sensor Fusion & Hardware'],
            ['Home', 'Machine Learning & Data'],
        ] as const) {
            await page.keyboard.press(key);
            const tab = page.getByRole('tab', { name, exact: true });
            await expect(tab).toBeFocused();
            await expect(tab).toHaveAttribute('aria-selected', 'true');
            await expect(page.getByRole('tabpanel', { name, exact: true })).toBeVisible();
        }
    });

    test('puts only the selected rail item in the Tab order', async ({ page }) => {
        await page.goto('/skills#skills-programming-languages');
        const selectedTab = page.getByRole('tab', { name: 'Programming Languages', exact: true });
        await findSkillCategoryTabs(page)
            .first()
            .evaluate((tab: HTMLElement) => tab.focus());
        await page.keyboard.press('Shift+Tab');

        await page.keyboard.press('Tab');
        await expect(selectedTab).toBeFocused();
        await expect(selectedTab).toHaveCSS('outline-style', 'solid');
        await page.keyboard.press('Tab');
        const panel = page.getByRole('tabpanel', { name: 'Programming Languages', exact: true });
        await expect(panel).toBeFocused();
        await expect(panel).toHaveCSS('outline-style', 'solid');
    });

    test('selects the category a search result links to', async ({ page }) => {
        await page.goto('/skills#skills-cloud-native');

        await expect(page.getByRole('tab', { name: 'Cloud Native', exact: true })).toHaveAttribute(
            'aria-selected',
            'true',
        );
        await expect(page.getByRole('tabpanel', { name: 'Cloud Native', exact: true })).toBeVisible();
    });

    // The browser focuses a linked panel on arrival, so the next Tab goes on from it, but only the keyboard outlines it.
    test('lands on a linked category without outlining its panel', async ({ page }) => {
        await page.goto('/skills#skills-cloud-native');

        const panel = page.getByRole('tabpanel', { name: 'Cloud Native', exact: true });
        await expect(panel).toBeFocused();
        await expect(panel).toHaveCSS('outline-style', 'none');
    });

    test('selects the category a search result links to while the Skills Section is already open', async ({ page }) => {
        await page.goto('/skills');

        await page.evaluate(() => (location.hash = 'skills-concepts'));

        await expect(page.getByRole('tabpanel', { name: 'Concepts', exact: true })).toBeVisible();
    });

    // Picked with Enter, so a key was pressed, yet the keyboard did not move focus to the panel: the link did.
    test('lands on a skill picked in search on the Skills page without outlining its panel', async ({
        page,
        isMobile,
    }) => {
        test.skip(isMobile, 'The page controls are not shown below 900px');
        await page.goto('/skills');
        await page.getByRole('complementary').getByRole('button', { name: 'Search' }).click();
        await page.getByRole('combobox', { name: 'Search' }).fill('Docker');
        await expect(page.getByRole('listbox', { name: 'Results' }).getByRole('option').first()).toContainText(
            'Docker',
        );

        await page.keyboard.press('Enter');

        await expect(page).toHaveURL(/\/skills#skills-cloud-native$/);
        const panel = page.getByRole('tabpanel', { name: 'Cloud Native', exact: true });
        await expect(panel).toBeVisible();
        await expect(panel).toHaveCSS('outline-style', 'none');
    });

    test.describe('on a phone', () => {
        test.skip(({ isMobile }) => !isMobile, 'Taps need a touch screen');

        /** How far the center of a tab is from the center of the rail strip it scrolls in, in pixels. */
        const measureDistanceFromRailCenter = async (page: Page, name: string): Promise<number> => {
            const railBox = await findBox(page.getByRole('tablist'));
            const tabBox = await findBox(page.getByRole('tab', { name, exact: true }));
            return Math.abs(tabBox.x + tabBox.width / 2 - (railBox.x + railBox.width / 2));
        };

        test('centers a tapped category that was only partly in view', async ({ page }) => {
            await page.goto('/skills');
            const railBox = await findBox(page.getByRole('tablist'));
            const tabBox = await findBox(page.getByRole('tab', { name: 'Sensor Fusion & Hardware', exact: true }));
            const railRight = railBox.x + railBox.width;
            expect(tabBox.x).toBeLessThan(railRight);
            expect(tabBox.x + tabBox.width).toBeGreaterThan(railRight);

            // On the sliver that shows, as tapping a locator would first scroll the tab into view by itself.
            await page.touchscreen.tap((tabBox.x + railRight) / 2, tabBox.y + tabBox.height / 2);

            await expect(page.getByRole('tab', { name: 'Sensor Fusion & Hardware', exact: true })).toHaveAttribute(
                'aria-selected',
                'true',
            );
            await expect
                .poll(() => measureDistanceFromRailCenter(page, 'Sensor Fusion & Hardware'))
                .toBeLessThanOrEqual(1);
        });

        test('centers the category a link opens', async ({ page }) => {
            await page.goto('/skills#skills-databases');

            await expect.poll(() => measureDistanceFromRailCenter(page, 'Databases')).toBeLessThanOrEqual(1);
        });
    });

    test('selects the first category for an unknown anchor', async ({ page }) => {
        await page.goto('/skills#skills-cooking');

        await expect(findSkillCategoryTabs(page).first()).toHaveAttribute('aria-selected', 'true');
        await expect(page.getByRole('tabpanel', { name: 'Machine Learning & Data', exact: true })).toBeVisible();
    });

    test.describe('with JavaScript off', () => {
        test.use({ javaScriptEnabled: false });

        test('shows every category’s skills, and the rail links to each', async ({ page }) => {
            await page.goto('/skills');

            await expect(page.getByRole('tab')).toHaveCount(0);
            const main = page.getByRole('main');
            await expect(main.getByRole('heading', { level: 2 })).toHaveCount(EXPECTED_CATEGORIES.length);
            await expect(main.getByText('QGIS', { exact: true })).toBeVisible();
            await expect(main.getByText('FAA Part 107 Certified Remote Pilot', { exact: true })).toBeVisible();
            await expect(
                page.getByRole('navigation', { name: 'Skill categories' }).getByRole('link', { name: 'Concepts' }),
            ).toHaveAttribute('href', '#skills-concepts');
        });
    });

    // Dark parts of these logos disappear on the dark theme's tile, so that theme shows them white, as each brand does
    // on dark backgrounds.
    const WHITE = 'rgb(255, 255, 255)';
    for (const [skill, darkPart, categoryId] of [
        ['Pandas', 'rgb(19, 7, 84)', 'skills-machine-learning-data'],
    ] as const) {
        for (const [theme, shownPart, hiddenPart] of [
            [LIGHT_THEME, darkPart, WHITE],
            [DARK_THEME, WHITE, darkPart],
        ] as const) {
            test.describe(`in the ${theme} theme`, () => {
                test.beforeEach(({ page }) => saveThemeBeforeLoad(page, theme));

                test(`draws ${skill}’s dark parts in ${shownPart}`, async ({ page }) => {
                    await page.goto(`/skills#${categoryId}`);

                    const shownFills = await findSkillTile(page, skill)
                        .locator('svg:visible path')
                        .evaluateAll((parts) => parts.map((part) => getComputedStyle(part).fill));
                    expect(shownFills).toContain(shownPart);
                    expect(shownFills).not.toContain(hiddenPart);
                });
            });
        }
    }

    // The full-color logos, as one flat color would lose their gradients and separate parts.
    for (const skill of ['Python', 'JavaScript', 'OpenCV', 'scikit-learn', 'Pandas']) {
        test(`draws ${skill}’s logo in its own colors`, async ({ page }) => {
            await page.goto('/skills');

            const colors = await findSkillTile(page, skill)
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

        // The widest narrow width, then each breakpoint's edges above it. Below 1280px the rail is too narrow beside the
        // panel for its names and taglines, so it runs above it instead.
        for (const [width, isRailBeside] of [
            [899, false],
            [900, false],
            [1279, false],
            [1280, true],
            [1440, true],
            [1920, true],
        ] as const) {
            test(`sets the rail ${isRailBeside ? 'beside' : 'above'} the panel at ${width}px`, async ({ page }) => {
                await page.setViewportSize({ width, height: 900 });
                await page.goto('/skills');

                const railBox = await findBox(page.getByRole('tablist'));
                const panelBox = await findBox(page.getByRole('tabpanel'));
                if (isRailBeside) {
                    expect(panelBox.x).toBeGreaterThanOrEqual(railBox.x + railBox.width);
                } else {
                    expect(panelBox.y).toBeGreaterThanOrEqual(railBox.y + railBox.height);
                }
            });
        }

        // A laptop, and common short laptop screens.
        for (const [width, height] of [
            [1280, 800],
            [1536, 730],
            [1440, 790],
        ] as const) {
            test(`makes the panel as tall as the rail on a ${width} × ${height} screen`, async ({ page }) => {
                await page.setViewportSize({ width, height });
                await page.goto('/skills#skills-cloud-native');

                const { railBox, frameBox } = await measureSkillRailAndFrame(page);
                expect(frameBox.y).toBeCloseTo(railBox.y, 0);
                expect(frameBox.height).toBeCloseTo(railBox.height, 0);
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
