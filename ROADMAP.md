# Roadmap

Where Timetable Studio is going. Nothing here is a promise; priorities follow what people actually
need. Want to work on something? Comment on (or open) an issue first so we do not duplicate effort.

The [rules](CONTRIBUTING.md#the-rules-that-do-not-bend) apply to every item: no accounts, no
tracking, no runtime dependencies, still one file.

## Next

- [ ] **Drag and drop** sessions between days and times (touch and mouse), with overlap checks.
- [ ] **Choose active days** freely (for example Tue, Thu, Sat), not only weekdays or all seven.
- [ ] **Colour per subject** (set once, used everywhere), instead of per session.
- [ ] **Named timetables:** keep several (exam week, holiday) and switch between them.
- [ ] **Per-day study hours** (for example 3 h on Monday, 1 h on Friday) and different hours on weekends.
- [ ] **Import** a CSV or `.ics` file exported earlier.

## Later

- [ ] **Installable offline app (PWA):** manifest and service worker, kept optional so the single
      file keeps working on its own.
- [ ] **Translations and locale:** UI strings extracted, week starting on Sunday, right-to-left.
- [ ] **Full Unicode in PDF** by embedding a font subset (today PDFs use Helvetica, so some
      alphabets show as "?"). Embedded fonts in SVG exports too.
- [ ] **Accessibility audit:** screen-reader pass, focus order, reduced motion, high contrast theme.
- [ ] **Exam dates and countdowns** that feed the target and the header template.
- [ ] **Free-slot finder** and "move everything after this" tools.
- [ ] **Redo** (undo already exists) and a longer history.
- [ ] **Print presets** (A4 week, A5 planner page, wall chart).

## Engineering

- [ ] **End-to-end tests** (Playwright) for the main flows and the exports.
- [ ] **More unit tests:** extract pure helpers (`restore`, `cleanHtml`, target maths) so they can be
      tested without a browser.
- [ ] **ES modules** for the source, bundled back into one file, if the shared-globals approach starts
      to hurt. (Keep zero runtime dependencies.)
- [ ] **Visual regression tests** for themes and exports.
- [ ] **Type checking** with JSDoc and `// @ts-check` (no build step needed).

## Ideas worth discussing

- A gentle focus timer for the current session.
- Shareable links (needs a design that keeps data private and fits the single-file model).
- Subject-level notes and links (syllabus, past papers).
- Study-habit insights that stay on the device.

## Good first issues

Small, well-scoped, and a nice way to learn the code:

- Add more break presets in `src/js/08-breaks.js` (for example "Study group", "Homework club").
- Add a theme (see the recipe in CONTRIBUTING).
- Add a scheduler test for an edge case you can think of (`tests/planner.test.mjs`).
- Improve a hint, label or error message.
- Check the app with a screen reader and report what is confusing.

## Not planned

Accounts or sign-in, cloud sync that requires a server, analytics or telemetry, advertising, and
anything that stops the app working offline from a single file.
