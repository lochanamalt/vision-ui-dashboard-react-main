# Personal site

Lochana Marasinghe's Personal site, served at [lochana-marasinghe.com](https://lochana-marasinghe.com). It is a static
Astro build hosted on Netlify, which deploys every push to `main`.

The vocabulary used here (Section, CV, Placeholder and so on) is defined in [`GLOSSARY.md`](GLOSSARY.md). Settled
decisions are in [`docs/resources/requirements.md`](docs/resources/requirements.md) and [`docs/adr/`](docs/adr/).

## Running locally

You need the Node version in [`.nvmrc`](.nvmrc) (`nvm use` picks it up).

```sh
npm ci
npm run dev        # dev server at http://localhost:4321
```

To look at a production build instead:

```sh
npm run build      # fails while any Placeholder remains (see below)
npm run preview
```

`npm run build:allow-placeholders` builds anyway, showing each Placeholder on the page as a marked stand-in. Only the
smoke test uses it; Netlify never does.

## Updating content

Every fact on the site lives in the content module, one file per kind of content in [`src/data/`](src/data/):

| File              | Content                                                     |
| ----------------- | ----------------------------------------------------------- |
| `profile.ts`      | Name, headline, summary, Photo, Highlights                  |
| `role.ts`         | Roles on the Experience timeline                            |
| `publication.ts`  | Publications                                                |
| `presentation.ts` | Presentations                                               |
| `project.ts`      | Projects, their tags and links                              |
| `achievement.ts`  | Achievements                                                |
| `service.ts`      | Service activities                                          |
| `skill.ts`        | Skills, under the CV's categories                           |
| `education.ts`    | Qualifications                                              |
| `contact.ts`      | Contact links, the Contact intro and the Contact form's key |
| `technology.ts`   | Technologies a tech stack can name (each needs a logo)      |

Edit the file, then run the checks. Everything shown must come from the Source material. When a fact is missing, use
`placeholder('what is missing')` from `src/lib/util/placeholder.ts` rather than inventing one: the page marks it, and a
production build fails and lists every Placeholder until it is replaced. Every file in `src/data/` is scanned, so a new
one needs no extra wiring.

## Replacing the CV

Overwrite [`public/Lochana_Academic_CV.pdf`](public/Lochana_Academic_CV.pdf), keeping the file name: the Download CV
button links to it through `cvPath` in `src/data/profile.ts`. The CV is the source of truth, so update the content
module to match anything that changed in it.

## Running the checks

CI runs all of these on every push.

```sh
npm run check          # astro check (types and templates)
npm run format:check   # Prettier; `npm run format` fixes it
npm test               # Vitest
npm run test:e2e       # Playwright smoke test against a production build with Placeholders allowed
```

The smoke test needs Chromium once: `npx playwright install chromium`.

## Deploying

Netlify builds and deploys every push to `main` through its Git integration; there is no `netlify.toml`, so the build
settings live in the Netlify UI. Work happens on `development` (feature branches merge into it through PRs), and
`development` merges into `main` when it is ready to go live.

Netlify runs `npm run build`, which fails while any Placeholder remains. A failed build leaves the last good deploy
live, so the site never ships a Placeholder.

### Netlify settings

The previous site was a Create React App build, published from `build/`. Before the first merge of this site into
`main`, open **Site configuration → Build & deploy → Build settings** in Netlify and set:

- **Build command:** `npm run build`
- **Publish directory:** `dist`

Netlify reads the Node version from [`.nvmrc`](.nvmrc).
