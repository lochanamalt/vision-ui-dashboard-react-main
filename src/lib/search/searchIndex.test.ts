import { describe, expect, it } from 'vitest';
import { achievements } from '../../data/achievement';
import { qualifications } from '../../data/education';
import { presentations } from '../../data/presentation';
import { projects } from '../../data/project';
import { publications } from '../../data/publication';
import { roles } from '../../data/role';
import { serviceActivities } from '../../data/service';
import { SKILL_CATEGORY_ID, skillCategories } from '../../data/skill';
import { placeholder } from '../util/placeholder';
import { searchEntries } from './search';
import { buildSearchIndex, type SearchableContent } from './searchIndex';
import { findPublishedSections } from '../sections/sections';

const EMPTY_CONTENT: SearchableContent = {
    sections: [],
    roles: [],
    publications: [],
    presentations: [],
    projects: [],
    achievements: [],
    serviceActivities: [],
    qualifications: [],
    skillCategories: [],
};

describe('buildSearchIndex', () => {
    it('lists each published Section, linking to its page', () => {
        const index = buildSearchIndex({ ...EMPTY_CONTENT, sections: findPublishedSections() });

        expect(index.map(({ title, href }) => [title, href])).toContainEqual(['Projects', '/projects']);
        expect(index.every((entry) => entry.kind === 'Section')).toBe(true);
    });

    it('links each Project to its card and finds it by its tech stack', () => {
        const project = projects.find(({ id }) => id === 'drowsiness-detector')!;
        const [entry] = buildSearchIndex({ ...EMPTY_CONTENT, projects: [project] });

        expect(entry).toMatchObject({ title: project.name, kind: 'Project', href: `/projects#${project.id}` });
        expect(entry.keywords).toEqual(expect.arrayContaining(['OpenCV']));
    });

    it('links each Role, Achievement and qualification to its anchor', () => {
        const index = buildSearchIndex({
            ...EMPTY_CONTENT,
            roles: [roles[0]],
            achievements: [achievements[0]],
            qualifications: [qualifications[0]],
        });

        expect(index.map((entry) => entry.href)).toEqual([
            `/experience#${roles[0].id}`,
            `/achievements#${achievements[0].id}`,
            `/education#${qualifications[0].id}`,
        ]);
    });

    it('links each skill to its category’s panel', () => {
        const index = buildSearchIndex({ ...EMPTY_CONTENT, skillCategories: [skillCategories[0]] });

        expect(index[0]).toMatchObject({
            title: skillCategories[0].skills[0],
            kind: 'Skill',
            context: 'Machine Learning & Data',
            href: '/skills#skills-machine-learning-data',
        });
        expect(index).toHaveLength(skillCategories[0].skills.length);
    });

    it('links Publications to the Publications page, as they have no anchors', () => {
        const [entry] = buildSearchIndex({ ...EMPTY_CONTENT, publications: [publications[0]] });

        expect(entry).toMatchObject({ kind: 'Publication', href: '/publications' });
    });

    it('links Presentations and Service activities to their pages, as they have no anchors', () => {
        const index = buildSearchIndex({
            ...EMPTY_CONTENT,
            presentations: [presentations[0]],
            serviceActivities: [serviceActivities[0]],
        });

        expect(index.map(({ kind, href }) => [kind, href])).toEqual([
            ['Presentation', '/presentations'],
            ['Service', '/service'],
        ]);
    });

    it('never lets a Placeholder be found', () => {
        const index = buildSearchIndex({
            ...EMPTY_CONTENT,
            publications: [{ ...publications[0], title: placeholder('Paper title') }],
            projects: [{ ...projects[4], techStack: placeholder('Tech stack') }],
        });

        expect(index.map((entry) => entry.kind)).toEqual(['Project']);
        expect(JSON.stringify(index)).not.toContain('isPlaceholder');
    });

    it('finds a Section by the everyday words for it', () => {
        const index = buildSearchIndex({ ...EMPTY_CONTENT, sections: findPublishedSections() });
        const findFirstTitle = (query: string) => searchEntries(index, query)[0]?.title;

        expect(findFirstTitle('work')).toBe('Experience');
        expect(findFirstTitle('job')).toBe('Experience');
        expect(findFirstTitle('papers')).toBe('Publications');
        expect(findFirstTitle('awards')).toBe('Achievements');
        expect(findFirstTitle('posters')).toBe('Presentations');
        expect(findFirstTitle('leadership')).toBe('Service');
        expect(findFirstTitle('degree')).toBe('Education');
        expect(findFirstTitle('email')).toBe('Contact');
    });

    it('finds a Section’s content by the everyday words for its Section, after the Section itself', () => {
        const index = buildSearchIndex({ ...EMPTY_CONTENT, sections: findPublishedSections(), roles });

        expect(searchEntries(index, 'work').map((entry) => entry.title)).toEqual([
            'Experience',
            ...roles.map((role) => role.title),
        ]);
    });

    it('finds content by the abbreviation or the full name of a term', () => {
        const index = buildSearchIndex({
            ...EMPTY_CONTENT,
            skillCategories: [
                {
                    id: SKILL_CATEGORY_ID.machineLearningData,
                    name: 'Fields',
                    tagline: 'Areas of study',
                    skills: ['Machine Learning', 'AI'],
                },
            ],
        });

        expect(searchEntries(index, 'ml').map((entry) => entry.title)).toEqual(['Machine Learning']);
        expect(searchEntries(index, 'artificial intelligence').map((entry) => entry.title)).toEqual(['AI']);
    });

    it('covers every Section’s content by default', () => {
        const kinds = new Set(buildSearchIndex().map((entry) => entry.kind));

        expect([...kinds]).toEqual([
            'Section',
            'Experience',
            'Publication',
            'Presentation',
            'Project',
            'Achievement',
            'Service',
            'Skill',
            'Education',
        ]);
    });
});
