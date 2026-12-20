import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const SOURCE_ROOT = join(import.meta.dirname, '..');
const BREAKPOINTS_FILE = join(import.meta.dirname, 'breakpoints.css');
const STYLED_FILE_PATTERN = /\.(css|astro)$/;
const MEDIA_QUERY_PATTERN = /@media([^{]*)\{/g;
const LENGTH_PATTERN = /\d\s*[a-z%]/i;

const listStyledFiles = (directory: string): string[] =>
    readdirSync(directory, { withFileTypes: true, recursive: true })
        .filter((entry) => entry.isFile() && STYLED_FILE_PATTERN.test(entry.name))
        .map((entry) => join(entry.parentPath, entry.name));

const findMediaQueries = (file: string): string[] =>
    [...readFileSync(file, 'utf8').matchAll(MEDIA_QUERY_PATTERN)].map((match) => match[1].trim());

describe('breakpoints', () => {
    const styledFiles = listStyledFiles(SOURCE_ROOT).filter((file) => file !== BREAKPOINTS_FILE);

    it('are referred to by name in every media query outside the shared definitions', () => {
        const numericQueries = styledFiles.flatMap((file) =>
            findMediaQueries(file)
                .filter((query) => LENGTH_PATTERN.test(query))
                .map((query) => `${relative(SOURCE_ROOT, file)}: @media ${query}`),
        );

        expect(numericQueries).toEqual([]);
    });

    // Guards the test above against passing vacuously if the scan stops finding the site's styles.
    it('are used by the site styles the scan covers', () => {
        const namedQueries = styledFiles.flatMap(findMediaQueries).filter((query) => query.includes('--'));

        expect(namedQueries.length).toBeGreaterThan(0);
    });
});
