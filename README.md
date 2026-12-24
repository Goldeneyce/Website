# Everest World Lifts Website

Production-ready static marketing site built with Eleventy and deployed on Netlify.

## Local Development

```powershell
npm install
npm run dev
```

The production build is written to `_site/`.

Company details, contact numbers, opening hours, and navigation are kept in `src/_data/site.js`. Products, services, FAQs, and projects are data files in the same folder, so most content changes need no template edits.

### Keep the site's look

The site is deliberately shown in the browser's standard serif lettering, the header shows the complete company logo with the name "EverestWorldLifts", and the header holds nothing besides the logo and the menu. This is the look the owner has approved. When changing the site, change behaviour and content rather than appearance, and compare against the first published version if in doubt. The lettering comes from `body` being listed in the `font: inherit` rule at the top of `src/assets/css/style.css`; leave it there. Links are not underlined anywhere: a link inside running text is shown in red and bold instead. A button keeps its own lettering colour wherever it is placed, which is why the button rules in the stylesheet are written as `.btn.btn-primary` and so on. Keep that form: written as a plain `.btn-primary`, the link colour of the article or the footer reaches the button and its label disappears. The browser-tab and home-screen icons carry the same complete company logo; they are generated from `everest-logo.png` at every build. Their addresses carry a version (`?v=2`) because browsers cache tab icons: if you ever replace an icon image, raise that version in `src/_includes/layouts/base.njk` and `src/site.webmanifest`.

## Netlify

Connect this repository to Netlify. The included `netlify.toml` configures:

- Build command: `npm run build`
- Publish directory: `_site`
- Netlify Forms detection for the contact and careers forms
- Security headers and asset cache rules

The style sheet, the script and the Fuji logo are linked with a fingerprint of the file's contents in the address (the `versioned` filter in `.eleventy.js`), and `npm run check` rejects a page that links the style sheet or the script without one. Keep that when editing templates. The site's first version told browsers to keep everything under `/assets/` for a year, so a browser that visited before 24 December 2026 fetches such a file only under a new address. For the same reason, give a catalogue or a picture that you replace a new file name, unless it is linked through the filter.

After the first deploy, submit the contact form once and confirm the `contact` form appears under **Forms** in Netlify. Both forms accept one optional file upload (drawings on the contact form, a CV on the careers form). Netlify rejects a whole submission above 8 MB, so the site checks the file size before sending.

## Analytics

Google Tag Manager container `GTM-W6P4857T` is added on every page. The site pushes three custom events to the data layer that the container can use for triggers: `contact_click` (phone, WhatsApp, and email links), `file_download` (catalogue links), and `form_submit`. For these to appear in Google Analytics, add a GA4 event tag for each in the container. The container ID is set in `src/_data/site.js`. No environment variable is needed for analytics in Netlify: the container ID is public, and Google Analytics is configured inside the container. The Privacy Policy also names Microsoft Clarity, a session-recording tool to be added through the same container. If you decide not to use it, remove that paragraph from the policy.

## Sanity Blog and Editorial Studio

The site fetches published Sanity posts during each Netlify build. Add these environment variables in Netlify:

```text
SANITY_PROJECT_ID=80wtnld7
SANITY_DATASET=production
SANITY_API_VERSION=2025-06-01
```

If Sanity cannot be reached during a build, the build reuses the posts saved from the previous successful build. If there is no saved copy, a production build stops rather than publish fallback content; a local or preview build continues with three starter articles from `src/_data/starterPosts.js`. Once the `production` dataset contains published posts, Sanity is the source of truth.

The `sanity/` directory contains the editorial Studio used to write, publish, update, and delete blog posts. The Studio includes cover images, categories, rich article content, SEO fields, and separate published/draft views. The three posts have cover images and SEO descriptions. A post's cover is also the image used when the page is shared, so add one to every new post; without it the default share image is used.

```powershell
npm run studio:dev
```

### Import the Starter Articles

After logging into Sanity, safely import the three starter posts. The `--missing` import mode will not overwrite posts that already exist:

```powershell
cd sanity
npx sanity login
npm run seed
```

### Deploy `studio.everestworldlifts.com`

Create a second Netlify site from this repository dedicated to the Studio:

- Base directory: `sanity`
- Build command: `npm run build`
- Publish directory: `sanity/dist` when configured from the repository root, or `dist` when the base directory is applied before publishing
- Environment variables:
  - `SANITY_STUDIO_PROJECT_ID=80wtnld7`
  - `SANITY_STUDIO_DATASET=production`
- Custom domain: `studio.everestworldlifts.com`

The Studio's [Netlify configuration](sanity/netlify.toml) includes the required single-page application redirect.

After the domain is connected, authorize it in Sanity:

```powershell
cd sanity
npm run cors:add
```

Sanity requires users to sign in and have appropriate project permissions before they can manage content. Do not add authentication tokens to Studio environment variables.

### Automatic Website Publishing

Create a Netlify build hook for the public website, then add that URL as a Sanity webhook triggered when a `post` document is created, updated, published, unpublished, or deleted. This rebuilds the static website whenever editorial content changes. Restricting the webhook to published documents avoids a rebuild on every draft save.

## Search Engines

The sitemap is built from the pages by `src/sitemap.njk` and published at `/sitemap.xml`; `robots.txt` points search engines to it. After the first deploy of the current version, add `https://www.everestworldlifts.com/sitemap.xml` in Google Search Console, with the `www` in both the property and the sitemap address.

## Content That Still Needs Business Confirmation

- Verified completed-project case studies and client testimonials
- The wording of the product pages, service pages, and FAQ answers in `src/_data/products.js`, `services.js`, and `faq.js`, which are general descriptions with no capacities, speeds, or prices
- The Privacy Policy, which should receive a qualified review
- The address of the company's Facebook page, so the footer can link to it instead of a share link
- The wording of the two articles completed in December 2026 ("Preventive Elevator Maintenance: A Guide for Facility Managers" and "When Should an Existing Elevator Be Modernized?"), which are general guidance and need a business read-through

## Quality Checks

```powershell
npm run check
npm run test:blog
```

`npm run check` optimizes local site images, builds the site, and validates local links and common metadata issues. `npm run test:blog` checks the blog fallback behaviour and the article rendering without contacting Sanity.
