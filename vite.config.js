import { defineConfig } from "vite";
import { readdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { header, footer } from "./src/partials.js";

const root = import.meta.dirname;

// Every HTML page is an entry: home, /work/, each case study, /lab/ and 404.
const workDir = resolve(root, "work");
const caseStudies = existsSync(workDir)
  ? readdirSync(workDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => resolve(workDir, entry.name, "index.html"))
  : [];

const input = {
  main: resolve(root, "index.html"),
  work: resolve(root, "work/index.html"),
  lab: resolve(root, "lab/index.html"),
  notFound: resolve(root, "404.html"),
};
caseStudies.forEach((file, index) => { input[`case${index}`] = file; });

// Painted before the stylesheet arrives: the right background right away, and the page stays
// hidden until main.css reveals it (or after 2.5 s, in case the stylesheet fails to load).
const critical = `<style>
  html { background: #1C1C1E; color-scheme: dark; }
  body { margin: 0; opacity: 0; animation: kr-reveal .3s 2.5s forwards; }
  @keyframes kr-reveal { to { opacity: 1; } }
</style>`;

// Shared header and footer, so each page only writes its own content.
const partials = {
  name: "partials",
  transformIndexHtml(html) {
    return html
      .replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    ${critical}`)
      .replace("<!--header-->", header)
      .replace("<!--footer-->", footer);
  },
};

export default defineConfig({
  plugins: [partials],
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: { input },
  },
  server: { port: 5180 },
  preview: { port: 5181 },
});
