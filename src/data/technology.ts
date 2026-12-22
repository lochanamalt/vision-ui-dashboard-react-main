// The technologies a tech stack can name. A new one needs a logo in `src/presentation/icons/techStackLogos.ts`, which the
// type checker enforces.

/** A technology's name exactly as the site shows it. */
export type Technology =
    | 'AJAX'
    | 'Alpha Vantage API'
    | 'Amazon API Gateway'
    | 'Amazon EC2'
    | 'Angular'
    | 'Arduino'
    | 'Auth0'
    | 'AWS Lambda'
    | 'AWS SageMaker'
    | 'Bitbucket'
    | 'Bootstrap'
    | 'C++'
    | 'CSS'
    | 'ESP32'
    | 'Google Cloud'
    | 'Hibernate'
    | 'HTML'
    | 'Java'
    | 'Java EE'
    | 'JavaScript'
    | 'MySQL'
    | 'Node.js'
    | 'NumPy'
    | 'OpenCV'
    | 'PHP'
    | 'Python'
    | 'Raspberry Pi'
    | 'Spring Boot'
    | 'TypeScript';

/** The kinds of technology a Project card's tech stack is grouped into, in the order it shows them. */
export const TECHNOLOGY_CATEGORIES = ['language', 'library', 'database', 'cloud-platform', 'tool'] as const;

/** A library also stands for a framework or SDK; a tool for anything that fits no other category, hardware included. */
export type TechnologyCategory = (typeof TECHNOLOGY_CATEGORIES)[number];

/** Each technology's category, set once so every tech stack groups it the same way. */
export const TECHNOLOGY_CATEGORY: Readonly<Record<Technology, TechnologyCategory>> = {
    AJAX: 'library',
    'Alpha Vantage API': 'cloud-platform',
    'Amazon API Gateway': 'cloud-platform',
    'Amazon EC2': 'cloud-platform',
    Angular: 'library',
    Arduino: 'tool',
    Auth0: 'cloud-platform',
    'AWS Lambda': 'cloud-platform',
    'AWS SageMaker': 'cloud-platform',
    Bitbucket: 'tool',
    Bootstrap: 'library',
    'C++': 'language',
    CSS: 'language',
    ESP32: 'tool',
    'Google Cloud': 'cloud-platform',
    Hibernate: 'library',
    HTML: 'language',
    Java: 'language',
    'Java EE': 'library',
    JavaScript: 'language',
    MySQL: 'database',
    'Node.js': 'tool',
    NumPy: 'library',
    OpenCV: 'library',
    PHP: 'language',
    Python: 'language',
    'Raspberry Pi': 'tool',
    'Spring Boot': 'library',
    TypeScript: 'language',
};
