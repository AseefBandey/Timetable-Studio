// Builds the single-file site: inlines src/styles/*.css and src/js/*.js into src/index.html
// and writes the result to ./index.html (the file you deploy or double-click).
// Zero dependencies. Run with: npm run build
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = (p) => join(root, "src", p);

export function build() {
  let html = readFileSync(src("index.html"), "utf8");
  html = html.replace(
    /^[ \t]*<link rel="stylesheet" href="(?!https?:)([^"]+)"\s*\/?>[ \t]*\n?/gm,
    (_, file) => `<style>\n${readFileSync(src(file), "utf8").trim()}\n</style>\n`,
  );
  html = html.replace(
    /^[ \t]*<script src="(?!https?:)([^"]+)"><\/script>[ \t]*\n?/gm,
    (_, file) => `<script>\n${readFileSync(src(file), "utf8").trim()}\n</script>\n`,
  );
  return html;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = build();
  writeFileSync(join(root, "index.html"), out);
  console.log(`Built index.html (${(out.length / 1024).toFixed(1)} KB)`);
}
