/**
 * Dispatched on the document whenever the site search opens, however it was opened, so other parts of the page can
 * give way to it, as the Top Navigation Bar's menu does.
 */
export const SEARCH_OPEN_EVENT = 'site-search-open';

/** One thing the site search can find, such as a Role, a Project or a skill. */
export interface SearchEntry {
    readonly title: string;
    /** What kind of thing it is, shown beside the title, for example "Project". */
    readonly kind: string;
    /** A short line of context under the title, such as the organization. */
    readonly context?: string;
    /** Further words the entry is found by but does not show, such as its tech stack. */
    readonly keywords: readonly string[];
    readonly href: string;
}

const TITLE_STARTS_WITH_QUERY = 0;
const TITLE_HAS_WORD_STARTING_WITH_QUERY = 1;
const MATCHES_ELSEWHERE = 2;

const WORD_CHARACTER = /[\p{L}\p{N}]/u;

const normalize = (text: string): string => text.toLocaleLowerCase('en').normalize('NFKD').replace(/\p{M}/gu, '');

const splitIntoTerms = (query: string): readonly string[] => normalize(query).split(/\s+/).filter(Boolean);

/**
 * Tells whether `text` holds `term` at the start of a word: at the very start, or after a character that is not a
 * letter or digit, so "js" is found in "node.js" but "ml" is not found in "html".
 */
const hasWordStartingWith = (text: string, term: string): boolean => {
    for (let index = text.indexOf(term); index !== -1; index = text.indexOf(term, index + 1)) {
        if (index === 0 || !WORD_CHARACTER.test(text[index - 1])) {
            return true;
        }
    }
    return false;
};

const rankEntry = (entry: SearchEntry, query: string): number => {
    const title = normalize(entry.title);
    if (title.startsWith(query)) {
        return TITLE_STARTS_WITH_QUERY;
    }
    return hasWordStartingWith(title, query) ? TITLE_HAS_WORD_STARTING_WITH_QUERY : MATCHES_ELSEWHERE;
};

/**
 * Returns the entries holding a word that starts with each word of `query` in their title, kind, context or keywords,
 * ignoring case and accents. Entries whose title starts with the query come first, then those with a word in their
 * title starting with it, then the rest; within each group entries keep their order in `entries`. A blank query finds
 * nothing.
 */
export const searchEntries = (entries: readonly SearchEntry[], query: string): readonly SearchEntry[] => {
    const terms = splitIntoTerms(query);
    if (terms.length === 0) {
        return [];
    }
    const normalizedQuery = terms.join(' ');
    return entries
        .map((entry, index) => ({ entry, index, haystack: normalize(collectSearchableText(entry)) }))
        .filter(({ haystack }) => terms.every((term) => hasWordStartingWith(haystack, term)))
        .map((match) => ({ ...match, rank: rankEntry(match.entry, normalizedQuery) }))
        .sort((first, second) => first.rank - second.rank || first.index - second.index)
        .map(({ entry }) => entry);
};

const collectSearchableText = (entry: SearchEntry): string =>
    [entry.title, entry.kind, entry.context ?? '', ...entry.keywords].join(' ');
