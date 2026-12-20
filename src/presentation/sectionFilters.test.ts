import { describe, expect, it } from 'vitest';
import { projects } from '../data/project';
import { publications } from '../data/publication';
import {
    formatProjectFilterValues,
    formatPublicationFilterValues,
    PROJECT_FILTER_ROWS,
    PUBLICATION_FILTER_ROWS,
} from './sectionFilters';

const findProject = (id: string) => {
    const project = projects.find((candidate) => candidate.id === id);
    if (!project) {
        throw new Error(`No Project has the id "${id}".`);
    }
    return project;
};

describe('PROJECT_FILTER_ROWS', () => {
    it('offer Type above Technology, kept in `type` and `tags`', () => {
        expect(PROJECT_FILTER_ROWS.map(({ parameter, label }) => [parameter, label])).toEqual([
            ['type', 'Type'],
            ['tags', 'Technology'],
        ]);
    });

    it('offer every Project type and every Project tag, in their fixed order', () => {
        const [typeRow, tagRow] = PROJECT_FILTER_ROWS;
        expect(typeRow?.values.map(({ label }) => label)).toEqual(['Research & Engineering', 'Personal']);
        expect(tagRow?.values.map(({ label }) => label)).toEqual([
            'AI/ML',
            'Computer Vision',
            'IoT',
            'Embedded',
            'Web',
            'Cloud',
        ]);
    });
});

describe('formatProjectFilterValues', () => {
    it("puts a Project's type in the type row and its Project tags in the Tag row", () => {
        expect(formatProjectFilterValues(findProject('drowsiness-detector'))).toEqual({
            type: ['personal'],
            tags: ['computer-vision'],
        });
    });
});

describe('PUBLICATION_FILTER_ROWS', () => {
    it('offer one row of Publication tags, kept in `tags`', () => {
        expect(PUBLICATION_FILTER_ROWS.map(({ parameter }) => parameter)).toEqual(['tags']);
    });
});

describe('formatPublicationFilterValues', () => {
    it("puts a Publication's review status in the Tag row", () => {
        const [publication] = publications;
        expect(publication && formatPublicationFilterValues(publication)).toEqual({ tags: [publication?.status] });
    });
});
