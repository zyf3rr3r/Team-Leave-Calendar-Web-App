# Project Handoff: IDG Employee Portal - SMT Leadership Leave Calendar

**Workspace Folder:** `C:\Users\gabri\OneDrive\Pictures\Documents\Team Leave Calendar Web App`
**Git Remote:** `https://github.com/zyf3rr3r/Team-Leave-Calendar-Web-App.git` (branch `main`)
**Reference Project (Read-Only, DO NOT MODIFY):** `C:\Users\gabri\OneDrive\Pictures\Documents\Team Leave Calendar Web App V2`
**Last Verified Commit:** `629d2a6` (working tree clean before this handoff file)

---

## 1. Stakeholder Context & Confirmed Product Decisions

- **Client / Stakeholder:** User's Tita (**Acinnodz**) at **IDG (Dubai HQ)** working with **HRD**, **CEO**, **CFO**, **COO**, **Non-Executive Directors (NEDs)**, and **Key HQ Personnel**.
- **Core Requirement:** A shared leave calendar strictly for **Senior Management Team (SMT)** visibility so executive leadership can see who is on leave at a glance, **100% independent of Microsoft Teams / Microsoft 365** (zero M365 licenses required, no Teams lock-in).
- **Segregation Decision (Confirmed):**
  - **This app is strictly for SMT Leadership Leave Oversight.**
  - Operational reports (Weekly / Monthly / Quarterly reports submitted by ground unarmed and armed supervisors) were explicitly segregated into a **separate future portal/page** so ground supervisors never share access with executive leave schedules. The `Reports` tab has been removed from this repo (`629d2a6`).
- **Terminology Rules (Confirmed):**
  - **Do NOT use `"Top 20"`** in UI labels or copy. Use **Leadership Roster**, **All Leadership**, **Roster Member**, and **Key Personnel**.
  - **Zero em dashes (`—`)** in UI copy and documentation.
  - **Name + Dates Only:** Leaves are auto-approved in HRIS self-service portal, so keep the UI free of approval workflows (`Pending`/`Approved`), `OIC/Covering` fields, and 5-category leave types. Optional short `Note` is supported.
- **Next Product Direction Discussed (Not Built Yet):**
  - Tita asked: *"Let's say for example, the executive management team as well as NEDs can plot their own leaves on their own. How can it be done?"*
  - Planned production evolution: move from browser `localStorage` + shared HQ Admin PIN (`1234`) to a **central database + per-user portal logins** with two roles:
    1. **Executive / NED (Self-Service):** View everyone's calendar; plot/edit/delete **only their own leaves**.
    2. **HQ Admin / HRD:** View everyone; plot/edit/delete for **any roster member**, manage the Leadership Roster, and run HRIS CSV imports.
  - Hosting & database options discussed (decision deferred to next session):
    - **Vercel Free (Hobby):** Fine for demo/preview (~0.6 GB/mo used out of 100 GB), but non-commercial ToS only (Pro is \$20/mo).
    - **Cloudflare Pages + Workers + Cloudflare D1 (Free):** \$0/mo, commercial use allowed, no 7-day pause, 5M reads/day, 100K writes/day, 7-day Time Travel backups.
    - **Neon Postgres (Free):** 1 GB storage, 100 CU-hrs/mo, no 7-day freeze (scales to zero after 5m).
    - **Supabase (Free):** Built-in Auth + Postgres + RLS (500 MB, 50K MAU), commercial allowed, pauses after 7 days of zero activity, 0 automated backups on Free.
    - **IDG's Own Server / Subdomain:** Zero third-party limits or SaaS fees, full company data ownership (compiled `dist/` static build + lightweight backend/DB).

---

## 2. Current Tech Stack & Architecture

Mirrors `Team Leave Calendar Web App V2` (minus `@microsoft/teams-js`):
- **React 19** + **TypeScript 6** + **Vite 8** (`base: './'` for subdomain or GitHub Pages portability)
- **Fluent UI React v9** (`@fluentui/react-components`, `@fluentui/react-icons`) with custom IDG Navy `BrandVariants` (`Light`, `Dark`, and `High Contrast` themes)
- **FullCalendar v6** (`@fullcalendar/react`, `@fullcalendar/daygrid`, `@fullcalendar/interaction`)
- **Testing & Quality:** `vitest`, `eslint`, `prettier`

### Key Files
- [index.html](file:///C:/Users/gabri/OneDrive/Pictures/Documents/Team%20Leave%20Calendar%20Web%20App/index.html) - Entry HTML (`IDG Employee Portal - Leadership Leave Calendar`)
- [src/app/App.tsx](file:///C:/Users/gabri/OneDrive/Pictures/Documents/Team%20Leave%20Calendar%20Web%20App/src/app/App.tsx) - Root state, Fluent theme provider (`idgLightTheme`, `idgDarkTheme`, `teamsHighContrastTheme`), cross-tab `storage` sync, overlays, 6s Undo toast
- [src/layouts/Shell.tsx](file:///C:/Users/gabri/OneDrive/Pictures/Documents/Team%20Leave%20Calendar%20Web%20App/src/layouts/Shell.tsx) - Sticky top bar (`View-Only (SMT)` / `HQ Admin`), left sidebar (`Leave Calendar`, `Leadership Roster`, `HRIS Import` when admin unlocked), responsive horizontal mobile tabs
- [src/features/calendar/CalendarPage.tsx](file:///C:/Users/gabri/OneDrive/Pictures/Documents/Team%20Leave%20Calendar%20Web%20App/src/features/calendar/CalendarPage.tsx) - Unified 4-view switcher (`Month | Week | Timeline | Agenda`), FullCalendar Month/Week (`firstDay={1}`, ISO `Week NN` tags, `dayMaxEvents={5}`), horizontal Timeline (`minmax(28px, 1fr)`), mobile-default Agenda, Selected Day panel, collapsible mobile filters, 3-tier color legend (`Exec` `#003057`, `Directors` `#0f5b78`, `Key HQ` `#475569`)
- [src/features/leaves/LeaveFormModal.tsx](file:///C:/Users/gabri/OneDrive/Pictures/Documents/Team%20Leave%20Calendar%20Web%20App/src/features/leaves/LeaveFormModal.tsx) - Plot/Edit leave modal with `<optgroup>` tiers, live calendar/weekday counts, same-member + other-member overlap warnings
- [src/features/leaves/LeaveDetailDrawer.tsx](file:///C:/Users/gabri/OneDrive/Pictures/Documents/Team%20Leave%20Calendar%20Web%20App/src/features/leaves/LeaveDetailDrawer.tsx) - Slide-over detail drawer with 2-step armed delete (4s auto-reset) + Undo
- [src/features/leaves/PinModal.tsx](file:///C:/Users/gabri/OneDrive/Pictures/Documents/Team%20Leave%20Calendar%20Web%20App/src/features/leaves/PinModal.tsx) - HQ Admin PIN unlock (demo PIN: `1234`, hint hidden once PIN is changed)
- [src/features/roster/RosterPage.tsx](file:///C:/Users/gabri/OneDrive/Pictures/Documents/Team%20Leave%20Calendar%20Web%20App/src/features/roster/RosterPage.tsx) & [MemberFormModal.tsx](file:///C:/Users/gabri/OneDrive/Pictures/Documents/Team%20Leave%20Calendar%20Web%20App/src/features/roster/MemberFormModal.tsx) - Filterable/searchable Leadership Roster + Admin CRUD + 2-step removal confirmation
- [src/features/admin/AdminPage.tsx](file:///C:/Users/gabri/OneDrive/Pictures/Documents/Team%20Leave%20Calendar%20Web%20App/src/features/admin/AdminPage.tsx) - 1-Click HRIS CSV import (`DD/MM/YYYY` Dubai/UK/Intl default, hyphen-normalized matching, unmatched names list, `aria-live="polite"`), Month CSV & JSON backup export/restore, PIN update, 2-step Reset Demo
- [src/domain/dates.ts](file:///C:/Users/gabri/OneDrive/Pictures/Documents/Team%20Leave%20Calendar%20Web%20App/src/domain/dates.ts), [src/domain/csv.ts](file:///C:/Users/gabri/OneDrive/Pictures/Documents/Team%20Leave%20Calendar%20Web%20App/src/domain/csv.ts), [src/domain/models.ts](file:///C:/Users/gabri/OneDrive/Pictures/Documents/Team%20Leave%20Calendar%20Web%20App/src/domain/models.ts) - Pure domain utilities + Vitest tests (`dates.test.ts`, `csv.test.ts`)
- [src/services/portal-storage.ts](file:///C:/Users/gabri/OneDrive/Pictures/Documents/Team%20Leave%20Calendar%20Web%20App/src/services/portal-storage.ts) - Local/session persistence & JSON sanitization
- [smt-leave-calendar-flowchart.png](file:///C:/Users/gabri/OneDrive/Pictures/Documents/Team%20Leave%20Calendar%20Web%20App/smt-leave-calendar-flowchart.png) - Stakeholder workflow diagram (keep untouched)

---

## 3. Verification Status (All Passing)

- `npm run typecheck` (`tsc --noEmit`): **PASS**
- `npm run lint` (`eslint .`): **PASS** (0 errors, 0 warnings)
- `npm test` (`vitest run`): **PASS** (2 test files, 8 tests passed)
- `npm run build` (`vite build`): **PASS** (`dist/` built cleanly)
- `impeccable detect --json index.html src/styles/app.css`: **PASS** (`[]`, 0 findings)
- Critique trend: `20 -> 23 -> 26 (out of 40)`, with all P0/P1/P2 items from the latest critique (`2026-12-01T02-02-04Z__index-html.md`) fixed and closed.

---

## 4. Suggested Next Steps in Project Mode

1. **Push local commits to GitHub** (if not pushed yet):
   ```powershell
   git push origin main
   ```
2. **Optional Prototype Upgrade (Demo Self-Service):** Add a quick Demo Role switcher (*View as CEO / NED - edit own leaves only* vs *HQ Admin*) so Tita can preview self-service plotting before choosing the backend.
3. **Production Backend & Deployment:** Choose hosting + DB (**Cloudflare Pages + Workers + D1**, **Vercel + Neon/Supabase**, or **IDG's own subdomain server**) and wire real authentication + shared leave persistence.
4. **Branding Polish:** Swap the generic `.brand-mark` shield icon with IDG's official logo asset when provided.
