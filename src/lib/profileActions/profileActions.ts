import type { ContactLink, ContactLinkKind, Link } from '../../data/contact';
import { findSectionHref, SECTIONS, type Section } from '../sections/sections';

export type ProfileActionKind = ContactLinkKind | 'projects';

/** A labelled button on Profile that takes the reader to their next step. */
export interface ProfileAction extends Link {
    readonly kind: ProfileActionKind;
}

/** Returns the Profile actions: the Contact links marked as one, then Projects once it has a page to go to. */
export const listProfileActions = (
    contactLinks: readonly ContactLink[],
    sections: readonly Section[] = SECTIONS,
): readonly ProfileAction[] => {
    const contactActions = contactLinks
        .filter((link) => link.placements.includes('profile-actions'))
        .map(({ kind, label, url }): ProfileAction => ({ kind, label, url }));
    const projectsUrl = findSectionHref('projects', sections);
    if (!projectsUrl) {
        return contactActions;
    }
    return [...contactActions, { kind: 'projects', label: 'My Projects', url: projectsUrl }];
};
