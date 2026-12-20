import { describe, expect, it } from 'vitest';
import { resolveProjectReferences } from '../lib/projectReferences';
import { achievements } from './achievement';
import { PROJECT_KIND, projects } from './project';
import { ROLE_KIND, roles } from './role';

const PROJECT_KIND_BY_ROLE_KIND = {
    [ROLE_KIND.work]: PROJECT_KIND.professional,
    [ROLE_KIND.volunteer]: PROJECT_KIND.volunteer,
} as const;

describe('projects', () => {
    it('run from the highest impact to the lowest, in the order set by hand', () => {
        expect(projects.map(({ id }) => id)).toEqual([
            'awn-cropai',
            'asgardeo',
            'elixir',
            'e-pollbook',
            'ntp',
            'ballerina-sublime-text',
            'snowi',
            'api-security-engine',
            'vision',
            'ez-topup',
            'ai-snake',
            'the-fob',
        ]);
    });

    it('each have their own anchor', () => {
        const ids = projects.map(({ id }) => id);

        expect(new Set(ids).size).toBe(ids.length);
    });

    it.each(projects)('resolve every reference $id makes to a Role or Achievement', (project) => {
        expect(() => resolveProjectReferences(project, roles, achievements)).not.toThrow();
    });

    it('link to the Roles and Achievements they relate to', () => {
        const linkedHrefs = Object.fromEntries(
            projects.map((project) => [
                project.id,
                resolveProjectReferences(project, roles, achievements).map(({ href }) => href),
            ]),
        );

        expect(linkedHrefs).toEqual({
            'awn-cropai': ['/experience#wsu', '/achievements#ae50-2026'],
            elixir: ['/experience#lsf'],
            'e-pollbook': ['/experience#lsf'],
            asgardeo: ['/experience#wso2'],
            snowi: ['/experience#wsu'],
            ntp: ['/experience#directfn'],
            'api-security-engine': ['/experience#wso2-intern'],
            vision: [],
            'ballerina-sublime-text': [],
            'ai-snake': [],
            'ez-topup': [],
            'the-fob': [],
        });
    });

    it('each have the Project type of where they were done', () => {
        expect(Object.fromEntries(projects.map(({ id, kind }) => [id, kind]))).toEqual({
            'awn-cropai': 'professional',
            asgardeo: 'professional',
            elixir: 'volunteer',
            'e-pollbook': 'volunteer',
            ntp: 'professional',
            'ballerina-sublime-text': 'personal',
            snowi: 'professional',
            'api-security-engine': 'professional',
            vision: 'personal',
            'ez-topup': 'personal',
            'ai-snake': 'personal',
            'the-fob': 'personal',
        });
    });

    it.each(projects.filter(({ roleId }) => roleId !== undefined))(
        'give $id the Project type of the Role it was done in',
        ({ kind, roleId }) => {
            const role = roles.find(({ id }) => id === roleId);

            expect(role).toBeDefined();
            expect(kind).toBe(PROJECT_KIND_BY_ROLE_KIND[role!.kind]);
        },
    );

    it.each(projects.filter(({ kind }) => kind === PROJECT_KIND.personal))(
        'link $id, a Personal Project, to no Role',
        ({ roleId }) => {
            expect(roleId).toBeUndefined();
        },
    );
});
