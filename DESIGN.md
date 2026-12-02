---
name: IDG Shared Calendar Portal
description: Authoritative executive leave oversight portal pairing IDG Security's Obsidian and Tactical Navy command chrome with a calm, high-contrast 5-color leave calendar workspace.
colors:
  obsidian-bar: "#16181a"
  obsidian-border: "#2b3340"
  tactical-navy: "#0d1d34"
  tactical-navy-deep: "#0b192d"
  tactical-navy-mid: "#113664"
  tactical-navy-border: "#1e3557"
  tactical-ink-soft: "#d6e2f2"
  tactical-muted: "#93b4dc"
  idg-cobalt: "#1263c0"
  idg-cobalt-bright: "#60a5fa"
  idg-cobalt-hover: "#93c5fd"
  idg-navy: "#003057"
  idg-navy-hover: "#0a4676"
  idg-navy-soft: "#e7f0f9"
  canvas-mist: "#f7f7fa"
  surface-white: "#ffffff"
  surface-subtle: "#f4f6f9"
  ink-charcoal: "#1e2430"
  ink-slate: "#566074"
  border-cool: "#cbd5e1"
  border-strong: "#94a3b8"
  leave-annual: "#003057"
  leave-sick: "#b91c1c"
  leave-travel: "#0f5b78"
  leave-toil: "#6d28d9"
  leave-holiday: "#b45309"
  status-ok-bg: "#e7f6ee"
  status-ok-text: "#14532d"
  status-warn-bg: "#fff5e0"
  status-warn-text: "#734808"
  status-danger-bg: "#fef2f2"
  status-danger-text: "#9f1239"
typography:
  display:
    fontFamily: "'Manrope', 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "2.1rem"
    fontWeight: 800
    lineHeight: 1.14
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "'Manrope', 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.03em"
  title:
    fontFamily: "'Manrope', 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "1.15rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  body:
    fontFamily: "'Manrope', 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "normal"
  label:
    fontFamily: "'Manrope', 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0.01em"
  caption:
    fontFamily: "'Manrope', 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.72rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0.04em"
rounded:
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "12px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "18px"
  xl: "28px"
components:
  button-primary:
    backgroundColor: "{colors.tactical-navy-mid}"
    textColor: "{colors.surface-white}"
    rounded: "{rounded.xs}"
    padding: "6px 14px"
  button-primary-hover:
    backgroundColor: "{colors.idg-cobalt}"
  leave-bar:
    backgroundColor: "{colors.leave-annual}"
    textColor: "{colors.surface-white}"
    rounded: "{rounded.xs}"
    padding: "3px 6px"
  group-tag:
    backgroundColor: "{colors.surface-subtle}"
    textColor: "{colors.ink-charcoal}"
    rounded: "{rounded.pill}"
    padding: "2px 8px"
  panel-card:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.ink-charcoal}"
    rounded: "{rounded.md}"
    padding: "16px"
---

# Design System: IDG Shared Calendar Portal

## Overview

**Creative North Star: "The IDG Command Board"**
**Dial:** ENERGY 2 / RHYTHM 2 / MOTION 0

IDG Shared Calendar Portal pairs the dark architectural authority of IDG Security (`idg-security.com`) on the persistent navigation shell (Obsidian `#16181a` top bar, Tactical Navy `#0d1d34` sidebar, Cobalt `#1263c0` brand accents, and the halftone World Dot Map identity motif on Sign In) with a calm, high-contrast operational workspace where the calendar grid, roster tables, and admin tabs stay effortlessly scannable.

The system follows an Operate-first discipline. Controls stay predictable across desktop and mobile viewports, numerals use tabular alignment for clean date and headcount scanning, and every interactive element carries explicit state feedback and visible keyboard focus without ambient motion or decorative clutter.

**Key Characteristics:**
- Dark IDG command chrome (`Obsidian` top bar + `Tactical Navy` navigation) framing a calm, glare-free light operational workspace.
- Unambiguous separation between Leadership identity (neutral monochrome avatars and outlined group tags) and Leave Classification (5 solid WCAG AA colors).
- Centered `Code · Full Name` bar labels for fast recognition across multi-day spans.
- Halftone dotted world map motif (`WorldDotMap`) plotting IDG's 8 operating hubs on the split-screen Sign In page.
- Single unified brand theme (no Dark or High-Contrast theme switcher) with WCAG AA contrast and 44px mobile touch targets.

## Colors

### Brand Chrome (Inspired by `idg-security.com`)
- **Obsidian Bar** (`obsidian-bar`, `#16181a`): Sticky top command header with `2px` IDG Cobalt top hairline (`idg-cobalt`, `#1263c0`) and crisp `obsidian-border` (`#2b3340`).
- **Tactical Navy** (`tactical-navy`, `#0d1d34`): Left desktop sidebar and mobile workspace navigation bar with `tactical-navy-mid` (`#113664`) active state and `tactical-ink-soft` (`#d6e2f2`) text.
- **IDG Cobalt** (`idg-cobalt`, `#1263c0`) and **Cobalt Bright** (`idg-cobalt-bright`, `#60a5fa`): Brand highlights, Coverage Pulse KPI figures, active accents, and high-contrast focus rings on dark chrome (`#93c5fd`).

### Workspace Surfaces
- **Workspace Canvas & Cards:** `canvas-mist` (`#f7f7fa`) backdrop, `surface-white` (`#ffffff`) panels, `ink-charcoal` (`#1e2430`) primary text, `ink-slate` (`#566074`) secondary text, `idg-navy` (`#003057`) workspace accent.

### Semantic Leave Classifications
- **Annual Leave Navy** (`leave-annual`, `#003057`): Standard planned annual leave bars, pills, and Day Panel left accents.
- **Sick Leave Crimson** (`leave-sick`, `#b91c1c`): Medical and sick leave.
- **Business Travel Teal** (`leave-travel`, `#0f5b78`): Client visits, site audits, and executive travel.
- **TOIL Royal Purple** (`leave-toil`, `#6d28d9`): Time Off in Lieu and rotation recovery.
- **Holiday Cover Amber** (`leave-holiday`, `#b45309`): Public holiday and holiday cover schedules.

### Named Rules
**The One-Meaning Color Rule.** Saturated chromatic fills on calendar views and Day Panel rows encode Leave Classification only. Leadership Group tags (`BOD`, `EMT`, `SMT`, `HKP`) and `<Avatar>` badges use neutral monochrome slate so tier identity never collides visually with leave classifications.

**The Unified Brand Contrast Rule.** Every interactive state, focus ring, brand crest treatment, and navigation bar must remain WCAG AA compliant. Dark command chrome uses light-blue focus rings (`#93c5fd`); workspace surfaces use IDG Deep Navy focus rings (`#003057`).

## Typography

**Display & Body Font:** `'Manrope', 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif` (self-hosted via `@fontsource/manrope`, matching `idg-security.com`).

**Character:** Geometric, executive-grade sans-serif with clean optical weight steps (`400`, `500`, `600`, `700`, `800`) and `tabular-nums` on all dates, KPI counts, week tags, and 2-letter codes.

### Hierarchy
- **Display** (800 weight, `clamp(1.6rem, 2.5vw, 2.25rem)`, 1.14 line-height, -0.025em tracking): Sign-In brand hero headline.
- **Headline** (700 weight, 1.75rem desktop / 1.4rem mobile, 1.2 line-height, -0.03em tracking): Page headers (`Leave Calendar`, `Leadership Roster`, `HRIS & Admin`).
- **Title** (700 weight, 1.15rem, 1.3 line-height, -0.02em tracking): Date navigation headings, modal titles, and selected-day panel dates.
- **Body** (400-600 weight, 0.875rem, 1.45 line-height): Table cells, form labels, navigation links, and drawer facts.
- **Label & Caption** (600-700 weight, 0.72rem-0.78rem, 1.35 line-height): Centered leave bar text (`XX · Name`), uppercase table headers, week numbers, code badges, and legend swatches.

### Named Rules
**The Tabular Numerals Rule.** All calendar day numbers, ISO week tags, KPI figures, roster counts, and date ranges use `font-variant-numeric: tabular-nums` so columns never jitter during navigation.

## Layout

- **Sign In:** Two-column split layout (`1.15fr / 0.85fr`) pairing the Tactical Navy `WorldDotMap` brand pane with a focused Sign-In form pane, stacking cleanly at `<= 960px`.
- **Workspace:** Fixed `204px` Tactical Navy sidebar paired with a sticky `60px` Obsidian top bar and a fluid workspace capped at `1760px` (`26px 28px` padding). Calendar view pairs the main panel with a `244px-276px` Selected Day side panel on wide viewports (`> 1200px`), collapsing cleanly below `1200px` and switching to a horizontal Tactical Navy mobile tab bar at `<= 780px`.
- **Admin Workspace:** Organized into 4 focused sub-tabs (`HRIS Import & Backup`, `Portal Accounts`, `Auto-Notify`, `Audit Log`) so each operational task stays isolated and low-cognitive-load.

## Elevation & Depth

Workspace panels rely primarily on `1px` structural borders (`border-cool`) with a single hairline resting elevation (`0 1px 3px rgba(15, 23, 42, 0.05)`) to lift white cards softly off `canvas-mist`. Full drop shadows are reserved exclusively for modal dialogs, slide-over drawers, the Sign-In card, and floating Undo toasts.

Gradients are limited strictly to a single restrained diagonal Tactical Navy surface on the Sign-In brand pane (`linear-gradient(155deg, #16181a 0%, #0b192d 48%, #0f2c52 100%)`) to frame the `WorldDotMap` without radial glow stacking or glassmorphism.

## Shapes

Restrained rectangular geometry communicates operational precision: `4px` (`xs`) on leave bars and buttons, `6px` (`sm`) on nav items and agenda rows, `8px` (`md`) on primary panels and dialogs, `10px` (`lg`) on the Sign-In card, `12px` (`xl`) on the Sign-In brand frame, and `999px` (`pill`) strictly on status, group, count, and classification tags.

## Components

### Buttons & Guardrails
- **Shape:** `4px` radius with `44px` minimum height on mobile (`<= 780px`) across all buttons, inputs, selects, modal controls, and agenda rows.
- **Primary:** Tactical Navy (`#113664` -> `#1263c0` hover) with white text.
- **Danger (2-Step Armed):** Soft crimson tint at rest escalating to solid armed crimson on first click with 4-second auto-reset. Required on leave delete, roster removal, full JSON restore, account deactivation, and admin demotion.

### Chips, Avatars & Tags
- **Avatar (`<Person />`):** Neutral monochrome slate circle with 2-letter initials so avatars never clash with leave colors.
- **GroupTag:** Neutral outlined pill (`surface-subtle`, `border-strong`, `ink-charcoal`) for `BOD`, `EMT`, `SMT`, and `HKP`.
- **LeaveTypeTag:** Solid semantic pill in the five leave-classification colors with white text.
- **Centered Leave Bar (Signature Component):** Multi-day spanning bar (`4px` radius, `0.78rem` semibold white text, horizontally centered `XX · Full Name`, colored by Leave Classification).

### Interactive Coverage Pulse
- Compact summary strip above the calendar displaying `Out Today` (click to jump to Today), `Starting Next 7 Days`, and `Peak Overlap` (interactive pill that jumps directly to the month's highest-overlap date).

## Do's and Don'ts

### Do:
- **Do** keep leave bars, classification tags, and Day Panel row accents in the 5 semantic colors while keeping Leadership Group tags and avatars neutral.
- **Do** center `XX · Full Name` inside all Month, Week, and Timeline leave bars.
- **Do** render server save errors inline inside `<dialog>` modals rather than relying on toasts behind the browser Top Layer.
- **Do** enforce `44px` minimum tap targets on all interactive controls at `<= 780px` and keep the Leave Classification legend visible on mobile.
- **Do** maintain WCAG AA contrast (4.5:1 text, 3:1 boundaries & focus rings) across dark command chrome and light workspace surfaces.

### Don't:
- **Don't** stack radial glows, decorative status dots, or unexplained acronym capsules on static branding surfaces.
- **Don't** color-code Leadership Group pills or avatars with the same fills as Leave Classifications.
- **Don't** execute destructive admin actions (JSON restore, account deactivation, role demotion) on a single unconfirmed click.
- **Don't** use em dashes or `"Top 20"` terminology anywhere in UI copy or documentation.
- **Don't** add operational supervisor reporting tabs to this leadership calendar portal.
