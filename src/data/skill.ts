/** One category of the CV's Skills, such as "Programming Languages". */
export interface SkillCategory {
    readonly name: string;
    /** Each skill's name, in the CV's order. */
    readonly skills: readonly string[];
}

export const skillCategories = [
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
] as const satisfies readonly SkillCategory[];

/** The id of a category's card on the Skills page, which links and the site search point at. */
export const formatSkillCategoryId = (name: string): string =>
    `skills-${name.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-')}`;

export type SkillCategoryName = (typeof skillCategories)[number]['name'];

/** A skill's name as the Skills Section shows it. */
export type Skill = (typeof skillCategories)[number]['skills'][number];
