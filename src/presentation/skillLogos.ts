import {
    siAndroid,
    siAngular,
    siApple,
    siClaudecode,
    siCss,
    siCucumber,
    siCypress,
    siDart,
    siDocker,
    siFastapi,
    siFlask,
    siFlutter,
    siGit,
    siGithubactions,
    siGithubcopilot,
    siGooglecloud,
    siGrafana,
    siHtml5,
    siJavascript,
    siJenkins,
    siJunit5,
    siKubernetes,
    siModelcontextprotocol,
    siNodedotjs,
    siNumpy,
    siOpenid,
    siPostgresql,
    siPytorch,
    siReact,
    siRedux,
    siSpring,
    siSwift,
    siTensorflow,
    siTypescript,
    siApachejmeter,
    type SimpleIcon,
} from 'simple-icons';
import type { SvgComponent } from 'astro/types';
import astroLogo from '../assets/skill-logos/astro.svg';
import astroDarkLogo from '../assets/skill-logos/astro-dark.svg';
import jetpackComposeLogo from '../assets/skill-logos/jetpack-compose.svg';
import kotlinLogo from '../assets/skill-logos/kotlin.svg';
import mockitoLogo from '../assets/skill-logos/mockito.svg';
import pandasLogo from '../assets/skill-logos/pandas.svg';
import pandasDarkLogo from '../assets/skill-logos/pandas-dark.svg';
import opencvLogo from '../assets/skill-logos/opencv.svg';
import pytestLogo from '../assets/skill-logos/pytest.svg';
import pytestDarkLogo from '../assets/skill-logos/pytest-dark.svg';
import pythonLogo from '../assets/skill-logos/python.svg';
import scikitLearnLogo from '../assets/skill-logos/scikit-learn.svg';
import swiftuiLogo from '../assets/skill-logos/swiftui.svg';
import testngLogo from '../assets/skill-logos/testng.svg';
import type { Skill, SkillCategoryName } from '../data/skill';
import { adjustToContrast } from '../lib/contrast';
import type { Theme } from '../lib/theme';
import { COMPUTER_VISION_SYMBOL, LAPTOP_SYMBOL, SERVER_SYMBOL } from './genericSymbols';
import type { IconShape } from './iconShape';
import { TECHNOLOGY_ICONS } from './technologyIcons';
import { SKILL_PILL_BACKGROUNDS } from './skillPill';

/** A one-colour mark, drawn in its brand colour where it has one. */
export interface SkillMark {
    readonly icon: IconShape;
    /** As `#rrggbb`. Without one, the mark is drawn in the site's accent colour. */
    readonly brandColor?: string;
}

/** A full-colour logo, drawn as its own SVG in its own colours. */
export interface SkillArtwork {
    readonly artwork: SvgComponent;
    /** Shown in the dark theme in place of `artwork`, where parts of it would disappear on the dark pill. */
    readonly darkArtwork?: SvgComponent;
}

export type SkillLogo = SkillMark | SkillArtwork;

/** The orange of the Java logo, which Java EE shares. */
const JAVA_ORANGE = '#e76f00';
const ANGULAR_RED = '#dd0031';

// OpenAI Codex's prompt in a six-lobed ring, traced from its logo, as `simple-icons` has no OpenAI marks.
const CODEX_PATH =
    'M18.14 18.43A5.32 5.32 0 0 1 9.37 20.78A5.32 5.32 0 0 1 2.95 14.36A5.32 5.32 0 0 1 5.3 5.59A5.32 5.32 0 0 1 ' +
    '14.07 3.24A5.32 5.32 0 0 1 20.49 9.66A5.32 5.32 0 0 1 18.14 18.43zM7.8 9.2l1.7 2.8-1.7 2.8M12.85 14.8h3.35';

// JetBrains Air's "a" of overlapping dots on a five-by-five grid, traced from its logo, as `simple-icons` has no mark.
const AIR_DOT_RADIUS = 2.65;
const AIR_DOT_SPACING = 4.675;
const AIR_DOTS: readonly (readonly [column: number, row: number])[] = [
    [1, 0],
    [2, 0],
    [3, 0],
    [4, 1],
    [1, 2],
    [2, 2],
    [3, 2],
    [4, 2],
    [0, 3],
    [4, 3],
    [1, 4],
    [2, 4],
    [3, 4],
    [4, 4],
];
const AIR_PATH = AIR_DOTS.map(([column, row]) => {
    const centerX = AIR_DOT_RADIUS + column * AIR_DOT_SPACING;
    const centerY = AIR_DOT_RADIUS + row * AIR_DOT_SPACING;
    const diameter = 2 * AIR_DOT_RADIUS;
    return (
        `M${centerX - AIR_DOT_RADIUS} ${centerY}a${AIR_DOT_RADIUS} ${AIR_DOT_RADIUS} 0 1 0 ${diameter} 0` +
        `a${AIR_DOT_RADIUS} ${AIR_DOT_RADIUS} 0 1 0 ${-diameter} 0z`
    );
}).join('');

const fromSimpleIcons = (icon: SimpleIcon): SkillMark => ({
    icon: { path: icon.path, isStroked: false },
    brandColor: `#${icon.hex}`,
});

/*
 * Each skill's logo, or null where it has none and the skill is shown as text alone. Marks `simple-icons` lacks reuse
 * the tech stack's copies from Devicon, with the brand colour from the product's own logo. The full-colour logos in
 * `src/assets/skill-logos/` are the products' own artwork.
 */
export const SKILL_LOGOS: Readonly<Record<Skill, SkillLogo | null>> = {
    Python: { artwork: pythonLogo },
    TypeScript: fromSimpleIcons(siTypescript),
    JavaScript: fromSimpleIcons(siJavascript),
    Java: { icon: TECHNOLOGY_ICONS.Java, brandColor: JAVA_ORANGE },
    Kotlin: { artwork: kotlinLogo },
    Swift: fromSimpleIcons(siSwift),
    Dart: fromSimpleIcons(siDart),
    SQL: null,
    FastAPI: fromSimpleIcons(siFastapi),
    Flask: fromSimpleIcons(siFlask),
    Spring: fromSimpleIcons(siSpring),
    'Java EE': { icon: TECHNOLOGY_ICONS['Java EE'], brandColor: JAVA_ORANGE },
    'Node.js': fromSimpleIcons(siNodedotjs),
    'OAuth 2.0': null,
    'OpenID Connect': fromSimpleIcons(siOpenid),
    SAML: null,
    React: fromSimpleIcons(siReact),
    Redux: fromSimpleIcons(siRedux),
    // Angular's red, from its earlier logo: the current one's colour is near-black, which reads as no colour at all.
    Angular: { ...fromSimpleIcons(siAngular), brandColor: ANGULAR_RED },
    HTML: fromSimpleIcons(siHtml5),
    CSS: fromSimpleIcons(siCss),
    // A white body in the dark theme, as Astro shows it on dark backgrounds, since its near-black disappears there.
    Astro: { artwork: astroLogo, darkArtwork: astroDarkLogo },
    PostgreSQL: fromSimpleIcons(siPostgresql),
    MySQL: { icon: TECHNOLOGY_ICONS.MySQL, brandColor: '#4479a1' },
    'Oracle Database': { icon: TECHNOLOGY_ICONS['Oracle Database'], brandColor: '#f80000' },
    // Devicon's stacked cubes, the logo Redis is known by, rather than the 2024 rebrand `simple-icons` carries.
    Redis: { icon: TECHNOLOGY_ICONS.Redis, brandColor: '#d82c20' },
    'Google Cloud': fromSimpleIcons(siGooglecloud),
    AWS: { icon: TECHNOLOGY_ICONS.AWS, brandColor: '#ff9900' },
    Azure: { icon: TECHNOLOGY_ICONS.Azure, brandColor: '#0078d4' },
    Docker: fromSimpleIcons(siDocker),
    Kubernetes: fromSimpleIcons(siKubernetes),
    Git: fromSimpleIcons(siGit),
    'GitHub Actions': fromSimpleIcons(siGithubactions),
    Jenkins: fromSimpleIcons(siJenkins),
    Grafana: fromSimpleIcons(siGrafana),
    Android: fromSimpleIcons(siAndroid),
    'Jetpack Compose': { artwork: jetpackComposeLogo },
    iOS: fromSimpleIcons(siApple),
    // SwiftUI's app icon, as Apple publishes no logo to download: a reference image's blue tile, with the Swift
    // bird from Devicon 2.17.0's Swift logo under its MIT licence, quoted in `technologyIcons.ts`.
    SwiftUI: { artwork: swiftuiLogo },
    Flutter: fromSimpleIcons(siFlutter),
    PyTorch: fromSimpleIcons(siPytorch),
    OpenCV: { artwork: opencvLogo },
    TensorFlow: fromSimpleIcons(siTensorflow),
    'scikit-learn': { artwork: scikitLearnLogo },
    NumPy: fromSimpleIcons(siNumpy),
    // White bars in the dark theme, as Pandas shows them on dark backgrounds, since its navy disappears there.
    Pandas: { artwork: pandasLogo, darkArtwork: pandasDarkLogo },
    // Pytest logo: its gray bar lightens in the dark theme, where the original gray would barely show.
    pytest: { artwork: pytestLogo, darkArtwork: pytestDarkLogo },
    JUnit: fromSimpleIcons(siJunit5),
    // The glass from Mockito's raster logo, with the edge of its wordmark's "o" clipped away.
    Mockito: { artwork: mockitoLogo },
    // The red N and yellow G of TestNG's wordmark, drawn in its thin geometric style, as the whole wordmark is
    // unreadable at pill size.
    TestNG: { artwork: testngLogo },
    Cypress: fromSimpleIcons(siCypress),
    Cucumber: fromSimpleIcons(siCucumber),
    // The generic gauge, as JMeter's own mark is a wordmark, in Apache JMeter's brand colour.
    JMeter: { icon: TECHNOLOGY_ICONS.JMeter, brandColor: `#${siApachejmeter.hex}` },
    'Claude Code': fromSimpleIcons(siClaudecode),
    'GitHub Copilot': fromSimpleIcons(siGithubcopilot),
    'OpenAI Codex': { icon: { path: CODEX_PATH, isStroked: true }, brandColor: '#111111' },
    // The slate grey of JetBrains Air's logo.
    'JetBrains Air': { icon: { path: AIR_PATH, isStroked: false }, brandColor: '#6b6f80' },
    MCP: fromSimpleIcons(siModelcontextprotocol),
};

/** Each category's symbol, heading its card. Generic line symbols, so none stands for any product. */
export const SKILL_CATEGORY_SYMBOLS: Readonly<Record<SkillCategoryName, IconShape>> = {
    // Code brackets.
    Languages: { path: 'M8 6l-6 6 6 6M16 6l6 6-6 6', isStroked: true },
    Backend: SERVER_SYMBOL,
    Frontend: LAPTOP_SYMBOL,
    // A stack of discs.
    Databases: {
        path:
            'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6' +
            'M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
        isStroked: true,
    },
    // A cloud.
    'Cloud & DevOps': {
        path: 'M7 19h10.5a4.5 4.5 0 0 0 .4-8.98A6.5 6.5 0 0 0 5.4 11.6 3.75 3.75 0 0 0 7 19z',
        isStroked: true,
    },
    'ML & Computer Vision': COMPUTER_VISION_SYMBOL,
    // A phone.
    Mobile: {
        path: 'M8 2h8a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11.5 18.5h1',
        isStroked: true,
    },
    // A tick in a circle.
    Testing: { path: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM8 12l3 3 5-6', isStroked: true },
    // A sparkle, the mark widely read as AI, with a small one beside it.
    'AI Agents & Tooling': {
        path: 'M11 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7zM19 16v4M17 18h4',
        isStroked: true,
    },
};

/** The colour to draw a logo in on each theme's pills. */
export type ThemeLogoColors = Readonly<Record<Theme, string>>;

/**
 * The colour a brand-coloured logo is drawn in on each theme's pills. The light theme shows the brand colour exactly as
 * the brand defines it, even where a pale one is faint on the pale pill, as the skill's name beside it carries the
 * meaning. The dark theme lightens it where needed so it stands out, since a dark mark there disappears.
 */
export const pickThemeLogoColors = (brandColor: string): ThemeLogoColors => ({
    light: brandColor,
    dark: adjustToContrast(brandColor, SKILL_PILL_BACKGROUNDS.dark),
});
