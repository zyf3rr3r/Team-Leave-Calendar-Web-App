# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Leadership Roster Members (Self-Service):** IDG (Dubai HQ and regional offices) executives and directors across Board of Directors (BOD), Executive Management Team (EMT), Senior Management Team (SMT), and HQ Key Personnel (HKP). They need to inspect leadership availability at a glance and plot or update their own scheduled leaves.
- **HQ Admin / HRD:** Dubai HQ HR and administrative staff responsible for maintaining the Leadership Roster, plotting or editing leaves for any leader, importing HRIS CSV exports, and exporting monthly schedules or JSON backups.

## Product Purpose

Provide a dedicated, standalone shared leave calendar exclusively for IDG leadership visibility and self-service leave plotting, completely independent of Microsoft Teams and Microsoft 365 licenses.

Success means any executive or HQ Admin can sign in, immediately see who is out across the leadership tiers (color-coded by leave classification), spot high-overlap days (3+ leaders out), and plot or import leaves without friction or approval-workflow clutter.

## Positioning

A lightweight, M365-independent leadership leave portal strictly segregated from ground unarmed and armed supervisor operational reporting, built around IDG's exact four-tier governance taxonomy (BOD, EMT, SMT, HKP) and international Dubai/regional operating weeks.

## Operating Context

- Used across Dubai HQ, UK, Americas, Iraq, Afghanistan, India, Nepal, and Myanmar offices on both desktop and mobile devices.
- Leaves are pre-approved in HRIS self-service; this portal tracks plotted visibility (member, 2-letter code, dates, classification, optional short note) rather than approval queues.
- Calendar weeks start on **Sunday** (`firstDay={0}`) to align with regional Sunday-start offices (Iraq, Afghanistan), while weekend shading and weekday duration math follow the UAE/international **Sat-Sun** standard.
- HRIS CSV exports default to `DD/MM/YYYY` (Dubai/UK/Intl) with `MM/DD/YYYY` and ISO `YYYY-MM-DD` support.

## Capabilities and Constraints

- **Confirmed Capabilities:**
  - Prototype Login Page (`sessionStorage`-backed) with Leadership Self-Service (demo passcode `idg2026`, edit own leaves only) and HQ Admin (demo PIN `1234`, full calendar/roster/HRIS access).
  - Unified 4-view Calendar: FullCalendar Month (desktop default) and Week (Sunday start, `Week NN` tags, centered `XX · Full Name` bars), Horizontal Timeline (3+ leader overlap highlight), and Agenda (mobile default).
  - 5 Leave Classifications: `Annual Leave`, `Sick Leave`, `Business Travel`, `Time Off in Lieu (TOIL)`, and `Public Holiday / Holiday Cover`.
  - Leadership Roster CRUD with editable 2-letter codes and 2-step removal confirmation; 6-second Undo toast for destructive actions.
  - 1-Click HRIS CSV import (matches names and 2-letter codes, detects classifications), monthly CSV export (with month selector), and full JSON backup/restore.
- **Confirmed Constraints & Terminology:**
  - Segregated strictly from ground supervisor operational reports (no `Reports` tab).
  - Never use `"Top 20"` in UI labels or copy; use `Leadership Roster`, `All Leadership`, `Roster Member`, and `HQ Key Personnel (HKP)`.
  - Use singular `Non-Executive Director` as the role title inside `Board of Directors (BOD)`.
  - Zero em dashes in UI copy and documentation.
- **Explicitly Undecided:**
  - Production hosting and shared database backend (Cloudflare Pages + Workers + D1 vs Supabase vs Neon vs IDG self-hosted subdomain).
  - Real per-user production authentication replacing browser `localStorage`/`sessionStorage` prototype state.

## Brand Commitments

- **Product Name:** `IDG Shared Calendar Portal`
- **Logo Asset:** Swappable `<BrandLogo />` slot supporting `VITE_IDG_LOGO_URL` / `public/idg-logo.png` with an IDG shield monogram SVG fallback until the official PNG logo is supplied.

## Evidence on Hand

- Stakeholder workflow diagram: `smt-leave-calendar-flowchart.png`
- Seed roster and sample leaves (`src/mocks/seed.ts`): prototype demo data only (20 sample leaders, 10 sample leaves); not real employee PII.
- Official IDG PNG logo asset: not yet provided (monogram placeholder in place).

## Product Principles

1. **Glanceable Coverage First:** Every screen prioritizes answering "who is out and when" with centered `Code · Name` bars and unambiguous leave-classification color coding.
2. **Strict Audience Segregation:** Executive leave visibility stays isolated from ground operational reporting portals.
3. **Zero M365 Lock-In:** Runs standalone in any modern browser on a dedicated IDG subdomain with zero Teams/M365 dependencies.
4. **Honest Prototype Boundaries:** Local persistence and demo credentials are disclosed clearly until production auth and database storage are wired.

## Accessibility & Inclusion

- WCAG AA contrast (4.5:1 text, 3:1 non-text boundaries) across Light, Dark, and High-Contrast themes.
- Full keyboard operability (`Tab`, `Enter`/`Space`, `Escape`, arrow keys on tabs, calendar shortcuts `[`, `]`, `T`, `N`) and 44px minimum touch targets on mobile viewports.
