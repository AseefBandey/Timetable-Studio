# Architecture

A short tour for contributors. The app is plain HTML, CSS and JavaScript with no runtime
dependencies. `npm run build` inlines the sources into one `index.html`.

## Load order

`src/index.html` loads the stylesheets and then the scripts **in numeric order**. The scripts are
classic (non-module) scripts that share one global scope, so later files can use functions and
variables declared in earlier ones.

| File                         | Responsibility                                                         |
| ---------------------------- | ---------------------------------------------------------------------- |
| `js/00-core.js`              | Constants (days, themes, presets), defaults `DEF`, state `st`, helpers |
| `js/01-planner.js`           | `plan()` - the scheduler. Pure logic, unit-tested                      |
| `js/02-render.js`            | Grid / rows / day / list rendering, `draw()`, `run()`, custom CSS      |
| `js/03-form.js`              | Planning form (Subjects, Schedule, Breaks, Goals), `fill()`, tabs      |
| `js/04-editing.js`           | Session dialog, click-to-add, undo, repeat on other days               |
| `js/05-data-export.js`       | CSV and `.ics` text, copy, the `dl()` download helper                  |
| `js/06-guided.js`            | Guided questions (`STEPS`) and the mode switch                         |
| `js/07-targets-templates.js` | Targets, stats header, sanitised HTML header/footer templates          |
| `js/08-breaks.js`            | Break presets (`BRK`) and automatic time placement                     |
| `js/09-copy-day.js`          | Copy a day onto other days                                             |
| `js/10-customize.js`         | Customize panel tabs: Theme, Layout, Text, Template, Export            |
| `js/11-export-engine.js`     | One layout (`exLayout`) drawn to canvas, SVG or vector PDF             |
| `js/12-skin-backup.js`       | Light/Dark/Auto, JSON backup and restore, minute refresh               |
| `js/13-screen-view.js`       | Screen view                                                            |
| `js/14-hero-init.js`         | Hero animation and start-up. Must stay last                            |

Styles: `01-base` (tokens, layout, forms), `02-timetable` (themes and the grid), `03-ui` (Apple-style
controls), `04-views` (hero, live line, day view, mobile), `05-menus-hero` (menus, Customize, hero).

## State

One object, `st`, persisted to `localStorage["tts-v1"]` by `save()`. Its defaults live in `DEF`
(`00-core.js`). Main parts:

- `subs`: `[{ n, h, p, u }]` name, hours, priority 1-3, unit `"w"` (week) or `"d"` (day)
- `com`: `[{ t, d, s, e, auto? }]` fixed commitments (`d` is a day `0-6`, `"wk"`, `"we"` or `"all"`)
- `sess`: `[{ id, d, s, e, i, n, pin, col?, note? }]` placed sessions; times are minutes from midnight,
  `d` is `0` (Monday) to `6`; `pin: true` means hand-edited and kept on re-plan
- window and rules: `from`, `to`, `wkend`, `every`, `pref`, `len`, `brk`, `cap`, `seq`, `tgt`
- look: `tt` (theme), `orient`, `fill`, `tfont`, `tsize`, `tw`, `times`, `upper`, `long`, `lines`,
  `fit`, `now`, `today`, `css`, `hhtml`, `fhtml`, `title`, `rad`, `hr`
- export: `ex` (format, scale, page, background, margin, title, legend, date, file name)
- UI: `mode`, `view`, `ctab`, `ptab`, `dsel`, `skin`, `h24`

## Data flow

```
form / guided answers --> st --save()--> localStorage
                           |
                       run(): plan(st, seed, pinnedSessions) --> st.sess
                           |
                        draw(): P = visible sessions --> grid / rows / day / list HTML
                           |
                     export: exLayout() --> ops --> canvas (PNG, JPEG) | SVG | vector PDF
```

`draw()` is cheap and is called after almost every change. Manual edits call `snap()` first so
**Undo** works.

## The scheduler

`plan(settings, seed, pins)` in `01-planner.js`:

1. Build busy intervals from commitments, then add pinned sessions.
2. Turn each subject into jobs: a number of sessions and a length from its hours (daily subjects get
   one job per active day).
3. Order the jobs: by priority, or by the user's subject order when `seq === "order"`.
4. For each job, try days in order of distance from a target day (rotated by `seed` and subject) and
   find the first free gap that respects the gap setting, the daily cap and the preferred time.
5. If **study every day** is on, move sessions from busy days onto empty ones where they fit.
6. Return `{ out, left, D }`: sessions, minutes that did not fit, and the number of active days.

## Export engine

`exLayout()` turns the current state into a list of drawing operations (rectangles, text, lines).
Because **one layout feeds every format**, the PNG, SVG and PDF match each other and the screen.
Colours and fonts are read from the live theme with `getComputedStyle` (`pal()`), so new themes and
the user's own CSS variables carry into exports automatically.

- PNG and JPEG: `toCanvas()` at the chosen scale, after the web fonts have loaded.
- SVG: `toSVG()`.
- PDF: `pdfVec()` writes a real vector PDF by hand (standard Helvetica, no dependencies).

## Security notes

- User text is escaped with `esc()` before it goes into HTML.
- The HTML template goes through `cleanHtml()`.
- Backup files go through `restore()`, which only accepts keys present in `DEF`, with type checks.

## Extending

See "Recipes" in [CONTRIBUTING.md](../CONTRIBUTING.md#recipes).
