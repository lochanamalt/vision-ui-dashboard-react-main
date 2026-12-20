# Astro, with one static page per Section

The Personal site keeps a fixed left panel beside the content, but each Section is a real, pre-rendered page
(`/experience`, `/publications`, …) sharing one layout that contains the panel. The previous site was a
client-rendered React dashboard (Vision UI) with every Section behind one URL, so crawlers saw empty HTML and a shared
link could not preview a Section of its own. Astro emits plain HTML, ships no JavaScript by default, and Netlify serves
the built `dist/` as static files.

## Considered Options

- **Keep the Vision UI React app:** rejected because it serves empty HTML to crawlers and Link previews, and its
  dashboard template carries far more than a personal site needs.
- **Next.js static export:** rejected because its runtime and conventions are heavier than a site with ten Sections
  and no backend needs.
- **One long scrolling page:** rejected because it gives the Sections no URL, title or Link preview of their own.
