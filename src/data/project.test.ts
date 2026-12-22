import { describe, expect, it } from 'vitest';
import { resolveProjectReferences } from '../lib/projects/projectReferences';
import { achievements } from './achievement';
import { PROJECT_KIND, projects } from './project';
import { roles } from './role';

describe('projects', () => {
    it('list the research systems first, then the CV’s own Projects, each in the CV’s order', () => {
        expect(projects.map(({ id }) => id)).toEqual([
            'wheat-phenotyping',
            'lidar-potato-storage',
            'chickpeaai',
            'tuber-ruler',
            'sleep-classification',
            'maritime-surveillance',
            'fingerprint-attendance',
            'drug-injector',
            'drowsiness-detector',
            'distributed-content-search',
            'stockbot',
        ]);
    });

    it('each have their own anchor', () => {
        const ids = projects.map(({ id }) => id);

        expect(new Set(ids).size).toBe(ids.length);
    });

    it.each(projects)('resolve every reference $id makes to a Role or Achievement', (project) => {
        expect(() => resolveProjectReferences(project, roles, achievements)).not.toThrow();
    });

    it.each(projects.filter(({ kind }) => kind === PROJECT_KIND.researchEngineering))(
        'link $id, a Research & Engineering Project, to the Role it was done in',
        ({ roleId }) => {
            expect(roles.some(({ id }) => id === roleId)).toBe(true);
        },
    );

    it.each(projects.filter(({ kind }) => kind === PROJECT_KIND.personal))(
        'link $id, a Personal Project, to no Role',
        ({ roleId }) => {
            expect(roleId).toBeUndefined();
        },
    );
});
