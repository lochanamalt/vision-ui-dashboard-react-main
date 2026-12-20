import { describe, expect, it } from 'vitest';
import { punctuateAuthors } from './publications';

const CITATION_NAMES = ['Marasinghe, L.T.', 'Marasinghe, L.'];

describe('punctuateAuthors', () => {
    it('lists three or more authors with commas and a final ", and", picking the owner out', () => {
        expect(
            punctuateAuthors(
                ['Andriamihajasoa, T.F.', 'Marasinghe, L.T.', 'McGee, R.J.', 'Sankaran, S.'],
                CITATION_NAMES,
            ),
        ).toEqual([
            { name: 'Andriamihajasoa, T.F.', trailingPunctuation: ', ', isOwner: false },
            { name: 'Marasinghe, L.T.', trailingPunctuation: ', ', isOwner: true },
            { name: 'McGee, R.J.', trailingPunctuation: ', and ', isOwner: false },
            { name: 'Sankaran, S.', trailingPunctuation: '', isOwner: false },
        ]);
    });

    it('joins two authors with a plain "and"', () => {
        expect(punctuateAuthors(['Marasinghe, L.', 'Sankaran, S.'], CITATION_NAMES)).toEqual([
            { name: 'Marasinghe, L.', trailingPunctuation: ' and ', isOwner: true },
            { name: 'Sankaran, S.', trailingPunctuation: '', isOwner: false },
        ]);
    });

    it('leaves a sole author unpunctuated', () => {
        expect(punctuateAuthors(['Marasinghe, L.'], CITATION_NAMES)).toEqual([
            { name: 'Marasinghe, L.', trailingPunctuation: '', isOwner: true },
        ]);
    });

    it('picks out no one when the owner is cited under a name not listed', () => {
        expect(punctuateAuthors(['Lochana Marasinghe', 'Sankaran, S.'], CITATION_NAMES)).toEqual([
            { name: 'Lochana Marasinghe', trailingPunctuation: ' and ', isOwner: false },
            { name: 'Sankaran, S.', trailingPunctuation: '', isOwner: false },
        ]);
    });
});
