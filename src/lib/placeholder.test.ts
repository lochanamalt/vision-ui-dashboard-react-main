import { describe, expect, it } from 'vitest';
import { describePlaceholders, findPlaceholders, placeholder } from './placeholder';

describe('findPlaceholders', () => {
    it('finds a Placeholder standing in for a fact, with its path and note', () => {
        const content = { identity: { name: 'Lochana', photo: placeholder('Photo not supplied yet') } };

        expect(findPlaceholders(content)).toEqual([{ path: 'identity.photo', note: 'Photo not supplied yet' }]);
    });

    it('finds Placeholders nested in arrays and objects, in content order, with indexed paths', () => {
        const content = {
            projects: [
                { name: 'ChickPeaAI', links: [{ kind: 'source', url: 'https://example.com/chickpeaai' }] },
                {
                    name: 'HarvestTrace',
                    stack: placeholder('HarvestTrace stack'),
                    links: [{ kind: 'source', url: placeholder('HarvestTrace GitHub URL') }],
                },
            ],
            roles: [{ bullets: ['Built things', placeholder('Second volunteer bullet')] }],
        };

        expect(findPlaceholders(content)).toEqual([
            { path: 'projects[1].stack', note: 'HarvestTrace stack' },
            { path: 'projects[1].links[0].url', note: 'HarvestTrace GitHub URL' },
            { path: 'roles[0].bullets[1]', note: 'Second volunteer bullet' },
        ]);
    });

    it('returns nothing for content with no Placeholders', () => {
        const content = { identity: { name: 'Lochana' }, highlights: [{ figure: '8x faster' }], summary: 'Engineer' };

        expect(findPlaceholders(content)).toEqual([]);
    });
});

describe('describePlaceholders', () => {
    it('lists each Placeholder on its own line with its path and note', () => {
        const found = [
            { path: 'identity.photo', note: 'Photo not supplied yet' },
            { path: 'projects[1].links[0].url', note: 'HarvestTrace GitHub URL' },
        ];

        expect(describePlaceholders(found)).toBe(
            '2 Placeholders remain in the content:\n' +
                '  - identity.photo: Photo not supplied yet\n' +
                '  - projects[1].links[0].url: HarvestTrace GitHub URL',
        );
    });

    it('uses the singular for one Placeholder', () => {
        expect(describePlaceholders([{ path: 'summary', note: 'Approved summary' }])).toBe(
            '1 Placeholder remains in the content:\n  - summary: Approved summary',
        );
    });
});
