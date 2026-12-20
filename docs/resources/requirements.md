# Personal site requirements

Rebuild Lochana Marasinghe's Personal site as a clone of the Astro Personal site at `/Users/nipun/codes/portfolio`,
with every fact taken from the CV (`public/Lochana_Academic_CV.pdf`) and the portfolio's teal accent replaced by the
purple of the current Vision UI site.

## Decisions

Settled in a grilling session on 2026-12-20. Vocabulary is defined in `GLOSSARY.md`.

### Branches, hosting and code

- **Branches:** `vision-ui-legacy` keeps the Vision UI site as it was on `main`. The new site is built on
  `development`, branched off `main`, with feature work merged into `development` through PRs. `development` merges
  into `main` when it is ready to go live. No force-push; `main` keeps its history.
- **Hosting:** stays on Netlify, which deploys every push to `main` from its Git integration. No `netlify.toml`. When
  `development` first merges into `main`, the Netlify publish directory is changed to `dist` in the Netlify UI.
  Netlify runs the normal `npm run build`, so while any Placeholder remains the build fails and Netlify keeps the last
  good deploy live.
- **Code:** a fresh copy of the portfolio's code, without its git history. The Cloudflare setup (`wrangler.jsonc`,
  the deploy workflow) is dropped; the CI checks workflow (`astro check`, Prettier, Vitest, Playwright with axe) stays
  and runs on every push.
- **Features:** every portfolio feature is kept: search, copy link, theme switch, the floating button linking to
  Contact, filters, Link previews and the Placeholder gate.
- **Docs:** GLOSSARY, these requirements, README and the still-relevant ADRs (Astro static page per Section; Web3Forms
  Contact form, now [ADR-0002](../adr/0002-web3forms-contact-form.md)) are carried over, rewritten for Lochana. The
  portfolio's project brief and branch/PR rules are merged into `AGENTS.md`.
- **Commits:** authored from the `lochanamalt` account, as `AGENTS.md` asks.

### Theme

- Light and dark themes are both kept. The accent is `#4318ff` in the light theme and `#9f7aea` in the dark theme, and
  the dark theme's background is navy (`#0f1535`), from the Vision UI palette. Every pairing must pass the existing
  WCAG AA contrast test. As in the portfolio, the dark theme is the default and the system preference is ignored
  until a visitor picks a theme with the switch (kept while building on 2026-12-20).
- New favicon set showing "LM" in the purple accent, replacing the portfolio's and Vision UI's favicons.
- A new Link preview image (`public/link-preview.png`, 1200×630): the Photo beside the name and headline, in the
  purple theme.
- **Detached look** (settled 2026-12-20, after the Vision UI site's sidenav and background; issue #7):
  - From 900px up, the side panel is a floating card. It sits 16px in from the screen's top, left and bottom edges and
    16px clear of the content, with no dividing line. It takes the content cards' opaque fill, shadow and 14px
    radius, with no translucency or blur. Below 900px the menu under the Top Navigation Bar is unchanged.
  - The card is shorter than the old full-height panel, so its spacing tightens in two steps on shorter screens
    (below 920px and below 800px high). Every item stays in view without scrolling.
  - Behind every page, in both themes and at every width, the Page glow stays still as the page scrolls:
    indigo-blue blending into purple. It is drawn in CSS from theme tokens; Vision UI's background image is not used.
  - Text sits directly on the glow, and axe cannot measure contrast over a gradient. A smoke test therefore checks
    body, muted and accent text against every glow colour at WCAG AA. If a check fails, the glow is dimmed and the
    text colours stay as they are.

### Content

- **Source material:** the CV plus facts Lochana supplies directly. The CV is offered as "Download CV"; the old
  `src/assets/documents/Lochana_Marasinghe_CV.pdf` is dropped.
- **Section order:** Profile, Experience, Publications, Presentations, Projects, Achievements, Service, Skills,
  Education, Contact. May change later.
- **Identity:** name "Lochana Marasinghe", initials "LM", headline
  "PhD Candidate | Agricultural Automation · IoT · Computer Vision". The three after the bar are the Focus areas, shown
  in the side panel as generic symbols: a sprout, connected nodes and an eye.
- **Photo:** the Vision UI site's `profile-pic.png`, now `src/assets/photo.png`, used for both crops until Lochana
  supplies another.
- **Profile summary** (approved, may change later): "I build IoT sensing and computer vision systems that help
  breeders and growers monitor crops in the field and in storage. As a PhD candidate in the Phenomics Lab at
  Washington State University, I deployed lightweight deep learning models on field camera networks for wheat breeding
  and a LiDAR system for early detection of potato rot in commercial storage."
- **Highlights:**
  - **3 years in industry**: "Building production web software as a software engineer before moving into agricultural
    research." Links to Experience. Counts July 2020 – July 2023 at CodeGen International; internships are not counted.
  - **4.00 CGPA**: "In a Ph.D. in Biological and Agricultural Engineering at Washington State University." Links to
    Education.
- **Profile actions:** Email, LinkedIn, GitHub and "My Projects".
- **Contact links:** only the CV's: email (`lochana.marasingha@wsu.edu`), LinkedIn (`lochana-marasinghe`) and GitHub
  (`lochanamalt`). The current site's GitLab, Medium, Coursera, Kaggle, HackerRank, LeetCode and freeCodeCamp links
  are dropped for now.
- **Contact form:** kept. Lochana's own Web3Forms access key is a Placeholder until supplied; the portfolio's key is
  never reused.
- **Contact intro:** "I'd be glad to hear about research collaborations, agricultural technology, or anything on this
  site. Send me a message here or reach out through the links below." To be replaced once Lochana states a goal.
- **Experience:** one timeline of the five Roles (Graduate Research Assistant, Senior Software Engineer, Software
  Engineer, and two Intern Software Engineer Roles), newest first, with the CV's bullets word for word. The research
  Role also shows its Advisor and Dissertation focus. A Role shows a tech stack only where the CV names one, so the
  research Role has none (decided while building on 2026-12-20).
- **Publications:** the CV's three papers, with Lochana's name in bold in both forms the CV uses ("Marasinghe, L." and
  "Marasinghe, L.T."). Review status exactly as the CV states it (Submitted or Published); no venue-type Tag. The
  Published paper's URL is a Placeholder. The Publications filter stays, offering the two review statuses.
- **Presentations:** a Section of its own with the CV's three Presentations, each showing its kind (Oral, Poster or
  Presenter) as a badge. No filter and no links.
- **Projects:** the four research systems (wheat IoT phenotyping, LiDAR potato storage, ChickPeaAI, Tuber Ruler app)
  as Research & Engineering, and the CV's seven projects as Personal. Project tags: AI/ML, Computer Vision, IoT,
  Embedded, Web, Cloud. Descriptions are the CV's own words; a Project shows a tech stack only where the CV names one,
  so the research systems have none. The wheat system links to `wheat-lens.azurewebsites.net`, the one public link the
  CV gives.
- **Achievements:** the CV's six, newest first.
- **Service:** a Section of its own listing the CV's twelve Service activities with title, organization and dates as
  on the CV, newest first.
- **Skills:** the CV's categories as cards, word for word, including a "Licenses" card for FAA Part 107.
- **Education:** the CV's four Qualifications, each with its grade line where the CV gives one.
- **Not shown:** the CV's Interests; the Focus areas cover that ground.
- **Search:** "CV" is not treated as short for computer vision, since on this site it means the CV.

## Status

- [x] Requirements settled
- [x] `vision-ui-legacy` and `development` branches created
- [x] Portfolio code copied and rebranded
- [x] Content filled from the CV
- [ ] Placeholders replaced
- [ ] Merged into `main` and Netlify publish directory changed to `dist`
