import {
    siArduino,
    siCplusplus,
    siDocker,
    siElasticsearch,
    siEspressif,
    siGit,
    siGithub,
    siGitlab,
    siGooglecloud,
    siInfluxdb,
    siJavascript,
    siMysql,
    siNeo4j,
    siNumpy,
    siOpen3d,
    siPytorch,
    siQgis,
    siR,
    siRaspberrypi,
    siRedis,
    siTypescript,
    type SimpleIcon,
} from 'simple-icons';
import type { SvgComponent } from 'astro/types';
import opencvLogo from '../assets/skill-logos/opencv.svg';
import pandasLogo from '../assets/skill-logos/pandas.svg';
import pandasDarkLogo from '../assets/skill-logos/pandas-dark.svg';
import pythonLogo from '../assets/skill-logos/python.svg';
import scikitLearnLogo from '../assets/skill-logos/scikit-learn.svg';
import type { Skill, SkillCategoryName } from '../data/skill';
import { adjustToContrast } from '../lib/contrast';
import type { Theme } from '../lib/theme';
import { COMPUTER_VISION_SYMBOL, IOT_SYMBOL } from './genericSymbols';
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
export const JAVA_ORANGE = '#e76f00';

/** A `simple-icons` mark in its brand colour. */
export const fromSimpleIcons = (icon: SimpleIcon): SkillMark => ({
    icon: { path: icon.path, isStroked: false },
    brandColor: `#${icon.hex}`,
});

/*
 * Each skill's logo, or null where it has none and the skill is shown as text alone: hardware with no logo of its own,
 * concepts and licenses. Marks `simple-icons` lacks reuse the tech stack's copies from Devicon, with the brand colour
 * from the product's own logo. The full-colour logos in `src/assets/skill-logos/` are the products' own artwork.
 */
export const SKILL_LOGOS: Readonly<Record<Skill, SkillLogo | null>> = {
    PyTorch: fromSimpleIcons(siPytorch),
    'scikit-learn': { artwork: scikitLearnLogo },
    NumPy: fromSimpleIcons(siNumpy),
    // White bars in the dark theme, as Pandas shows them on dark backgrounds, since its navy disappears there.
    Pandas: { artwork: pandasLogo, darkArtwork: pandasDarkLogo },
    OpenCV: { artwork: opencvLogo },
    Open3D: fromSimpleIcons(siOpen3d),
    CloudCompare: null,
    QGIS: fromSimpleIcons(siQgis),
    'LiDAR Lite optical distance measurement sensor': null,
    'Thermal Cameras (FLIR, MLX90640)': null,
    'Raspberry Pi RGB and NoIR camera modules': null,
    'Raspberry Pi': fromSimpleIcons(siRaspberrypi),
    Arduino: fromSimpleIcons(siArduino),
    // Espressif's mark, as Espressif makes the ESP32.
    ESP32: fromSimpleIcons(siEspressif),
    Python: { artwork: pythonLogo },
    R: fromSimpleIcons(siR),
    Java: { icon: TECHNOLOGY_ICONS.Java, brandColor: JAVA_ORANGE },
    'C++': fromSimpleIcons(siCplusplus),
    TypeScript: fromSimpleIcons(siTypescript),
    JavaScript: fromSimpleIcons(siJavascript),
    'Microsoft Azure': { icon: TECHNOLOGY_ICONS['Microsoft Azure'], brandColor: '#0078d4' },
    'Google Cloud Platform': fromSimpleIcons(siGooglecloud),
    'Amazon Web Services': { icon: TECHNOLOGY_ICONS['Amazon Web Services'], brandColor: '#ff9900' },
    Docker: fromSimpleIcons(siDocker),
    Git: fromSimpleIcons(siGit),
    GitHub: fromSimpleIcons(siGithub),
    GitLab: fromSimpleIcons(siGitlab),
    MySQL: fromSimpleIcons(siMysql),
    InfluxDB: fromSimpleIcons(siInfluxdb),
    Redis: fromSimpleIcons(siRedis),
    Neo4j: fromSimpleIcons(siNeo4j),
    Elasticsearch: fromSimpleIcons(siElasticsearch),
    OOP: null,
    'SOLID principles': null,
    Agile: null,
    'Data Structures and Algorithms': null,
    'Design Patterns': null,
    ACID: null,
    'RESTful API': null,
    'FAA Part 107 Certified Remote Pilot': null,
};

/** Each category's symbol, heading its card. Generic line symbols, so none stands for any product. */
export const SKILL_CATEGORY_SYMBOLS: Readonly<Record<SkillCategoryName, IconShape>> = {
    'Machine Learning & Data': COMPUTER_VISION_SYMBOL,
    'Sensor Fusion & Hardware': IOT_SYMBOL,
    // Code brackets.
    'Programming Languages': { path: 'M8 6l-6 6 6 6M16 6l6 6-6 6', isStroked: true },
    // A cloud.
    'Cloud Native': {
        path: 'M7 19h10.5a4.5 4.5 0 0 0 .4-8.98A6.5 6.5 0 0 0 5.4 11.6 3.75 3.75 0 0 0 7 19z',
        isStroked: true,
    },
    // A branch: two commits joined to a third.
    'Version Controlling': {
        path: 'M6 3v12M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM18 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM18 12c0 4-6 3-12 6',
        isStroked: true,
    },
    // A stack of discs.
    Databases: {
        path:
            'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6' +
            'M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
        isStroked: true,
    },
    // A lightbulb.
    Concepts: {
        path: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3z',
        isStroked: true,
    },
    // A certificate with a seal.
    Licenses: {
        path: 'M4 4h16v12H4zM8 8h8M8 11h5M15 16v5l2-1.5 2 1.5v-5',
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
