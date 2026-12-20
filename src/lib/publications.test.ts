import { describe, expect, it } from 'vitest';
import { punctuateAuthors } from './publications';

const CITATION_NAME = 'N. Thennakoon';

describe('punctuateAuthors', () => {
    it('lists three or more authors with commas and a final ", and", picking Nipun out', () => {
        expect(punctuateAuthors(['K. Dadallage', 'A. Brees', 'N. Thennakoon', 'L. R. Khot'], CITATION_NAME)).toEqual([
            { name: 'K. Dadallage', trailingPunctuation: ', ', isNipun: false },
            { name: 'A. Brees', trailingPunctuation: ', ', isNipun: false },
            { name: 'N. Thennakoon', trailingPunctuation: ', and ', isNipun: true },
            { name: 'L. R. Khot', trailingPunctuation: '', isNipun: false },
        ]);
    });

    it('joins two authors with a plain "and"', () => {
        expect(punctuateAuthors(['N. Thennakoon', 'L. Khot'], CITATION_NAME)).toEqual([
            { name: 'N. Thennakoon', trailingPunctuation: ' and ', isNipun: true },
            { name: 'L. Khot', trailingPunctuation: '', isNipun: false },
        ]);
    });

    it('leaves a sole author unpunctuated', () => {
        expect(punctuateAuthors(['N. Thennakoon'], CITATION_NAME)).toEqual([
            { name: 'N. Thennakoon', trailingPunctuation: '', isNipun: true },
        ]);
    });

    it('picks out no one when Nipun is cited under another name', () => {
        expect(punctuateAuthors(['Nipun Thennakoon', 'L. Khot'], CITATION_NAME)).toEqual([
            { name: 'Nipun Thennakoon', trailingPunctuation: ' and ', isNipun: false },
            { name: 'L. Khot', trailingPunctuation: '', isNipun: false },
        ]);
    });
});
