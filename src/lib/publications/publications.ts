/** One author in a citation, with the punctuation that follows the name. */
export interface CitedAuthor {
    readonly name: string;
    readonly trailingPunctuation: string;
    readonly isOwner: boolean;
}

/**
 * Splits an author list into names and the punctuation between them, as the CV writes citations ("A, B, and C"),
 * marking the author cited as any of `citationNames` so a page can style the owner's name without rebuilding the
 * sentence.
 */
export const punctuateAuthors = (authors: readonly string[], citationNames: readonly string[]): CitedAuthor[] =>
    authors.map((name, index) => ({
        name,
        trailingPunctuation: punctuationAfter(index, authors.length),
        isOwner: citationNames.includes(name),
    }));

const punctuationAfter = (index: number, count: number): string => {
    const remaining = count - index - 1;
    if (remaining === 0) {
        return '';
    }
    if (remaining > 1) {
        return ', ';
    }
    return count === 2 ? ' and ' : ', and ';
};
