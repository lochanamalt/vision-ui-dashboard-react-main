import { describe, expect, it } from 'vitest';
import { findAnchorHref, findPublishedSections, findSectionHref, findSectionPath, type Section } from './sections';

const sections: readonly Section[] = [
    { id: 'profile', label: 'Profile', path: '/', isPublished: true },
    { id: 'experience', label: 'Experience', path: '/experience', isPublished: true },
    { id: 'skills', label: 'Skills', path: '/skills', isPublished: false },
];

describe('findSectionHref', () => {
    it('links a published Section to its path', () => {
        expect(findSectionHref('experience', sections)).toBe('/experience');
    });

    it('links Profile to the site root', () => {
        expect(findSectionHref('profile', sections)).toBe('/');
    });

    it('gives no link to a Section that has no page yet', () => {
        expect(findSectionHref('skills', sections)).toBeNull();
    });
});

describe('findAnchorHref', () => {
    it('links to an anchor on a published Section', () => {
        expect(findAnchorHref('experience', 'codegen', sections)).toBe('/experience#codegen');
    });

    it('gives no link to an anchor on a Section that has no page yet', () => {
        expect(findAnchorHref('skills', 'certifications', sections)).toBeNull();
    });
});

describe('findSectionPath', () => {
    it('gives the path of a Section', () => {
        expect(findSectionPath('experience', sections)).toBe('/experience');
    });

    it('gives the path of a Section that is not published yet', () => {
        expect(findSectionPath('skills', sections)).toBe('/skills');
    });

    it('fails for a Section missing from the list', () => {
        expect(() => findSectionPath('contact', sections)).toThrow('No Section with the id "contact"');
    });
});

describe('findPublishedSections', () => {
    it('lists only the Sections that have a page, in navigation order', () => {
        expect(findPublishedSections(sections).map((section) => section.id)).toEqual(['profile', 'experience']);
    });
});
