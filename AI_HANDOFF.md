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

**The live site runs `main` as pushed on 24 December 2026 (latest commit `6c66857`, which includes `2af411e`).** It shows the original logo, header and serif lettering again (see Look and Feel). The earlier push that day (`5d043c9` and `25b834a`) had put live the sans-serif lettering and the bare-triangles logo that the owner rejected. Netlify publishes from `main`: each push of `main` so far has been followed by the new version on the live site within minutes. The last one was checked by comparing the live logo, icons and stylesheet with the committed files, which match (the stylesheet differs only in line endings). That comparison cannot show what a returning visitor's browser holds. The owner's phone was still using the style sheet and script saved from the site's first version (see Deployment Notes). The fix, addresses that carry a fingerprint of each file, is committed together with this note and merged into `main`; at the time of writing it is not pushed or deployed. Until it is deployed, every visitor whose browser saved the site before 24 December 2026 sees the first version's styling on the live site, which breaks the phone menu and the phone contact bar for them.

Blog content is different: the site reads Sanity at build time, so changes made in the Studio reach the live site as soon as its webhook rebuilds them, whatever code is deployed. The cover images, search descriptions and the two completed articles described below went live that way.

## Look and Feel: Keep the Owner's Original Design

The owner prefers the site as it looked before the December 2026 review. Follow these points, and do not restyle anything beyond what is asked:

- **Lettering.** The whole site is shown in the browser's standard serif lettering. This comes from `body` being listed in the `font: inherit` reset rule near the top of `style.css`, which overrides the `font-family`, `font-size`, and `line-height` set on `body` just above it. This is deliberate. Do not remove `body` from that rule: a version with sans-serif lettering was put live and the owner rejected it the same day.
- **Logo.** The header shows the complete company logo, `assets/images/brand/everest-logo.png`, in a 54 px box beside the single-word serif name "EverestWorldLifts" and the slogan. A bare-triangles mark (`everest-mark.png`) was made during the review; it is no longer generated and must not be brought back.
- **Header.** The header holds the logo and the navigation only, with no phone number and no quote button. The navigation includes "Home" and collapses behind the menu button at 900 px and below. The opened menu, the sticky bar at the foot of the screen (up to 1024 px), the footer, and the closing call-to-action band carry the contact actions instead.
- **Manufacturer logos.** The red Fuji logo stays. The owner has also chosen to leave the Mitsubishi logo as it is.
- The browser-tab and home-screen icons carry the complete company logo, scaled to fit a square, as the first version of the site showed it. The structured data names the same logo. The icon links carry a version in their address (`?v=2`), because browsers keep tab icons cached by address; raise it in `base.njk` and `site.webmanifest` whenever an icon image is replaced.
- The blog page is a row of equal cards, picture above text, as on the first version of the site. No post gets a large card and no label sits on a card. Blog cover images are plain photographs with no logo or lettering on them. Two earlier designs for the covers (a lock-up, then a white band with the header's logo group) did not look right in the cards.
- Check layouts at about 880 px as well as on desktop and phones: the owner looks at the site in a window of about that width, where two-column layouts are at their tightest.
- **Links.** No link carries an underline anywhere, in the footer or elsewhere (the owner's choice, 24 December 2026). A link inside running text is marked out in red and bold instead, as the article links always were. When adding a link inside a paragraph or a list, give it the link colour and weight (see `.article-body a`, `.form-note a`, `.project-credits a`), or it will look like plain text. Links in lists of links and in the footer's contact block need nothing, since the context shows they are links.
- **Buttons keep their own colours.** On 24 December 2026 the owner pointed out a button that looked empty: "Request a quote" at the foot of every article had red lettering on its red background, and the WhatsApp button in the footer had pale lettering on green. The cause was the rules for the ordinary links of a section (`.article-body a`, `.site-footer a`) ranking above the button rules and recolouring any button placed there. For that reason the button variants are written as `.btn.btn-primary`, `.btn.btn-whatsapp`, and so on, and the article rule is `.article-body a:where(:not(.btn))`. Keep both. A rule that colours the links of a section must never be made stronger than these, and a new section rule should leave buttons out in the same way. After any change to link or button rules, measure the lettering of every button on every page against its background (see Quality Bar): a button whose lettering matches its background looks blank, and the link check does not look for it.

Check appearance changes against the first version (commit `55edba4`) when in doubt.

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
- `npm run check` is `npm run build` followed by the validator (internal links and fragments, images with alt text, share images, the thank-you page being `noindex`, text that was escaped twice, and the sitemap).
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
- `components/header.njk`: The logo and the navigation, as in the first version of the site. Up to 900 px the menu is collapsed behind a button, and the opened menu holds the contact links and a quote button.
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
- `blog.njk`: Blog listing. Equal cards, picture above text.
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
- `assets/images/brand/`: Logo files, plus the favicons and the home-screen icons, which are generated from the logo.
- `assets/images/blog/`: Masters of the blog cover images. The site itself loads the copies stored in Sanity.
- `assets/images/company/`, `assets/images/projects/`: Logos and project photographs.

Manufacturer logos in `assets/images/brand/`, shown by `components/partners.njk`:

- `japan-fuji-logo.png` (1471x536, transparent, 24 KB) is the red "FUJI Japan Elevators" logo that the site has always shown, rebuilt on 24 December 2026 from its 376x134 original. It is not a sharp copy of a better original: the outline was recovered from the original's anti-aliasing, so it is crisper than before but cannot contain more detail than the original had. The previous file is in git history. To do the same on another logo: enlarge 8 times with a Lanczos kernel, read each pixel's ink coverage from how far its colour lies between white and the ink colour, discard faint values as speckle, push middle values towards full or none to sharpen the edges, fill with the one ink colour, then reduce to the final size. The script used was temporary and is not in the repository.
- The manufacturer's own current logo is a different, blue design ("FUJI JAPAN", "ELEVATOR & ESCALATOR"), the one used in the company's 2025 Fuji catalogue. The owner has decided to keep the red logo on the website (24 December 2026). A blue copy was prepared for that decision and then removed; it is in the git history of commit `25b834a` as `assets/images/brand/fuji-japan-logo.png`.
- The red logo is saved as a reduced-colour PNG (a palette with transparency). A full-colour copy is four times the size and looks the same, so keep the reduced form when re-exporting.
- `mitsubishi-logo.jpg` (225x225) is a low-resolution file and looks soft beside the others. The owner has chosen to leave it as it is.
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
- A post's cover image doubles as its share image. Without one, both fall back to the default share image in `assets/images/og/`.
- Replacing the cover in the Studio (Replace, then Publish) changes the card picture, the picture at the top of the article, and the share image. The website shows the whole uploaded picture: a crop or focal point set with the Studio's image tool is not applied, because the site uses the address of the original file and never reads the stored crop. The site crops to fit instead, always from the centre: the blog card shows a 240 px high band, the top of the article is trimmed at 620 px, and the share image is 1200x630. A cover should therefore be uploaded already cropped, as a wide picture with its subject in the middle. To make the Studio crop count, the query in `src/_data/posts.js` would have to pass `mainImage.crop` and `mainImage.hotspot` through, and the three image addresses would have to be built from them.
- A picture can be placed anywhere in an article with the Image item of the editor's insert menu. It needs alternative text and takes an optional caption. The site shows it as a full-width picture with the caption centred underneath (checked on 24 December 2026 by rendering an image block through the site's converter; no live article uses one yet).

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
- When a value in `eleventyComputed` falls back to another value, bracket the choice before `| safe` (`{{ (a or b) | safe }}`). Written as `{{ a or b | safe }}`, the filter applies to the fallback only, and the chosen value is escaped twice.

Studio (`sanity/schemaTypes/postType.js`):

- The slug must be lowercase letters, numbers, and hyphens, so the address shown in the Studio matches the published one.
- Title, excerpt (80 to 240 characters), category, author, publish date, and at least one body block are required. Alternative text is required on images.
- A post dated in the future is not published by the website until that date.
- The "Featured Post" switch has no visible effect at present: the listing shows every post as an equal card. The data file still records the first featured post as `lead`, in case a featured layout is wanted later.
- Search engines use the SEO title and description when set, and fall back to the title and excerpt.

Writing to the dataset from a script (done once, on 24 December 2026, to add the covers and descriptions):

- The CLI in `sanity/node_modules/.bin/sanity` is logged in. `sanity documents query` and `sanity documents get` are enough for reading.
- `sanity exec SCRIPT --with-user-token` only starts Node on the script. The script has to do its own work at the top level, be an `.mjs` file inside `sanity/` so that `sanity/cli` resolves, and call `getCliClient({ apiVersion: "2025-06-01" })`.
- An image is first uploaded with `client.assets.upload("image", buffer, { filename })`, then linked on the document. The link must be `{ "_type": "reference", "_ref": assetId }`. Writing `ref` instead of `_ref` is accepted by the dataset and leaves the image unused, with `mainImage.asset->url` empty.
- The public read endpoint (`https://80wtnld7.apicdn.sanity.io/v2025-06-01/data/query/production?query=...`) is cached and lags a little behind writes. Extra query parameters make it return nothing.
- In GROQ, ordering and other pipe operations go outside the brackets: `*[_type == "post"] | order(publishedAt asc)`. Inside them, the query returns an empty result without an error.
- Requests from this computer to Sanity fail now and then with a name-lookup error (`ENOTFOUND`). When that happens nothing has been written; retry, or wrap each request in a retry as the temporary scripts did.
- The public dataset can also be read without logging in. Do not put private content in it.

Cover images:

- Each of the three posts has a 1600x840 cover: a plain site photograph, cropped to 1600x840 with `sharp` from the photos in `assets/images/source/` (`passenger-elevator.png`, `maintenance-technician.png`, `commercial-elevator-lobby.png`). The masters are kept in `assets/images/blog/`, named after the post. The blog cards crop the sides and the foot of the picture, so keep nothing important near the edges.
- The search description of each post was written from its content and kept under 160 characters.

Content still to add in the Studio:

- One slug was typed with a capital letter. It works, because the site lowercases it, but it should be corrected in the Studio.
- The two short posts ("Preventive Elevator Maintenance: A Guide for Facility Managers" and "When Should an Existing Elevator Be Modernized?") were outlines until 24 December 2026: the paragraph written for each of their five sections had been saved in the block's `_key` field instead of the span's `text`, so the pages showed empty paragraphs. They are now complete articles of about 1,700 to 1,950 words, built around those sentences and headings, with a question-and-answer section. They contain nothing about the company beyond what the service pages and the FAQ already say. The owner has not yet reviewed the wording.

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
- The Privacy Policy describes Google Tag Manager, Google Analytics, and Microsoft Clarity. Any other vendor tag added to the container (for example Meta Pixel) must be added to the policy as well.
- The container ID is a public identifier that appears in the page source of every page. It is not a secret and does not belong in an environment variable; no environment variable is needed for analytics in Netlify. Google Analytics itself is configured inside the container, with the measurement ID from the Google Analytics admin, not in Netlify.
- Microsoft Clarity was not installed in the container at the time of writing. The owner asked whether to add it through Tag Manager or separately. Through Tag Manager is the better route here: no code change or deploy, and it can be paused from one place. Microsoft's own install is Clarity, Settings, Setup, Google Tag Manager, Finish setup, then choose the account and the container. Clarity hides typed fields and drop-downs in every masking mode; its default masking mode is Balanced.
- The Privacy Policy names Microsoft Clarity since 24 December 2026 (sections 2 and 4), ahead of its installation. If the owner decides not to use it, remove that paragraph; if it is added, nothing further is needed in the policy.

## Search and Sharing

- Every page sets its own title and description. Titles end with the brand except when that would make them longer than about 64 characters.
- Every page declares a JPEG share image of 1200x630 pixels, `twitter:card`, and a canonical address.
- Structured data is a JSON-LD graph on every page: the business (with the complete company logo as its logo, the address, opening hours, contact points, area served) and the website, plus breadcrumbs on product and service pages, the questions and answers on the FAQ page, and the article on blog posts.
- `thank-you` and `404` are `noindex` and are left out of the sitemap. The sitemap carries a last-modified date for posts.
- The sitemap is `src/sitemap.njk`, published at `https://www.everestworldlifts.com/sitemap.xml` and declared in `robots.txt`. The version built from the December 2026 code lists 32 lowercase addresses, one for every page that may be indexed.
- Google Search Console: after deploying, add `https://www.everestworldlifts.com/sitemap.xml` under **Sitemaps**. The property must be the `www` address (URL-prefix property with `https://www.everestworldlifts.com`, or a Domain property). A property registered on the bare domain is a different site to Google, and `https://everestworldlifts.com/sitemap.xml` redirects to the `www` address.
- Netlify redirects mixed-case addresses to lowercase ones. Internal links already use lowercase.

## Assets and Images

Use local assets wherever possible. Avoid relying on remote image or CDN URLs in generated pages, other than Sanity's image CDN for blog images. The validation script flags `images.unsplash.com` and `cdnjs.cloudflare.com` references.

When replacing or adding imagery:

- Put the original in `assets/images/source/` with a descriptive filename, then run `npm run images`.
- The favicons, the home-screen icons, and `og-default.jpg` are generated from `everest-logo.png` and the hero photo at every build, so replace those originals rather than the generated files. Changing the generated files alone does not last: Netlify's build regenerates them.
- To change how the icons are made, edit step 2 of `scripts/optimize-images.mjs`. Do not flatten the tab icons: on a transparent canvas that turns the background black.
- Add meaningful alt text in templates or data files.

## Deployment Notes

Public site deployment:

- Netlify reads `netlify.toml`.
- Required public build env is already represented in `netlify.toml`:
  - `SANITY_PROJECT_ID=80wtnld7`
  - `SANITY_DATASET=production`
  - `SANITY_API_VERSION=2025-06-01`
- Cache rules: images and catalogue downloads may be cached for a day. The site's first version told browsers to keep everything under `/assets/` for a year without asking again (`public, max-age=31536000, immutable`). That rule was replaced on 24 December 2026 by revalidation for style sheets and scripts, but a browser that had already saved a file under the old rule never asks again: it keeps the first version's copy for a year, whatever the current rule says.
- Fingerprinted addresses: for that reason the style sheet, the script and the Fuji logo are linked with a fingerprint of the file's contents in the address, added by the `versioned` filter in `.eleventy.js` (`{{ "/assets/css/style.css" | versioned }}` gives `/assets/css/style.css?v=` followed by ten hex digits). A changed file gets a new address, which every browser has to fetch. The validator rejects a page that links the style sheet or the script without one. The tab and home-screen icons are versioned by hand instead (`?v=2`, see Look and Feel).
- Any other file that existed in the first version and is later replaced under the same name (a catalogue, a site photograph) would stay old for a year on those browsers. Give it a new file name, or link it through the filter. No catalogue has changed since the first version.
- How this was found: on 25 December 2026 the owner's phone showed the open menu without an X and with unstyled contact lines, while the live page was correct in a phone-sized browser. The phone was using the first version's style sheet and script. Loading the live page with those two old files reproduced the owner's picture exactly.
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
- After the header was restored on 24 December 2026, every page was loaded at 320, 360, 390, 620, 768, 900, 901, 1024, 1100, and 1366 px and checked for sideways scrolling and for content running past the edge of the screen. None was found.
- After the blank button was fixed on 24 December 2026, every button and button-like link on every page was loaded in headless Chrome at 390, 880, and 1366 px and the contrast of its lettering against its own background was calculated (99 page loads, 1,077 buttons). Only the home hero's "Explore products" button was reported, wrongly: it has white lettering over the dark hero photograph, which a contrast calculation cannot see. A picture confirmed that it reads well. The same measurement cannot see letter weight either, so the letter weight of every button was read from the browser as well. The scripts were temporary and are not in the repository.
- A check in a fresh browser cannot show what a returning visitor's browser holds. The live check after the push on 24 December 2026 found the live files equal to the committed ones, yet the owner's phone showed the first version's styling, because it had saved the style sheet for a year (see Deployment Notes). After a deploy, also ask whether an address could still be served from an old saved copy. That is safe only if the address changes with the file's contents (the `versioned` filter) or the file was first published after 24 December 2026. Check the phone menu as well: open it and confirm that the button becomes an X.

## Current Known Gaps and Pending Business Inputs

For the owner:

- Review the wording on the new product pages, service pages, and FAQ answers. They are general descriptions with no capacities, speeds, or prices, and they need a business check before or soon after publishing.
- Review the Privacy Policy. It was updated for analytics and the removed data deletion page, and its effective date is now 24 December 2026. Legal wording should get a qualified review.
- Set up the Google Analytics tags for the custom events described under Analytics.
- Read the two articles completed on 24 December 2026 and say whether any wording should change.
- The Privacy Policy already names Microsoft Clarity, which is not installed yet. Add it through Tag Manager, or say so and have that paragraph removed.
- Submit the sitemap in Google Search Console if that has not been done (the address is under Search and Sharing).
- The Facebook link in the footer is still a share link, not the company page. The address of the real page is needed to link it. Until then it is deliberately not listed as an official profile in the structured data.
- The Mitsubishi catalogue is a 54 MB PDF. Compressing it would make it much quicker to download.
- Project photographs are best-effort location imagery. The credits name the sources but not always the author and licence, which the Wikimedia and news sources normally require. Replace them with company-owned photographs when available, or complete the credits.
- The office map could not be checked while loading inside an automated browser. A text fallback and a directions link are shown alongside it.
- Consider limiting the `Publish Everest Website` webhook to published documents, so that saving a draft does not rebuild the site.
- Not verified: that the webhook rebuilds the live site by itself after a publish in the Studio. The covers and descriptions were live after the push of `main`, which a push also brings about, so that proves nothing about the webhook. Check the live site a few minutes after the next change published in the Studio. A read-only check through Sanity's management addresses on 24 December 2026 answered 404, so the webhook's state and delivery history were not seen.
- Not deployed at the time of writing: the fingerprinted addresses for the style sheet, the script and the Fuji logo (see Deployment Notes). They are committed together with this note and merged into `main`, but not pushed. Until they are deployed, every visitor whose browser saved the site before 24 December 2026 sees the first version's styling on every page. After they are deployed, the owner's phone should show the menu button turning into an X with nothing to clear.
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
- Keep the look the owner approved (see Look and Feel). Change behaviour and content when asked; do not restyle.
- Link the style sheet, the script and any picture that may be replaced through the `versioned` filter (`{{ "/assets/css/style.css" | versioned }}`), never by a fixed address. `npm run check` rejects a style sheet or script reference without the fingerprint. The reason is under Deployment Notes.
- Avoid adding new dependencies unless they clearly reduce complexity or are explicitly requested.
- Keep secrets out of files and responses.
- If a task changes the project state, update this handoff before finishing.

Patterns that are easy to get wrong here:

- A variable set in a page template with `{% set %}` is not visible to its layout. Values the head needs go in `eleventyComputed` (and need `| safe` there, or they are escaped twice). Page-level structured data is rendered by including `components/schema.njk` in the page.
- Bracket a fallback before `| safe` in `eleventyComputed`: `{{ (a or b) | safe }}`. The validator rejects pages that were escaped twice, but only a build against real Sanity content showed this fault, because the starter articles have no value to fall back from.
- Inside a paginated template, use `allPosts` rather than `posts` when the whole list is needed.
- The header is fixed and 92 px high (84 px below 620 px). A new first section needs `margin-top: var(--header-height)`.
- Do not add anything to the header bar without the owner's agreement (see Look and Feel). If anything is added, check it at 320 px, where there is room for the logo and the menu button and little else.
- `npm run dev` needs restarting in two cases: after `.eleventy.js` is edited, which it does not reload, and after blog content is changed in Sanity. A preview that has been running for a while can lose its connection to Sanity and then quietly keeps serving the posts saved in `tmp/sanity-posts-cache.json` (its output shows "Unable to load Sanity posts"). Stopping the background task can leave the preview processes running; end them by process number before starting a new one, or the new one takes another port.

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
- 24 December 2026: layout, search, sharing, and call-to-action review carried out. The site-wide lettering was switched to sans-serif and the header and footer were rebuilt for phones, including a sticky contact bar (the lettering and the header were later put back as they were, see the next entry); WhatsApp links with a prefilled message were added; a product page and a service page were added for each product and service; the FAQ moved to data with new answers; Google Tag Manager was added; share images, favicons, and structured data were added; the blog fallback was made safe for production builds; the Studio gained validation rules; cache rules were corrected; the data deletion page was removed; the project years now follow the current year. These changes were complete and verified locally, and were committed later that day as `5d043c9`.
- 24 December 2026, later: cover images and search descriptions were added to the three posts in Sanity (so those are live already); a share-image fault on posts and product pages was fixed and the validator now catches it; the red Fuji logo was rebuilt and its declared size corrected; the manufacturer's current blue Fuji logo was prepared as an unused file; the sitemap template was tidied. The review itself is commit `5d043c9`; these later changes followed in a second commit (`25b834a`), and both were pushed later that day.
- 24 December 2026, evening: the owner, seeing the new version live, rejected its sans-serif lettering and its bare-triangles logo and asked for the original logo back. The original logo, the header contents (logo and navigation only, with "Home" restored) and the serif lettering were put back in the working tree; the header now measures the same as the first version at every screen width. The two outline articles were written and published. The three cover images were remade with the site's own logo group. The owner chose to keep the red Fuji logo and the Mitsubishi logo, so the unused blue Fuji file was removed. At the owner's request, Microsoft Clarity was named in the Privacy Policy, the underline was removed from every link on the site, and the browser-tab and home-screen icons were put back to the complete company logo. The owner then found the blog page poor at a window width of about 880 px: the featured card's label had stretched into a bar and the covers looked wrong in the cards. The blog page went back to equal cards, the covers became plain photographs, and the icon links gained a version in their address so that browsers fetch the new tab icon. Every page was then checked at 880, 1366, and 390 px for labels, links, or buttons stretched out of shape, and none was found. The owner then noticed that "Request a quote" at the foot of an article was a blank red button. The lettering of that button and of the footer's WhatsApp button was restored (see "Buttons keep their own colours" under Look and Feel), and the lettering of every button on every page was measured afterwards and found readable. The work in this entry is commit `2af411e` (handoff update `6c66857`); both were merged into `main` and pushed later that day, and the live site was checked afterwards: the logo, icons and stylesheet match the committed files, the blog page shows three equal cards, and the Privacy Policy names Microsoft Clarity. The owner then asked whether covers can be changed in the Studio and whether pictures can sit inside an article. Both are possible; a crop made in the Studio is not followed by the website (see Blog and Studio Behavior).
- 25 December 2026: the owner reported that the phone menu on the live site showed no X to close it and looked different from the preview. The live page was correct in a phone-sized browser, and the live files were equal to the committed ones. The cause was the first version's one-year cache rule: the phone still held the first version's style sheet and script, and loading the live page with those two old files reproduced the owner's picture exactly. The style sheet, the script and the Fuji logo are now linked with a fingerprint of their contents, and the validator rejects a style sheet or script reference without one. This is committed together with this note and merged into `main`; it is not pushed or deployed at the time of writing.
