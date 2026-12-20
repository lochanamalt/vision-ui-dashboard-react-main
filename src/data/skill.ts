/** One category of the Resume's Technical Skills, such as "Languages". */
export interface SkillCategory {
    readonly name: string;
    /** Each skill's name, in the Resume's order. */
    readonly skills: readonly string[];
}

export const skillCategories = [
    { name: 'Languages', skills: ['Python', 'TypeScript', 'JavaScript', 'Java', 'Kotlin', 'Swift', 'Dart', 'SQL'] },
    {
        name: 'Backend',
        skills: ['FastAPI', 'Flask', 'Spring', 'Java EE', 'Node.js', 'SAML', 'OAuth 2.0', 'OpenID Connect'],
    },
    { name: 'Frontend', skills: ['React', 'Redux', 'Angular', 'HTML', 'CSS', 'Astro'] },
    { name: 'Mobile', skills: ['Android', 'Jetpack Compose', 'iOS', 'SwiftUI', 'Flutter'] },
    {
        name: 'ML & Computer Vision',
        skills: ['PyTorch', 'OpenCV', 'TensorFlow', 'scikit-learn', 'NumPy', 'Pandas'],
    },
    { name: 'Databases', skills: ['PostgreSQL', 'MySQL', 'Oracle Database', 'Redis'] },
    {
        name: 'Cloud & DevOps',
        skills: ['Google Cloud', 'AWS', 'Azure', 'Docker', 'Kubernetes', 'Jenkins', 'Git', 'GitHub Actions', 'Grafana'],
    },
    { name: 'Testing', skills: ['pytest', 'JUnit', 'Mockito', 'TestNG', 'Cypress', 'Cucumber', 'JMeter'] },
    { name: 'AI Agents & Tooling', skills: ['Claude Code', 'GitHub Copilot', 'OpenAI Codex', 'JetBrains Air', 'MCP'] },
] as const satisfies readonly SkillCategory[];

/** The id of a category's card on the Skills page, which links and the site search point at. */
export const formatSkillCategoryId = (name: string): string =>
    `skills-${name.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-')}`;

export type SkillCategoryName = (typeof skillCategories)[number]['name'];

/** A skill's name as the Skills Section shows it. */
export type Skill = (typeof skillCategories)[number]['skills'][number];
