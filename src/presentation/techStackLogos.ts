import { siApachegroovy, siRedhat, siSublimetext } from 'simple-icons';
import asgardeoLogo from '../assets/tech-stack-logos/asgardeo.svg';
import asgardeoDarkLogo from '../assets/tech-stack-logos/asgardeo-dark.svg';
import dramatiqLogo from '../assets/tech-stack-logos/dramatiq.svg';
import dramatiqDarkLogo from '../assets/tech-stack-logos/dramatiq-dark.svg';
import osgiLogo from '../assets/tech-stack-logos/osgi.svg';
import pygameLogo from '../assets/tech-stack-logos/pygame.svg';
import sqlcipherLogo from '../assets/tech-stack-logos/sqlcipher.svg';
import type { Skill } from '../data/skill';
import type { Technology } from '../data/technology';
import { SKILL_LOGOS, type SkillLogo } from './skillLogos';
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

/**
 * Each technology's logo in its own colours, as the Skills Section shows skills, for every tech stack's chips. A
 * technology that is also a skill uses that skill's logo. Ballerina has no brand colour on record and FIX Protocol is
 * a generic symbol, so they keep the accent.
 */
export const TECH_STACK_LOGOS: Readonly<Record<Technology, SkillLogo>> = {
    'Android SDK': fromSkill('Android'),
    Angular: fromSkill('Angular'),
    // Orange arms over a black lower half, which turns white in the dark theme, since black would disappear on a dark
    // chip.
    Asgardeo: { artwork: asgardeoLogo, darkArtwork: asgardeoDarkLogo },
    AWS: fromSkill('AWS'),
    Azure: fromSkill('Azure'),
    Ballerina: inAccent('Ballerina'),
    // The colour of Choreo's own logo.
    Choreo: { icon: TECHNOLOGY_ICONS.Choreo, brandColor: '#535CEB' },
    Cucumber: fromSkill('Cucumber'),
    Dart: fromSkill('Dart'),
    Docker: fromSkill('Docker'),
    // The crow mark of the logo, without its wordmark; its black circle turns white in the dark theme, as black would
    // disappear on a dark chip.
    Dramatiq: { artwork: dramatiqLogo, darkArtwork: dramatiqDarkLogo },
    FastAPI: fromSkill('FastAPI'),
    'FIX Protocol': inAccent('FIX Protocol'),
    Flask: fromSkill('Flask'),
    Flutter: fromSkill('Flutter'),
    // FLIR's logo is black, though some copies of it are blue.
    'FLIR Mobile SDKs': { icon: TECHNOLOGY_ICONS['FLIR Mobile SDKs'], brandColor: '#000000' },
    Grafana: fromSkill('Grafana'),
    Groovy: { icon: TECHNOLOGY_ICONS.Groovy, brandColor: `#${siApachegroovy.hex}` },
    // The blue of Infinispan's own logo.
    Infinispan: { icon: TECHNOLOGY_ICONS.Infinispan, brandColor: '#599FC6' },
    Java: fromSkill('Java'),
    'Java EE': fromSkill('Java EE'),
    // Red Hat's colour, as its mark stands in for JBoss.
    JBoss: { icon: TECHNOLOGY_ICONS.JBoss, brandColor: `#${siRedhat.hex}` },
    Jenkins: fromSkill('Jenkins'),
    JMeter: fromSkill('JMeter'),
    'Jetpack Compose': fromSkill('Jetpack Compose'),
    Kotlin: fromSkill('Kotlin'),
    Kubernetes: fromSkill('Kubernetes'),
    MySQL: fromSkill('MySQL'),
    NumPy: fromSkill('NumPy'),
    OpenCV: fromSkill('OpenCV'),
    'Oracle Database': fromSkill('Oracle Database'),
    // The logo's own colours; none is dark enough to disappear on a dark chip.
    OSGi: { artwork: osgiLogo },
    Pandas: fromSkill('Pandas'),
    PostgreSQL: fromSkill('PostgreSQL'),
    // The snake cut out of the logo's wordmark; its yellow reads on a dark chip though its black outline does not.
    PyGame: { artwork: pygameLogo },
    pytest: fromSkill('pytest'),
    Python: fromSkill('Python'),
    PyTorch: fromSkill('PyTorch'),
    React: fromSkill('React'),
    Redis: fromSkill('Redis'),
    Redux: fromSkill('Redux'),
    'scikit-learn': fromSkill('scikit-learn'),
    Spring: fromSkill('Spring'),
    SQLCipher: { artwork: sqlcipherLogo },
    'Sublime Snippets': { icon: TECHNOLOGY_ICONS['Sublime Snippets'], brandColor: `#${siSublimetext.hex}` },
    Swift: fromSkill('Swift'),
    SwiftUI: fromSkill('SwiftUI'),
    TensorFlow: fromSkill('TensorFlow'),
    'TensorFlow Lite': fromSkill('TensorFlow'),
    TypeScript: fromSkill('TypeScript'),
};
