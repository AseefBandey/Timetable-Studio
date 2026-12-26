# Timetable Studio

A free, private study timetable maker. Add your subjects and hours, and it plans your week around
classes, meals and routines. One HTML file. No account, no server, no tracking.

> **Live demo:** after you enable GitHub Pages (see [Deploy](#deploy)) it will be at
> `https://<your-username>.github.io/timetable-studio/`.

## What it does

- **Two ways to build:** answer a few plain questions and get a timetable, or build it yourself
  (auto-fill from your subjects, or start with a blank grid and click to add sessions).
- **A scheduler that respects your life:** sessions go around classes, meals and routines with no
  overlaps, spread across days, honouring priority, best time of day, session length, gaps and a
  daily limit. Optional **study every day**, hours **per week or per day**, and a **target** with
  planned-vs-target stats.
- **Subject sequence:** reorder subjects with arrows; each day follows your order.
- **Breaks and routines:** pick a preset by name (lunch, gym, commute, ...) and the time is placed
  automatically around your other commitments.
- **Edit anything:** move, rename, recolour, add notes, repeat on other days, copy a whole day, undo.
- **Make it yours:** nine themes, days across or down, session styles, fonts and sizes, and your own
  CSS plus header and footer HTML.
- **Export that looks right:** PNG and JPEG up to 6x, vector PDF, vector SVG, calendar (`.ics`),
  CSV, and a JSON backup.
- **Everywhere:** Grid, List and Day views, phone-friendly sheets, Light, Dark and Auto.

Everything is stored in your browser (`localStorage`). Nothing is uploaded.

## Use it

Open `index.html` in a browser. That is the whole app.

## Develop

You need [Node.js](https://nodejs.org) 20 or newer (only for the build, tests and formatting; the
app itself has **no runtime dependencies**).

```bash
git clone https://github.com/<your-username>/timetable-studio.git
cd timetable-studio
npm install
```

Open `src/index.html` in your browser and edit files in `src/`. Refresh to see changes. When you are
done:

```bash
npm run verify   # format check, build, project checks, unit tests
```

`npm run build` regenerates the single-file `index.html` from `src/`. Commit the rebuilt file.

### Scripts

| Command          | What it does                                                                 |
| ---------------- | ---------------------------------------------------------------------------- |
| `npm run build`  | Inlines `src/styles/*.css` and `src/js/*.js` into the root `index.html`      |
| `npm run check`  | Syntax, missing files, leftover `console.log`, stale build, privacy guard    |
| `npm test`       | Unit tests for the scheduler (Node's built-in test runner, no extra install) |
| `npm run format` | Format everything with Prettier                                              |
| `npm run verify` | All of the above, in the order CI runs them                                  |

### Project layout

```
index.html            built single file (generated, committed so it can be deployed or opened directly)
src/index.html        development entry point (loads the files below)
src/styles/           CSS, split by concern
src/js/               JavaScript, split by feature, loaded in numeric order
scripts/              build.mjs and check.mjs (zero dependencies)
tests/                scheduler unit tests
docs/ARCHITECTURE.md  how it fits together and how to extend it
.github/              CI, GitHub Pages deploy, issue and PR templates
```

## Deploy

Any static host works (GitHub Pages, Netlify, Cloudflare Pages, a USB stick).

**GitHub Pages:** in your repository go to **Settings, Pages, Source: GitHub Actions**. The included
workflow (`.github/workflows/pages.yml`) publishes `index.html` on every push to `main`.

## Contributing

Contributions are welcome, including small ones. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first
(it has the project rules), and see the [roadmap](ROADMAP.md) for ideas and good first issues.
Everyone taking part agrees to the [Code of Conduct](CODE_OF_CONDUCT.md).

## Privacy

No accounts, no analytics, no cookies, no tracking. The only network request is for fonts from Google
Fonts; delete the `<link>` to `fonts.googleapis.com` in `src/index.html` for a fully offline copy (the
page falls back to system fonts). `npm run check` fails if any other host appears in the built file.

## Licence

[MIT](LICENSE).
