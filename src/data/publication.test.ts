import { describe, expect, it } from 'vitest';
import { publications, REVIEW_STATUS } from './publication';

const publicationCases = publications.map((publication, index) => [index + 1, publication] as const);

describe('publications', () => {
    it.each(publicationCases)('links publication %i if and only if it is published', (_position, { status, url }) => {
        expect(url !== undefined).toBe(status === REVIEW_STATUS.published);
    });

    it.each(publicationCases)('names the venue of publication %i once it is published', (_position, publication) => {
        if (publication.status === REVIEW_STATUS.published) {
            expect(publication.venue).toBeDefined();
        }
    });
});
