import { PROJECT_LINK_LABELS, type Project, type ProjectLink, type ProjectLinkKind } from '../data/project';
import { isPlaceholder, type Fact } from './placeholder';

/** A Project link as its card shows it. */
export interface LabelledProjectLink {
    readonly kind: ProjectLinkKind;
    readonly label: string;
    /** Still a Placeholder until the real URL is known, which the card marks. */
    readonly url: Fact;
}

const LINK_KIND_ORDER = Object.keys(PROJECT_LINK_LABELS) as ProjectLinkKind[];

/**
 * Names each Project link by its own label or else its kind's, in the same order on every card: the website, stores and marketplaces, then the source, then
 * papers, articles and videos.
 */
export const labelProjectLinks = (links: readonly ProjectLink[]): LabelledProjectLink[] =>
    [...links]
        .sort((first, second) => LINK_KIND_ORDER.indexOf(first.kind) - LINK_KIND_ORDER.indexOf(second.kind))
        .map(({ kind, url, label }) => ({ kind, label: label ?? PROJECT_LINK_LABELS[kind], url }));

/** Tells a Project with nothing public to link to, whose card leaves out the links, from one whose links are unknown. */
export const hasNoProjectLinks = ({ links }: Pick<Project, 'links'>): boolean =>
    !isPlaceholder(links) && links.length === 0;
