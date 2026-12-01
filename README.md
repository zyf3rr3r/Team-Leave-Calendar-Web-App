# IDG Shared Calendar Portal

A dedicated, standalone **React + TypeScript + Vite + Fluent UI v9 + FullCalendar** prototype for **IDG's Board of Directors (BOD), Executive Management Team (EMT), Senior Management Team (SMT), and HQ Key Personnel (HKP)** to inspect and plot leaves at a glance without Microsoft Teams or Microsoft 365 dependencies.

Segregated strictly for leadership leave oversight (separate from the ground supervisor operational reporting portal), ready for hosting on a dedicated IDG subdomain.

## Stack

- **React 19** + **TypeScript 6** + **Vite 8**
- **Fluent UI React v9** (`@fluentui/react-components`, `@fluentui/react-icons`)
- **FullCalendar v6** (`@fullcalendar/react`, `@fullcalendar/daygrid`, `@fullcalendar/interaction`)
- **Vitest**, **ESLint 10**, **Prettier 3**

## Key Features

- **Prototype Login Page (Self-Service & HQ Admin):**
  - **Leadership Sign-In:** Select your profile from the Leadership Roster + demo passcode (`idg2026`) to view everyone's schedule and plot/edit/delete your own leaves.
  - **HQ Admin Sign-In:** Enter the HQ Admin PIN (demo PIN: `1234`) to plot/edit/delete leaves for any member (with 6-second Undo), manage the Leadership Roster, and run HRIS CSV imports/backups.
- **Unified 4-View Calendar (Sunday Week Start):** Switch cleanly between FullCalendar **Month** (default desktop) and **Week** (starting on Sunday for Iraq/Afghanistan alignment, with `Week NN` tags and center-aligned `Code · Name` labels), **Horizontal Timeline**, and **Agenda** (default mobile view).
- **5 Color-Coded Leave Classifications:** Distinct WCAG AA-compliant colors across Light, Dark, and High-Contrast themes for **Annual Leave**, **Sick Leave**, **Business Travel**, **Time Off in Lieu (TOIL)**, and **Public Holiday / Holiday Cover**.
- **4 Leadership Groups & 2-Letter Codes:** Organize members across **Board of Directors (BOD)** (with singular `Non-Executive Director` role titles), **Executive Management Team (EMT)**, **Senior Management Team (SMT)**, and **HQ Key Personnel (HKP)**, each with an editable 2-letter abbreviation.
- **Swappable Official IDG Logo:** Drop the official PNG logo into `public/idg-logo.png` to automatically replace the built-in IDG monogram across the header and login page.
- **1-Click HRIS CSV Import:** Supports `DD/MM/YYYY` (Dubai/UK/Intl default), `MM/DD/YYYY`, and ISO `YYYY-MM-DD`, matches names and 2-letter codes, detects leave classifications, and exports monthly CSVs / JSON snapshots.

## Scripts

```powershell
npm install
npm run dev        # Start local Vite dev server
npm run typecheck  # TypeScript check
npm run lint       # ESLint check
npm test           # Run Vitest domain unit tests
npm run build      # Typecheck + production build into dist/
```
