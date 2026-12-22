import type { Fact } from '../lib/util/placeholder';

/**
 * Each category's fixed id, which identifies it to the site, such as the anchor of its panel that links and the site
 * search point at. Kept when a category is renamed, so those links keep working.
 */
export const SKILL_CATEGORY_ID = {
    machineLearningData: 'machine-learning-data',
    sensorFusionHardware: 'sensor-fusion-hardware',
    programmingLanguages: 'programming-languages',
    cloudNative: 'cloud-native',
    versionControlling: 'version-controlling',
    databases: 'databases',
    concepts: 'concepts',
    licenses: 'licenses',
} as const;

export type SkillCategoryId = (typeof SKILL_CATEGORY_ID)[keyof typeof SKILL_CATEGORY_ID];

/** One category of the CV's Skills, such as "Programming Languages". */
export interface SkillCategory {
    readonly id: SkillCategoryId;
    readonly name: string;
    /** A one-line summary of what the category covers, shown under its name in the rail and its panel. */
    readonly tagline: Fact;
    /** Each skill's name, in the CV's order. */
    readonly skills: readonly string[];
}

export const skillCategories = [
    {
        id: SKILL_CATEGORY_ID.machineLearningData,
        name: 'Machine Learning & Data',
        tagline: 'Models, vision & 3D data',
        skills: ['PyTorch', 'scikit-learn', 'NumPy', 'Pandas', 'OpenCV', 'Open3D', 'CloudCompare', 'QGIS'],
    },
    {
        id: SKILL_CATEGORY_ID.sensorFusionHardware,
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
        id: SKILL_CATEGORY_ID.programmingLanguages,
        name: 'Programming Languages',
        tagline: 'Code across the stack',
        skills: ['Python', 'R', 'Java', 'C++', 'TypeScript', 'JavaScript'],
    },
    {
        id: SKILL_CATEGORY_ID.cloudNative,
        name: 'Cloud Native',
        tagline: 'Hosting & containers',
        skills: ['Microsoft Azure', 'Google Cloud Platform', 'Amazon Web Services', 'Docker'],
    },
    {
        id: SKILL_CATEGORY_ID.versionControlling,
        name: 'Version Controlling',
        tagline: 'Tracking code changes',
        skills: ['Git', 'GitHub', 'GitLab'],
    },
    {
        id: SKILL_CATEGORY_ID.databases,
        name: 'Databases',
        tagline: 'Storing & querying data',
        skills: ['MySQL', 'InfluxDB', 'Redis', 'Neo4j', 'Elasticsearch'],
    },
    {
        id: SKILL_CATEGORY_ID.concepts,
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
    {
        id: SKILL_CATEGORY_ID.licenses,
        name: 'Licenses',
        tagline: 'Certified to fly drones',
        skills: ['FAA Part 107 Certified Remote Pilot'],
    },
] as const satisfies readonly SkillCategory[];

/** The anchor of a category's panel on the Skills page, which selects the category in the rail. */
export const formatSkillCategoryAnchorId = (id: SkillCategoryId): string => `skills-${id}`;

/** A skill's name as the Skills Section shows it. */
export type Skill = (typeof skillCategories)[number]['skills'][number];
