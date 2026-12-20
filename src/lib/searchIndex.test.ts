import { describe, expect, it } from 'vitest';
import { achievements } from '../data/achievement';
import { qualifications } from '../data/education';
import { projects } from '../data/project';
import { publications } from '../data/publication';
import { roles } from '../data/role';
import { skillCategories } from '../data/skill';
import { placeholder } from './placeholder';
import { searchEntries } from './search';
import { buildSearchIndex, type SearchableContent } from './searchIndex';
import { findPublishedSections } from './sections';

const EMPTY_CONTENT: SearchableContent = {
    sections: [],
    roles: [],
    projects: [],
    achievements: [],
    publications: [],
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
        const [project] = projects;
        const [entry] = buildSearchIndex({ ...EMPTY_CONTENT, projects: [project] });

        expect(entry).toMatchObject({ title: project.name, kind: 'Project', href: `/projects#${project.id}` });
        expect(entry.keywords).toEqual(expect.arrayContaining(['Kotlin']));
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

    it('links each skill to its category’s card', () => {
        const index = buildSearchIndex({ ...EMPTY_CONTENT, skillCategories: [skillCategories[0]] });

        expect(index[0]).toMatchObject({
            title: skillCategories[0].skills[0],
            kind: 'Skill',
            context: 'Languages',
            href: '/skills#skills-languages',
        });
        expect(index).toHaveLength(skillCategories[0].skills.length);
    });

    it('links Publications to the Publications page, as they have no anchors', () => {
        const [entry] = buildSearchIndex({ ...EMPTY_CONTENT, publications: [publications[0]] });

        expect(entry).toMatchObject({ kind: 'Publication', href: '/publications' });
    });

    it('never lets a Placeholder be found', () => {
        const index = buildSearchIndex({
            ...EMPTY_CONTENT,
            publications: [{ ...publications[0], title: placeholder('Paper title') }],
            projects: [{ ...projects[0], techStack: placeholder('Tech stack') }],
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
            skillCategories: [{ name: 'Fields', skills: ['Machine Learning', 'CV'] }],
        });

        expect(searchEntries(index, 'ml').map((entry) => entry.title)).toEqual(['Machine Learning']);
        expect(searchEntries(index, 'computer vision').map((entry) => entry.title)).toEqual(['CV']);
    });

    it('covers every Section’s content by default', () => {
        const kinds = new Set(buildSearchIndex().map((entry) => entry.kind));

        expect([...kinds]).toEqual([
            'Section',
            'Experience',
            'Project',
            'Achievement',
            'Publication',
            'Skill',
            'Education',
        ]);
    });
});
