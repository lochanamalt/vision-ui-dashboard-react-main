import {
    siAngular,
    siAuth0,
    siBitbucket,
    siBootstrap,
    siCss,
    siHibernate,
    siHtml5,
    siNodedotjs,
    siPhp,
    siSpringboot,
} from 'simple-icons';
import type { Skill } from '../../data/skill';
import type { Technology } from '../../data/technology';
import { fromSimpleIcons, JAVA_ORANGE, SKILL_LOGOS, type SkillLogo } from '../skills/skillLogos';
import { TECHNOLOGY_ICONS, type TechnologyWithIcon } from './technologyIcons';

/** The logo the Skills Section shows for a skill, for a technology that is also one. */
const fromSkill = (skill: Skill): SkillLogo => {
    const logo = SKILL_LOGOS[skill];
    if (!logo) {
        throw new Error(`The skill "${skill}" has no logo for a tech stack to reuse.`);
    }
    return logo;
};

/** The tech stack's own one-colour mark, in the accent colour, for a technology with no brand colour to use. */
const inAccent = (technology: TechnologyWithIcon): SkillLogo => ({ icon: TECHNOLOGY_ICONS[technology] });

/** The red of Angular's earlier logo: the current one's colour is near-black, which reads as no colour at all. */
const ANGULAR_RED = '#dd0031';
const AWS_ORANGE = '#ff9900';

/**
 * Each technology's logo in its own colours, as the Skills Section shows skills, for every tech stack's chips. A
 * technology that is also a skill uses that skill's logo; Amazon's services take the Amazon Web Services mark. AJAX
 * and the Alpha Vantage API are generic symbols, so they keep the accent.
 */
export const TECH_STACK_LOGOS: Readonly<Record<Technology, SkillLogo>> = {
    AJAX: inAccent('AJAX'),
    'Alpha Vantage API': inAccent('Alpha Vantage API'),
    'Amazon API Gateway': fromSkill('Amazon Web Services'),
    'Amazon EC2': fromSkill('Amazon Web Services'),
    Angular: { ...fromSimpleIcons(siAngular), brandColor: ANGULAR_RED },
    Arduino: fromSkill('Arduino'),
    Auth0: fromSimpleIcons(siAuth0),
    'AWS Lambda': { icon: TECHNOLOGY_ICONS['Amazon Web Services'], brandColor: AWS_ORANGE },
    'AWS SageMaker': { icon: TECHNOLOGY_ICONS['Amazon Web Services'], brandColor: AWS_ORANGE },
    Bitbucket: fromSimpleIcons(siBitbucket),
    Bootstrap: fromSimpleIcons(siBootstrap),
    'C++': fromSkill('C++'),
    CSS: fromSimpleIcons(siCss),
    ESP32: fromSkill('ESP32'),
    'Google Cloud': fromSkill('Google Cloud Platform'),
    Hibernate: fromSimpleIcons(siHibernate),
    HTML: fromSimpleIcons(siHtml5),
    Java: fromSkill('Java'),
    'Java EE': { icon: TECHNOLOGY_ICONS['Java EE'], brandColor: JAVA_ORANGE },
    JavaScript: fromSkill('JavaScript'),
    MySQL: fromSkill('MySQL'),
    'Node.js': fromSimpleIcons(siNodedotjs),
    NumPy: fromSkill('NumPy'),
    OpenCV: fromSkill('OpenCV'),
    PHP: fromSimpleIcons(siPhp),
    Python: fromSkill('Python'),
    'Raspberry Pi': fromSkill('Raspberry Pi'),
    'Spring Boot': fromSimpleIcons(siSpringboot),
    TypeScript: fromSkill('TypeScript'),
};
