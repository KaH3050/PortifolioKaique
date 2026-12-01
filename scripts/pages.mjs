// Generates one HTML page per project at work/<slug>/index.html.
// The page text is filled in by src/case.js (so it can switch language); this file sets the
// address, the title and the link preview for each project.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { projects } from "../src/data/projects.js";

const root = resolve(import.meta.dirname, "..");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

for (const p of projects) {
  const dir = resolve(root, "work", p.slug);
  mkdirSync(dir, { recursive: true });
  const title = `${p.name} — Kaique Ronie`;
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(p.en.summary)}" />
    <meta name="theme-color" content="#1C1C1E" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(p.en.summary)}" />
    <meta property="og:image" content="/shots/${p.slug}-desktop.webp" />
    <link rel="icon" href="/brand/favicon-32.png" type="image/png" sizes="32x32" />
    <link rel="apple-touch-icon" href="/brand/apple-touch-icon.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,200..800&display=swap" rel="stylesheet" />
    <script type="module" src="/src/case.js"></script>
  </head>
  <body data-section="work" data-slug="${p.slug}" style="--accent: ${p.accent}">
    <!--header-->
    <main id="main" data-case></main>
    <!--footer-->
  </body>
</html>
`;
  writeFileSync(resolve(dir, "index.html"), html);
}
console.log(`Generated ${projects.length} case study pages.`);
