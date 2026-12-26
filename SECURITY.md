# Security policy

## Reporting a vulnerability

Please **do not** open a public issue for a security problem. Use GitHub's private reporting:
**Security tab, Report a vulnerability**. Include steps to reproduce and the browser you used.
We aim to acknowledge reports within 7 days.

## Scope and threat model

Timetable Studio is a static page that runs entirely in your browser. There is no server, no
account system and no stored secrets. Things worth reporting:

- **Script injection (XSS):** a way for user-provided text, a restored backup file, or the custom
  HTML template to run script. User HTML is sanitised by `cleanHtml()` (removes script, iframe,
  object, embed, link, meta, style, base and form elements, `on*` attributes and `javascript:` or
  `data:` URLs). Backup files are validated and whitelisted by `restore()`.
- **Data leaving the browser:** any request to a host other than Google Fonts.
- **Unsafe handling of downloads or exports.**

Out of scope: problems that need the attacker to already control the user's browser, and your own
custom CSS affecting your own page.

## Data

Plans are stored in the browser's `localStorage` under the key `tts-v1`. Clearing site data removes
them. Use **Export, Backup (.json)** to keep a copy.
