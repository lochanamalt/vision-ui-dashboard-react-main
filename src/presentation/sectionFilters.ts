// Each Section's filter rows, and an item's values in them, shared by the page that renders the filter and the entries
// it filters.
import { PROJECT_KINDS, PROJECT_TAGS, type Project } from '../data/project';
import { PUBLICATION_TAGS, type Publication } from '../data/publication';
import type { FilterRowDefinition, ItemValues } from '../lib/util/filter';

/** The Projects filter's query parameters, for example `?type=research-engineering&tags=iot,ai-ml`. */
export const PROJECT_FILTER_PARAMETER = { type: 'type', tags: 'tags' } as const;

type ProjectFilterParameter = (typeof PROJECT_FILTER_PARAMETER)[keyof typeof PROJECT_FILTER_PARAMETER];

/** The Projects filter: "Type" (the Project types) above "Technology" (the Project tags). */
export const PROJECT_FILTER_ROWS: readonly FilterRowDefinition<ProjectFilterParameter>[] = [
    { parameter: PROJECT_FILTER_PARAMETER.type, label: 'Type', values: PROJECT_KINDS },
    { parameter: PROJECT_FILTER_PARAMETER.tags, label: 'Technology', values: PROJECT_TAGS },
];

/** A Project's values in each row of the Projects filter: its Project type and its Project tags. */
export const formatProjectFilterValues = ({ kind, tags }: Project): ItemValues<ProjectFilterParameter> => ({
    [PROJECT_FILTER_PARAMETER.type]: [kind],
    [PROJECT_FILTER_PARAMETER.tags]: tags,
});

/** The Publications filter's query parameter, for example `?tags=submitted`. */
const PUBLICATION_FILTER_PARAMETER = { tags: 'tags' } as const;

type PublicationFilterParameter = (typeof PUBLICATION_FILTER_PARAMETER)[keyof typeof PUBLICATION_FILTER_PARAMETER];

/** The Publications filter: one unlabelled row of Publication tags. */
export const PUBLICATION_FILTER_ROWS: readonly FilterRowDefinition<PublicationFilterParameter>[] = [
    { parameter: PUBLICATION_FILTER_PARAMETER.tags, label: 'Filter by tag', values: PUBLICATION_TAGS },
];

/** A Publication's values in the Publications filter's one row: its review status. */
export const formatPublicationFilterValues = ({ status }: Publication): ItemValues<PublicationFilterParameter> => ({
    [PUBLICATION_FILTER_PARAMETER.tags]: [status],
});
