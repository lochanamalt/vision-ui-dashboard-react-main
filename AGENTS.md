## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues for `lochanamalt/vision-ui-dashboard-react-main`, managed with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Uses the five default triage labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Project brief

Read `docs/resources/requirements.md` before working on the site. Its **Decisions** section records everything settled
so far; its **Status** checklist says which phase the work is in.

## Branches

- Start each ticket on a branch of its own, off `development`.
- Merge it into `development` through a PR. `development` merges into `main` only when it is ready to go live, since
  Netlify deploys every push to `main`.

## Commit Instructions

- All commits should be committed from `lochanamalt` githib account.
