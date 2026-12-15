import fs from "node:fs";
import path from "node:path";

const output = path.resolve("out");
const xml = fs.readFileSync(path.join(output, "sitemap.xml"), "utf8");
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]));
const origin = urls[0].origin;
const failures = [];

function exportedFile(url) {
  const pathname = decodeURIComponent(url.pathname);
  const file = path.join(output, pathname.replace(/^\//, ""));
  const candidates = [file + ".html", path.join(file, "index.html"), file];
  return candidates.find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
}

for (const url of urls) {
  const file = exportedFile(url);
  if (!file) { failures.push(`Missing sitemap page: ${url.pathname}`); continue; }
  const html = fs.readFileSync(file, "utf8");
  if ([...html.matchAll(/<h1[\s>]/g)].length !== 1) failures.push(`Expected one H1: ${url.pathname}`);
  if (!/<title>[^<]+<\/title>/.test(html)) failures.push(`Missing title: ${url.pathname}`);
  if (!/<meta\b[^>]*name="description"[^>]*content="[^"]+"/.test(html)) failures.push(`Missing description: ${url.pathname}`);
  if (/<meta\b[^>]*name="(?:robots|googlebot)"[^>]*content="[^"]*noindex/i.test(html)) failures.push(`Unexpected noindex: ${url.pathname}`);
  const canonicalTag = html.match(/<link\b[^>]*rel="canonical"[^>]*>/)?.[0];
  const canonical = canonicalTag?.match(/href="([^"]+)"/)?.[1];
  if (!canonical || new URL(canonical).href !== url.href) failures.push(`Canonical mismatch: ${url.pathname}: ${canonical}`);
  const alternateTags = [...html.matchAll(/<link\b[^>]*hrefLang="[^"]+"[^>]*>/gi)].map((match) => match[0]);
  if (alternateTags.length && !alternateTags.some((tag) => tag.includes(`href="${url.href}"`))) failures.push(`Missing self hreflang: ${url.pathname}`);
  for (const tag of [...html.matchAll(/<(?:a|link)\b[^>]*>/g)].map((match) => match[0])) {
    if (tag.startsWith("<link") && !/rel="(?:canonical|alternate)"/.test(tag)) continue;
    const href = tag.match(/href="([^"]+)"/)?.[1];
    if (!href || /^(?:mailto:|tel:|#)/.test(href)) continue;
    const linked = new URL(href.replaceAll("&amp;", "&"), url);
    if (linked.origin === origin && !exportedFile(linked)) failures.push(`Broken internal link: ${url.pathname} → ${linked.pathname}`);
  }
}

const guides = urls.filter(url => url.pathname.startsWith("/ru/player/"));
if (guides.length !== 10) failures.push(`Expected 10 player guides, found ${guides.length}`);
const hub = fs.readFileSync(exportedFile(new URL("/ru/player", origin)), "utf8");
const titles = new Set();
const descriptions = new Set();
for (const url of guides) {
  const file = exportedFile(url);
  if (!file) continue;
  const html = fs.readFileSync(file, "utf8");
  if (!hub.includes(`href="${url.pathname}"`)) failures.push(`Missing player link: ${url.pathname}`);
  if (!/<input[^>]+type="file"[^>]+accept="video\//.test(html) &&
      !/<input[^>]+accept="video\/[^>]+type="file"/.test(html)) {
    failures.push(`Missing video picker: ${url.pathname}`);
  }
  titles.add(html.match(/<title>([^<]+)<\/title>/)?.[1]);
  descriptions.add(html.match(/name="description" content="([^"]+)"/)?.[1]);
}
if (titles.size !== guides.length || descriptions.size !== guides.length) {
  failures.push("Duplicate player guide titles or descriptions");
}

for (const slug of ["favicon-generator", "image-to-ico", "webp-to-png"]) {
  const url = new URL(`/en/${slug}`, origin);
  const file = exportedFile(url);
  if (!file) continue;
  const html = fs.readFileSync(file, "utf8");
  if (!/<input[^>]+type="file"/.test(html)) failures.push(`Focused tool has no converter: ${slug}`);
  if (slug !== "webp-to-png" && !html.includes("Favicon settings")) failures.push(`Missing favicon controls: ${slug}`);
  if (slug === "favicon-generator" && !html.includes("favicon-links.html")) failures.push("Missing favicon installation instructions");
}

if (failures.length) {
  console.error([...new Set(failures)].join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Checked ${urls.length} sitemap pages: canonical URLs, titles, descriptions, single H1, indexability, language self-links and internal links. Focused tools have converter controls.`);
}
