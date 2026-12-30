# REVORA Demo Content Upgrade - Test Report

## Automated Checks
| Command | Result |
| --- | --- |
| `npm run typecheck` | Passed |
| `npm test` | Passed: 27 tests |
| `npm run build` | Passed: production build completed, 57 static pages generated |

## Unit Test Coverage
- Enquiry validation, invalid email and phone, missing fields, oversized bodies, and field limits.
- Rate limiting, origin checks, honeypot, and duplicate suppression.
- Webhook and Resend delivery success and failure behaviour.
- Optional Turnstile CAPTCHA behaviour.
- Sell-form photo signature checks.
- Business configuration reporting.
- Legal text resolution.
- Vehicle filtering, sorting, and URL parsing.

## Browser QA
- Tool: `scripts/qa-cdp.mjs` against the production build on `http://localhost:3000`.
- Viewports: 1440px desktop and 390px mobile.
- Routes checked: home, about, buy cars, vehicle details, sell your car, services, contact, legal, test drive, finance, exchange, login, admin, customer, and 404.
- Forms checked: contact, sell your car, vehicle enquiry, test drive, finance, and exchange.
- Demo dashboards checked: admin overview, vehicles, leads, staff, settings, and customer overview, profile, enquiries, saved cars, test drives, sell requests, finance, and exchange.
- Filters, sorting, load more, mobile menu, sidebar navigation, and demo reset were exercised.

## Result
- No JavaScript exceptions were reported.
- The only reported problem was the expected 404 response for `/does-not-exist`.
- Screenshots were written to `qa/cdp/` during the run. That directory is git-ignored and is not part of the repository.

## Demo Account Verification
The five existing demo accounts remain configured:
- `admin@revora.demo`
- `manager@revora.demo`
- `sales@revora.demo`
- `inventory@revora.demo`
- `customer@revora.demo`

Role-based dashboard restrictions remain implemented in the admin and customer layouts.

## Remaining Limitations
- Browser QA was run against a local production build, not the deployed Vercel environment.
- Demo data is fictional and stored only in browser localStorage.
- No real enquiry delivery was tested because no delivery provider is configured.