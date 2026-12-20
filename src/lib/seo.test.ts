import { describe, expect, it } from 'vitest';
import {
    buildCanonicalUrl,
    buildProfilePageStructuredData,
    buildRobotsTxt,
    buildSitemap,
    requireSite,
    serializeStructuredData,
} from './seo';

const SITE = new URL('https://nipunthennakoon.dev');

describe('buildCanonicalUrl', () => {
    it('points a Section at its path on the bare domain', () => {
        expect(buildCanonicalUrl('/projects', SITE)).toBe('https://nipunthennakoon.dev/projects');
    });

    it('points Profile at the site root', () => {
        expect(buildCanonicalUrl('/', SITE)).toBe('https://nipunthennakoon.dev/');
    });

    it('drops the query string and the fragment, so a filtered page indexes as the page itself', () => {
        expect(buildCanonicalUrl('/projects?tags=mobile#elixir', SITE)).toBe('https://nipunthennakoon.dev/projects');
    });

    it('keeps the bare domain even when the page was reached through another host', () => {
        expect(buildCanonicalUrl('https://www.nipunthennakoon.dev/skills', SITE)).toBe(
            'https://nipunthennakoon.dev/skills',
        );
    });
});

describe('buildSitemap', () => {
    it('lists each page by its absolute URL', () => {
        const sitemap = buildSitemap(['https://nipunthennakoon.dev/', 'https://nipunthennakoon.dev/skills']);

        expect(sitemap).toBe(
            '<?xml version="1.0" encoding="UTF-8"?>\n' +
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
                '<url><loc>https://nipunthennakoon.dev/</loc></url>\n' +
                '<url><loc>https://nipunthennakoon.dev/skills</loc></url>\n' +
                '</urlset>\n',
        );
    });

    it('escapes characters XML reserves', () => {
        expect(buildSitemap(['https://nipunthennakoon.dev/a?b=1&c=<2>'])).toContain(
            '<loc>https://nipunthennakoon.dev/a?b=1&amp;c=&lt;2&gt;</loc>',
        );
    });
});

describe('buildRobotsTxt', () => {
    it('lets every crawler in and points it to the sitemap', () => {
        expect(buildRobotsTxt('https://nipunthennakoon.dev/sitemap.xml')).toBe(
            'User-agent: *\nAllow: /\n\nSitemap: https://nipunthennakoon.dev/sitemap.xml\n',
        );
    });
});

describe('requireSite', () => {
    it('returns the site URL set in the Astro config', () => {
        expect(requireSite(SITE)).toBe(SITE);
    });

    it('fails with a fix when the Astro config sets no site URL', () => {
        expect(() => requireSite(undefined)).toThrow('Set `site` in astro.config.mjs');
    });
});

describe('buildProfilePageStructuredData', () => {
    it('describes the page as a Profile page about the person, listing every crop of their picture', () => {
        const data = buildProfilePageStructuredData({
            name: 'Nipun Thennakoon',
            jobTitle: 'Software Engineer',
            url: 'https://nipunthennakoon.dev/',
            imageUrls: ['https://nipunthennakoon.dev/square.jpg', 'https://nipunthennakoon.dev/wide.jpg'],
        });

        expect(data).toEqual({
            '@context': 'https://schema.org',
            '@type': 'ProfilePage',
            url: 'https://nipunthennakoon.dev/',
            mainEntity: {
                '@type': 'Person',
                name: 'Nipun Thennakoon',
                jobTitle: 'Software Engineer',
                url: 'https://nipunthennakoon.dev/',
                image: ['https://nipunthennakoon.dev/square.jpg', 'https://nipunthennakoon.dev/wide.jpg'],
            },
        });
    });
});

describe('serializeStructuredData', () => {
    it('writes the data as JSON', () => {
        expect(JSON.parse(serializeStructuredData({ name: 'Nipun' }))).toEqual({ name: 'Nipun' });
    });

    it('escapes `<`, so a value cannot close the script element it sits in', () => {
        const serialized = serializeStructuredData({ name: '</script><script>alert(1)</script>' });

        expect(serialized).not.toContain('<');
        expect(JSON.parse(serialized)).toEqual({ name: '</script><script>alert(1)</script>' });
    });
});
