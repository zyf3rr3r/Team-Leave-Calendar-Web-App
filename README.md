# IDG Employee Portal - Phase 1 (Top 20 Leave Calendar)

A lightweight, standalone web prototype for **IDG's Executive Management Team (CEO, HRD, CFO, COO), Non-Executive Directors, and Key HQ Personnel** to view plotted leaves at a glance, without relying on Microsoft Teams or Microsoft 365 licenses.

Designed to live on an IDG company subdomain (for example, `portal.idg-security.com`) on IDG's own web server, with a clean navigation path for **Phase 2 Operational Reports** (Weekly, Monthly, and Quarterly web forms).

## Key Features (Phase 1 Prototype)

- **Month Calendar with Spanning Bars (Default View):** Displays `Mon - Sun` weeks with ISO week numbers (`Week 48`, `Week 49`, ...) and continuous multi-day spanning bars (`Marcus on Leave`, `Elena on Leave`) wrapping cleanly across weeks.
- **Name + Dates Only:** Mirrors HRIS self-service plotted leaves directly without redundant approval workflows or leave-type clutter.
- **Multiple Views:** Switch between **Month**, **Week**, **Agenda**, and a **20-Person Horizontal Timeline** with daily out counts.
- **Selected Day Panel:** Click any date to see exactly who is on leave and how many leaders are available.
- **View-Only (SMT) by Default + HQ Admin PIN:** Opens in safe read-only oversight mode for executives. Click **HQ Admin** in the top bar (demo PIN: `1234`) to unlock:
  - Plotting, editing, and deleting leaves (with 6-second Undo toast)
  - Managing the **Top 20 Roster** (Executive Management, Non-Executive Directors, Key HQ Personnel)
  - **1-Click HRIS CSV Import** (filters automatically to Top 20 members, skips duplicates, includes a downloadable sample CSV template)
  - Exporting monthly CSV schedules and JSON backups
- **Light, Dark, and High-Contrast Themes:** Accessible Fluent-inspired layout that adapts cleanly to desktop, laptop, and mobile screens.

## Running Locally

No build tools or server backend are required for the prototype. Open `index.html` directly in a browser, or run a quick local static server:

```powershell
python -m http.server 8770
```

Then visit `http://127.0.0.1:8770/index.html`.

## Files

- `index.html` - Portal shell, views, and native `<dialog>` overlays
- `styles.css` - Responsive Light / Dark / High-Contrast design system
- `data.js` - Preselected Top 20 roster and dynamic sample leaves
- `app.js` - Spanning calendar engine, HQ Admin PIN lock, HRIS CSV import, and local persistence
- `smt-leave-calendar-flowchart.png` - Plain-language workflow overview for stakeholders
