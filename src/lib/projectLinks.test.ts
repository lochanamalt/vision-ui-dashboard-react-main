import { describe, expect, it } from 'vitest';
import { placeholder } from './placeholder';
import { hasNoProjectLinks, labelProjectLinks } from './projectLinks';

describe('labelProjectLinks', () => {
    it('names each kind of link by what following it does, in the order that runs from using the Project to material about it', () => {
        const links = labelProjectLinks([
            { kind: 'video', url: 'https://youtube.com/shorts/example' },
            { kind: 'article', url: 'https://example.com/article' },
            { kind: 'paper', url: 'https://doi.org/10.1/example' },
            { kind: 'source', url: 'https://github.com/example/app' },
            { kind: 'marketplace', url: 'https://packagecontrol.io/packages/example' },
            { kind: 'app-store', url: 'https://apps.apple.com/app/id1' },
            { kind: 'play-store', url: 'https://play.google.com/store/apps/details?id=example' },
            { kind: 'website', url: 'https://example.com' },
        ]);

        expect(links.map(({ label }) => label)).toEqual([
            'Visit Website',
            'View on Google Play',
            'View on App Store',
            'View on Marketplace',
            'View Source on GitHub',
            'Read Research Article',
            'Read Article',
            'Watch on YouTube',
        ]);
    });

    it("names a link by its own label where the content gives one, instead of its kind's", () => {
        const links = labelProjectLinks([
            { kind: 'article', label: 'Read News Article', url: 'https://example.com/news' },
            { kind: 'source', url: 'https://github.com/example/app' },
        ]);

        expect(links.map(({ label }) => label)).toEqual(['View Source on GitHub', 'Read News Article']);
    });

    it("keeps each link's kind and URL, whatever order the content gives them", () => {
        const links = labelProjectLinks([
            { kind: 'paper', url: 'https://doi.org/10.1/example' },
            { kind: 'source', url: 'https://github.com/example/app' },
        ]);

        expect(links).toEqual([
            { kind: 'source', label: 'View Source on GitHub', url: 'https://github.com/example/app' },
            { kind: 'paper', label: 'Read Research Article', url: 'https://doi.org/10.1/example' },
        ]);
    });

    it('keeps a link whose URL is still a Placeholder, so the card can mark it', () => {
        const url = placeholder('HarvestTrace GitHub URL');

        expect(labelProjectLinks([{ kind: 'source', url }])).toEqual([
            { kind: 'source', label: 'View Source on GitHub', url },
        ]);
    });
});

describe('hasNoProjectLinks', () => {
    it('tells a Project with nothing to link to apart from one with links', () => {
        expect(hasNoProjectLinks({ links: [] })).toBe(true);
        expect(hasNoProjectLinks({ links: [{ kind: 'source', url: 'https://github.com/example/app' }] })).toBe(false);
    });

    it('does not count a Project whose links are still unknown as having none', () => {
        expect(hasNoProjectLinks({ links: placeholder('Example links') })).toBe(false);
    });
});
