import type { APIRoute } from 'astro';
import { findPublishedSections } from '../lib/sections/sections';
import { buildCanonicalUrl, buildSitemap, requireSite } from '../lib/seo/seo';

export const GET: APIRoute = ({ site }) => {
    const siteUrl = requireSite(site);
    const pageUrls = findPublishedSections().map((section) => buildCanonicalUrl(section.path, siteUrl));
    return new Response(buildSitemap(pageUrls), { headers: { 'Content-Type': 'application/xml' } });
};
