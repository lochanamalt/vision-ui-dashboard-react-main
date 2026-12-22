import { achievements as allAchievements, type Achievement } from '../../data/achievement';
import { qualifications as allQualifications, type Qualification } from '../../data/education';
import { presentations as allPresentations, type Presentation } from '../../data/presentation';
import { projects as allProjects, type Project } from '../../data/project';
import { publications as allPublications, type Publication } from '../../data/publication';
import { roles as allRoles, type Role } from '../../data/role';
import { serviceActivities as allServiceActivities, type ServiceActivity } from '../../data/service';
import {
    formatSkillCategoryAnchorId,
    skillCategories as allSkillCategories,
    type SkillCategory,
} from '../../data/skill';
import { isPlaceholder, type Fact } from '../util/placeholder';
import type { SearchEntry } from './search';
import {
    findAnchorHref,
    findPublishedSections,
    findSectionHref,
    type Section,
    type SectionId,
} from '../sections/sections';

/** The content the site search covers; every Section's own data unless stated otherwise. */
export interface SearchableContent {
    readonly sections: readonly Section[];
    readonly roles: readonly Role[];
    readonly publications: readonly Publication[];
    readonly presentations: readonly Presentation[];
    readonly projects: readonly Project[];
    readonly achievements: readonly Achievement[];
    readonly serviceActivities: readonly ServiceActivity[];
    readonly qualifications: readonly Qualification[];
    readonly skillCategories: readonly SkillCategory[];
}

const SITE_CONTENT: SearchableContent = {
    sections: findPublishedSections(),
    roles: allRoles,
    publications: allPublications,
    presentations: allPresentations,
    projects: allProjects,
    achievements: allAchievements,
    serviceActivities: allServiceActivities,
    qualifications: allQualifications,
    skillCategories: allSkillCategories,
};

/**
 * The everyday words a visitor may search a Section by when they do not know its label, such as "work" for Experience.
 * Each Section's content is found by them too. A word in its longest usual form also finds its shorter forms as they
 * are typed, so "papers" covers "paper".
 */
const SECTION_SYNONYMS: Readonly<Record<SectionId, readonly string[]>> = {
    profile: ['about', 'bio', 'summary', 'overview'],
    experience: ['work', 'jobs', 'career', 'employment', 'roles', 'positions', 'employers'],
    publications: ['papers', 'research', 'articles', 'journals'],
    presentations: ['talks', 'posters', 'conferences', 'symposiums'],
    projects: ['portfolio', 'systems', 'apps'],
    achievements: ['awards', 'honors', 'prizes', 'competitions', 'recognition'],
    service: ['leadership', 'outreach', 'volunteering', 'committees', 'mentoring'],
    skills: ['technologies', 'tech', 'stack', 'tools', 'languages', 'frameworks'],
    education: ['degrees', 'university', 'qualifications', 'studies', 'academic'],
    contact: ['email', 'message', 'hire', 'reach'],
};

/**
 * Pairs of an abbreviation and its full name, so an entry holding either one is found by both. "CV" is left out: on
 * this site it means the CV, not computer vision.
 */
const ABBREVIATIONS: readonly (readonly [string, string])[] = [
    ['AI', 'artificial intelligence'],
    ['ML', 'machine learning'],
    ['JS', 'JavaScript'],
    ['TS', 'TypeScript'],
];

const containsWholeWords = (text: string, words: string): boolean =>
    new RegExp(`(?<![\\p{L}\\p{N}])${words}(?![\\p{L}\\p{N}])`, 'iu').test(text);

/** Adds the other half of each abbreviation pair an entry holds only one half of. */
const addAbbreviations = <Entry extends Omit<SearchEntry, 'href'>>(entry: Entry): Entry => {
    const text = [entry.title, entry.context ?? '', ...entry.keywords].join(' ');
    const missingTerms = ABBREVIATIONS.flatMap((pair) => {
        const held = pair.map((term) => containsWholeWords(text, term));
        return pair.filter((_, index) => held.some(Boolean) && !held[index]);
    });
    return missingTerms.length === 0 ? entry : { ...entry, keywords: [...entry.keywords, ...missingTerms] };
};

/** Returns a fact's words, or none while it is a Placeholder, so the search never finds a Placeholder's note. */
const listKnown = <Known>(fact: Fact<Known>): readonly Known[] => (isPlaceholder(fact) ? [] : [fact]);

const listKnownList = <Known>(fact: Fact<readonly Known[]>): readonly Known[] => (isPlaceholder(fact) ? [] : fact);

/** Keeps the entries that have a page to link to; an unpublished Section's entries are left out. */
const keepLinked = (entries: readonly (Omit<SearchEntry, 'href'> & { href: string | null })[]): SearchEntry[] =>
    entries.flatMap(({ href, ...entry }) => (href ? [{ ...entry, href }] : []));

const indexRole = (role: Role) => ({
    title: role.title,
    kind: 'Experience',
    context: role.organization,
    keywords: [...(role.techStack ? listKnownList(role.techStack) : []), ...SECTION_SYNONYMS.experience],
    href: findAnchorHref('experience', role.id),
});

const indexProject = (project: Project) => ({
    title: project.name,
    kind: 'Project',
    context: project.organization,
    keywords: [
        ...(project.techStack ? listKnownList(project.techStack) : []),
        ...project.tags,
        project.description,
        ...SECTION_SYNONYMS.projects,
    ],
    href: findAnchorHref('projects', project.id),
});

const indexAchievement = (achievement: Achievement) => ({
    title: achievement.title,
    kind: 'Achievement',
    context: `${achievement.result}, ${achievement.year}`,
    keywords: [achievement.host, ...SECTION_SYNONYMS.achievements],
    href: findAnchorHref('achievements', achievement.id),
});

const indexPublication = (publication: Publication) =>
    listKnown(publication.title).map((title) => ({
        title,
        kind: 'Publication',
        context: [publication.venue, publication.year].filter(Boolean).join(', '),
        keywords: SECTION_SYNONYMS.publications,
        href: findSectionHref('publications'),
    }));

const indexPresentation = (presentation: Presentation) => ({
    title: presentation.title,
    kind: 'Presentation',
    context: `${presentation.event}, ${presentation.year}`,
    keywords: SECTION_SYNONYMS.presentations,
    href: findSectionHref('presentations'),
});

const indexServiceActivity = (activity: ServiceActivity) => ({
    title: activity.title,
    kind: 'Service',
    context: activity.organization,
    keywords: SECTION_SYNONYMS.service,
    href: findSectionHref('service'),
});

const indexQualification = (qualification: Qualification) => ({
    title: qualification.title,
    kind: 'Education',
    context: qualification.institution,
    keywords: [...(qualification.detail ? listKnown(qualification.detail) : []), ...SECTION_SYNONYMS.education],
    href: findAnchorHref('education', qualification.id),
});

const indexSkillCategory = (category: SkillCategory) =>
    category.skills.map((skill) => ({
        title: skill,
        kind: 'Skill',
        context: category.name,
        keywords: SECTION_SYNONYMS.skills,
        href: findAnchorHref('skills', formatSkillCategoryAnchorId(category.id)),
    }));

const indexSection = (section: Section) => ({
    title: section.label,
    kind: 'Section',
    keywords: SECTION_SYNONYMS[section.id],
    href: section.path,
});

/**
 * Builds the site search's entries: the Sections first, then each Section's content in navigation order, each linking
 * to its anchor on its Section's page where it has one. Every entry is also found by its Section's everyday words and
 * by the other half of any abbreviation it holds.
 */
export const buildSearchIndex = (content: SearchableContent = SITE_CONTENT): readonly SearchEntry[] =>
    [
        ...content.sections.map(indexSection),
        ...keepLinked([
            ...content.roles.map(indexRole),
            ...content.publications.flatMap(indexPublication),
            ...content.presentations.map(indexPresentation),
            ...content.projects.map(indexProject),
            ...content.achievements.map(indexAchievement),
            ...content.serviceActivities.map(indexServiceActivity),
            ...content.skillCategories.flatMap(indexSkillCategory),
            ...content.qualifications.map(indexQualification),
        ]),
    ].map(addAbbreviations);
