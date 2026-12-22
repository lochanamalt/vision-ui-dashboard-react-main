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
import javascriptLogo from '../../assets/skill-logos/javascript.svg';
import opencvLogo from '../../assets/skill-logos/opencv.svg';
import pandasLogo from '../../assets/skill-logos/pandas.svg';
import pandasDarkLogo from '../../assets/skill-logos/pandas-dark.svg';
import pythonLogo from '../../assets/skill-logos/python.svg';
import scikitLearnLogo from '../../assets/skill-logos/scikit-learn.svg';
import { SKILL_CATEGORY_ID, type Skill, type SkillCategoryId } from '../../data/skill';
import { adjustToContrast } from '../../lib/util/contrast';
import type { Theme } from '../../lib/theme/theme';
import { COMPUTER_VISION_SYMBOL, IOT_SYMBOL } from '../icons/genericSymbols';
import type { IconShape } from '../icons/iconShape';
import { TECHNOLOGY_ICONS } from '../icons/technologyIcons';
import { SKILL_TILE_BACKGROUNDS } from './skillTile';

/** A one-color mark, drawn in its brand color where it has one. */
export interface SkillMark {
    readonly icon: IconShape;
    /** As `#rrggbb`. Without one, the mark is drawn in the site's accent color. */
    readonly brandColor?: string;
}

/** A full-color logo, drawn as its own SVG in its own colors. */
export interface SkillArtwork {
    readonly artwork: SvgComponent;
    /** Shown in the dark theme in place of `artwork`, where parts of it would disappear on the dark tile. */
    readonly darkArtwork?: SvgComponent;
}

export type SkillLogo = SkillMark | SkillArtwork;

/** The orange of the Java logo, which Java EE shares. */
export const JAVA_ORANGE = '#e76f00';

/** A `simple-icons` mark in its brand color. */
export const fromSimpleIcons = (icon: SimpleIcon): SkillMark => ({
    icon: { path: icon.path, isStroked: false },
    brandColor: `#${icon.hex}`,
});

/*
 * Each skill's logo, or null where it has none and the tile shows the skill's initial in its place: hardware with no logo of its own,
 * concepts and licenses. Marks `simple-icons` lacks reuse the tech stack's copies from Devicon, with the brand color
 * from the product's own logo. The full-color logos in `src/assets/skill-logos/` are the products' own artwork.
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
    // The `simple-icons` square with black letters under its cut-out "JS", as the official logo draws them, so the pale
    // yellow mark stands out on the light theme's white tile.
    JavaScript: { artwork: javascriptLogo },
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

/**
 * Each category's symbol, heading its panel, by the category's id. Generic line symbols, so none stands for any
 * product.
 */
export const SKILL_CATEGORY_SYMBOLS: Readonly<Record<SkillCategoryId, IconShape>> = {
    [SKILL_CATEGORY_ID.machineLearningData]: COMPUTER_VISION_SYMBOL,
    [SKILL_CATEGORY_ID.sensorFusionHardware]: IOT_SYMBOL,
    // Code brackets.
    [SKILL_CATEGORY_ID.programmingLanguages]: { path: 'M8 6l-6 6 6 6M16 6l6 6-6 6', isStroked: true },
    // A cloud.
    [SKILL_CATEGORY_ID.cloudNative]: {
        path: 'M7 19h10.5a4.5 4.5 0 0 0 .4-8.98A6.5 6.5 0 0 0 5.4 11.6 3.75 3.75 0 0 0 7 19z',
        isStroked: true,
    },
    // A branch: two commits joined to a third.
    [SKILL_CATEGORY_ID.versionControlling]: {
        path: 'M6 3v12M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM18 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM18 12c0 4-6 3-12 6',
        isStroked: true,
    },
    // A stack of discs.
    [SKILL_CATEGORY_ID.databases]: {
        path:
            'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6' +
            'M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
        isStroked: true,
    },
    // A lightbulb.
    [SKILL_CATEGORY_ID.concepts]: {
        path: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3z',
        isStroked: true,
    },
    // A certificate with a seal.
    [SKILL_CATEGORY_ID.licenses]: {
        path: 'M4 4h16v12H4zM8 8h8M8 11h5M15 16v5l2-1.5 2 1.5v-5',
        isStroked: true,
    },
};

/** The color to draw a logo in on each theme's tiles. */
export type ThemeLogoColors = Readonly<Record<Theme, string>>;

/**
 * The color a brand-colored logo is drawn in on each theme's tiles. The light theme shows the brand color exactly as
 * the brand defines it, even where a pale one is faint on the white tile, as the skill's name beside it carries the
 * meaning. The dark theme lightens it where needed so it stands out, since a dark mark there disappears.
 */
export const pickThemeLogoColors = (brandColor: string): ThemeLogoColors => ({
    light: brandColor,
    dark: adjustToContrast(brandColor, SKILL_TILE_BACKGROUNDS.dark),
});
