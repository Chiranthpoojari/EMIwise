
import { readFileSync, existsSync } from "node:fs";
import { strict as assert } from "node:assert";
const root = new URL("../", import.meta.url);
const read = name => readFileSync(new URL(name, root), "utf8");
const html = read("index.html");
for (const id of ["amt","rate","ten","amt-range","rate-range","ten-range","recurring-amount","share","csv","pdf","theme-toggle"]) {
  assert(html.includes(`id="${id}"`), `Missing expected control: ${id}`);
}
for (const page of ["about.html","privacy.html","guide.html","styles.css","app.js","pdf.js","robots.txt","sitemap.xml","_headers"]) {
  assert(existsSync(new URL(page, root)), `Missing required file: ${page}`);
}
for (const page of ["about.html","privacy.html","guide.html"]) {
  const body = read(page);
  assert(/<title>[^<]+<\/title>/.test(body), `${page} needs a title`);
  assert(/<h1>[^<]+<\/h1>/.test(body), `${page} needs an H1`);
}
assert(html.includes('href="privacy.html"'), "Privacy policy must be linked from the home page");
assert(html.includes('href="guide.html"'), "Guide must be linked from the home page");
console.log("Static site validation passed.");
