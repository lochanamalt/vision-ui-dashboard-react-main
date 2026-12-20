import { describe, expect, it } from 'vitest';
import { searchEntries, type SearchEntry } from './search';

const createEntry = (title: string, overrides: Partial<SearchEntry> = {}): SearchEntry => ({
    title,
    kind: 'Project',
    keywords: [],
    href: `/projects#${title.toLowerCase()}`,
    ...overrides,
});

const findTitles = (entries: readonly SearchEntry[], query: string): readonly string[] =>
    searchEntries(entries, query).map((entry) => entry.title);

describe('searchEntries', () => {
    it('finds nothing for a blank query', () => {
        expect(searchEntries([createEntry('Elixir')], '   ')).toEqual([]);
    });

    it('ignores case and accents', () => {
        expect(findTitles([createEntry('Résumé Builder')], 'RESUME')).toEqual(['Résumé Builder']);
    });

    it('finds an entry by its kind, context or keywords', () => {
        const entries = [
            createEntry('Elixir', { keywords: ['Kotlin'] }),
            createEntry('Snowi', { context: 'AgWeatherNet' }),
            createEntry('Python', { kind: 'Skill' }),
        ];

        expect(findTitles(entries, 'kotlin')).toEqual(['Elixir']);
        expect(findTitles(entries, 'agweather')).toEqual(['Snowi']);
        expect(findTitles(entries, 'skill')).toEqual(['Python']);
    });

    it('needs every word of the query, in any order', () => {
        const entries = [
            createEntry('Mobile app', { keywords: ['Kotlin', 'Swift'] }),
            createEntry('Web app', { keywords: ['Kotlin'] }),
        ];

        expect(findTitles(entries, 'swift kotlin')).toEqual(['Mobile app']);
    });

    it('matches the start of a word, not the middle of one', () => {
        const entries = [
            createEntry('Snow depth framework'),
            createEntry('HTML'),
            createEntry('ML pipeline'),
            createEntry('Workflow engine'),
        ];

        expect(findTitles(entries, 'work')).toEqual(['Workflow engine']);
        expect(findTitles(entries, 'ml')).toEqual(['ML pipeline']);
    });

    it('treats punctuation as the start of a word', () => {
        const entries = [createEntry('Node.js'), createEntry('C++'), createEntry('Ai-ml')];

        expect(findTitles(entries, 'js')).toEqual(['Node.js']);
        expect(findTitles(entries, 'c++')).toEqual(['C++']);
        expect(findTitles(entries, 'ml')).toEqual(['Ai-ml']);
    });

    it('ranks titles starting with the query, then titles with a word starting with it, then other matches', () => {
        const entries = [
            createEntry('Weather pipeline', { keywords: ['crop'] }),
            createEntry('AWN CropAI'),
            createEntry('CropAI backend'),
        ];

        expect(findTitles(entries, 'cropai')).toEqual(['CropAI backend', 'AWN CropAI']);
        expect(findTitles(entries, 'crop')).toEqual(['CropAI backend', 'AWN CropAI', 'Weather pipeline']);
    });

    it('keeps the entries’ own order within a rank', () => {
        const entries = [createEntry('Kotlin'), createEntry('Kotlin Multiplatform')];

        expect(findTitles(entries, 'kotlin')).toEqual(['Kotlin', 'Kotlin Multiplatform']);
    });
});
