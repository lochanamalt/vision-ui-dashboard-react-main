/** One author in a citation, with the punctuation that follows the name. */
export interface CitedAuthor {
    readonly name: string;
    readonly trailingPunctuation: string;
    readonly isNipun: boolean;
}

/**
 * Splits an author list into names and the punctuation between them, as the Resume writes citations ("A, B, and C"),
 * marking the author cited as `citationName` so a page can style the owner's name without rebuilding the sentence.
 */
export const punctuateAuthors = (authors: readonly string[], citationName: string): CitedAuthor[] =>
    authors.map((name, index) => ({
        name,
        trailingPunctuation: punctuationAfter(index, authors.length),
        isNipun: name === citationName,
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
