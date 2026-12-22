export type SectionId =
    | 'profile'
    | 'experience'
    | 'publications'
    | 'presentations'
    | 'projects'
    | 'achievements'
    | 'service'
    | 'skills'
    | 'education'
    | 'contact';

export interface Section {
    readonly id: SectionId;
    readonly label: string;
    readonly path: string;
    /** False until the Section's page is built; unpublished Sections are listed but not linked. */
    readonly isPublished: boolean;
}

/** Every Section of the Personal site, in navigation order. */
export const SECTIONS: readonly Section[] = [
    { id: 'profile', label: 'Profile', path: '/', isPublished: true },
    { id: 'experience', label: 'Experience', path: '/experience', isPublished: true },
    { id: 'publications', label: 'Publications', path: '/publications', isPublished: true },
    { id: 'presentations', label: 'Presentations', path: '/presentations', isPublished: true },
    { id: 'projects', label: 'Projects', path: '/projects', isPublished: true },
    { id: 'achievements', label: 'Achievements', path: '/achievements', isPublished: true },
    { id: 'service', label: 'Service', path: '/service', isPublished: true },
    { id: 'skills', label: 'Skills', path: '/skills', isPublished: true },
    { id: 'education', label: 'Education', path: '/education', isPublished: true },
    { id: 'contact', label: 'Contact', path: '/contact', isPublished: true },
];

/** Returns the Sections that have a page, in navigation order. */
export const findPublishedSections = (sections: readonly Section[] = SECTIONS): readonly Section[] =>
    sections.filter((section) => section.isPublished);

const findSection = (id: SectionId, sections: readonly Section[]): Section | undefined =>
    sections.find((candidate) => candidate.id === id);

/** Returns the URL path of a Section's page, whether or not it is published yet. */
export const findSectionPath = (id: SectionId, sections: readonly Section[] = SECTIONS): string => {
    const section = findSection(id, sections);
    if (!section) {
        throw new Error(`No Section with the id "${id}"; add it to SECTIONS.`);
    }
    return section.path;
};

/** Returns the URL path of a Section, or null when the Section has no page to link to yet. */
export const findSectionHref = (id: SectionId, sections: readonly Section[] = SECTIONS): string | null => {
    const section = findSection(id, sections);
    return section?.isPublished ? section.path : null;
};

/** Returns the URL of an anchor on a Section's page, or null when the Section has no page to link to yet. */
export const findAnchorHref = (
    id: SectionId,
    anchor: string,
    sections: readonly Section[] = SECTIONS,
): string | null => {
    const href = findSectionHref(id, sections);
    return href && `${href}#${anchor}`;
};
