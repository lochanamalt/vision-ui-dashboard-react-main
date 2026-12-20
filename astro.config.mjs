// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import { placeholderGate } from './src/integrations/placeholderGate.ts';

// Every content module, so a new data file is scanned for Placeholders without anyone remembering to add it here.
const contentModules = import.meta.glob(['./src/data/*.ts', '!./src/data/*.test.ts'], { eager: true });
const content = Object.assign({}, ...Object.values(contentModules));

export default defineConfig({
    // The bare domain: canonical URLs, link previews and the sitemap all point here (Netlify redirects www to it).
    site: 'https://lochana-marasinghe.com',
    trailingSlash: 'never',
    build: { format: 'file' },
    // Inter, self-hosted so text lays out the same on every operating system: Inter's official v4.1 release, cut down to
    // Latin characters and weights 400-800 with fonttools (see src/assets/fonts/).
    fonts: [
        {
            provider: fontProviders.local(),
            name: 'Inter',
            cssVariable: '--font-inter',
            display: 'swap',
            options: {
                variants: [
                    { src: ['./src/assets/fonts/inter-latin-variable.woff2'], weight: '400 800', style: 'normal' },
                ],
            },
        },
    ],
    integrations: [placeholderGate(content, { isAllowingPlaceholders: process.env.ALLOW_PLACEHOLDERS === 'true' })],
});
