# IDG Employee Portal - SMT Leadership Leave Calendar

A dedicated, standalone **React + TypeScript + Vite + Fluent UI v9 + FullCalendar** prototype for **IDG's Executive Management Team (CEO, HRD, CFO, COO), Non-Executive Directors, and Key HQ Personnel** to inspect plotted leaves at a glance without Microsoft Teams or Microsoft 365 dependencies.

Segregated strictly for Senior Management Team (SMT) leave oversight (separate from the ground unarmed and armed supervisor operational reporting portal), ready for hosting on a dedicated IDG subdomain (for example, `smt-leave.idg-security.com` or `portal.idg-security.com/smt-leave`).

## Stack

- **React 19** + **TypeScript 6** + **Vite 8**
- **Fluent UI React v9** (`@fluentui/react-components`, `@fluentui/react-icons`)
- **FullCalendar v6** (`@fullcalendar/react`, `@fullcalendar/daygrid`, `@fullcalendar/interaction`)
- **Vitest**, **ESLint 10**, **Prettier 3**

## Key Features

- **Unified 4-View Calendar:** Switch cleanly between FullCalendar **Month** (default desktop) and **Week** (with ISO `Week NN` tags and continuous multi-day spanning bars), **Horizontal Timeline**, and **Agenda** (default mobile view).
- **Leadership-Tier Color Coding:** Semantic WCAG AA-compliant colors distinguish **Executive Management**, **Non-Executive Directors**, and **Key HQ Personnel** across Light, Dark, and High-Contrast themes.
- **View-Only (SMT) by Default + HQ Admin PIN:** Opens in safe read-only oversight mode. Unlock **HQ Admin** (demo PIN: `1234`) to plot/edit/delete leaves (with 6-second Undo), edit the Leadership Roster (2-step removal confirmation), or import/export HRIS CSVs.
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
