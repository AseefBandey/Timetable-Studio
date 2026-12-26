# Contributing to Timetable Studio

Thank you for helping. This project stays small, fast and private on purpose, so a few rules keep it
that way. They are short.

## The rules that do not bend

1. **No accounts, servers or databases.** The app runs entirely in the browser.
2. **No tracking.** No analytics, ads, cookies, telemetry or fingerprinting. `npm run check` blocks
   any network host other than Google Fonts.
3. **No runtime dependencies.** No frameworks, no CDN scripts, no npm packages in the shipped page.
   Dev tooling (Prettier) is fine.
4. **Still one file at the end.** `npm run build` must keep producing a single `index.html` that works
   when double-clicked (`file://`).
5. **User data stays in the browser.** Anything new that is stored goes through `save()` and is
   restorable via the JSON backup.
6. **Accessible and mobile-first.** Everything usable by keyboard, labelled, readable in light and
   dark, and comfortable on a 390 px phone.

If your idea breaks a rule, open an issue to discuss it before writing code.

## Ways to help

- Report a bug or suggest a feature (use the issue templates).
- Pick something from [ROADMAP.md](ROADMAP.md), especially "good first issue".
- Improve docs, wording, accessibility or translations.
- Add scheduler tests, or reproduce and minimise a bug.

## Set up

```bash
git clone https://github.com/<your-username>/timetable-studio.git
cd timetable-studio
npm install
```

Open `src/index.html` in a browser. Edit files under `src/`, refresh, repeat. No dev server needed.

## Workflow

1. **Fork** the repo and create a branch: `feat/short-name`, `fix/short-name` or `docs/short-name`.
2. Make a **small, focused change**. One idea per pull request.
3. Run **`npm run verify`**. It formats, rebuilds `index.html`, runs the checks and the tests.
4. **Commit the rebuilt `index.html`** together with your source changes (CI fails if it is stale).
5. Open a pull request using the template. Link the issue it closes.

Commit messages follow a light [Conventional Commits](https://www.conventionalcommits.org) style:
`feat: ...`, `fix: ...`, `docs: ...`, `refactor: ...`, `test: ...`, `chore: ...`.

## Code style

- **Formatting is automatic:** Prettier (`npm run format`). Do not hand-format.
- **Plain JavaScript, classic scripts.** Files in `src/js/` share one global scope and load in numeric
  order (see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)). Put code in the file that matches its
  responsibility; start a new numbered file only for a genuinely new feature area.
- **Keep logic out of the DOM where you can.** The scheduler (`01-planner.js`) is pure and
  unit-tested; keep it that way.
- **Escape user text.** Anything a user typed that goes into `innerHTML` must pass through `esc()`.
  User HTML (the template feature) goes through `cleanHtml()`.
- **New setting?** Add its default to `DEF` in `00-core.js`, a control in `10-customize.js` (or the
  planning form), use it in rendering **and** in the export layout (`11-export-engine.js`) so images
  match the screen, and mention it in the README. The backup restore picks it up from `DEF`.
- **Small functions, clear names, comments for the why** (not the what).
- No `console.log` or `debugger` left behind (the check fails on them).

## Design language

Clean, calm, minimal (think Apple Settings): lots of space, grouped rows, segmented controls, one
accent colour, sentence case, system fonts for the interface. No emoji as icons, no decorative
gradients, no fake statistics. Minimal means organised, not fewer features: put options in clearly
named categories instead of removing them.

## Testing

- **Scheduler changes need a unit test** in `tests/planner.test.mjs`.
- **UI changes:** check by hand and say so in the PR:
  - desktop and a 390 px phone width, light and dark
  - Grid, List and Day views, and both orientations if you touched the grid
  - exports (PNG, PDF, SVG) if you touched rendering: do they match the screen?
  - no horizontal page scroll on mobile; keyboard-only use of what you changed
- Screenshots or a short screen recording in the PR help reviewers a lot.

## Recipes

- **Add a theme:** add a `.tt[data-tt="name"]` block in `src/styles/02-timetable.css` (set `--tbg`,
  `--tink`, `--tmut`, `--tline`, `--r`, and tweak `.b` if needed) and add `['name','Label']` to `TH`
  in `src/js/00-core.js`. Exports read colours from the live theme, so nothing else is needed.
- **Add a break preset:** add a row to `BRK` in `src/js/08-breaks.js`.
- **Add a guided-mode goal:** add an entry to `PRE` (`00-core.js`) and `GOALS` (`06-guided.js`).
- **Add an export format:** extend `exMake` in `11-export-engine.js` and the Export tab in
  `10-customize.js`.

## Pull request checklist

- [ ] `npm run verify` passes and `index.html` is rebuilt and committed
- [ ] Follows the rules above (no tracking, no runtime deps, accessible, mobile-friendly)
- [ ] Tests added or updated for scheduler changes
- [ ] Manually tested (desktop, phone width, light and dark) and noted in the PR
- [ ] README, CHANGELOG and docs updated if behaviour changed

## Review and merging

A maintainer reviews every pull request, usually within a week. Expect friendly, specific feedback.
Small PRs merge fastest. We squash-merge with a conventional commit title.

## Releases

Maintainers bump `version` in `package.json`, move the "Unreleased" notes in `CHANGELOG.md` under the
new version, tag `vX.Y.Z`, and let the Pages workflow deploy.

## Licence

By contributing you agree your work is released under the project's [MIT licence](LICENSE).
