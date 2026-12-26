// Project checks used by `npm run check` and CI:
//  1. every JS file parses
//  2. src/index.html only references files that exist
//  3. no leftover debugger / console.log in src
//  4. the committed ./index.html is up to date with src/
//  5. privacy guard: the built page may only contact Google Fonts (no trackers, no APIs)
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";
import { build } from "./build.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const problems = [];
const fail = (m) => problems.push(m);

for (const f of readdirSync(join(root, "src/js")).filter((n) => n.endsWith(".js"))) {
  const code = readFileSync(join(root, "src/js", f), "utf8");
  try {
    new vm.Script(code, { filename: f });
  } catch (e) {
    fail(`${f}: syntax error: ${e.message}`);
  }
  if (/\bdebugger\b|console\.log\(/.test(code)) fail(`${f}: remove debugger / console.log`);
}

const entry = readFileSync(join(root, "src/index.html"), "utf8");
for (const m of entry.matchAll(/(?:href|src)="(?!https?:|#|data:)([^"]+\.(?:css|js))"/g)) {
  if (!existsSync(join(root, "src", m[1]))) fail(`src/index.html references missing file ${m[1]}`);
}

const built = build();
const committed = existsSync(join(root, "index.html"))
  ? readFileSync(join(root, "index.html"), "utf8")
  : "";
if (built !== committed)
  fail("index.html is out of date. Run `npm run build` and commit the result.");

const allowed = new Set(["fonts.googleapis.com", "fonts.gstatic.com", "www.w3.org"]);
// The creator profile is a user-clicked link, not an automatic network request.
const profileLink = '<a href="https://github.com/AseefBandey">AseefBandey</a>';
const withoutProfileLink = built.replace(profileLink, "");
for (const m of withoutProfileLink.matchAll(/https?:\/\/([a-z0-9.-]+)/gi)) {
  if (!allowed.has(m[1].toLowerCase())) fail(`privacy guard: unexpected network host ${m[1]}`);
}

if (problems.length) {
  console.error(problems.map((p) => "x " + p).join("\n"));
  process.exit(1);
}
console.log("All checks passed.");
