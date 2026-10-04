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
  if (!/<h1[\s>]/.test(html)) failures.push(`Missing H1: ${url.pathname}`);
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

if (failures.length) {
  console.error([...new Set(failures)].join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Checked ${urls.length} sitemap pages: canonical URLs, headings, language self-links and internal links are valid.`);
}
