# REVORA Demo Content Upgrade - Phase 1 Audit Report

## Scope
This report audits the existing REVORA project before the demo content and showroom experience upgrade. No code changes are included in this phase.

## Project Structure And Routes
- Framework: Next.js 15 App Router, React 19, TypeScript, plain CSS.
- Public routes: `/`, `/about`, `/buy-cars`, `/buy-cars/[slug]`, `/sell-your-car`, `/services`, `/contact`, `/legal`, `/legal/[slug]`, `/test-drive`, `/finance`, `/exchange`, `/login`, and `not-found`.
- Demo routes: `/admin`, `/admin/vehicles`, `/admin/leads`, `/admin/staff`, `/admin/settings`, `/customer`, `/customer/profile`, `/customer/enquiries`, `/customer/saved-cars`, `/customer/test-drives`, `/customer/sell-requests`, `/customer/finance`, `/customer/exchange`.
- API route: `/api/enquiry`.

## Existing Demo Data And Authentication
- Demo authentication is browser-only and uses `src/lib/demo-auth.ts`.
- Demo accounts: Admin, Manager, Sales Executive, Inventory Staff, and Customer.
- Demo state is stored in `localStorage` under `revora-demo-state-v1`.
- `DemoProvider` manages vehicles, leads, customers, staff, activities, saved cars, toasts, and demo reset.
- Public forms use `useDemoEnquiry`, which validates input and records a lead in demo state instead of calling the API.

## Existing Data Files
- `src/data/vehicles.ts`: 10 sample vehicles, with 3 local images each.
- `src/data/demo.ts`: 3 leads, 2 customers, 4 staff members, 3 activities, showroom settings, and vehicle status mapping.
- `src/data/site.ts`: navigation, services, process steps, values, legal content, and business copy.

## Issues Found
1. Inventory has only 10 vehicles, while the upgrade requires 20 realistic fictional records.
2. Vehicle records do not include insurance validity or condition fields.
3. Most vehicle locations are outside Hyderabad, so the inventory is not Hyderabad-focused.
4. Demo leads do not cover every lead source and customer dashboard category consistently.
5. Customer dashboard records are minimal and do not include realistic profile, saved car, enquiry, test drive, sell request, finance, and exchange records.
6. `test-drive`, `finance`, and `exchange` pages are minimal and lack page metadata.
7. `/login` is included in the sitemap even though it is a demo entry page.
8. Private demo pages do not have explicit noindex directives.
9. Admin vehicle form does not capture insurance validity or condition.

## Implementation Plan
1. Expand `vehicles.ts` to 20 fictional vehicles with consistent Hyderabad locations, insurance validity, condition, status, and featured flags.
2. Expand `demo.ts` so leads, customers, staff, activities, and showroom settings agree with the inventory.
3. Improve demo-facing public pages and add metadata for SEO.
4. Add noindex directives to private demo pages and remove `/login` from the sitemap.
5. Update vehicle detail and admin forms for insurance validity and condition.
6. Run typecheck, tests, build, and browser QA.
7. Create the required implementation and test reports.

## Constraints Preserved
- No backend is introduced.
- No multi-tenant SaaS behaviour is added.
- Existing routes and enquiry validation remain unchanged.
- No secrets are added or exposed.