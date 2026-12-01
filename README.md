# IDG Employee Portal - Phase 1 (Top 20 Leave Calendar)

A standalone **React + TypeScript + Vite + Fluent UI v9 + FullCalendar** prototype for **IDG's Executive Management Team (CEO, HRD, CFO, COO), Non-Executive Directors, and Key HQ Personnel** to inspect plotted leaves at a glance without Microsoft Teams or Microsoft 365 dependencies.

Built on the exact same frontend stack as `Team Leave Calendar Web App V2`, tailored to IDG's Phase 1 shared leave calendar and Phase 2 operational reporting portal roadmap for hosting on a company subdomain (for example, `portal.idg-security.com`).

## Stack

- **React 19** + **TypeScript 6** + **Vite 8**
- **Fluent UI React v9** (`@fluentui/react-components`, `@fluentui/react-icons`)
- **FullCalendar v6** (`@fullcalendar/react`, `@fullcalendar/daygrid`, `@fullcalendar/interaction`)
- **Vitest**, **ESLint 10**, **Prettier 3**

## Key Features

- **Unified 4-View Calendar:** Switch cleanly between FullCalendar **Month** (default desktop) and **Week** (with ISO `Week NN` markers and continuous multi-day spanning bars), **20-Person Horizontal Timeline**, and **Agenda** (default mobile view).
- **Leadership-Tier Color Coding:** Semantic WCAG AA-compliant colors distinguish **Executive Management**, **Non-Executive Directors**, and **Key HQ Personnel** across Light, Dark, and High-Contrast themes.
- **View-Only (SMT) by Default + HQ Admin PIN:** Opens in safe read-only oversight mode. Unlock **HQ Admin** (demo PIN: `1234`) to plot/edit/delete leaves (with 6-second Undo), edit the Top 20 roster (2-step removal confirmation), or import/export HRIS CSVs.
- **1-Click HRIS CSV Import:** Supports `DD/MM/YYYY` (Dubai/UK/Intl default), `MM/DD/YYYY`, and ISO `YYYY-MM-DD`, normalizes hyphenated names, lists unmatched names clearly, and exports monthly CSVs / JSON snapshots.

## Scripts

```powershell
npm install
npm run dev        # Start local Vite dev server
npm run typecheck  # TypeScript check
npm run lint       # ESLint check
npm test           # Run Vitest domain unit tests
npm run build      # Typecheck + production build into dist/
```
