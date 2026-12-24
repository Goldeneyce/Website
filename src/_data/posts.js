const fs = require("node:fs");
const path = require("node:path");
const starterPosts = require("./starterPosts.js");

const categoryImages = {
  Planning: "/assets/images/site/passenger-elevator.webp",
  Safety: "/assets/images/company/technical-team.jpg",
  Maintenance: "/assets/images/site/maintenance-technician.webp",
  Modernization: "/assets/images/site/commercial-elevator-lobby.webp",
  Products: "/assets/images/site/panoramic-elevator.webp",
  "Company News": "/assets/images/company/manufacturer-visit.jpg",
};

// If Sanity cannot be reached, the last successful response is reused instead of
// replacing the live blog with the starter posts. The folder is git-ignored.
const cacheFile = path.resolve("tmp", "sanity-posts-cache.json");

const isSanityImage = (url) =>
  typeof url === "string" && url.startsWith("https://cdn.sanity.io/images/");

const withParams = (url, params) => `${url}${url.includes("?") ? "&" : "?"}${params}`;

function readCache() {
  try {
    const cache = JSON.parse(fs.readFileSync(cacheFile, "utf8"));
    return Array.isArray(cache.posts) && cache.posts.length ? cache : null;
  } catch {
    return null;
  }
}

function writeCache(posts) {
  try {
    fs.mkdirSync(path.dirname(cacheFile), { recursive: true });
    fs.writeFileSync(cacheFile, JSON.stringify({ fetchedAt: new Date().toISOString(), posts }));
  } catch {
    // A read-only file system just means the next build cannot use the cache.
  }
}

const BRAND_SUFFIX = " | Everest World Lifts";

function prepare(posts) {
  const lead = posts.find((post) => post.featured);
  return posts.map((post) => {
    const imageUrl =
      post.imageUrl || categoryImages[post.category] || "/assets/images/site/hero-elevator.webp";
    // Search results show roughly 60 characters, so long titles drop the brand suffix.
    const seoTitle = post.seoTitle || post.title;
    return {
      ...post,
      pageTitle: seoTitle.length + BRAND_SUFFIX.length <= 64 ? seoTitle + BRAND_SUFFIX : seoTitle,
      // The first post marked "Featured Post" in the Studio. The listing shows every
      // post as an equal card, so nothing depends on this at present.
      lead: post === lead,
      // Netlify serves public URLs in lowercase and redirects mixed-case ones, so
      // pages are always published at the lowercase form of the Studio slug.
      slug: post.slug.toLowerCase(),
      // Sanity images are delivered at display size rather than as the original upload.
      imageUrl: isSanityImage(imageUrl) ? withParams(imageUrl, "w=1600&fm=webp&q=75") : imageUrl,
      ogImageUrl: isSanityImage(post.imageUrl)
        ? withParams(post.imageUrl, "w=1200&h=630&fit=crop&fm=jpg&q=80")
        : null,
      imageAlt: post.imageAlt || post.title,
      body: Array.isArray(post.body)
        ? post.body.map((block) =>
            block && block._type === "image" && isSanityImage(block.url)
              ? { ...block, url: withParams(block.url, "w=1200&fm=webp&q=75") }
              : block,
          )
        : post.body,
    };
  });
}

async function fetchPosts() {
  const projectId = process.env.SANITY_PROJECT_ID || "80wtnld7";
  const dataset = process.env.SANITY_DATASET || "production";
  const apiVersion = process.env.SANITY_API_VERSION || "2025-06-01";

  if (!projectId) {
    console.warn("SANITY_PROJECT_ID is not set. Building the blog with an empty state.");
    return [];
  }

  // Posts dated in the future are left out until their date arrives. Use the
  // Studio's Schedule publishing to release a post at a set time.
  const query = `*[_type == "post" && defined(slug.current) && publishedAt <= now()] | order(publishedAt desc) {
    "slug": slug.current,
    title,
    excerpt,
    publishedAt,
    _updatedAt,
    category,
    author,
    featured,
    seoTitle,
    seoDescription,
    "imageUrl": mainImage.asset->url,
    "imageAlt": coalesce(mainImage.alt, title),
    "imageCaption": mainImage.caption,
    body[]{
      ...,
      _type == "image" => {
        ...,
        "url": asset->url,
        "width": asset->metadata.dimensions.width,
        "height": asset->metadata.dimensions.height
      }
    }
  }`;
  const endpoint = `https://${projectId}.apicdn.sanity.io/v${apiVersion}/data/query/${dataset}?query=${encodeURIComponent(query)}`;

  try {
    const response = await fetch(endpoint);
    if (!response.ok) throw new Error(`Sanity returned ${response.status}`);
    const data = await response.json();
    const posts = data.result || [];
    // An empty dataset is a valid answer, so only a successful, non-empty response is cached.
    if (posts.length) {
      writeCache(posts);
      return prepare(posts);
    }
    console.warn("No published Sanity posts found. Building with starter blog posts.");
    return prepare(starterPosts);
  } catch (error) {
    const reason = `Unable to load Sanity posts: ${error.message}`;
    const cache = readCache();
    if (cache) {
      console.warn(
        `${reason}. Using the posts saved from the last successful fetch on ${cache.fetchedAt}.`,
      );
      return prepare(cache.posts);
    }
    if (process.env.NETLIFY === "true" && process.env.CONTEXT === "production") {
      // Replacing the live blog with starter posts would take real articles offline,
      // so a production build fails and the previous deploy stays live instead.
      throw new Error(
        `${reason}. There is no cached copy to fall back to, so the production build was stopped. Re-run it when Sanity is reachable.`,
      );
    }
    console.warn(`${reason}. Building with starter blog posts.`);
    return prepare(starterPosts);
  }
};

// Both "posts" and "allPosts" (see allPosts.js) share a single request per build.
let pendingLoad = null;

module.exports = function loadPosts() {
  if (!pendingLoad) pendingLoad = fetchPosts();
  return pendingLoad;
};
