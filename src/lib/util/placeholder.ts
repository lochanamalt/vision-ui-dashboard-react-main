/** A clearly marked stand-in for something the Personal site needs but the source material lacks. */
export interface Placeholder {
    readonly isPlaceholder: true;
    /** What is missing, in words that can be acted on. */
    readonly note: string;
}

/** A piece of content that is either known or a Placeholder for it. Plain text unless stated otherwise. */
export type Fact<Known = string> = Known | Placeholder;

/** A Placeholder found in the content, located by its property path (for example `projects[2].links[0].url`). */
export interface FoundPlaceholder {
    readonly path: string;
    readonly note: string;
}

/** Creates a Placeholder whose note says what is missing. */
export const placeholder = (note: string): Placeholder => ({ isPlaceholder: true, note });

/** Tells a Placeholder apart from a known fact. */
export const isPlaceholder = (value: unknown): value is Placeholder =>
    typeof value === 'object' && value !== null && (value as Partial<Placeholder>).isPlaceholder === true;

/** Walks the content and returns every Placeholder in it, in content order. */
export const findPlaceholders = (content: unknown): FoundPlaceholder[] => findPlaceholdersAt(content, '');

const findPlaceholdersAt = (value: unknown, path: string): FoundPlaceholder[] => {
    if (isPlaceholder(value)) {
        return [{ path, note: value.note }];
    }
    if (Array.isArray(value)) {
        return value.flatMap((item, index) => findPlaceholdersAt(item, `${path}[${index}]`));
    }
    if (typeof value !== 'object' || value === null) {
        return [];
    }
    return Object.entries(value).flatMap(([key, child]) => findPlaceholdersAt(child, path ? `${path}.${key}` : key));
};

/** A readable list of the Placeholders found, one per line, for a failed build to report. */
export const describePlaceholders = (found: readonly FoundPlaceholder[]): string => {
    const heading =
        found.length === 1
            ? '1 Placeholder remains in the content:'
            : `${found.length} Placeholders remain in the content:`;
    return [heading, ...found.map(({ path, note }) => `  - ${path}: ${note}`)].join('\n');
};
