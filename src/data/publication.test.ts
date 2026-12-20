import { describe, expect, it } from 'vitest';
import { publications, REVIEW_STATUS, REVIEW_STATUSES, VENUE_TYPES, type PublicationTag } from './publication';

const countTagsFrom = (group: readonly PublicationTag[], tags: readonly PublicationTag[]): number =>
    tags.filter((tag) => group.includes(tag)).length;

// Venues repeat, so each case is named by its position as well.
const publicationCases = publications.map((publication, index) => [index + 1, publication.venue, publication] as const);

describe('publications', () => {
    it.each(publicationCases)(
        'tags publication %i (%s) with exactly one review status and one venue type',
        (_position, _venue, { tags }) => {
            expect(countTagsFrom(REVIEW_STATUSES, tags)).toBe(1);
            expect(countTagsFrom(VENUE_TYPES, tags)).toBe(1);
        },
    );

    it.each(publicationCases)(
        'links publication %i (%s) if and only if it is published',
        (_position, _venue, { tags, url }) => {
            expect(url !== undefined).toBe(tags.includes(REVIEW_STATUS.published));
        },
    );
});
