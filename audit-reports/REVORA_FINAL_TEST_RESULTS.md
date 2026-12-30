# REVORA — Final Test Results

- **Date:** 30 December 2026
- **Build under test:** local production build served at `http://localhost:3000`; live deployment at `https://revora-one-ten.vercel.app/`
- **Environment:** Windows, Git Bash, Node v24.18.0, npm 11.16.0, headless Chrome via DevTools protocol
- **Test data:** fictional only. No real customer data was used.

## 1. Commands executed in this final pass

| Command | Result | Notes |
| --- | --- | --- |
| `npm run typecheck` | exit 0 | 0 TypeScript errors |
| `npm test` | 25/25 pass | Node built-in runner; no new dependencies |
| `npm run build` | exit 0 | 30 pages generated; 0 warnings; shared JS 103 kB; largest route `/buy-cars` 122 kB |
| `npm audit` | 0 vulnerabilities | PostCSS pinned to 8.5.35 via overrides |
| `npm run qa` | exit 0 | Full browser QA; only expected 404/422 console entries |
| `http-probe.mjs` (live) | pass | 23 sitemap URLs; 57/57 internal targets 200; security headers present |
| `curl` live pages | pass | 8/8 routes returned expected status (200 or 404) |
| `curl` live API | pass | `{ok:true, delivered:false}` (honest, delivery not configured) |

## 2. Summary of results

| Status | Count | Notes |
| --- | --- | --- |
| PASS | 93 | 55 original + 8 repeated after Milestone 1 + 25 unit tests + 5 final-pass live checks |
| FAIL | 0 | All 8 original FAIL items are fixed or verified as fixed |
| NOT VERIFIED | 13 | Carried over; listed in section 4 |
| NOT IMPLEMENTED | 3 | Admin panel, finance/exchange/PDI modules, Telugu/English switch (future milestones) |

## 3. Fixed items re-verified

| ID | Original failure | Current result | Evidence |
| --- | --- | --- | --- |
| TR-28 | `/buy-cars` heading skip (h1 -> h3) | PASS | sr-only `h2` before card grid |
| TR-55 | No duplicate enquiry detection | PASS | Unit test: identical submission returns `{ok:true, delivered:true, duplicate:true}`; provider called once |
| TR-68 | 404 canonical pointed at homepage | PASS | 404 page has no canonical tag |
| TR-69 | Missing security headers | PASS | CSP, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy, HSTS present |
| TR-71 | Vulnerable PostCSS dependency | PASS | `npm audit`: 0 vulnerabilities |
| TR-75 | `/buy-cars` CLS 0.456 | PASS | CLS 0 on desktop and mobile after server render |
| TR-78 | Inventory not server-rendered | PASS | 6 `car-card__title` elements in first HTML response |
| TR-79 | Short image cache (`/_next/image` 60s) | PASS | `Cache-Control: public, max-age=2592000, immutable` |

## 4. Items still NOT VERIFIED

| ID | Item | Reason |
| --- | --- | --- |
| TR-36 | "Clear all filters" click | Code path inspected; click not exercised in browser |
| TR-37 | Year/fuel/transmission/location filters individually | Shared handler; only brand and budget exercised in QA |
| TR-38 | Sort modes `oldest`, `price-asc`, `km-asc` | Code inspected; only default and `price-desc` exercised |
| TR-42 | Bogus `?category=bogus` selection | Page loads; selection not read in browser |
| TR-48 | Valid image upload end to end | No delivery configured; upload path code-inspected only |
| TR-49 | Client upload limits (>4 photos, >5 MB) | Code inspected only |
| TR-50 | Loading state ("Sending…", disabled) | Code inspected only |
| TR-51 | Network-failure message | Client catch path exists; not triggered in a browser |
| TR-52 | Delivery service failure (502) message | Unit-tested for provider failure; browser message code-inspected |
| TR-53 | Real delivery via webhook or Resend | No provider keys configured; `delivered:false` returned honestly |
| TR-54 | "Enquiry sent" success panel | Not reachable without delivery |
| TR-64 | Upload count/size limits on server | Limits enforced in code; not exercised with real files |
| TR-72 | `npm run lint` | No lint script or ESLint config exists |

Additional not-verified items:

- Turnstile was not tested against a live Cloudflare widget; server-side verification was tested with mocked `siteverify` responses.
- Core Web Vitals are lab numbers on localhost; no field data (CrUX/Search Console) is available.
- Full keyboard traversal and focus-ring visibility were not tested.
- Live deployment correspondence to commit `19ea346` could not be proven from the client; the live site shows the remediated features (security headers, server-rendered listings, honest API response).

## 5. Live deployment verification

| Check | Result |
| --- | --- |
| Critical public pages (`/`, `/buy-cars`, `/about`, `/contact`, `/sell-your-car`, `/services`, `/legal`, unknown path) | PASS (200 or 404 as expected) |
| Security headers on `/` | PASS (CSP, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy, HSTS present) |
| `/buy-cars` server-rendered listings | PASS (6 cards in first HTML response) |
| `/sitemap.xml` | PASS (23 URLs) |
| `/robots.txt` | PASS (disallows `/api/`) |
| `POST /api/enquiry` (fictional data) | PASS (`{ok:true, delivered:false}`, honest notice) |
| No test-only endpoint or debug route exposed | PASS (only `/api/enquiry`; unknown `/api/*` returns 404) |

## 6. Conclusion

All automated checks pass and all previously failing items are fixed or verified as fixed. The remaining unverified items are either owner-configuration dependent (real delivery, Turnstile) or manual-browser checks that were not repeated in this pass. No regression was introduced.