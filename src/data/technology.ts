// The technologies a tech stack can name. A new one needs a logo in `src/presentation/techStackLogos.ts`, which the
// type checker enforces.

/** A technology's name exactly as the site shows it. */
export type Technology =
    | 'Android SDK'
    | 'Angular'
    | 'Asgardeo'
    | 'AWS'
    | 'Azure'
    | 'Ballerina'
    | 'Choreo'
    | 'Cucumber'
    | 'Dart'
    | 'Docker'
    | 'Dramatiq'
    | 'FastAPI'
    | 'FIX Protocol'
    | 'Flask'
    | 'FLIR Mobile SDKs'
    | 'Flutter'
    | 'Grafana'
    | 'Groovy'
    | 'Infinispan'
    | 'Java'
    | 'Java EE'
    | 'JBoss'
    | 'Jenkins'
    | 'JMeter'
    | 'Jetpack Compose'
    | 'Kotlin'
    | 'Kubernetes'
    | 'MySQL'
    | 'NumPy'
    | 'OpenCV'
    | 'Oracle Database'
    | 'OSGi'
    | 'Pandas'
    | 'PostgreSQL'
    | 'PyGame'
    | 'pytest'
    | 'Python'
    | 'PyTorch'
    | 'React'
    | 'Redis'
    | 'Redux'
    | 'scikit-learn'
    | 'Spring'
    | 'SQLCipher'
    | 'Sublime Snippets'
    | 'Swift'
    | 'SwiftUI'
    | 'TensorFlow'
    | 'TensorFlow Lite'
    | 'TypeScript';

/** The kinds of technology a Project card's tech stack is grouped into, in the order it shows them. */
export const TECHNOLOGY_CATEGORIES = ['language', 'library', 'database', 'cloud-platform', 'tool'] as const;

/** A library also stands for a framework or SDK; a tool for anything that fits no other category. */
export type TechnologyCategory = (typeof TECHNOLOGY_CATEGORIES)[number];

/** Each technology's category, set once so every tech stack groups it the same way. */
export const TECHNOLOGY_CATEGORY: Readonly<Record<Technology, TechnologyCategory>> = {
    'Android SDK': 'library',
    Angular: 'library',
    Asgardeo: 'cloud-platform',
    AWS: 'cloud-platform',
    Azure: 'cloud-platform',
    Ballerina: 'language',
    Choreo: 'cloud-platform',
    Cucumber: 'tool',
    Dart: 'language',
    Docker: 'tool',
    Dramatiq: 'library',
    FastAPI: 'library',
    'FIX Protocol': 'tool',
    Flask: 'library',
    'FLIR Mobile SDKs': 'library',
    Flutter: 'library',
    Grafana: 'tool',
    Groovy: 'language',
    Infinispan: 'database',
    Java: 'language',
    'Java EE': 'library',
    JBoss: 'tool',
    Jenkins: 'tool',
    JMeter: 'tool',
    'Jetpack Compose': 'library',
    Kotlin: 'language',
    Kubernetes: 'tool',
    MySQL: 'database',
    NumPy: 'library',
    OpenCV: 'library',
    'Oracle Database': 'database',
    OSGi: 'library',
    Pandas: 'library',
    PostgreSQL: 'database',
    PyGame: 'library',
    pytest: 'tool',
    Python: 'language',
    PyTorch: 'library',
    React: 'library',
    Redis: 'database',
    Redux: 'library',
    'scikit-learn': 'library',
    Spring: 'library',
    SQLCipher: 'database',
    'Sublime Snippets': 'tool',
    Swift: 'language',
    SwiftUI: 'library',
    TensorFlow: 'library',
    'TensorFlow Lite': 'library',
    TypeScript: 'language',
};
