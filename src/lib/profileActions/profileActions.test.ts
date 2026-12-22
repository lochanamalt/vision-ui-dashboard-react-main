import { describe, expect, it } from 'vitest';
import type { ContactLink } from '../../data/contact';
import { listProfileActions } from './profileActions';
import type { Section } from '../sections/sections';

const contactLinks: readonly ContactLink[] = [
    {
        kind: 'email',
        label: 'Email',
        url: 'mailto:me@example.com',
        handle: 'me@example.com',
        placements: ['profile-actions', 'contact-section'],
    },
    {
        kind: 'linkedin',
        label: 'LinkedIn',
        url: 'https://www.linkedin.com/in/example',
        handle: 'example',
        placements: ['contact-section'],
    },
    {
        kind: 'github',
        label: 'GitHub',
        url: 'https://github.com/example',
        handle: 'example',
        placements: ['profile-actions', 'contact-section'],
    },
];

const PROFILE: Section = { id: 'profile', label: 'Profile', path: '/', isPublished: true };
const sectionsWithProjectsPublished: readonly Section[] = [
    PROFILE,
    { id: 'projects', label: 'Projects', path: '/projects', isPublished: true },
];
const sectionsWithProjectsUnpublished: readonly Section[] = [
    PROFILE,
    { id: 'projects', label: 'Projects', path: '/projects', isPublished: false },
];

describe('listProfileActions', () => {
    it('offers the Contact links marked as Profile actions, in the Contact link order', () => {
        const actions = listProfileActions(contactLinks, sectionsWithProjectsUnpublished);

        expect(actions).toEqual([
            { kind: 'email', label: 'Email', url: 'mailto:me@example.com' },
            { kind: 'github', label: 'GitHub', url: 'https://github.com/example' },
        ]);
    });

    it('ends with Projects once the Projects Section is published', () => {
        const actions = listProfileActions(contactLinks, sectionsWithProjectsPublished);

        expect(actions.at(-1)).toEqual({ kind: 'projects', label: 'My Projects', url: '/projects' });
    });

    it('leaves Projects out while the Projects Section has no page', () => {
        const actions = listProfileActions(contactLinks, sectionsWithProjectsUnpublished);

        expect(actions.map((action) => action.kind)).not.toContain('projects');
    });
});
