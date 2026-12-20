/**
 * The URL search engines should index a page under: its path on the site's own domain, without a query string or
 * fragment, so a filtered view such as `/projects?tags=…` counts as the page itself.
 */
export const buildCanonicalUrl = (pageUrl: string, site: URL): string =>
    new URL(new URL(pageUrl, site).pathname, site).href;

const XML_ESCAPES: Readonly<Record<string, string>> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&apos;',
};

const escapeXml = (text: string): string => text.replace(/[&<>"']/g, (character) => XML_ESCAPES[character]);

/** A `sitemap.xml` listing each page by its absolute URL. */
export const buildSitemap = (pageUrls: readonly string[]): string =>
    [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...pageUrls.map((url) => `<url><loc>${escapeXml(url)}</loc></url>`),
        '</urlset>',
        '',
    ].join('\n');

/** A `robots.txt` that lets every crawler in and points it to the sitemap. */
export const buildRobotsTxt = (sitemapUrl: string): string => `User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl}\n`;

/** The site URL from the Astro config, which every absolute URL the site gives out is built on. */
export const requireSite = (site: URL | undefined): URL => {
    if (!site) {
        throw new Error('Set `site` in astro.config.mjs: canonical URLs, link previews and the sitemap need it.');
    }
    return site;
};

/** The person a Profile page is about, as `buildProfilePageStructuredData` describes them. */
export interface ProfilePagePerson {
    readonly name: string;
    readonly jobTitle: string;
    /** The page's canonical URL. */
    readonly url: string;
    /** Absolute URLs of the same picture in several crops, so search results can pick the one that fits their slot. */
    readonly imageUrls: readonly string[];
}

/** Schema.org `ProfilePage` structured data, which Google reads for the name and picture it shows in results. */
export const buildProfilePageStructuredData = ({ name, jobTitle, url, imageUrls }: ProfilePagePerson) => ({
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url,
    mainEntity: { '@type': 'Person', name, jobTitle, url, image: imageUrls },
});

/**
 * Structured data as JSON safe to put inside a `<script>` element: `<` is escaped so no value can close the element
 * early.
 */
export const serializeStructuredData = (data: object): string => JSON.stringify(data).replace(/</g, '\\u003c');
