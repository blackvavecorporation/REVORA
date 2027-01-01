# REVORA — Pre-Owned Cars Marketplace Website

Marketing and enquiry website for **REVORA** ("Drive Your Next Chapter."), a pre-owned car buying and selling brand in India. The business name and public details are configurable per deployment (see [Configuration](#configuration)).

Built with **Next.js 15 (App Router)**, **React 19**, **TypeScript** and plain CSS (no UI framework). Fonts are self-hosted at build time with `next/font` (Manrope for headings, Inter for body).

## Run it

```bash
npm install
cp .env.example .env.local   # optional: set the site URL, business details and enquiry delivery
npm run dev                  # http://localhost:3000
npm run build && npm run start
npm run typecheck
npm test                     # unit tests: enquiry service, validation, legal resolver, filters
```

## Pages and routes

| Route | Page |
| --- | --- |
| `/` | Home: hero, vehicle search, featured cars, why choose us, how it works (buying/selling tabs), services, customer trust, final CTA |
| `/about` | About Us: about, story, mission, vision, values, approach, why choose us |
| `/buy-cars` | Demo inventory with search, brand/budget/year/fuel/transmission/location filters, sorting and Load More. Server-rendered with the matching cards in the first HTML response. |
| `/buy-cars/[slug]` | Vehicle details: gallery, specs, description, features, enquiry form (20 demo listings) |
| `/sell-your-car` | Car selling form (12 fields + optional photos up to 4 × 5 MB) |
| `/services` | Service list with enquiry CTAs and 3-step process |
| `/contact` | Contact form with enquiry categories, contact details and map slot |
| `/legal` and `/legal/[slug]` | Terms, Privacy, Refund & Cancellation, Shipping & Delivery, Disclaimer, Cookie Policy |
| `not-found` | Custom 404 |
| `/api/enquiry` | Form validation and delivery endpoint (`POST` only) |
| `/sitemap.xml`, `/robots.txt` | Generated from the same data |

## Where to edit content

| File | What it controls |
| --- | --- |
| `src/config/site.config.ts` | **Business configuration:** name, phone, email, WhatsApp, address, city, hours, map URL, socials, legal entity fields. Reads public `NEXT_PUBLIC_*` variables from `.env`. |
| `src/data/site.ts` | Navigation, services, values, process steps, trust content, descriptions built on the configured business name |
| `src/data/vehicles.ts` | **Demonstration inventory**, budget ranges, fuel/transmission options and formatting helpers |
| `src/data/legal.ts` | The six legal policy templates (keeping legal text separate from components) |
| `src/lib/legal.ts` | Fills known business values into the legal templates and lists the items still awaiting confirmation |
| `src/app/globals.css` | Design system: colours, typography, every component style and breakpoints |

## Configuration

All public business details come from environment variables in `.env.local` (or the hosting dashboard). `NEXT_PUBLIC_*` values are **public** and are inlined at build time — set them before `npm run build`. Never put secrets in a `NEXT_PUBLIC_` variable.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Yes | Public HTTPS domain used for canonical URLs, Open Graph, sitemap, robots and allowed form origins |
| `NEXT_PUBLIC_SITE_NAME` | No | Business / showroom display name (falls back to "REVORA") |
| `NEXT_PUBLIC_PHONE` | Yes | Public phone number (10-digit Indian mobile or +91 number). Used for the `tel:` link and legal templates |
| `NEXT_PUBLIC_EMAIL` | Yes | Public contact email (`mailto:` link, legal templates) |
| `NEXT_PUBLIC_WHATSAPP` | No | WhatsApp number; adds a `wa.me` link on the Contact page |
| `NEXT_PUBLIC_HOURS` | No | Working hours shown on the Contact page |
| `NEXT_PUBLIC_ADDRESS` | Yes | Showroom / registered office address |
| `NEXT_PUBLIC_CITY` | Yes | City for legal jurisdiction clauses |
| `NEXT_PUBLIC_MAP_EMBED_URL` | No | HTTPS Google Maps embed URL. While empty, the Contact page shows a "Map coming soon" note |
| `NEXT_PUBLIC_SOCIAL_*` | No | `FACEBOOK`, `INSTAGRAM`, `YOUTUBE`, `X`, `LINKEDIN` full https:// URLs. Empty = hidden, footer shows a note |
| `NEXT_PUBLIC_LEGAL_ENTITY_NAME` | Yes | Registered legal entity name for legal documents |
| `NEXT_PUBLIC_LEGAL_EFFECTIVE_DATE` | Yes | Effective date printed on the policies |
| `NEXT_PUBLIC_GRIEVANCE_OFFICER_NAME` | Yes | Grievance officer name required by the policies |
| `NEXT_PUBLIC_GRIEVANCE_EMAIL` | No | Grievance email (falls back to `NEXT_PUBLIC_EMAIL`) |

Anything left empty is **not invented**: the site shows clearly marked placeholders ("To be confirmed", "Map coming soon", bracketed legal items), and `missingBusinessConfig()` in `src/config/site.config.ts` lists what is still needed. Separate showroom deployments only need their own environment variables (and their own delivery destination, see below).

### Services

Each service in `services` has a `published` flag. **Car Inspection Coordination is prepared but set to `published: false`**, so it is not advertised. Set it to `true` only when the business actually offers the service.

### Demonstration inventory

The public catalogue comes from D1. Test fixtures live only under tests. Only admin-published stock has a sale price.

## Enquiry forms and delivery

Shared validation lives in `src/lib/validation.ts`; the server logic is in `src/lib/enquiry-service.ts` (tested by `tests/enquiry.test.ts`); `src/app/api/enquiry/route.ts` is a thin wrapper. On each `POST /api/enquiry`:

1. **Origin check** – when an `Origin` header is present it must match this deployment (`NEXT_PUBLIC_SITE_URL`, the request host, or `ENQUIRY_ALLOWED_ORIGINS`). A cross-site `Sec-Fetch-Site` header without an `Origin` is also rejected (403). Requests without both headers (for example `curl` or server-side clients) are allowed through to the other controls. **This is an abuse filter, not authentication.**
2. **Rate limit** – sliding window, 6 POSTs per 10 minutes per client and 60 per 10 minutes globally, per server instance. Every POST counts, including malformed ones. Validated requests that hit the limit get `429` with `Retry-After`. Keys are pruned and the maps are bounded (no full reset).
   - **Client identity:** set `ENQUIRY_TRUSTED_PROXY=true` only when the host or reverse proxy overwrites `X-Forwarded-For`/`X-Real-IP` reliably (Vercel, Netlify, a controlled proxy). Otherwise all visitors share one client bucket — stricter, never weaker.
   - **Multi-instance limitation:** the limiter lives in memory. Across several server instances (or serverless functions) each instance has its own counters, so the effective limit multiplies. For strict distributed limits, use a shared store (Redis/Upstash or the hosting platform's rate limiter) and keep this limiter as a second layer. Distributed rate limiting is **not** implemented here.
3. **Request guard** – `multipart/form-data` only; body capped at 24 MB (`maxBodyBytes`); oversized bodies get `413`. Oversized data is drained, not buffered.
4. **Kind allow-list and honeypot** – unknown `kind` → 400; a filled hidden `website` field gets a fake success and nothing is sent.
5. **Optional CAPTCHA** – when `TURNSTILE_SECRET_KEY` is set on the server, the form must include a Turnstile token verified with Cloudflare `siteverify` (missing token → 400, failed check → 403, verification service unreachable → 502). The widget on the page loads only when `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is set at build time. Set both keys (Cloudflare Turnstile is free) or neither; when neither is set, normal submissions work exactly as before.
6. **Validation** – every field server-side (Indian mobile format, email, year range 1980–next year, km, price, allowed fuel/transmission/category, message length). Photos (sell form only): max 4, max 5 MB each, JPEG/PNG/WebP, and the **file signature** is checked (a mislabelled file is rejected even if its declared type is an image).
7. **Duplicate suppression** – an identical enquiry (same kind, fields and photo names) delivered within the last 10 minutes returns `{ ok: true, delivered: true, duplicate: true }` without contacting the provider again. It applies only after a real delivery; if delivery failed, the visitor can retry immediately.
8. **Delivery** (server only, credentials never reach the browser):
   - **`ENQUIRY_WEBHOOK_URL`** – every field plus photos and a plain-text `summary` are POSTed as multipart form data (works with Formspree, Make, Zapier, n8n and similar). 12-second timeout.
   - **`RESEND_API_KEY` + `ENQUIRY_TO_EMAIL` (+ optional `ENQUIRY_FROM_EMAIL`)** – emails the enquiry through Resend as plain text and escaped HTML. Photos cannot be attached in this mode; the email says so. 12-second timeout.
   - If a provider rejects the request or is unreachable, the API returns `502` with a clear message and the form shows an error — **no success message is shown**.
   - If neither is configured, the API returns `{ ok: true, delivered: false }` and the form shows an honest notice: "Online delivery is not active yet… nothing was sent."
9. **Logging** – delivery failures, rate-limit hits and CAPTCHA failures are logged as one-line JSON events (`scope: "enquiry"`) without names, emails, phone numbers or message bodies. The webhook summary and email subject strip control characters; the HTML email escapes all user text.

**Not stored:** the project has no database. Enquiries are validated and forwarded (or not sent); nothing is saved on the server. Lead storage and an admin inbox remain future milestones.

No payment collection, no customer accounts and no automatic valuation exist in this project. Do not add claims that they do.

## Security headers

`next.config.ts` adds these headers to every response except `/_next/image` (which keeps Next's own sandbox CSP):

- `Content-Security-Policy`: `default-src 'self'`, `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com`, `style-src 'self' 'unsafe-inline'`, `img-src 'self' data: blob: https://challenges.cloudflare.com`, `font-src 'self'`, `connect-src 'self' https://challenges.cloudflare.com`, `frame-src 'self' https://challenges.cloudflare.com https://www.google.com https://maps.google.com`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, `object-src 'none'`.
  - **Why two `'unsafe-inline'` allowances:** Next.js App Router hydrates pages with inline bootstrap/flight scripts, and `next/image` plus the optional Turnstile widget use inline style attributes. Removing them requires a nonce-based setup (which makes every page dynamic). Do not add other inline allowances without review.
- `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`.
- `Strict-Transport-Security: max-age=31536000; includeSubDomains` is sent **only when `NEXT_PUBLIC_SITE_URL` starts with `https://`** and `ENABLE_HSTS` is not `false`. Plain-HTTP local runs do not rely on it.
- Cache headers: `/_next/image` optimised images are cached for 30 days (`images.minimumCacheTTL`), `/images/*` for one year (`immutable`), `/og-cover.jpg` for 7 days.

## Legal document readiness

The six policies in `src/data/legal.ts` are **templates** for an Indian automotive marketplace. They stay marked "Requires legal review before publication" and list the bracketed items that still need a decision. `src/lib/legal.ts` fills in known values from the configuration (legal entity name, registered address, city, email, phone, effective date) and leaves everything else visibly bracketed.

Information the owner must still supply to finish the policies (see `pendingLegalItems()` in `src/lib/legal.ts` for the live list):

- Registered legal entity name, registered office address, jurisdiction city, policy effective date, Grievance Officer name, email and phone (configurable via `.env`).
- Refund rules: number of days before a booking is non-refundable, refund percentage, refund terms after full payment and before handover, refund processing days, payment-failure refund days.
- Delivery: delivery charges, delivery areas, hours allowed to report visible damage at delivery.
- Privacy: enquiry retention period.
- Business context: GSTIN/CIN if applicable, and a qualified Indian legal professional's review of all six documents.

The site does not claim legal approval or compliance certification.

## SEO

- Per-page `title`, `description`, canonical URL, Open Graph and Twitter tags via `pageMeta()` in `src/lib/seo.ts`. The root layout sets no canonical, so the 404 page has none.
- `metadataBase` comes from `NEXT_PUBLIC_SITE_URL` (default `https://www.revora.in` — change before launch). Canonicals, sitemap and robots use the same configured URL.
- `Organization` and `WebSite` JSON-LD on the home page only (no vehicle structured data, because the listings are demo data).
- `src/app/sitemap.ts` covers all static pages, demo vehicles and legal pages. `src/app/robots.ts` disallows `/api/`.
- `/buy-cars` renders the filter panel, result count and matching car cards on the server for the requested URL; the browser takes over for filter, sort and Load More interactions. `h1 → h2 → h3` heading order is preserved.
- Favicon at `src/app/icon.svg`; social image at `public/og-cover.jpg` (a duplicate copy also sits at `public/images/og-cover.jpg`).

## Images

All photos are local in `public/images/` and served through `next/image` (AVIF/WebP, responsive sizes).

- Premium demo photos and the hero/OG image: Unsplash (`scripts/fetch-unsplash.mjs` lists the photo IDs used).
- Four mainstream demo cars (Maruti Suzuki Baleno, Honda WR-V, Lexus ES, Toyota Land Cruiser Prado) and the About page handover photo are AI-generated placeholder photos. Replace them with real photographs of the actual cars before showing live inventory.

## Before launch — replace these placeholders

- [ ] Set `NEXT_PUBLIC_SITE_URL` to the real HTTPS domain; set the business name and all public contact details in `.env.local` (`NEXT_PUBLIC_PHONE`, `NEXT_PUBLIC_EMAIL`, `NEXT_PUBLIC_ADDRESS`, `NEXT_PUBLIC_CITY`, and optionally WhatsApp, hours, map, socials).
- [ ] Configure enquiry delivery: `ENQUIRY_WEBHOOK_URL` **or** Resend (`RESEND_API_KEY`, `ENQUIRY_TO_EMAIL`, `ENQUIRY_FROM_EMAIL`) and test a real submission end to end (including a forced failure to confirm the error message).
- [ ] Set `ENQUIRY_TRUSTED_PROXY=true` if the host provides trustworthy client IP headers; otherwise keep it `false`.
- [ ] Optional: enable Cloudflare Turnstile (`NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY`).
- [ ] **Legal review and decisions:** complete the list in [Legal document readiness](#legal-document-readiness), have an Indian legal professional review all six policies, then fill the remaining bracketed items and remove the review notice from `src/data/legal.ts` / `src/lib/legal.ts`.
- [ ] Real inventory, photos, demo labels removal, and enabling Inspection Coordination if offered.

## Deployment

- The default Next.js build needs a Node.js host. For Cloudflare use the separate build below.
- Set the environment variables from `.env.example` in the hosting dashboard **before building** (public variables are inlined at build time).
- Serve over HTTPS so HSTS applies. If a CDN/proxy handles TLS termination, keep `X-Forwarded-For`/`X-Real-If` trustworthy and set `ENQUIRY_TRUSTED_PROXY=true`.
- Check `/api/enquiry` and response headers after deploy (for example with `audit-reports/tools/http-probe.mjs`).
- Each showroom deployment needs its **own** delivery destination (`ENQUIRY_WEBHOOK_URL` or mailbox) so leads never mix.

## Testing and QA helpers

```bash
npm run typecheck
npm test                                  # 25 unit tests, Node's built-in runner (no extra dependencies)
node scripts/qa-cdp.mjs                   # browser QA against a running server on port 3000
QA_ONLY=d-home-top,m-home-top node scripts/qa-cdp.mjs
```

`tests/enquiry.test.ts` covers valid enquiries, invalid email/phone, missing fields, oversized requests, field limits, rate limits (including malformed requests), provider success/failure/timeout, provider not configured, invalid/cross-site/missing origin, honeypot, duplicate suppression, Turnstile verification (mocked), photo signature checks, config reporting, legal token resolution and vehicle filters. `scripts/qa-cdp.mjs` drives headless Chrome (390px mobile emulation and 1440px desktop): screenshots into `qa/cdp/` (git-ignored), overflow and console checks, filters/sort/Load More, mobile menu, and form tests (empty submit → inline errors; valid submit → status message). Form cases send at most five requests, under the rate limit.

No lint script is configured (no ESLint config in the project yet).

## Notes

- No git commit, push or deployment was done. Do not commit `.env.local`. No keys or secrets are in the repository.
- Known remaining limitations: no database / lead storage, no admin panel, no PDI, finance, exchange or language-switch modules; rate limiting is per server instance; Turnstile and real delivery require the owner's keys and have not been tested against live providers.

## Cloudflare website

Run `npm ci` with Node 24, then `npm run cf:deploy` with a Wrangler login for
the REVORA account. This builds the frontend, generates production security
headers and publishes the assets and API together to
https://revora-web.blackvavecorporation.workers.dev. Run this after frontend
or Worker changes. The GitHub push alone does not publish this Worker.

The Cloudflare build exports Next.js pages with original image assets.
Contact category and car search parameters are read on the client.
Only /api/enquiry uses the Worker application code. It validates requests
and writes directly to D1. There is no runtime Vercel dependency.
To change the canonical host, edit NEXT_PUBLIC_SITE_URL in the build script.
### Live data

The website Worker owns the account, inventory and enquiry APIs. Vercel production
redirects to Cloudflare. Next dev alone is a UI preview. To run the integrated
app locally, use Node 24, npm ci, npm run cf:build and Wrangler 4.177.0 with
--config cloudflare/site.toml. Apply D1 migrations locally, run node scripts/media.mjs
and use kv bulk put .wrangler/media.json --binding MEDIA --local. Set a local
AUTH_PEPPER in cloudflare/.dev.vars and run Wrangler dev with HTTPS. Never
copy the production secret or customer data to local development.

For production, apply pending migrations with the site config and --remote.
The AUTH_PEPPER secret must remain stable. Losing it invalidates all password
verifiers. Public registration always creates a customer. Email ownership is
not verified. Verify the operator and account ID independently before promoting
that exact ID in D1. Never grant admin by matching an unverified email alone.

Customers save cars and see enquiries submitted during their authenticated
session. Guest enquiries are never claimed by matching an email. Admins manage
stock at /admin/vehicles and enquiry status at /admin. Archive removes listings
from the catalogue. It does not delete the public photos. Use only publication-ready
photos without private metadata. Private seller photos use the separate PRIVATE
KV namespace. Remove the corresponding keys when deleting enquiries.

Seed models are Indian market references, not dealer stock. See the
[Hyundai variants](https://www.carwale.com/news/allnew-hyundai-i20-variants-explained/),
[Baleno listings](https://www.cars24.com/buy-used-maruti-baleno-2021-cars/),
[Honda WR-V](https://www.carwale.com/used/surat/honda-wr-v/uz5pty1y/) and
[BMW India launch](https://www.prnewswire.com/in/news-releases/the-business-athlete-the-all-new-bmw-5-series-launched-in-india-631548833.html).
New published vehicles use /car?slug=... and require no rebuild.
The original images are illustrative. To refresh public JPEGs, run
node scripts/media.mjs and then Wrangler kv bulk put .wrangler/media.json
--binding MEDIA --remote --config cloudflare/site.toml before publishing.

The older revora-intake Worker remains a separate webhook for legacy clients.
It does not serve the website or own customer sessions.

### Indian model and trim catalogue

Migration 0003 adds 2,047 CarDekho records from
[bhavabhuthi / tco-india](https://huggingface.co/datasets/bhavabhuthi/tco-india)
and 71 launch configurations from Indian manufacturer announcements and
automotive reporting. The tco-india compilation is licensed under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This adaptation
joins model and variant records, normalises make names, selects technical
fields and links the original sources. The catalogue is separate from
dealer stock. A catalogue entry implies neither a price nor availability.

- A model introduction refers to the named model in India. A particular
  generation, fuel type or trim may have arrived later.
- A release year identifies the documented launch or revision of a
  configuration. A reference year on the original seven entries is a
  vehicle year. Equipment lists are partial, with missing data left blank.
- Public catalogue responses may be cached for 60 seconds. Private account
  and enquiry data are separate and never included in those responses.

For audit only, the generator uses Python and DuckDB with the two files
from the dataset car directory in .wrangler/catalog. The original SHA-256
checksums are listed below. Use a new migration for subsequent changes.

- models.parquet 7EFF8201CC5BB282F49CC1A63187B2B31D10BE55F6239F0DFC1EF12B216FB1A6
- variants.parquet 9960D03CDBC15F6C4A9BB85FECB89824F79EFF4669BC8F86E63CE70A9EAD488B

The generator is scripts/india_catalogue.py. Launch references are in
scripts/india-launches.json and the historical configuration sources
are embedded in the generator. Do not substitute a model launch date for
missing variant history. Run npm test before applying a new migration.

### Catalogue visuals

The studio and india image sheets in assets contain 32 original AI-generated
illustrations. They are shared by model or body type and do not document
the exact trim. Run node scripts/studio.mjs to package them and upload with
Wrangler kv bulk put .wrangler/studio.json --binding MEDIA --remote --config
cloudflare/site.toml. Migration 0004 assigns only previously missing images.
Dealer photographs remain separate. Private provenance fields stay in D1.
The catalogue compilation attribution is available at /credits.txt.

For signed-in layout tests only, set QA_DASHBOARD=1 and QA_ONLY to
d-account,m-account,d-admin,m-admin,m-saved,m-stock. The browser test
uses a synthetic account and empty request history.
