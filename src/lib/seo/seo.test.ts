import { describe, expect, it } from 'vitest';
import {
    buildCanonicalUrl,
    buildProfilePageStructuredData,
    buildRobotsTxt,
    buildSitemap,
    requireSite,
    serializeStructuredData,
} from './seo';

const SITE = new URL('https://lochana-marasinghe.com');

describe('buildCanonicalUrl', () => {
    it('points a Section at its path on the bare domain', () => {
        expect(buildCanonicalUrl('/projects', SITE)).toBe('https://lochana-marasinghe.com/projects');
    });

    it('points Profile at the site root', () => {
        expect(buildCanonicalUrl('/', SITE)).toBe('https://lochana-marasinghe.com/');
    });

    it('drops the query string and the fragment, so a filtered page indexes as the page itself', () => {
        expect(buildCanonicalUrl('/projects?tags=iot#chickpeaai', SITE)).toBe(
            'https://lochana-marasinghe.com/projects',
        );
    });

    it('keeps the bare domain even when the page was reached through another host', () => {
        expect(buildCanonicalUrl('https://www.lochana-marasinghe.com/skills', SITE)).toBe(
            'https://lochana-marasinghe.com/skills',
        );
    });
});

describe('buildSitemap', () => {
    it('lists each page by its absolute URL', () => {
        const sitemap = buildSitemap(['https://lochana-marasinghe.com/', 'https://lochana-marasinghe.com/skills']);

        expect(sitemap).toBe(
            '<?xml version="1.0" encoding="UTF-8"?>\n' +
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
                '<url><loc>https://lochana-marasinghe.com/</loc></url>\n' +
                '<url><loc>https://lochana-marasinghe.com/skills</loc></url>\n' +
                '</urlset>\n',
        );
    });

    it('escapes characters XML reserves', () => {
        expect(buildSitemap(['https://lochana-marasinghe.com/a?b=1&c=<2>'])).toContain(
            '<loc>https://lochana-marasinghe.com/a?b=1&amp;c=&lt;2&gt;</loc>',
        );
    });
});

describe('buildRobotsTxt', () => {
    it('lets every crawler in and points it to the sitemap', () => {
        expect(buildRobotsTxt('https://lochana-marasinghe.com/sitemap.xml')).toBe(
            'User-agent: *\nAllow: /\n\nSitemap: https://lochana-marasinghe.com/sitemap.xml\n',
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
            name: 'Lochana Marasinghe',
            jobTitle: 'PhD Candidate',
            url: 'https://lochana-marasinghe.com/',
            imageUrls: ['https://lochana-marasinghe.com/square.jpg', 'https://lochana-marasinghe.com/wide.jpg'],
        });

        expect(data).toEqual({
            '@context': 'https://schema.org',
            '@type': 'ProfilePage',
            url: 'https://lochana-marasinghe.com/',
            mainEntity: {
                '@type': 'Person',
                name: 'Lochana Marasinghe',
                jobTitle: 'PhD Candidate',
                url: 'https://lochana-marasinghe.com/',
                image: ['https://lochana-marasinghe.com/square.jpg', 'https://lochana-marasinghe.com/wide.jpg'],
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
