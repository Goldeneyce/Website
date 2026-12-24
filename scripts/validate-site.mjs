import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { gtmId } = require("../src/_data/site.js");

const outputDirectory = path.resolve("_site");
const errors = [];

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(target)));
    else files.push(target);
  }

  return files;
}

const pages = (await walk(outputDirectory)).filter((item) => item.endsWith(".html"));
const pageCache = new Map();

async function readPage(file) {
  if (!pageCache.has(file)) pageCache.set(file, readFile(file, "utf8"));
  return pageCache.get(file);
}

for (const file of pages) {
  const html = await readPage(file);
  const relativeFile = path.relative(outputDirectory, file);

  if (!html.includes("<html lang=")) errors.push(`${relativeFile}: missing lang`);
  if (!html.includes('name="description"')) {
    errors.push(`${relativeFile}: missing meta description`);
  }
  if (/images\.unsplash\.com|cdnjs\.cloudflare\.com/.test(html)) {
    errors.push(`${relativeFile}: contains an external asset dependency`);
  }
  if (/href="#"/.test(html)) errors.push(`${relativeFile}: contains an empty link`);
  // Text escaped twice is shown to visitors with the escape written out, and a
  // share address escaped twice loads without its size parameters.
  if (/&amp;(amp|lt|gt|quot|apos|nbsp|#\d+|#x[0-9a-f]+);/i.test(html)) {
    errors.push(`${relativeFile}: contains text that was escaped twice`);
  }

  if (/<img\b(?![^>]*\balt=)[^>]*>/i.test(html)) {
    errors.push(`${relativeFile}: contains an image without alt text`);
  }

  // Thank-you pages only make sense right after a form submission.
  if (relativeFile.startsWith("thank-you") && !/name="robots" content="noindex"/.test(html)) {
    errors.push(`${relativeFile}: must carry a noindex robots meta tag`);
  }

  if (relativeFile !== "404.html") {
    // Social share image must be a format every platform accepts.
    const shareImage = html.match(/<meta property="og:image" content="([^"]+)"/);
    if (!shareImage) errors.push(`${relativeFile}: missing social share image`);
    else if (!/^https?:\/\//.test(shareImage[1])) {
      errors.push(`${relativeFile}: social share image must be an absolute URL`);
    } else if (/\.(webp|svg)(\?|$)/i.test(shareImage[1])) {
      errors.push(`${relativeFile}: social share image must be JPEG or PNG`);
    }
    if (!html.includes('name="twitter:card"')) {
      errors.push(`${relativeFile}: missing twitter:card`);
    }
    if (gtmId && !html.includes(gtmId)) errors.push(`${relativeFile}: missing analytics tag`);
  }

  const references = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(
    (match) => match[1],
  );

  // The style sheet and the script keep their file names, and the site's first version told
  // browsers to keep them for a year. Their addresses must therefore change with their
  // contents, which the "versioned" filter in .eleventy.js arranges.
  for (const reference of references) {
    if (/^\/assets\/(css|js)\//.test(reference) && !/\?v=[0-9a-f]{10}$/.test(reference)) {
      errors.push(
        `${relativeFile}: ${reference} has no fingerprint; address it with the "versioned" filter`,
      );
    }
  }

  for (const reference of references) {
    if (
      !reference ||
      reference.startsWith("#") ||
      reference.startsWith("http") ||
      reference.startsWith("mailto:") ||
      reference.startsWith("tel:")
    ) {
      continue;
    }

    // Separate the section anchor first, then drop the query string, so that
    // "/contact/?subject=quote#form" is checked as /contact/ plus the "form" anchor.
    const hashIndex = reference.indexOf("#");
    const hash = hashIndex === -1 ? undefined : reference.slice(hashIndex + 1);
    const cleanReference = (hashIndex === -1 ? reference : reference.slice(0, hashIndex))
      .split("?")[0];
    let target;

    if (cleanReference.startsWith("/")) {
      target = path.join(outputDirectory, cleanReference);
    } else {
      target = path.resolve(path.dirname(file), cleanReference);
    }

    if (path.extname(target) === "") target = path.join(target, "index.html");

    try {
      await access(target);
    } catch {
      errors.push(`${relativeFile}: broken local reference ${reference}`);
      continue;
    }

    // A link to a section only works if the target page still has that id.
    if (hash && target.endsWith(".html") && target !== file) {
      const targetHtml = await readPage(target);
      if (!targetHtml.includes(`id="${hash}"`)) {
        errors.push(`${relativeFile}: ${reference} points to a missing section`);
      }
    }
  }
}

const sitemap = await readFile(path.join(outputDirectory, "sitemap.xml"), "utf8");
if (sitemap.includes("/thank-you/")) errors.push("sitemap.xml: lists the thank-you page");
if (!sitemap.includes("<urlset")) errors.push("sitemap.xml: is not a valid urlset");

if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Site validation passed for ${pages.length} pages.`);
}
