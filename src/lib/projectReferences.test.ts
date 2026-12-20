import { describe, expect, it } from 'vitest';
import type { Achievement } from '../data/achievement';
import type { Role } from '../data/role';
import { resolveProjectReferences } from './projectReferences';

const ROLES: readonly Role[] = [
    {
        id: 'wsu',
        title: 'Graduate Research Assistant',
        organization: 'Washington State University',
        location: 'Pullman, WA',
        dates: { start: { year: 2024, month: 1 }, end: 'present' },
        bullets: [],
    },
];

const ACHIEVEMENTS: readonly Achievement[] = [
    {
        id: 'agathon-2025',
        title: 'AgAID Digital AgATHON',
        host: 'WSU, USA',
        result: 'First Runners-up',
        year: 2025,
    },
];

describe('resolveProjectReferences', () => {
    it('links a Project to its Role on Experience, named by the Role’s title and organization', () => {
        const references = resolveProjectReferences({ id: 'chickpeaai', roleId: 'wsu' }, ROLES, ACHIEVEMENTS);

        expect(references).toEqual([
            {
                label: 'Graduate Research Assistant, Washington State University',
                href: '/experience#wsu',
            },
        ]);
    });

    it('links a Project to its Role, then to its Achievement on Achievements', () => {
        const references = resolveProjectReferences(
            { id: 'chickpeaai', roleId: 'wsu', achievementId: 'agathon-2025' },
            ROLES,
            ACHIEVEMENTS,
        );

        expect(references.map(({ href }) => href)).toEqual(['/experience#wsu', '/achievements#agathon-2025']);
        expect(references[1]?.label).toBe('AgAID Digital AgATHON');
    });

    it('links a Project that relates to nothing to nothing', () => {
        expect(resolveProjectReferences({ id: 'side-project' }, ROLES, ACHIEVEMENTS)).toEqual([]);
    });

    it('fails on a Role that does not exist, naming the Project and the missing id', () => {
        expect(() => resolveProjectReferences({ id: 'stockbot', roleId: 'codegen' }, ROLES, ACHIEVEMENTS)).toThrow(
            'Project "stockbot" refers to Role "codegen", which does not exist.',
        );
    });

    it('fails on an Achievement that does not exist, naming the Project and the missing id', () => {
        expect(() =>
            resolveProjectReferences(
                { id: 'drowsiness-detector', achievementId: 'hackx-2018' },
                ROLES,
                ACHIEVEMENTS,
            ),
        ).toThrow('Project "drowsiness-detector" refers to Achievement "hackx-2018", which does not exist.');
    });
});
