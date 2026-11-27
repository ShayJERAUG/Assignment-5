# Tidewater TT: Coastal care for Trinidad and Tobago

**Student:** Shay Augustus | **Student ID:** 2023091055 | **Course:** CPTR331 Web Development | **Instructor:** Connell Hunte

A six-page, responsive, original website for a fictional coastal-conservation community organisation in Trinidad and Tobago.
Built for **CPTR331 Web Development, Assignment 5** (HTML5, CSS3, JavaScript, Tailwind CSS, CDN deployment).

- **Live site (CDN):** `https://tidewater-tt.pages.dev` *(update after you deploy)*
- **Repository:** `https://github.com/<your-username>/tidewater-tt` *(update after you push)*

> All body copy is *lorem ipsum* demo text. Headings, navigation, buttons and form labels are real. Images in `/img` are original illustrations generated for this project; replace them with your own photos using the same filenames (see "Swapping images").

---

## 1. Pages

| File | Purpose |
|---|---|
| `index.html` | Home: hero, mission, animated impact stats, call to action |
| `about.html` | Our Story, At a glance (`aside`), Values, Team |
| `programs.html` | What We Do: four program cards and "how a clean-up day works" |
| `events.html` | Events with a **filter (All / Workshops / Fundraisers)** and an **accessible modal** |
| `gallery.html` | Lazy-loaded image gallery (`figure` / `figcaption`) |
| `get-involved.html` | Contact / volunteer page with the **validated form** |

Every page shares one header/nav and footer, so each page is linkable from every other page.

## 2. Folder structure (as required)

```
/img            all images (WebP + JPG fallbacks, SVG logo/favicon)
/js             main.js, events.js, form.js, stats.js   (vanilla ES modules)
/css            styles.min.css (compiled)  +  /css/src (Tailwind source and build tooling)
/media          volunteer-handbook.pdf
index.html  about.html  programs.html  events.html  gallery.html  get-involved.html
robots.txt  sitemap.xml  _headers  README.md
```

There is no `package.json`, `node_modules` or `src` at the top level. Tailwind lives entirely in `/css/src`.

## 3. Build and run

Requires Node.js 18 or newer. **Run from `/css/src`:**

```bash
cd css/src
npm install            # first time only (installs Tailwind CSS 3)
npm run build          # compiles + minifies to ../styles.min.css
npm run watch          # optional: rebuild automatically while editing
```

The build command that `npm run build` runs is:

```bash
npx tailwindcss -c ./tailwind.config.js -i ./input.css -o ../styles.min.css --minify
```

To preview locally, from the site's top-level folder:

```bash
npx serve .            # or: python3 -m http.server 8000
```

`/css/src/.gitignore` ensures `node_modules/` is never committed or zipped. Delete `css/src/node_modules` before zipping your submission.

## 4. Frameworks and libraries used

| Tool | Use |
|---|---|
| **Tailwind CSS 3 (CLI)** | Utility-first styling, compiled and purged to ~24 KB minified (bonus-mark framework). Written from scratch: no templates, no Flowbite, no Bootstrap. |
| `@apply` component classes | A small, reusable set in `css/src/input.css`: `.btn`, `.card`, `.field`, `.filter-btn`, `.modal-panel`, `.tag`, `.stat-num`, and more. |
| **Google Fonts** | *Fraunces* (serif, headings) and *Inter* (sans, body), loaded with `preconnect` and `display=swap`. |
| **Vanilla JavaScript** | ES modules, no jQuery, no runtime dependencies. |
| **Formspree** | Free form handler (endpoint is a marked placeholder). |

### JavaScript modules

- `main.js`: mobile nav (`aria-expanded`), footer year; **dynamically `import()`s** the modules below only on the pages that need them.
- `events.js`: events filter and modal (keyboard accessible: focus trap, `Esc`, `aria-modal`, `aria-labelledby`, focus restored on close, background marked `inert`).
- `form.js`: validation for full name, email, postal address and telephone; inline errors in `aria-live` regions; double-submit protection.
- `stats.js`: count-up animation (skipped when the user prefers reduced motion).

> `main.js` is loaded with `<script type="module">`. Module scripts are **deferred automatically** by the browser, so they never block parsing. The HTML spec and the W3C validator forbid adding a `defer` attribute to a module script, which is why it is not written out.

### Form setup (the one required placeholder)

In `get-involved.html`, replace `YOUR_FORM_ID` in
`action="https://formspree.io/f/YOUR_FORM_ID"` with your Formspree form ID. Until then the form validates fully and shows a clearly labelled "demo mode" success message instead of sending.
Accepted telephone formats include `868-555-1234`, `868 555 1234`, `(868) 555-1234`, `8685551234`, `+1 868 555 1234` and local `555-1234`.

## 5. CDN provider and configuration

**Provider: Cloudflare Pages** (global edge network of 300+ cities; static assets served from the data centre closest to the visitor).

| Setting | Value |
|---|---|
| Framework preset | None |
| Build command | *(empty: the compiled CSS is committed)* |
| Build output directory | `/` (repository root) |
| Production branch | `main` |
| Cache rules | `_headers` file at the site root (below) |
| Protocols | HTTP/2 and HTTP/3, Brotli compression, automatic HTTPS (all on by default) |

### Cache-control strategy (`_headers`)

| Path | Header | Why |
|---|---|---|
| `/css/*`, `/js/*`, `/img/*`, `/media/*` | `Cache-Control: public, max-age=31536000, immutable` | Cached at the edge **and** in the browser for one year; never revalidated |
| `/`, `/*.html`, `/about`, `/programs`, `/events`, `/gallery`, `/get-involved` | `Cache-Control: public, max-age=0, must-revalidate` | HTML is revalidated on every visit so updates appear instantly |
| `/*` | `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy` | Security hardening (CSP allows only self, Google Fonts and Formspree) |

### Asset versioning (cache busting)

Long-lived immutable caching is only safe if a changed file gets a **new URL**. Every CSS and JS reference carries a version query string:

```html
<link rel="stylesheet" href="css/styles.min.css?v=1.0.0">
<script type="module" src="js/main.js?v=1.0.0"></script>
```

`main.js` imports its page modules with the same version (`import('./events.js?v=' + VERSION)`).

**How it works:** the browser and CDN cache a file by its full URL, including the query string. When you change CSS or JS, bump the version (`?v=1.0.1`). The HTML (never cached) now points to a URL nobody has cached, so the CDN fetches the new file once and returns visitors the fresh copy. Unchanged files keep their year-long cache entry.

To bump the version everywhere (run from the top-level folder):

```bash
# macOS / Linux
sed -i 's/?v=1\.0\.0/?v=1.0.1/g' *.html && sed -i "s/VERSION = '1\.0\.0'/VERSION = '1.0.1'/" js/main.js
# Windows PowerShell
Get-ChildItem *.html | ForEach-Object { (Get-Content $_) -replace '\?v=1\.0\.0','?v=1.0.1' | Set-Content $_ }
(Get-Content js/main.js) -replace "VERSION = '1\.0\.0'","VERSION = '1.0.1'" | Set-Content js/main.js
```

### URLs

Cloudflare Pages serves `about.html` at the clean URL `/about` (and redirects `/about.html` there). Canonical links, Open Graph URLs and `sitemap.xml` all use the clean URLs. Internal links keep the `.html` extension so the site also works when opened straight from a folder or a plain web host.

## 6. Performance

### Techniques used

- Tailwind output purged and minified (~24 KB); no CSS or JS frameworks shipped to the browser.
- **WebP with JPG fallback** through `<picture>`; responsive `srcset` and `sizes` so phones download 400-640 px images, not 1600 px ones.
- **Lazy loading:** `loading="lazy"`, `decoding="async"` and explicit `width`/`height` (no layout shift) on every below-the-fold image. The hero image is *not* lazy and uses `fetchpriority="high"` for a fast Largest Contentful Paint.
- **Non-critical JS is lazy:** events, form and stats code are fetched with dynamic `import()` only on pages that need them; scripts are deferred module scripts.
- Fonts: `preconnect`, `display=swap`, only 2 families and 5 weights.
- Immutable long-term caching plus Brotli and HTTP/3 from the CDN.
- Motion limited to small CSS transitions; disabled under `prefers-reduced-motion`.

### Lighthouse results (mobile): fill in with your own runs

| Page | Metric | Without CDN (origin host) | With CDN (Cloudflare Pages) |
|---|---|---|---|
| Home | Performance | | |
| Home | Accessibility | | |
| Home | Best Practices | | |
| Home | SEO | | |
| Home | First Contentful Paint | | |
| Home | Largest Contentful Paint | | |
| Home | Total Blocking Time | | |
| Home | Cumulative Layout Shift | | |
| Home | Time to First Byte | | |
| Events | Performance | | |
| Gallery | Performance | | |
| Get Involved | Performance | | |

Test conditions: Chrome Lighthouse, Mobile preset, simulated throttling, Incognito window, date: ______, location: Port of Spain, Trinidad.

**Brief comparison report (write after testing):**
______________________________________________________________________

## 7. Accessibility strategies

- Semantic landmarks: `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, `figure`; exactly one `h1` per page with a logical heading order.
- **Skip-to-content link** (first focusable element, visible on focus).
- Visible `:focus-visible` outline on every interactive element; tap targets at least 44 px high.
- **WCAG AA contrast:** body text `#404040` on white (10:1), accent `#115e59` on white (7.6:1), white on accent buttons (7.6:1), error text `#991b1b` on white (8:1).
- Meaningful `alt` text on every image; decorative images use `alt=""`.
- Mobile menu is a real `<button>` with `aria-expanded`, `aria-controls` and a changing `aria-label`; `Esc` closes it.
- `aria-current="page"` marks the current page in the nav.
- Events filter: buttons use `aria-pressed`; results are announced via a polite `aria-live` status region.
- Modal: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby`; focus moves to the dialog heading, is trapped, `Esc` closes, focus returns to the trigger; page behind is `inert`.
- Form: every field has a `<label>`, `autocomplete` tokens, `aria-invalid`, `aria-describedby` linking hint and error, error text in `aria-live` regions, focus moves to the first invalid field, a honeypot field is hidden from assistive tech.
- `prefers-reduced-motion` support disables animation and smooth scrolling.
- Buttons that repeat ("View details") carry screen-reader-only context ("for Mangrove Planting Workshop").

## 8. SEO strategies

- Unique `<title>` and `<meta name="description">` on each page; one `h1` each.
- `<link rel="canonical">` on every page (clean URLs).
- **Open Graph** and Twitter Card tags with a 1200 x 630 `og-image.jpg`.
- **JSON-LD structured data:** `Organization` on the home page; `Event` (six events, with dates, location, organiser and offers) on the events page.
- `robots.txt` (allows all, links the sitemap) and `sitemap.xml` (six URLs with `lastmod`).
- Descriptive link text, meaningful alt text, semantic structure and fast mobile performance.
- Local relevance: Trinidad and Tobago place names and `addressCountry: TT` in the structured data.

## 9. Validation

All six pages pass the W3C Nu HTML Checker with **zero errors and zero warnings** (checked locally with the official `vnu.jar`, and re-check at https://validator.w3.org/ after deployment).

## 10. Swapping images

Every image comes in widths with matching names, for example `gallery-3-400.webp`, `gallery-3-800.webp`, `gallery-3-1200.webp` plus `.jpg` versions. To use your own photos, export them at the same widths and keep the filenames; no HTML changes are needed. Update the `alt` text and captions to match your photos.

## 11. Deployment steps (summary)

1. Run `npm install` and `npm run build` in `css/src`; commit `css/styles.min.css`.
2. Create a GitHub repository, then push the site (the top-level folder is the repository root).
3. In Cloudflare: **Workers & Pages > Create > Pages > Connect to Git**, select the repo, framework preset *None*, build command empty, output directory `/`.
4. Open the `*.pages.dev` URL, confirm headers in DevTools > Network (`cache-control`, `cf-cache-status`).
5. Replace the Formspree placeholder, bump `?v=`, push again.

The full step-by-step guide, including the with/without-CDN Lighthouse method and screenshots to capture, is in the separate deployment guide.

## 12. Credits

Original design and code. Fonts: Fraunces and Inter (Google Fonts, SIL Open Font License). Illustrations: generated for this project.
