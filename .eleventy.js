const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const site = require("./src/_data/site.js");

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// ---------------------------------------------------------------------------
// Sanity Portable Text to HTML

function textOf(block) {
  return (block.children || []).map((child) => child.text || "").join("");
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

// Renders article blocks and reports the h2 headings so the template can build a
// table of contents from the same ids used in the article.
function renderArticle(blocks = []) {
  const output = [];
  const usedIds = new Set();
  const openLists = [];
  const headings = [];
  let wordCount = 0;

  function uniqueId(text) {
    const base = slugify(text) || "section";
    let id = base;
    let suffix = 1;
    while (usedIds.has(id)) id = `${base}-${suffix++}`;
    usedIds.add(id);
    return id;
  }

  function closeList() {
    const list = openLists.pop();
    if (!list) return;
    output.push(`</${list}>`);
    // A nested list closes inside its parent item.
    if (openLists.length) output.push("</li>");
  }

  function closeLists() {
    while (openLists.length) closeList();
  }

  // Opens lists until the requested nesting level exists. A nested list sits
  // inside the previous item, so that item is reopened by dropping its closing tag.
  function openListsTo(level, list) {
    while (openLists.length < level) {
      if (openLists.length) {
        const last = output[output.length - 1];
        if (last && last.startsWith("<li>") && last.endsWith("</li>")) {
          output[output.length - 1] = last.slice(0, -"</li>".length);
        } else if (!/^<\/(ul|ol)>$/.test(last || "")) {
          // After a closing list tag the parent item is still open. Anything else has
          // no item to nest inside, for example a list that starts at a deeper level.
          output.push("<li>");
        }
      }
      output.push(`<${list}>`);
      openLists.push(list);
    }
  }

  function renderChildren(block) {
    const definitions = block.markDefs || [];
    return (block.children || [])
      .map((child) => {
        let text = escapeHtml(child.text);
        for (const mark of child.marks || []) {
          if (mark === "strong") text = `<strong>${text}</strong>`;
          else if (mark === "em") text = `<em>${text}</em>`;
          else if (mark === "code") text = `<code>${text}</code>`;
          else if (mark === "underline") text = `<u>${text}</u>`;
          else if (mark === "strike-through") text = `<s>${text}</s>`;
          else {
            const definition = definitions.find((item) => item._key === mark);
            if (definition?._type === "link" && definition.href) {
              const href = escapeHtml(definition.href);
              const target = definition.blank
                ? ' target="_blank" rel="noopener noreferrer"'
                : "";
              text = `<a href="${href}"${target}>${text}</a>`;
            }
          }
        }
        return text;
      })
      .join("");
  }

  for (const block of blocks) {
    if (block?._type === "image" && block.url) {
      closeLists();
      const caption = block.caption
        ? `<figcaption>${escapeHtml(block.caption)}</figcaption>`
        : "";
      // Declared dimensions reserve space before the image loads.
      const size =
        block.width && block.height ? ` width="${block.width}" height="${block.height}"` : "";
      output.push(
        `<figure class="article-body-image"><img src="${escapeHtml(block.url)}" alt="${escapeHtml(block.alt || "")}"${size} loading="lazy" decoding="async">${caption}</figure>`,
      );
      continue;
    }

    if (block?._type !== "block") continue;
    const text = renderChildren(block);
    if (!text) continue;
    wordCount += textOf(block).split(/\s+/).filter(Boolean).length;

    if (block.listItem) {
      const list = block.listItem === "number" ? "ol" : "ul";
      const level = Math.max(1, Number(block.level) || 1);
      while (openLists.length > level) closeList();
      // A list of the other type at this level replaces the current one. Only its
      // closing tag is written, so the parent item stays open for the replacement.
      if (openLists.length === level && openLists[level - 1] !== list) {
        output.push(`</${openLists.pop()}>`);
      }
      openListsTo(level, list);
      output.push(`<li>${text}</li>`);
      continue;
    }

    closeLists();
    if (["h2", "h3", "h4"].includes(block.style)) {
      const id = uniqueId(textOf(block));
      // The contents list is built from these ids as they are assigned.
      if (block.style === "h2") headings.push({ id, text: textOf(block) });
      output.push(`<${block.style} id="${id}">${text}</${block.style}>`);
    } else if (block.style === "blockquote") output.push(`<blockquote>${text}</blockquote>`);
    else output.push(`<p>${text}</p>`);
  }

  closeLists();

  return {
    html: output.join("\n"),
    toc: headings,
    readingTime: Math.max(1, Math.round(wordCount / 200)),
  };
}

// ---------------------------------------------------------------------------
// Structured data

function absolutize(url) {
  if (!url) return undefined;
  return /^https?:\/\//.test(url) ? url : `${site.url}${url}`;
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function to12Hour(iso) {
  const [hours, minutes] = iso.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

function describeDays(days) {
  if (days.length === 1) return days[0];
  const abbreviate = (day) => `${day.slice(0, 3)}`;
  return `${abbreviate(days[0])}\u2013${abbreviate(days[days.length - 1])}`;
}

function buildStructuredData({
  site: siteData,
  url,
  title,
  description,
  schema = {},
  pageOnly = false,
}) {
  // site.address is "street, district, city, country"; the first two parts form the street line.
  const [street, district, city] = siteData.address.split(", ");
  const graph = [
    {
      "@type": "LocalBusiness",
      "@id": `${siteData.url}/#business`,
      name: siteData.name,
      url: `${siteData.url}/`,
      logo: absolutize("/assets/images/brand/everest-logo.png"),
      image: absolutize("/assets/images/brand/everest-logo.png"),
      description: siteData.description,
      foundingDate: "2006-06",
      telephone: siteData.phoneHref,
      email: siteData.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: `${street}, ${district}`,
        addressLocality: city,
        addressCountry: "NG",
      },
      areaServed: { "@type": "Country", name: "Nigeria" },
      openingHoursSpecification: siteData.openingHours.map(({ days, opens, closes }) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: days,
        opens,
        closes,
      })),
      sameAs: siteData.social.filter((profile) => profile.sameAs).map((profile) => profile.url),
      contactPoint: [
        {
          "@type": "ContactPoint",
          telephone: siteData.phoneHref,
          contactType: "customer service",
          email: siteData.email,
          areaServed: "NG",
          availableLanguage: "en",
        },
        {
          "@type": "ContactPoint",
          telephone: siteData.emergencyPhoneHref,
          contactType: "technical support",
          areaServed: "NG",
          availableLanguage: "en",
          hoursAvailable: {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: WEEKDAYS,
            opens: "00:00",
            closes: "23:59",
          },
        },
      ],
    },
  ];

  if (title) {
    graph.push({
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: title,
      description,
      isPartOf: { "@id": `${siteData.url}/#website` },
      about: { "@id": `${siteData.url}/#business` },
    });
    graph.push({
      "@type": "WebSite",
      "@id": `${siteData.url}/#website`,
      url: `${siteData.url}/`,
      name: siteData.name,
      publisher: { "@id": `${siteData.url}/#business` },
    });
  }

  // Page-specific nodes. Pages that set a "schema" variable render these themselves
  // (see components/schema.njk), because variables set in a page are not visible to
  // its layout.
  const pageNodes = [];

  if (schema.breadcrumbs) {
    pageNodes.push({
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: schema.breadcrumbs.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: absolutize(item.url),
      })),
    });
  }

  if (schema.faq) {
    pageNodes.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: schema.faq.map((entry) => ({
        "@type": "Question",
        name: entry.q,
        acceptedAnswer: { "@type": "Answer", text: entry.a },
      })),
    });
  }

  if (schema.article) {
    pageNodes.push({
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      headline: schema.article.headline,
      description: schema.article.description,
      image: [schema.article.image].filter(Boolean).map(absolutize),
      datePublished: schema.article.publishedAt,
      dateModified: schema.article.modifiedAt || schema.article.publishedAt,
      author: { "@type": "Organization", name: schema.article.author },
      publisher: { "@id": `${siteData.url}/#business` },
      mainEntityOfPage: { "@id": `${url}#webpage` },
    });
  }

  // "<" is escaped so content can never close the script element early.
  const nodes = pageOnly ? pageNodes : graph.concat(pageNodes);
  return JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(
    /</g,
    "\\u003c",
  );
}

// The address of the style sheet, the script or a picture with a short fingerprint of the
// file's contents added: {{ "/assets/css/style.css" | versioned }}.
// These files keep the same name from one release to the next. The site's first version told
// browsers to keep everything under /assets/ for a year without asking again, so a browser
// that visited before 24 December 2026 never fetches a file it already has, whatever the
// current cache rule says. Only a changed address makes such a browser fetch the new file.
function versioned(publicPath) {
  const cleanPath = String(publicPath).split("?")[0];
  const relative = cleanPath.replace(/^\//, "");
  // Files under /assets/ are copied either from the "assets" folder or from "src/assets".
  const file = [path.join(__dirname, "src", relative), path.join(__dirname, relative)].find(
    (candidate) => fs.existsSync(candidate),
  );
  if (!file) throw new Error(`versioned: no file found for ${publicPath}`);
  const digest = crypto.createHash("sha1").update(fs.readFileSync(file)).digest("hex").slice(0, 10);
  return `${cleanPath}?v=${digest}`;
}

// ---------------------------------------------------------------------------

module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "assets/images/site": "assets/images/site" });
  eleventyConfig.addPassthroughCopy({ "assets/images/brand": "assets/images/brand" });
  eleventyConfig.addPassthroughCopy({ "assets/images/company": "assets/images/company" });
  eleventyConfig.addPassthroughCopy({ "assets/images/projects": "assets/images/projects" });
  eleventyConfig.addPassthroughCopy({ "assets/images/og": "assets/images/og" });
  eleventyConfig.addPassthroughCopy("assets/download");
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy("src/robots.txt");
  eleventyConfig.addPassthroughCopy("src/site.webmanifest");

  eleventyConfig.addFilter("readableDate", (date) =>
    new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(date)),
  );
  eleventyConfig.addFilter("portableText", (blocks) => renderArticle(blocks).html);
  eleventyConfig.addFilter("articleToc", (blocks) => renderArticle(blocks).toc);
  eleventyConfig.addFilter("readingTime", (blocks) => renderArticle(blocks).readingTime);
  eleventyConfig.addFilter("hoursLines", (openingHours) => {
    const groups = new Map();
    for (const { days, opens, closes } of openingHours) {
      const key = days.join(",");
      if (!groups.has(key)) groups.set(key, { days, times: [] });
      groups.get(key).times.push(`${to12Hour(opens)}\u2013${to12Hour(closes)}`);
    }
    return [...groups.values()].map(
      ({ days, times }) => `${describeDays(days)} ${times.join(", ")}`,
    );
  });
  eleventyConfig.addFilter("jsonld", buildStructuredData);
  eleventyConfig.addFilter("absoluteUrl", absolutize);
  eleventyConfig.addFilter("versioned", versioned);
  eleventyConfig.addFilter("whereNot", (list, property, value) =>
    (list || []).filter((item) => item[property] !== value),
  );
  eleventyConfig.addFilter("limit", (list, count) => (list || []).slice(0, count));

  // WhatsApp links: {{ "Hello..." | wa }} produces a wa.me link with the message prefilled,
  // falling back to the site's default message when none is given.
  eleventyConfig.addFilter(
    "wa",
    (message) =>
      `https://wa.me/${site.whatsappHref}?text=${encodeURIComponent(message || site.whatsappMessage)}`,
  );

  return {
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site",
    },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
};
