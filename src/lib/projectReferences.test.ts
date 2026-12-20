import { describe, expect, it } from 'vitest';
import type { Achievement } from '../data/achievement';
import type { Role } from '../data/role';
import { resolveProjectReferences } from './projectReferences';

const ROLES: readonly Role[] = [
    {
        id: 'wsu',
        kind: 'work',
        title: 'Graduate Research Assistant',
        organisation: 'Washington State University',
        location: 'Pullman, WA',
        dates: { start: { year: 2024, month: 5 }, end: { year: 2026, month: 8 } },
        bullets: [],
        techStack: [],
    },
];

const ACHIEVEMENTS: readonly Achievement[] = [
    {
        id: 'ae50-2026',
        kind: 'award',
        title: 'AE50 Outstanding Innovations Award',
        issuer: 'ASABE',
        year: 2026,
        description: 'For AWN CropAI.',
    },
];

describe('resolveProjectReferences', () => {
    it('links a Project to its Role on Experience, named by the Role’s title and organisation', () => {
        const references = resolveProjectReferences({ id: 'awn-cropai', roleId: 'wsu' }, ROLES, ACHIEVEMENTS);

        expect(references).toEqual([
            {
                label: 'Graduate Research Assistant, Washington State University',
                href: '/experience#wsu',
            },
        ]);
    });

    it('links a Project to its Role, then to its Achievement on Achievements', () => {
        const references = resolveProjectReferences(
            { id: 'awn-cropai', roleId: 'wsu', achievementId: 'ae50-2026' },
            ROLES,
            ACHIEVEMENTS,
        );

        expect(references.map(({ href }) => href)).toEqual(['/experience#wsu', '/achievements#ae50-2026']);
        expect(references[1]?.label).toBe('AE50 Outstanding Innovations Award');
    });

    it('links a Project that relates to nothing to nothing', () => {
        expect(resolveProjectReferences({ id: 'side-project' }, ROLES, ACHIEVEMENTS)).toEqual([]);
    });

    it('fails on a Role that does not exist, naming the Project and the missing id', () => {
        expect(() => resolveProjectReferences({ id: 'ntp', roleId: 'directfn' }, ROLES, ACHIEVEMENTS)).toThrow(
            'Project "ntp" refers to Role "directfn", which does not exist.',
        );
    });

    it('fails on an Achievement that does not exist, naming the Project and the missing id', () => {
        expect(() =>
            resolveProjectReferences(
                { id: 'harvesttrace', achievementId: 'digital-agathon-2025' },
                ROLES,
                ACHIEVEMENTS,
            ),
        ).toThrow('Project "harvesttrace" refers to Achievement "digital-agathon-2025", which does not exist.');
    });
});
