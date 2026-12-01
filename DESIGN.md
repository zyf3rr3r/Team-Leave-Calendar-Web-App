---
name: IDG Shared Calendar Portal
description: Calm, high-contrast executive leave oversight portal with unambiguous 5-color leave classification semantics.
colors:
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
  headline:
    fontFamily: "Segoe UI, system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Segoe UI, system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "1.15rem"
    fontWeight: 650
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Segoe UI, system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "normal"
  label:
    fontFamily: "Segoe UI, system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0.01em"
rounded:
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "10px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "18px"
  xl: "28px"
components:
  button-primary:
    backgroundColor: "{colors.idg-navy}"
    textColor: "{colors.surface-white}"
    rounded: "{rounded.xs}"
    padding: "6px 14px"
  button-primary-hover:
    backgroundColor: "{colors.idg-navy-hover}"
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

**Creative North Star: "The Executive Operations Board"**

IDG Shared Calendar Portal is designed as a calm, authoritative operational board for senior leadership across Dubai HQ and regional offices. Every screen privileges immediate visual scanning over decoration: muted neutral surfaces hold the calendar grid and roster tables, while saturated color is reserved exclusively for the five leave classifications and primary actions.

The system follows an Operate-first discipline. Controls stay predictable across Light, Dark, and High-Contrast themes, numerals use tabular alignment for clean date and headcount scanning, and every interactive element carries explicit state feedback without ambient motion or ornamental shadows.

**Key Characteristics:**
- Neutral structural chrome paired with high-contrast 5-color leave classification bars.
- Unambiguous separation between Leadership Group identity (neutral outlined tags) and Leave Classification (solid WCAG AA bars and pills).
- Centered `Code · Full Name` bar labels for fast recognition across multi-day spans.
- Full parity across Light, Dark, and High-Contrast themes with 44px mobile touch targets.

## Colors

A disciplined neutral canvas anchored by IDG Deep Navy, with five semantic leave classification hues that each clear 4.5:1 contrast against white bar text.

### Primary
- **IDG Deep Navy** (`idg-navy`): Primary brand accent, active navigation state, primary action buttons, and Today's date highlight.
- **IDG Deep Navy Hover** (`idg-navy-hover`): Hover state for primary buttons and active calendar indicators.
- **IDG Navy Mist** (`idg-navy-soft`): Soft tint for selected calendar cells, active sidebar navigation, and active view-switcher pills.

### Secondary
- **Annual Leave Navy** (`leave-annual`): Standard planned annual leave bars and tags.
- **Sick Leave Crimson** (`leave-sick`): Medical and sick leave bars and tags.
- **Business Travel Teal** (`leave-travel`): Client visits, site audits, and executive travel bars and tags.
- **TOIL Royal Purple** (`leave-toil`): Time Off in Lieu and rotation recovery bars and tags.
- **Holiday Cover Amber** (`leave-holiday`): Public holiday and holiday cover schedule bars and tags.

### Neutral
- **Canvas Mist** (`canvas-mist`): Page workspace backdrop behind panels.
- **Surface White** (`surface-white`): Primary card, calendar, table, modal, and top-bar surface.
- **Surface Subtle** (`surface-subtle`): Header strips, table heads, weekend shading, and neutral group pills.
- **Ink Charcoal** (`ink-charcoal`): Primary headings, body copy, and date numerals.
- **Ink Slate** (`ink-slate`): Secondary descriptions, metadata, and muted labels (6.32:1 on white).
- **Border Cool** (`border-cool`) and **Border Strong** (`border-strong`): Structural grid dividers and crisp interactive control boundaries.

### Named Rules
**The One-Meaning Color Rule.** Saturated chromatic fills on calendar views encode Leave Classification only. Leadership Groups (`BOD`, `EMT`, `SMT`, `HKP`) use neutral outlined pills so tier identity never collides visually with leave types.

**The Three-Theme Token Rule.** Every semantic surface, bar, danger button, and toast action resolves from theme tokens across Light, Dark, and High-Contrast modes. Hardcoded hex overrides on interactive states are forbidden.

## Typography

**Display Font:** Segoe UI (with system-ui, -apple-system, BlinkMacSystemFont, sans-serif fallback)
**Body Font:** Segoe UI (with system-ui, -apple-system, BlinkMacSystemFont, sans-serif fallback)

**Character:** Crisp, familiar enterprise sans-serif tuned for dense operational tables, calendar grids, and cross-platform legibility with `tabular-nums` on all dates, counts, and 2-letter codes.

### Hierarchy
- **Headline** (650 weight, 1.75rem desktop / 1.4rem mobile, 1.2 line-height, -0.03em tracking): Page headers (`Leave Calendar`, `Leadership Roster`, `HRIS Import & Admin`).
- **Title** (650 weight, 1.15rem, 1.3 line-height, -0.02em tracking): Date navigation headings, modal titles, and selected-day panel dates.
- **Body** (400-600 weight, 0.875rem, 1.45 line-height): Table cells, form labels, navigation links, and drawer facts.
- **Label** (600-700 weight, 0.75rem-0.78rem, 1.35 line-height): Centered leave bar text (`XX · Name`), week numbers, code badges, and legend swatches.

### Named Rules
**The Tabular Numerals Rule.** All calendar day numbers, ISO week tags, roster counts, and date ranges use `font-variant-numeric: tabular-nums` so columns never jitter during navigation.

## Layout

Desktop uses a fixed `204px` left sidebar paired with a sticky `60px` top bar and a fluid workspace capped at `1760px` (`26px 28px` padding). The Calendar view pairs the main calendar panel with a `244px-276px` Selected Day side panel on wide viewports (`> 1200px`), collapsing into a single column at `<= 1200px` and switching to a horizontal scrollable mobile tab bar (`<= 780px`). Timeline view hides the side panel to give the 31-day horizontal grid full width (`220px` sticky member column + `minmax(28px, 1fr)` day columns).

## Elevation & Depth

Surfaces are flat by default and rely on crisp `1px` borders (`border-cool`) and subtle surface-value shifts (`canvas-mist` to `surface-white`) for structural separation. Drop shadows are strictly reserved for modal dialogs, slide-over drawers, and floating Undo toasts.

### Shadow Vocabulary
- **Dialog & Toast Elevation** (`box-shadow: 0 12px 28px rgba(15, 23, 42, 0.22)` in Light, `0 14px 32px rgba(0, 0, 0, 0.5)` in Dark, `0 0 0 2px #ffffff` in High Contrast): Applied exclusively to overlays (`<dialog>`) and floating toasts.

### Named Rules
**The Flat-By-Default Rule.** Calendar panels, roster tables, and admin cards sit flat on the canvas with 1px borders; only overlays and floating toasts cast elevation shadows.

## Shapes

Restrained rectangular geometry communicates operational precision: `4px` (`xs`) on leave bars and compact date buttons, `6px` (`sm`) on nav items and agenda cards, `8px` (`md`) on primary panels and dialogs, `10px` (`lg`) on the centered Login card, and `999px` (`pill`) strictly on status/group/classification tags.

## Components

### Buttons
- **Shape:** Subtle rounded rectangle (4px radius) with 44px minimum height on mobile (`<= 780px`).
- **Primary:** IDG Deep Navy fill (`idg-navy`) with white text for primary actions (`Plot Leave`, `Add Member`, `Save Leave`, `Sign In`).
- **Danger (2-Step Armed):** Soft crimson tint at rest (`status-danger-bg` / `status-danger-text`) escalating to solid armed crimson on first click with 4-second auto-reset.

### Chips & Tags
- **GroupTag:** Neutral outlined pill (`surface-subtle` background, `border-strong` 1px border, `ink-charcoal` text) for `BOD`, `EMT`, `SMT`, and `HKP`.
- **LeaveTypeTag:** Solid semantic pill in the five leave-classification colors with white text.
- **Code Badge:** Compact rectangular badge (`5px` radius, `700` weight) displaying each leader's 2-letter abbreviation (`MV`, `NH`, `GW`).

### Cards / Containers
- **Corner Style:** `8px` radius (`10px` on Login card).
- **Background:** `surface-white` on `canvas-mist`.
- **Border:** `1px solid` `border-cool` with internal `12px-18px` padding.

### Inputs / Fields
- **Style:** Fluent UI v9 inputs and selects with single clean chevron, explicit labels, inline validation messages, and `44px` minimum mobile touch height.
- **Focus:** `2px solid` accent focus ring with `2px` offset (`:focus-visible`).

### Navigation
- **Desktop:** Sticky `60px` top bar with `<BrandLogo />` + `IDG Shared Calendar Portal` wordmark, signed-in identity pill, `Sign Out`, and theme toggle; `204px` left sidebar with `Leave Calendar`, `Leadership Roster`, and `HRIS Import` (HQ Admin only).
- **Mobile (`<= 780px`):** Horizontal scrollable workspace tabs (`44px` min-height) below the sticky top bar.

### Centered Leave Bar (Signature Component)
- Multi-day spanning bar in Month, Week, and Timeline views (`4px` radius, `0.78rem` semibold white text, horizontally centered `XX · Full Name`, colored by Leave Classification with 1px white outline in High Contrast mode).

## Do's and Don'ts

### Do:
- **Do** keep leave bars and classification tags in the 5 semantic colors while keeping Leadership Group tags neutral and outlined.
- **Do** center `XX · Full Name` inside all Month, Week, and Timeline leave bars.
- **Do** enforce `44px` minimum tap targets on all interactive controls at `<= 780px`.
- **Do** maintain WCAG AA contrast (4.5:1 text, 3:1 boundaries) across Light, Dark, and High-Contrast themes.

### Don't:
- **Don't** add gradients, glassmorphism, decorative glows, or endless pulse animations.
- **Don't** color-code Leadership Group pills with the same fills as Leave Classifications.
- **Don't** use em dashes or `"Top 20"` terminology anywhere in UI copy.
- **Don't** add operational supervisor reporting tabs to this leadership calendar portal.
