# AI Handoff: Everest World Lifts Website

Last updated: 24 December 2026

This document is the operating brief for any AI agent continuing work on this project. Keep it current whenever you make meaningful changes to content, code, deployment, integrations, or unresolved work.

## Project Summary

Everest World Lifts is a Nigerian elevator, escalator, moving walkway, installation, maintenance, modernization, and consulting company. The website is a production marketing site for the company, with Netlify Forms for lead capture and a Sanity-powered blog managed through a separate Studio.

Primary public URLs:

- Website: https://www.everestworldlifts.com
- Blog: https://www.everestworldlifts.com/blog/
- Sanity Studio: https://studio.everestworldlifts.com

Company details used by the site are kept in one place, `src/_data/site.js`:

- Company name: Everest World Lifts
- Address: 8 Bello Gaya Street, Lifecamp, Abuja, Nigeria
- Support email: support@everestworldlifts.com
- General email: info@everestworldlifts.com
- Phone: +234 701 202 0201
- Secondary phone: +234 813 666 6766
- Emergency phone: +234 815 556 6609
- WhatsApp: +234 803 282 1277, with a prefilled opening message (`whatsappMessage`)
- Delivery area: Nationwide
- Business hours: Monday-Friday, excluding public holidays, 9:00 AM-1:00 PM and 2:00 PM-5:30 PM; Saturday 10:00 AM-12:30 PM. They are stored once as structured `openingHours` and shown in the footer, the contact page, the thank-you page, and the structured data.
- Google Tag Manager: `GTM-W6P4857T` (`gtmId`)

## Current Live State

**The December 2026 work described in this document is complete in the working tree but, at the time of writing, has not been committed or deployed. The live site runs the previous version until it is.**

The public website and the Studio are both deployed to Netlify.

- Public Netlify site name: `everestworldlifts`
- Public custom domain: `www.everestworldlifts.com`
- Public build command: `npm run build`
- Public publish directory: `_site`
- Studio Netlify site name: `everestblog`
- Studio custom domain: `studio.everestworldlifts.com`
- Studio base directory: `sanity`
- Studio build command: `npm run build`
- Studio publish directory: `dist`

Sanity blog setup:

- Sanity project ID: `80wtnld7`
- Dataset: `production`
- API version used by the public site: `2025-06-01`
- Studio title: `Everest World Lifts Blog`
- A Sanity webhook named `Publish Everest Website` exists and triggers the public Netlify build hook when blog content changes.
- Do not print, commit, or expose Netlify tokens, Sanity auth tokens, or build-hook URLs.

Facebook compliance:

- The data deletion instructions page (`/data-deletion/`) was removed on 24 December 2026 at the owner's request, together with its links in the footer, the Policies page, and the Privacy Policy.
- `/data-deletion/` was already answering 404 on the live site before that change.
- Not verified: whether Meta still lists that address in the app's data deletion settings. The owner should remove it there if it does.

## Tech Stack

Root website:

- Static site generator: Eleventy 3 (Nunjucks templates)
- Source directory: `src/`
- Build output: `_site/`
- Local image processing: `sharp`, through `scripts/optimize-images.mjs`
- Site validation: `scripts/validate-site.mjs`
- Blog tests: `scripts/test-blog.cjs`
- Hosting and forms: Netlify
- Analytics: Google Tag Manager, added in `src/_includes/layouts/base.njk`

Blog CMS:

- Studio directory: `sanity/`
- CMS: Sanity v4
- Schema entry: `sanity/schemaTypes/index.js`
- Blog post schema: `sanity/schemaTypes/postType.js`
- Studio desk structure: `sanity/structure.js`
- Starter post import script: `sanity/scripts/write-seed.mjs`
- Starter import output: `sanity/seed/starter-posts.ndjson`

## Key Commands

Run from the repository root unless noted.

```powershell
npm install
npm run dev
npm run build
npm run check
npm run test:blog
npm run studio:dev
npm run studio:build
```

Sanity-specific commands:

```powershell
cd sanity
npm install
npm run dev
npm run build
npm run seed
npm run cors:add
```

- `npm run build` deletes `_site/`, regenerates the derived images, then builds. Deleting first matters: a renamed or removed page would otherwise stay behind in `_site/` and be deployed.
- `npm run check` is `npm run build` followed by the validator (internal links and fragments, images with alt text, share images, the thank-you page being `noindex`, and the sitemap).
- `npm run test:blog` runs `scripts/test-blog.cjs`: 30 checks on the blog fallback chain and the article renderer. Nothing is fetched and only `tmp/test-blog/` is written. Run it after changing `src/_data/posts.js` or `.eleventy.js`.

## Repository Map

Important root files:

- `.eleventy.js`: Eleventy configuration. Passthrough copies, the article renderer (Sanity Portable Text to HTML), the structured data builder, and the filters `readableDate`, `portableText`, `articleToc`, `readingTime`, `hoursLines`, `jsonld`, `absoluteUrl`, `whereNot`, `limit`, and `wa`.
- `netlify.toml`: Public website build, environment, security headers, and cache rules.
- `package.json`: Public site scripts and dependencies.
- `README.md`: User-facing setup notes.
- `AI_HANDOFF.md`: This document. Update it as work continues.

Site data in `src/_data/`:

- `site.js`: Company information, contact numbers, opening hours, social links, navigation, `gtmId`, and `currentYear`. Change repeated values here, not in templates.
- `products.js`: Nine products. Each drives a card on `/products/` and its own page at `/products/<slug>/`.
- `services.js`: Eight services, used the same way for `/services/` and `/services/<slug>/`.
- `projects.js`: Fifteen project records, grouped by client into twelve cards for `/projects/`, plus the image credits.
- `faq.js`: Fourteen questions and answers for `/faq/` and its structured data.
- `catalogues.js`: Catalogue PDFs with file sizes read from `assets/download/` at build time.
- `posts.js`: Fetches the published posts from Sanity once per build and applies the fallbacks described below.
- `allPosts.js`: The complete post list for templates that paginate. Inside a paginated template, `posts` is only the current page's chunk.
- `starterPosts.js`: Three local starter articles, used only as a last-resort fallback.

Layout and components in `src/_includes/`:

- `layouts/base.njk`: HTML shell. Head (metadata, Open Graph and Twitter tags, favicons, Google Tag Manager, base structured data), header, footer, action bar.
- `components/header.njk`: Logo, call details, quote button, and the navigation. The navigation comes after its toggle in the page order so that Tab enters the open menu; the stylesheet places it in the middle on wide screens.
- `components/footer.njk`: Links, social links, contact details, opening hours.
- `components/hero.njk`: The banner at the top of most pages, with optional buttons.
- `components/cta.njk`: The closing call-to-action band with quote and WhatsApp buttons.
- `components/action-bar.njk`: Sticky Call / WhatsApp / Get a quote bar on screens up to 1024 px. A page sets `hideActionBar` to leave it out.
- `components/process.njk`: The four-step "From brief to long-term support" block.
- `components/partners.njk`: Manufacturer logos.
- `components/schema.njk`: Structured data for the current page (breadcrumbs, FAQ, or article).

Pages in `src/`:

- `index.njk`: Home
- `about.njk`: About Us
- `products.njk`: Products listing, with filters
- `product.njk`: One product page per entry in `products.js`
- `services.njk`: Services listing
- `service.njk`: One service page per entry in `services.js`
- `projects.njk`: Projects, grouped by client, with filters
- `blog.njk`: Blog listing, with the most recent featured post as a large card
- `blog-post.njk`: Article page, with contents list, share links, and related articles
- `careers.njk`: Careers form and page
- `contact.njk`: Contact form and page
- `faq.njk`: FAQs
- `policies.njk`: Policies hub
- `privacy.njk`: Privacy Policy
- `terms.njk`: Terms & Conditions
- `thank-you.njk`: Form submission success page (`noindex`)
- `404.njk`: Not found page (`noindex`)
- `sitemap.njk`: Sitemap
- `robots.txt`: Robots rules
- `site.webmanifest`: Icons and theme colour for installed home screens

Frontend assets in `src/assets/`:

- `css/style.css`: All styling. The header is fixed, so the first section of every page needs `margin-top: var(--header-height)` (the `.hero`, `.projects-hero`, `.article-header`, and `.simple-page` rules do this).
- `js/site.js`: Navigation menu, category filters, the `?subject=` link handling, the attachment size check, the action bar, and the analytics events.

Images:

- `assets/images/source/`: Original site photos. `npm run images` writes the WebP copies to `assets/images/site/` and a 1200x630 JPEG share image to `assets/images/og/`.
- `assets/images/og/og-default.jpg`: Default share image, generated from the logo and the hero photo.
- `assets/images/brand/`: Logo files, plus `everest-mark.png`, the favicons, and the home-screen icons, which are generated from the logo.
- `assets/images/company/`, `assets/images/projects/`: Logos and project photographs.
- `assets/download/`: Catalogue PDFs.

## Forms

The contact and careers flows use Netlify Forms. Preserve the `data-netlify` attributes and hidden `form-name` inputs when editing these pages. Submissions redirect to `/thank-you/`.

- Contact form (`name="contact"`): full name (required), phone number (optional), email address (required), subject, message (required), and an optional attachment.
- Careers form: applicant details and an optional CV upload.
- Uploads: Netlify accepts one file per field and rejects a whole submission above 8 MB. The site checks the size before sending and shows a message instead. Netlify forms are registered when the site is deployed, so the upload fields will appear in the Netlify dashboard after the next deploy.
- Netlify recommends extra care when forms accept file uploads together with personal data. Review attachments before forwarding them, and do not ask for more than is needed.

The site should not introduce a custom backend for normal form handling unless the user explicitly asks for one.

## Blog and Studio Behavior

The public site is static. Blog content is pulled from Sanity at build time, never in the visitor's browser.

Fetching (`src/_data/posts.js`):

- One request per build asks for published `post` documents with a slug and a `publishedAt` no later than now, newest first.
- Slugs are published in lowercase. A post saved with capitals in its slug is served at the lowercase address and its canonical link points there.
- Sanity images are resized through the Sanity CDN: cover images to 1600 px and body images to 1200 px wide WebP, and share images to 1200x630 JPEG.

Fallbacks, in order:

1. If Sanity cannot be reached, the build reuses the response saved at `tmp/sanity-posts-cache.json` from the last successful build and prints a warning.
2. If there is no saved copy and the build is a Netlify production build, the build stops with an error. This prevents starter articles from replacing the real blog on the live site.
3. If there is no saved copy and the build is local or a deploy preview, the build continues with the starter articles and prints a warning.
4. An empty dataset is treated as a valid answer: the starter articles are used and no cache is written.

Article rendering (`.eleventy.js`):

- Headings get ids, and the table of contents is built from the same ids. `blog-post.njk` shows the contents list when an article has four or more second-level headings.
- Lists nest to any depth, and a change between bullets and numbers at one level keeps that level.
- The reading time is an estimate at 200 words per minute.

Templates:

- `blog-post.njk`, `product.njk`, and `service.njk` are paginated templates. They set `addAllPagesToCollections: true`; without it Eleventy only adds the first page of a paginated template to collections, and every article but the newest disappears from the sitemap.

Studio (`sanity/schemaTypes/postType.js`):

- The slug must be lowercase letters, numbers, and hyphens, so the address shown in the Studio matches the published one.
- Title, excerpt (80 to 240 characters), category, author, publish date, and at least one body block are required. Alternative text is required on images.
- A post dated in the future is not published by the website until that date.
- The most recent post marked as featured is shown as the large card on the blog page.
- Search engines use the SEO title and description when set, and fall back to the title and excerpt.

Content still to add in the Studio:

- None of the three published posts has a cover image, so the blog cards and the article pages show the default image and shares use the default share image.
- None has an SEO description.
- One slug was typed with a capital letter. It works, because the site lowercases it, but it should be corrected in the Studio.

The Studio at `studio.everestworldlifts.com` is for writing, updating, publishing, deleting, and organizing blog posts. Access is controlled by Sanity authentication and project permissions.

## Analytics

Google Tag Manager container `GTM-W6P4857T` is added on every page from `site.gtmId` in `src/_data/site.js`; clearing that value removes it.

The site pushes three custom events to `window.dataLayer` from `src/assets/js/site.js`:

- `contact_click`, with `contact_method` (`phone`, `whatsapp`, or `email`), `link_text`, and `phone_number` for phone links
- `file_download`, with `file_name` and `link_text`, for links to PDF files
- `form_submit`, with `form_name` and `form_subject`

What was checked on 24 December 2026, and what was not:

- Checked: the container is published. Its script loads, reports a page view, and requests `www.googletagmanager.com` and `www.google-analytics.com`. It adds nothing to the page.
- Not checked: the tags, triggers, and conversions inside the container. For the events above to reach Google Analytics, the container needs a GA4 event tag fired by each custom event. A quote request is best counted as a conversion on the `/thank-you/` page view.
- The Privacy Policy describes Google Tag Manager and Google Analytics. Any other vendor tag added to the container (for example Meta Pixel) must be added to the policy as well.

## Search and Sharing

- Every page sets its own title and description. Titles end with the brand except when that would make them longer than about 64 characters.
- Every page declares a JPEG share image of 1200x630 pixels, `twitter:card`, and a canonical address.
- Structured data is a JSON-LD graph on every page: the business (address, opening hours, contact points, area served) and the website, plus breadcrumbs on product and service pages, the questions and answers on the FAQ page, and the article on blog posts.
- `thank-you` and `404` are `noindex` and are left out of the sitemap. The sitemap carries a last-modified date for posts.
- Netlify redirects mixed-case addresses to lowercase ones. Internal links already use lowercase.

## Assets and Images

Use local assets wherever possible. Avoid relying on remote image or CDN URLs in generated pages, other than Sanity's image CDN for blog images. The validation script flags `images.unsplash.com` and `cdnjs.cloudflare.com` references.

When replacing or adding imagery:

- Put the original in `assets/images/source/` with a descriptive filename, then run `npm run images`.
- The brand files (`everest-mark.png`, the favicons, the home-screen icons, and `og-default.jpg`) are generated from `everest-logo.png` and the hero photo, so replace those originals rather than the generated files.
- Add meaningful alt text in templates or data files.
- To replace the favicons with the company's own artwork, replace the generated files in `assets/images/brand/` and remove the matching step from `scripts/optimize-images.mjs`.

## Deployment Notes

Public site deployment:

- Netlify reads `netlify.toml`.
- Required public build env is already represented in `netlify.toml`:
  - `SANITY_PROJECT_ID=80wtnld7`
  - `SANITY_DATASET=production`
  - `SANITY_API_VERSION=2025-06-01`
- Cache rules: style sheets and scripts must revalidate on every load, because they are published under fixed file names; images and catalogue downloads may be cached for a day. A previous one-year immutable rule for these paths was removed, since visitors would keep a replaced file for a year.
- Production deploy command previously used successfully:

```powershell
npx --yes netlify-cli deploy --prod --dir _site --site 48b6b675-fffd-43c2-bdd2-bb00abfb14ec --no-build --message "..."
```

Studio deployment:

- Netlify reads `sanity/netlify.toml`.
- Required Studio env is already represented there:
  - `SANITY_STUDIO_PROJECT_ID=80wtnld7`
  - `SANITY_STUDIO_DATASET=production`
- The Studio's own scripts are published under `dist/static/` with a content hash in each file name, so `sanity/netlify.toml` lets them be cached for a year.
- Production deploy command previously used successfully:

```powershell
npx --yes netlify-cli deploy --prod --dir sanity/dist --site 45cd1ab8-4387-427a-91f6-34ccfb4dc202 --no-build --message "..."
```

Only deploy when the user asks for live changes or the task clearly requires it. Never expose private deploy tokens or hook URLs in chat, commits, or documents.

## Quality Bar

Before handing work back, normally run:

```powershell
npm run check
npm run test:blog
```

If the Studio changed, also run:

```powershell
npm run studio:build
```

For CSS or layout work, check the result in a browser if one is available. If it is not, rely on build validation and targeted HTTP checks, and say that visual browser checks were unavailable.

How the December 2026 layout work was checked, for anyone repeating it:

- Every built page was loaded in headless Chrome at 320, 390, 620, 621, 768, 1024, 1100, and 1366 px and measured for sideways scrolling, text that is clipped or overlapping, content hidden under the fixed header, header parts colliding or running off-screen, controls under 40 px, broken images, unlabelled form fields, and script errors. The scripts for this were temporary and are not in the repository.
- Pages were then viewed as screenshots at phone, tablet, and desktop widths.
- Measuring alone is not enough. The fixed header, the collapsed menu, closed FAQ answers, and links hidden from assistive technology all looked like faults to a script and were not, while a menu button pushed off-screen on 360 px phones did not show up as one and was only caught by measuring the header against the screen width.

## Current Known Gaps and Pending Business Inputs

For the owner:

- Review the wording on the new product pages, service pages, and FAQ answers. They are general descriptions with no capacities, speeds, or prices, and they need a business check before or soon after publishing.
- Review the Privacy Policy. It was updated for analytics and the removed data deletion page, and its effective date is now 24 December 2026. Legal wording should get a qualified review.
- Set up the Google Analytics tags for the custom events described under Analytics.
- Add a cover image and an SEO description to each post in the Studio.
- The Facebook link in the footer is still a share link, not the company page. The address of the real page is needed to link it. Until then it is deliberately not listed as an official profile in the structured data.
- The FUJI logo and the Mitsubishi logo are low-resolution files and look soft, particularly on high-density screens. Vector or high-resolution originals are needed.
- The Mitsubishi catalogue is a 54 MB PDF. Compressing it would make it much quicker to download.
- Project photographs are best-effort location imagery. The credits name the sources but not always the author and licence, which the Wikimedia and news sources normally require. Replace them with company-owned photographs when available, or complete the credits.
- The office map could not be checked while loading inside an automated browser. A text fallback and a directions link are shown alongside it.
- Consider limiting the `Publish Everest Website` webhook to published documents, so that saving a draft does not rebuild the site.
- The blog has no pagination yet. With three posts it does not need it.

Still awaiting from earlier:

- Verified completed-project case studies and client testimonials.
- Keep product/service claims conservative unless backed by the company profile or user-provided documents.
- If legal wording becomes high-stakes, recommend review by a qualified professional rather than treating the website copy as legal advice.

## Working Rules for Future AI Agents

- Read this document first, then inspect the relevant files before editing.
- Preserve user changes. Do not reset, checkout, or overwrite unrelated work.
- Use focused edits that match the existing Eleventy/Nunjucks/CSS patterns.
- Use `src/_data/site.js` for reusable company/contact/navigation data instead of hard-coding repeated values.
- Keep public pages accessible, mobile-friendly, and fast.
- Avoid adding new dependencies unless they clearly reduce complexity or are explicitly requested.
- Keep secrets out of files and responses.
- If a task changes the project state, update this handoff before finishing.

Patterns that are easy to get wrong here:

- A variable set in a page template with `{% set %}` is not visible to its layout. Values the head needs go in `eleventyComputed` (and need `| safe` there, or they are escaped twice). Page-level structured data is rendered by including `components/schema.njk` in the page.
- Inside a paginated template, use `allPosts` rather than `posts` when the whole list is needed.
- The header is fixed and 92 px high (84 px below 620 px). A new first section needs `margin-top: var(--header-height)`.
- On phones the header shows a call button in place of the phone number, because the number does not fit beside the logo. Check any new header content at 320 px.

## Handoff Update Checklist

When work continues, update this file with:

- The current date in `Last updated`.
- Any new or changed URLs.
- Any new pages, templates, data files, scripts, dependencies, or environment variables.
- Deployment changes, webhook changes, or CMS/schema changes.
- Verification commands run and anything that could not be verified.
- Newly discovered blockers or user decisions still needed.

Recent important milestones:

- Blog and Sanity Studio were added and deployed.
- `studio.everestworldlifts.com` is functional.
- Sanity-to-Netlify automatic publishing was connected.
- A Facebook-compliance data deletion instructions page was added and deployed.
- 24 December 2026: layout, search, sharing, and call-to-action review carried out. The site-wide serif font fault was fixed; the header and footer were rebuilt for phones, including a sticky contact bar; WhatsApp links with a prefilled message were added; a product page and a service page were added for each product and service; the FAQ moved to data with new answers; Google Tag Manager was added; share images, favicons, and structured data were added; the blog fallback was made safe for production builds; the Studio gained validation rules; cache rules were corrected; the data deletion page was removed; the project years now follow the current year. These changes were complete and verified locally, and had not been committed or deployed at the time of writing.
