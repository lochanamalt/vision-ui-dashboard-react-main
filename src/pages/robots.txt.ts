import type { APIRoute } from 'astro';
import { buildRobotsTxt, requireSite } from '../lib/seo/seo';

export const GET: APIRoute = ({ site }) =>
    new Response(buildRobotsTxt(new URL('/sitemap.xml', requireSite(site)).href), {
        headers: { 'Content-Type': 'text/plain' },
    });
