// Exercises the blog data fallbacks and the article renderer with controlled
// input. Nothing is fetched, and only tmp/test-blog is written.
// Usage: npm run test:blog
const fs = require("node:fs");
const path = require("node:path");
const { createRequire } = require("node:module");

const projectRoot = path.resolve(__dirname, "..");
const scratch = path.join(projectRoot, "tmp", "test-blog");
const requireFromProject = createRequire(path.join(projectRoot, "package.json"));
const postsPath = path.join(projectRoot, "src", "_data", "posts.js");

let failed = 0;
const check = (label, condition, detail = "") => {
  console.log((condition ? "PASS  " : "FAIL  ") + label + (detail ? "  -> " + detail : ""));
  if (!condition) failed++;
};
const warnings = [];
const originalWarn = console.warn;
console.warn = (message) => warnings.push(String(message));

async function loadPosts(stub) {
  delete require.cache[require.resolve(postsPath)];
  globalThis.fetch = stub;
  return requireFromProject(postsPath);
}

const sanityPosts = [
  { slug: "Post-One-In-Nigeria", title: "One", excerpt: "Excerpt one", publishedAt: "2026-01-01T09:00:00.000Z", _updatedAt: "2026-03-01T09:00:00.000Z", featured: true, category: "Planning",
    imageUrl: "https://cdn.sanity.io/images/abc/prod/cover-1200x800.jpg",
    body: [{ _type: "image", url: "https://cdn.sanity.io/images/abc/prod/photo-4000x3000.jpg", alt: "A photo", width: 4000, height: 3000 }] },
  { slug: "post-two", title: "Two", excerpt: "Excerpt two", publishedAt: "2026-02-01T09:00:00.000Z", body: [] },
];
const respond = (result) => async () => ({ ok: true, json: async () => ({ result }) });
const failNetwork = async () => { throw new TypeError("fetch failed"); };
const sentQueries = [];

(async () => {
  fs.rmSync(scratch, { recursive: true, force: true });
  fs.mkdirSync(path.join(scratch, "tmp"), { recursive: true });
  process.chdir(scratch);
  const cacheFile = path.join(scratch, "tmp", "sanity-posts-cache.json");
  const env = { ...process.env };
  delete process.env.NETLIFY;
  delete process.env.CONTEXT;

  // 1. Sanity reachable.
  let load = await loadPosts(async (url) => { sentQueries.push(url); return respond(sanityPosts)(); });
  let posts = await load();
  check("success: posts come from Sanity", posts.length === 2);
  check("success: slug is lowercased", posts[0].slug === "post-one-in-nigeria", posts[0].slug);
  check("success: cover image is resized to web size", posts[0].imageUrl.endsWith("?w=1600&fm=webp&q=75"), posts[0].imageUrl.slice(-28));
  check("success: share image is a 1200x630 JPEG", posts[0].ogImageUrl.endsWith("?w=1200&h=630&fit=crop&fm=jpg&q=80"));
  check("success: body image is resized", posts[0].body[0].url.endsWith("?w=1200&fm=webp&q=75"));
  check("success: local fallback image is left untouched", !posts[1].ogImageUrl, String(posts[1].ogImageUrl));
  check("success: the most recent featured post is marked as lead", posts[0].lead === true && posts[1].lead !== true);
  check("success: brand suffix is added to short titles", posts[0].pageTitle === "One | Everest World Lifts", posts[0].pageTitle);
  check("success: cache file is written for use if Sanity fails", fs.existsSync(cacheFile));
  check("success: future-dated posts are excluded in the query", decodeURIComponent(sentQueries[0]).includes("publishedAt <= now()"));

  // 2. Sanity unreachable, cache available.
  warnings.length = 0;
  load = await loadPosts(failNetwork);
  posts = await load();
  check("failure with cache: the saved posts are reused", posts.length === 2 && posts[0].title === "One");
  check("failure with cache: a warning explains where the posts came from", warnings.some((w) => /last successful fetch/.test(w)), warnings.join(" | ").slice(0, 90));

  // 3. Sanity unreachable, no cache, local build.
  fs.unlinkSync(cacheFile);
  warnings.length = 0;
  load = await loadPosts(failNetwork);
  posts = await load();
  check("failure without cache (local): starter posts are used", posts.length === 3 && posts[0].slug.startsWith("choosing"), posts.map((p) => p.slug.slice(0, 24)).join(", "));
  check("failure without cache (local): a warning is printed", warnings.some((w) => /Unable to load Sanity posts/.test(w)));

  // 4. Sanity unreachable, no cache, Netlify production build.
  process.env.NETLIFY = "true";
  process.env.CONTEXT = "production";
  load = await loadPosts(failNetwork);
  let thrown = null;
  try { await load(); } catch (error) { thrown = error; }
  check("failure without cache (production build): the build stops instead of publishing starter posts", Boolean(thrown) && /production build was stopped/.test(thrown.message), thrown ? thrown.message.slice(0, 110) : "no error thrown");

  // 5. Server error rather than a network failure.
  process.env.CONTEXT = "deploy-preview";
  load = await loadPosts(async () => ({ ok: false, status: 500 }));
  posts = await load();
  check("server error without cache (non-production): starter posts are used", posts.length === 3);

  // 6. Empty dataset is a valid answer, not an error.
  warnings.length = 0;
  load = await loadPosts(respond([]));
  posts = await load();
  check("empty dataset: starter posts are used without writing a cache", posts.length === 3 && !fs.existsSync(cacheFile));

  for (const key of ["NETLIFY", "CONTEXT"]) {
    if (key in env) process.env[key] = env[key]; else delete process.env[key];
  }
  globalThis.fetch = undefined;

  // 7. Renderer and filters, through the Eleventy config.
  const filters = {};
  const config = {
    addFilter: (name, fn) => { filters[name] = fn; },
    addNunjucksGlobal: () => {},
    addPassthroughCopy: () => {},
  };
  requireFromProject(path.join(projectRoot, ".eleventy.js"))(config);
  const text = (value, marks = []) => ({ _type: "span", _key: Math.random().toString(36).slice(2), text: value, marks });
  const block = (children, extra = {}) => ({ _type: "block", _key: Math.random().toString(36).slice(2), markDefs: [], children, ...extra });
  const body = [
    block([text("Intro with "), text("underline", ["underline"]), text(" and "), text("struck", ["strike-through"]), text(" and "), text("both", ["strong", "em"]), text(".")]),
    block([text("Duplicate heading")], { style: "h2" }),
    block([text("First"), text(" linked", ["link"])], { markDefs: [{ _key: "link", _type: "link", href: "/contact/", blank: false }] }),
    block([text("Top item")], { listItem: "bullet", level: 1 }),
    block([text("Nested item")], { listItem: "bullet", level: 2 }),
    block([text("Deeper item")], { listItem: "number", level: 3 }),
    block([text("Back to top")], { listItem: "bullet", level: 1 }),
    block([text("Step")], { listItem: "bullet", level: 2 }),
    block([text("Switched")], { listItem: "number", level: 2 }),
    block([text("Last")], { listItem: "bullet", level: 1 }),
    block([text("A paragraph between lists.")]),
    block([text("Orphan")], { listItem: "bullet", level: 2 }),
    block([text("Second heading")], { style: "h2" }),
    block([text("Duplicate heading")], { style: "h2" }),
    block([text("<script>alert('x')</script> & quotes \" '")]),
  ];
  const html = filters.portableText(body);
  const toc = filters.articleToc(body);
  check("renderer: underline and strikethrough marks are kept", html.includes("<u>underline</u>") && html.includes("<s>struck</s>"));
  check("renderer: nested marks nest correctly", /<(strong|em)><(em|strong)>both<\/\2><\/\1>/.test(html), (html.match(/<(strong|em)>.*?<\/\1>./) || ["(missing)"])[0]);
  check("renderer: list items are not left empty", !/<li>\s*<\/li>/.test(html) && !/<\/li>\s*<li>(?=<ul>|<ol>)/.test(html), "no empty items, no list nested in an item of its own");
  const compact = html.replace(/\n/g, "");
  check("renderer: no item is placed directly inside another item", !/<\/(ul|ol)><li>/.test(compact) && !/<li>(?=<li>)/.test(compact));
  check("renderer: lists nest three levels deep and keep their level when the type changes", compact.includes("<ul><li>Top item<ul><li>Nested item<ol><li>Deeper item</li></ol></li></ul></li><li>Back to top<ul><li>Step</li></ul><ol><li>Switched</li></ol></li><li>Last</li></ul>"), (compact.match(/<ul>[\s\S]*<\/ul>/) || ["(no list)"])[0]);
  check("renderer: a list that starts indented is wrapped once", compact.includes("<p>A paragraph between lists.</p><ul><li><ul><li>Orphan</li></ul></li></ul>"));
  check("renderer: script text in an article is escaped", html.includes("&lt;script&gt;alert(&#039;x&#039;)&lt;/script&gt; &amp; quotes &quot; &#039;") && !/<script>/.test(html));
  check("renderer: heading ids are unique", new Set([...html.matchAll(/<h2 id="([^"]+)"/g)].map((m) => m[1])).size === 3, [...html.matchAll(/<h2 id="([^"]+)"/g)].map((m) => m[1]).join(", "));
  check("renderer: the contents list uses the same ids as the headings", toc.length === 3 && toc.every((h) => html.includes(`<h2 id="${h.id}">`)), toc.map((h) => h.id).join(", "));
  check("renderer: list items are balanced", (html.match(/<li>/g) || []).length === (html.match(/<\/li>/g) || []).length);
  // Expectations come from the site data, so a changed number or opening hours do not fail these.
  const site = requireFromProject("./src/_data/site.js");
  const lines = filters.hoursLines(site.openingHours);
  const dayGroups = new Set(site.openingHours.map((entry) => entry.days.join(",")));
  check("hours: one line per group of days, in 12-hour form", lines.length === dayGroups.size && lines.every((line) => /^[\w\u2013]+( \d{1,2}:\d{2} [AP]M\u2013\d{1,2}:\d{2} [AP]M)(, \d{1,2}:\d{2} [AP]M\u2013\d{1,2}:\d{2} [AP]M)*$/.test(line)), JSON.stringify(lines));
  check("whatsapp: the default link carries the number and the prefilled message", filters.wa("") === `https://wa.me/${site.whatsappHref}?text=${encodeURIComponent(site.whatsappMessage)}`, filters.wa("").slice(0, 60));
  check("whatsapp: a custom message is encoded", decodeURIComponent(filters.wa("Quote for 2 lifts & maintenance").split("text=")[1]) === "Quote for 2 lifts & maintenance");

  console.warn = originalWarn;
  process.chdir(projectRoot);
  fs.rmSync(scratch, { recursive: true, force: true });
  console.log("\n" + (failed ? failed + " test(s) FAILED" : "all tests passed"));
  process.exitCode = failed ? 1 : 0;
})().catch((error) => { console.error("TEST SCRIPT ERROR", error); process.exitCode = 1; });
