(function () {
  "use strict";

  const STORAGE_KEY = "idg_employee_portal_leave_v3";
  const PIN_KEY = "idg_employee_portal_pin_v1";
  const ADMIN_SESSION_KEY = "idg_employee_portal_admin_unlocked";
  const THEME_KEY = "idg_employee_portal_theme_v1";
  const DEFAULT_PIN = "1234";
  const MAX_MONTH_LANES = 3;
  const MAX_WEEK_LANES = 10;
  const GROUPS = window.PORTAL_GROUPS || {
    exec: "Executive Management",
    directors: "Non-Executive Directors",
    hq: "Key HQ Personnel"
  };
  const GROUP_ORDER = ["exec", "directors", "hq"];
  const DOW_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const THEMES = ["light", "dark", "contrast"];

  const els = {
    appTheme: document.getElementById("appTheme"),
    accessStatusPill: document.getElementById("accessStatusPill"),
    btnAdminToggle: document.getElementById("btnAdminToggle"),
    btnThemeToggle: document.getElementById("btnThemeToggle"),
    iconMoon: document.getElementById("iconMoon"),
    iconSun: document.getElementById("iconSun"),
    iconContrast: document.getElementById("iconContrast"),
    navItems: Array.from(document.querySelectorAll(".nav-item[data-screen]")),
    mobileTabs: Array.from(document.querySelectorAll(".mobile-tab[data-screen]")),
    navRosterCount: document.getElementById("navRosterCount"),
    navAdminItem: document.getElementById("navAdminItem"),
    mobileAdminTab: document.getElementById("mobileAdminTab"),
    mainContent: document.getElementById("mainContent"),
    screens: {
      calendar: document.getElementById("screenCalendar"),
      roster: document.getElementById("screenRoster"),
      admin: document.getElementById("screenAdmin"),
      reports: document.getElementById("screenReports")
    },
    calendarLayout: document.getElementById("calendarLayout"),
    btnPlotLeave: document.getElementById("btnPlotLeave"),
    btnPrevPeriod: document.getElementById("btnPrevPeriod"),
    btnNextPeriod: document.getElementById("btnNextPeriod"),
    btnToday: document.getElementById("btnToday"),
    periodTitle: document.getElementById("periodTitle"),
    viewButtons: Array.from(document.querySelectorAll("[data-cal-view]")),
    btnMobileFilters: document.getElementById("btnMobileFilters"),
    calendarFiltersBar: document.getElementById("calendarFiltersBar"),
    filterGroup: document.getElementById("filterGroup"),
    searchPerson: document.getElementById("searchPerson"),
    btnClearFilters: document.getElementById("btnClearFilters"),
    lastSyncHint: document.getElementById("lastSyncHint"),
    calendarSurface: document.getElementById("calendarSurface"),
    dayPanel: document.getElementById("dayPanel"),
    btnAddMember: document.getElementById("btnAddMember"),
    rosterActionHead: document.getElementById("rosterActionHead"),
    rosterTableBody: document.getElementById("rosterTableBody"),
    rosterFooterSummary: document.getElementById("rosterFooterSummary"),
    rosterEditHint: document.getElementById("rosterEditHint"),
    csvDateFormat: document.getElementById("csvDateFormat"),
    hrisCsvInput: document.getElementById("hrisCsvInput"),
    btnChooseCsv: document.getElementById("btnChooseCsv"),
    btnDownloadTemplate: document.getElementById("btnDownloadTemplate"),
    importPreview: document.getElementById("importPreview"),
    btnExportMonthCsv: document.getElementById("btnExportMonthCsv"),
    btnExportJson: document.getElementById("btnExportJson"),
    btnImportJson: document.getElementById("btnImportJson"),
    jsonBackupInput: document.getElementById("jsonBackupInput"),
    newPinInput: document.getElementById("newPinInput"),
    btnUpdatePin: document.getElementById("btnUpdatePin"),
    btnResetDemo: document.getElementById("btnResetDemo"),
    detailDialog: document.getElementById("detailDialog"),
    detailDialogTitle: document.getElementById("detailDialogTitle"),
    detailDialogSub: document.getElementById("detailDialogSub"),
    btnCloseDetail: document.getElementById("btnCloseDetail"),
    detailDialogBody: document.getElementById("detailDialogBody"),
    detailDialogActions: document.getElementById("detailDialogActions"),
    btnDetailEdit: document.getElementById("btnDetailEdit"),
    btnDetailDelete: document.getElementById("btnDetailDelete"),
    leaveDialog: document.getElementById("leaveDialog"),
    leaveDialogTitle: document.getElementById("leaveDialogTitle"),
    btnCloseLeaveDialog: document.getElementById("btnCloseLeaveDialog"),
    leaveForm: document.getElementById("leaveForm"),
    editLeaveId: document.getElementById("editLeaveId"),
    leaveMemberSelect: document.getElementById("leaveMemberSelect"),
    leaveStartInput: document.getElementById("leaveStartInput"),
    leaveEndInput: document.getElementById("leaveEndInput"),
    leaveDurationSummary: document.getElementById("leaveDurationSummary"),
    leaveNotesInput: document.getElementById("leaveNotesInput"),
    leaveOverlapNote: document.getElementById("leaveOverlapNote"),
    leaveFormError: document.getElementById("leaveFormError"),
    btnCancelLeave: document.getElementById("btnCancelLeave"),
    btnSaveLeave: document.getElementById("btnSaveLeave"),
    memberDialog: document.getElementById("memberDialog"),
    memberDialogTitle: document.getElementById("memberDialogTitle"),
    btnCloseMemberDialog: document.getElementById("btnCloseMemberDialog"),
    memberForm: document.getElementById("memberForm"),
    editMemberId: document.getElementById("editMemberId"),
    memberNameInput: document.getElementById("memberNameInput"),
    memberRoleInput: document.getElementById("memberRoleInput"),
    memberGroupSelect: document.getElementById("memberGroupSelect"),
    memberOfficeInput: document.getElementById("memberOfficeInput"),
    memberFormError: document.getElementById("memberFormError"),
    btnCancelMember: document.getElementById("btnCancelMember"),
    btnSaveMember: document.getElementById("btnSaveMember"),
    pinDialog: document.getElementById("pinDialog"),
    btnClosePinDialog: document.getElementById("btnClosePinDialog"),
    pinForm: document.getElementById("pinForm"),
    pinInput: document.getElementById("pinInput"),
    pinError: document.getElementById("pinError"),
    btnCancelPin: document.getElementById("btnCancelPin"),
    toast: document.getElementById("toast"),
    toastText: document.getElementById("toastText"),
    btnToastUndo: document.getElementById("btnToastUndo")
  };

  const todayDate = new Date();
  const todayIso = formatIso(todayDate);
  const initialIsMobile =
    typeof window !== "undefined" && window.matchMedia && window.matchMedia("(max-width: 780px)").matches;

  const state = {
    roster: [],
    leaves: [],
    lastSyncAt: "",
    screen: "calendar",
    calView: initialIsMobile ? "agenda" : "month",
    viewYear: todayDate.getFullYear(),
    viewMonth: todayDate.getMonth(),
    selectedDate: todayIso,
    filterGroup: "all",
    searchQuery: "",
    mobileFiltersOpen: false,
    isAdmin: sessionStorage.getItem(ADMIN_SESSION_KEY) === "1",
    theme: "light",
    activeDetailLeaveId: null,
    deleteArmedId: null,
    removeMemberArmedId: null,
    removeMemberTimer: null,
    resetArmed: false,
    pendingImportRows: [],
    toastTimer: null,
    undoSnapshot: null,
    lastDialogTrigger: null
  };

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatIso(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function parseIso(iso) {
    if (!iso || typeof iso !== "string") return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
    if (!match) return null;
    const y = Number(match[1]);
    const m = Number(match[2]) - 1;
    const d = Number(match[3]);
    const dt = new Date(y, m, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== m || dt.getDate() !== d) return null;
    return dt;
  }

  function addDays(date, days) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    d.setDate(d.getDate() + days);
    return d;
  }

  function diffCalendarDays(startIso, endIso) {
    const a = parseIso(startIso);
    const b = parseIso(endIso);
    if (!a || !b || b < a) return 0;
    return Math.round((b - a) / 86400000) + 1;
  }

  function countWeekdays(startIso, endIso) {
    const a = parseIso(startIso);
    const b = parseIso(endIso);
    if (!a || !b || b < a) return 0;
    let count = 0;
    for (let cur = new Date(a); cur <= b; cur.setDate(cur.getDate() + 1)) {
      const dow = cur.getDay();
      if (dow !== 0 && dow !== 6) count += 1;
    }
    return count;
  }

  function getMondayOfWeek(date) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const day = d.getDay();
    const offset = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + offset);
    return d;
  }

  function getIsoWeek(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  }

  function formatMonthYear(year, month) {
    return new Date(year, month, 1).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric"
    });
  }

  function formatShortDate(iso) {
    const d = parseIso(iso);
    if (!d) return iso || "";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  function formatFullDate(iso) {
    const d = parseIso(iso);
    if (!d) return iso || "";
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    });
  }

  function formatRange(startIso, endIso) {
    if (startIso === endIso) return formatShortDate(startIso);
    const a = parseIso(startIso);
    const b = parseIso(endIso);
    if (!a || !b) return `${startIso} to ${endIso}`;
    if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
      const mon = a.toLocaleDateString("en-US", { month: "short" });
      return `${mon} ${a.getDate()} - ${b.getDate()}`;
    }
    return `${formatShortDate(startIso)} - ${formatShortDate(endIso)}`;
  }

  function getInitials(name) {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function getShortName(name) {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (parts.length <= 1) return parts[0] || "";
    return `${parts[0][0]}. ${parts[parts.length - 1]}`;
  }

  function getTierClass(group) {
    if (group === "exec") return "tier-exec";
    if (group === "directors") return "tier-directors";
    return "tier-hq";
  }

  function generateId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function getStoredPin() {
    const stored = localStorage.getItem(PIN_KEY);
    return stored && stored.trim().length >= 4 ? stored.trim() : DEFAULT_PIN;
  }

  function cloneSnapshot() {
    return {
      roster: state.roster.map((m) => ({ ...m })),
      leaves: state.leaves.map((l) => ({ ...l })),
      lastSyncAt: state.lastSyncAt
    };
  }

  function loadData() {
    const fallbackRoster = (window.PORTAL_DEFAULT_ROSTER || []).map((m) => ({ ...m }));
    const fallbackLeaves =
      typeof window.buildDefaultPortalLeaves === "function"
        ? window.buildDefaultPortalLeaves(todayDate)
        : [];

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        state.roster = fallbackRoster;
        state.leaves = fallbackLeaves;
        state.lastSyncAt = "";
        saveData();
        return;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.roster) || !Array.isArray(parsed.leaves)) {
        state.roster = fallbackRoster;
        state.leaves = fallbackLeaves;
        state.lastSyncAt = "";
        saveData();
        return;
      }
      state.roster = parsed.roster
        .filter((m) => m && m.id && m.name)
        .map((m) => ({
          id: String(m.id),
          name: String(m.name).trim(),
          role: String(m.role || "Leadership").trim(),
          office: String(m.office || "Dubai HQ").trim(),
          group: GROUPS[m.group] ? m.group : "hq"
        }));
      const memberIds = new Set(state.roster.map((m) => m.id));
      state.leaves = parsed.leaves
        .filter((l) => l && l.id && memberIds.has(l.memberId) && parseIso(l.start) && parseIso(l.end))
        .map((l) => ({
          id: String(l.id),
          memberId: String(l.memberId),
          start: l.start <= l.end ? l.start : l.end,
          end: l.start <= l.end ? l.end : l.start,
          notes: String(l.notes || "").trim()
        }));
      state.lastSyncAt = typeof parsed.lastSyncAt === "string" ? parsed.lastSyncAt : "";
    } catch (_err) {
      state.roster = fallbackRoster;
      state.leaves = fallbackLeaves;
      state.lastSyncAt = "";
    }
  }

  function saveData() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          roster: state.roster,
          leaves: state.leaves,
          lastSyncAt: state.lastSyncAt
        })
      );
    } catch (_err) {
      // Ignore storage quota errors in restricted environments
    }
  }

  function initTheme() {
    const params = new URLSearchParams(window.location.search);
    const paramTheme = params.get("theme");
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (THEMES.includes(paramTheme)) {
      applyTheme(paramTheme, false);
    } else if (THEMES.includes(savedTheme)) {
      applyTheme(savedTheme, false);
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      applyTheme("dark", false);
    } else {
      applyTheme("light", false);
    }
  }

  function applyTheme(theme, persist = true) {
    state.theme = THEMES.includes(theme) ? theme : "light";
    els.appTheme.setAttribute("data-theme", state.theme);
    els.iconMoon.classList.toggle("is-hidden", state.theme !== "light");
    els.iconSun.classList.toggle("is-hidden", state.theme !== "dark");
    els.iconContrast.classList.toggle("is-hidden", state.theme !== "contrast");

    const nextMap = {
      light: "Switch to dark theme",
      dark: "Switch to high contrast theme",
      contrast: "Switch to light theme"
    };
    els.btnThemeToggle.setAttribute("aria-label", nextMap[state.theme]);
    if (persist) {
      localStorage.setItem(THEME_KEY, state.theme);
    }
  }

  function cycleTheme() {
    const idx = THEMES.indexOf(state.theme);
    applyTheme(THEMES[(idx + 1) % THEMES.length], true);
  }

  function showToast(message, snapshotForUndo = null) {
    if (state.toastTimer) {
      clearTimeout(state.toastTimer);
      state.toastTimer = null;
    }
    state.undoSnapshot = snapshotForUndo;
    els.toastText.textContent = message;
    els.btnToastUndo.classList.toggle("is-hidden", !snapshotForUndo);
    els.toast.classList.remove("is-hidden");
    state.toastTimer = setTimeout(() => {
      els.toast.classList.add("is-hidden");
      state.undoSnapshot = null;
    }, snapshotForUndo ? 6000 : 3400);
  }

  function getMemberMap() {
    const map = new Map();
    state.roster.forEach((m, idx) => map.set(m.id, { ...m, _idx: idx }));
    return map;
  }

  function getFilteredRoster() {
    const q = state.searchQuery.trim().toLowerCase();
    return state.roster.filter((m) => {
      if (state.filterGroup !== "all" && m.group !== state.filterGroup) return false;
      if (q) {
        const hay = `${m.name} ${m.role} ${m.office}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function getFilteredLeaves() {
    const visibleIds = new Set(getFilteredRoster().map((m) => m.id));
    return state.leaves.filter((l) => visibleIds.has(l.memberId));
  }

  function syncAdminChrome() {
    const isAdmin = state.isAdmin;
    els.accessStatusPill.textContent = isAdmin ? "HQ Admin" : "View-Only (SMT)";
    els.accessStatusPill.classList.toggle("is-admin", isAdmin);
    els.btnAdminToggle.textContent = isAdmin ? "Lock Admin" : "HQ Admin";
    els.btnPlotLeave.classList.toggle("is-hidden", !isAdmin);
    els.navAdminItem.classList.toggle("is-hidden", !isAdmin);
    els.mobileAdminTab.classList.toggle("is-hidden", !isAdmin);
    els.btnAddMember.classList.toggle("is-hidden", !isAdmin);
    els.rosterActionHead.classList.toggle("is-hidden", !isAdmin);
    els.rosterEditHint.textContent = isAdmin
      ? "HQ Admin unlocked: you can add, edit, or remove roster members"
      : "Unlock HQ Admin to edit roster";

    if (!isAdmin && state.screen === "admin") {
      state.screen = "calendar";
    }
  }

  function syncSyncHint() {
    els.lastSyncHint.textContent = state.lastSyncAt
      ? `Last imported: ${state.lastSyncAt}`
      : "Plotted from HRIS";
  }

  function updateClearFiltersButton() {
    const hasFilters = state.filterGroup !== "all" || state.searchQuery.trim() !== "";
    els.btnClearFilters.classList.toggle("is-hidden", !hasFilters);
  }

  function setScreen(screenName) {
    if (screenName === "admin" && !state.isAdmin) {
      screenName = "calendar";
    }
    if (!els.screens[screenName]) return;
    state.screen = screenName;
    Object.keys(els.screens).forEach((key) => {
      els.screens[key].classList.toggle("is-hidden", key !== screenName);
    });
    els.navItems.forEach((btn) => {
      if (btn.dataset.screen === screenName) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });
    els.mobileTabs.forEach((btn) => {
      if (btn.dataset.screen === screenName) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });
    renderCurrentScreen();
  }

  function renderAll() {
    syncAdminChrome();
    syncSyncHint();
    els.navRosterCount.textContent = String(state.roster.length);
    updateClearFiltersButton();
    setScreen(state.screen);
  }

  function renderCurrentScreen() {
    if (state.screen === "calendar") {
      renderCalendarScreen();
    } else if (state.screen === "roster") {
      renderRosterScreen();
    }
  }

  function buildWeekSegments(weekDays, leaves, memberMap) {
    const weekStartIso = formatIso(weekDays[0]);
    const weekEndIso = formatIso(weekDays[6]);
    const segments = [];

    leaves.forEach((leave) => {
      if (leave.end < weekStartIso || leave.start > weekEndIso) return;
      const member = memberMap.get(leave.memberId);
      if (!member) return;

      const clampedStart = leave.start < weekStartIso ? weekStartIso : leave.start;
      const clampedEnd = leave.end > weekEndIso ? weekEndIso : leave.end;
      const startDt = parseIso(clampedStart);
      const endDt = parseIso(clampedEnd);
      const colStart = Math.round((startDt - weekDays[0]) / 86400000) + 1;
      const colEnd = Math.round((endDt - weekDays[0]) / 86400000) + 1;
      const colSpan = Math.max(1, colEnd - colStart + 1);

      segments.push({
        leave,
        member,
        colStart,
        colEnd,
        colSpan,
        clipLeft: leave.start < weekStartIso,
        clipRight: leave.end > weekEndIso
      });
    });

    segments.sort((a, b) => {
      if (a.colStart !== b.colStart) return a.colStart - b.colStart;
      if (b.colSpan !== a.colSpan) return b.colSpan - a.colSpan;
      return a.member.name.localeCompare(b.member.name);
    });

    const lanes = [];
    segments.forEach((seg) => {
      let placed = -1;
      for (let i = 0; i < lanes.length; i += 1) {
        if (lanes[i] < seg.colStart) {
          placed = i;
          lanes[i] = seg.colEnd;
          break;
        }
      }
      if (placed === -1) {
        placed = lanes.length;
        lanes.push(seg.colEnd);
      }
      seg.lane = placed;
    });

    return { segments, laneCount: lanes.length };
  }

  function renderWeekRowHtml(weekDays, leaves, memberMap, options) {
    const {
      isWeekView = false,
      activeMonth = state.viewMonth,
      maxLanes = MAX_MONTH_LANES
    } = options || {};

    const isoWeek = getIsoWeek(weekDays[0]);
    const { segments, laneCount } = buildWeekSegments(weekDays, leaves, memberMap);
    const visibleSegments = segments.filter((s) => s.lane < maxLanes);
    const hiddenSegments = segments.filter((s) => s.lane >= maxLanes);

    const overflowByCol = [0, 0, 0, 0, 0, 0, 0];
    hiddenSegments.forEach((seg) => {
      for (let col = seg.colStart; col <= seg.colEnd; col += 1) {
        overflowByCol[col - 1] += 1;
      }
    });
    const hasOverflow = overflowByCol.some((n) => n > 0);
    const visibleLaneCount = Math.min(laneCount, maxLanes);
    const baseMinHeight = isWeekView ? 220 : 116;
    const computedHeight = Math.max(
      baseMinHeight,
      40 + visibleLaneCount * 28 + (hasOverflow ? 24 : 8)
    );

    const dayCellsHtml = weekDays
      .map((dt, idx) => {
        const iso = formatIso(dt);
        const dow = dt.getDay();
        const isOff = dow === 0 || dow === 6;
        const isOther = !isWeekView && dt.getMonth() !== activeMonth;
        const isToday = iso === todayIso;
        const isSelected = iso === state.selectedDate;

        const classes = ["week-day-cell"];
        if (isWeekView) classes.push("week-view-cell");
        if (isOff) classes.push("is-off");
        if (isOther) classes.push("is-other");
        if (isToday) classes.push("is-today");
        if (isSelected) classes.push("is-selected");

        const weekTag = idx === 0 ? `<span class="week-num-tag">Week ${isoWeek}</span>` : "";
        const dayLabel = isWeekView ? `${DOW_LABELS[idx]} ${dt.getDate()}` : String(dt.getDate());
        const currentAttr = isToday ? ' aria-current="date"' : "";

        return `
          <div class="${classes.join(" ")}" data-select-date="${iso}" style="min-height:${computedHeight}px">
            <div class="day-cell-top">
              ${weekTag}
              <button type="button" class="day-num-btn" data-select-date="${iso}" aria-pressed="${String(isSelected)}"${currentAttr} aria-label="${escapeHtml(formatFullDate(iso))}">${escapeHtml(dayLabel)}</button>
            </div>
          </div>
        `;
      })
      .join("");

    const barsHtml = visibleSegments
      .map((seg) => {
        const label =
          isWeekView || seg.colSpan >= 2
            ? seg.member.name
            : getShortName(seg.member.name);
        const barClasses = ["span-bar", getTierClass(seg.member.group)];
        if (seg.clipLeft) barClasses.push("clip-left");
        if (seg.clipRight) barClasses.push("clip-right");
        const title = `${seg.member.name} (${seg.member.role}) - ${formatRange(seg.leave.start, seg.leave.end)}`;

        return `
          <button
            type="button"
            class="${barClasses.join(" ")}"
            data-open-leave="${escapeHtml(seg.leave.id)}"
            title="${escapeHtml(title)}"
            aria-label="${escapeHtml(title)}"
            style="grid-column:${seg.colStart} / span ${seg.colSpan};grid-row:${seg.lane + 1};"
          >${escapeHtml(label)}</button>
        `;
      })
      .join("");

    const moreRowHtml = hasOverflow
      ? `<div class="week-more-row">${overflowByCol
          .map((count, colIdx) => {
            if (!count) return "";
            const iso = formatIso(weekDays[colIdx]);
            return `<button type="button" class="more-link-btn" data-select-date="${iso}" style="grid-column:${colIdx + 1};">+${count} more</button>`;
          })
          .join("")}</div>`
      : "";

    return `
      <div class="week-row">
        <div class="week-bg-grid">${dayCellsHtml}</div>
        <div class="week-bars-layer">${barsHtml}</div>
        ${moreRowHtml}
      </div>
    `;
  }

  function renderTimelineIntoSurface(filteredRoster, filteredLeaves) {
    const year = state.viewYear;
    const month = state.viewMonth;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const monthStartIso = formatIso(new Date(year, month, 1));
    const monthEndIso = formatIso(new Date(year, month + 1, 0));

    els.periodTitle.textContent = `${formatMonthYear(year, month)} Timeline`;

    if (!filteredRoster.length) {
      els.calendarSurface.innerHTML =
        '<div class="empty">No Top 20 members match the current filter.</div>';
      return;
    }

    const dayInfos = [];
    for (let d = 1; d <= daysInMonth; d += 1) {
      const dt = new Date(year, month, d);
      const iso = formatIso(dt);
      const dow = dt.getDay();
      dayInfos.push({
        day: d,
        iso,
        dowShort: dt.toLocaleDateString("en-US", { weekday: "narrow" }),
        isOff: dow === 0 || dow === 6,
        isToday: iso === todayIso
      });
    }

    const dailyCounts = dayInfos.map((info) => {
      const ids = new Set();
      filteredLeaves.forEach((l) => {
        if (l.start <= info.iso && l.end >= info.iso) ids.add(l.memberId);
      });
      return ids.size;
    });

    const colsStyle = `grid-template-columns: 220px repeat(${daysInMonth}, minmax(26px, 1fr));`;
    let html = `<div class="coverage-scroll"><div class="tl-grid" style="${colsStyle}">`;

    html += `<div class="tl-corner"><span>Member</span><span>${filteredRoster.length}</span></div>`;
    dayInfos.forEach((info) => {
      const cls = `tl-day-head${info.isToday ? " is-today" : ""}`;
      html += `<div class="${cls}"><span class="tl-dow">${info.dowShort}</span><span class="tl-dom">${info.day}</span></div>`;
    });

    html += '<div class="tl-count-label" title="Amber cells mark 3 or more leaders on leave">Total out (3+ amber)</div>';
    dailyCounts.forEach((count) => {
      const cls = `tl-count-cell${count >= 3 ? " is-busy" : ""}`;
      html += `<div class="${cls}">${count || ""}</div>`;
    });

    GROUP_ORDER.forEach((groupKey) => {
      const groupMembers = filteredRoster.filter((m) => m.group === groupKey);
      if (!groupMembers.length) return;
      html += `<div class="tl-group-head">${escapeHtml(GROUPS[groupKey])} (${groupMembers.length})</div>`;

      groupMembers.forEach((member) => {
        const memberLeaves = filteredLeaves.filter(
          (l) => l.memberId === member.id && l.end >= monthStartIso && l.start <= monthEndIso
        );
        const tierCls = getTierClass(member.group);

        html += `
          <div class="tl-member-cell">
            <span class="avatar ${tierCls}" aria-hidden="true">${escapeHtml(getInitials(member.name))}</span>
            <div class="person">
              <div>
                <strong>${escapeHtml(member.name)}</strong>
                <small>${escapeHtml(member.role)}</small>
              </div>
            </div>
          </div>
        `;

        const slotsHtml = dayInfos
          .map((info) => {
            const cls = `tl-slot${info.isOff ? " is-off" : ""}${info.isToday ? " is-today" : ""}`;
            return `<div class="${cls}"></div>`;
          })
          .join("");

        const barsHtml = memberLeaves
          .map((l) => {
            const clampedStart = l.start < monthStartIso ? monthStartIso : l.start;
            const clampedEnd = l.end > monthEndIso ? monthEndIso : l.end;
            const startDay = parseIso(clampedStart).getDate();
            const endDay = parseIso(clampedEnd).getDate();
            const spanDays = endDay - startDay + 1;
            const leftPct = ((startDay - 1) / daysInMonth) * 100;
            const widthPct = (spanDays / daysInMonth) * 100;
            const title = `${member.name} (${member.role}): ${formatRange(l.start, l.end)}`;

            return `
              <button
                type="button"
                class="tl-bar ${tierCls}"
                data-open-leave="${escapeHtml(l.id)}"
                title="${escapeHtml(title)}"
                aria-label="${escapeHtml(title)}"
                style="left:calc(${leftPct.toFixed(4)}% + 2px);width:calc(${widthPct.toFixed(4)}% - 4px);"
              >${escapeHtml(spanDays >= 3 ? member.name : getShortName(member.name))}</button>
            `;
          })
          .join("");

        html += `<div class="tl-track" style="grid-column:2 / -1;grid-template-columns:repeat(${daysInMonth}, minmax(26px, 1fr));">${slotsHtml}${barsHtml}</div>`;
      });
    });

    html += '</div></div><div class="table-footer"><span>Click any bar to inspect leave dates.</span><span class="footer-right-note">Amber daily counts highlight 3+ leaders on leave</span></div>';
    els.calendarSurface.innerHTML = html;
  }

  function captureSurfaceFocusKey() {
    const active = document.activeElement;
    if (!active || !els.calendarSurface.contains(active)) return null;
    if (active.dataset.selectDate && active.classList.contains("day-num-btn")) {
      return `[data-select-date="${active.dataset.selectDate}"].day-num-btn`;
    }
    if (active.dataset.openLeave) {
      return `[data-open-leave="${active.dataset.openLeave}"]`;
    }
    return null;
  }

  function restoreSurfaceFocus(selector) {
    if (!selector) return;
    const target = els.calendarSurface.querySelector(selector);
    if (target) target.focus();
  }

  function renderCalendarScreen() {
    const focusKey = captureSurfaceFocusKey();

    els.viewButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.calView === state.calView));
    });
    els.calendarLayout.classList.toggle("is-timeline", state.calView === "timeline");

    const filteredRoster = getFilteredRoster();
    const filteredLeaves = getFilteredLeaves();
    const memberMap = getMemberMap();

    if (state.calView === "month") {
      els.periodTitle.textContent = formatMonthYear(state.viewYear, state.viewMonth);
      const firstOfMonth = new Date(state.viewYear, state.viewMonth, 1);
      const lastOfMonth = new Date(state.viewYear, state.viewMonth + 1, 0);
      const gridStart = getMondayOfWeek(firstOfMonth);
      const lastMonday = getMondayOfWeek(lastOfMonth);

      const weeks = [];
      for (let cur = new Date(gridStart); cur <= lastMonday; cur = addDays(cur, 7)) {
        const weekDays = [];
        for (let i = 0; i < 7; i += 1) {
          weekDays.push(addDays(cur, i));
        }
        weeks.push(weekDays);
      }

      const dowHeader = `<div class="cal-dow-row">${DOW_LABELS.map(
        (d) => `<div class="cal-dow-cell">${d}</div>`
      ).join("")}</div>`;

      const rowsHtml = weeks
        .map((weekDays) =>
          renderWeekRowHtml(weekDays, filteredLeaves, memberMap, {
            isWeekView: false,
            activeMonth: state.viewMonth,
            maxLanes: MAX_MONTH_LANES
          })
        )
        .join("");

      els.calendarSurface.innerHTML = dowHeader + rowsHtml;
    } else if (state.calView === "week") {
      const selDate = parseIso(state.selectedDate) || new Date(state.viewYear, state.viewMonth, 1);
      const monday = getMondayOfWeek(selDate);
      const weekDays = [];
      for (let i = 0; i < 7; i += 1) {
        weekDays.push(addDays(monday, i));
      }
      const weekStartIso = formatIso(weekDays[0]);
      const weekEndIso = formatIso(weekDays[6]);
      const isoWeek = getIsoWeek(weekDays[0]);
      els.periodTitle.textContent = `Week ${isoWeek} (${formatRange(weekStartIso, weekEndIso)})`;

      const dowHeader = `<div class="cal-dow-row">${DOW_LABELS.map(
        (d) => `<div class="cal-dow-cell">${d}</div>`
      ).join("")}</div>`;
      const rowHtml = renderWeekRowHtml(weekDays, filteredLeaves, memberMap, {
        isWeekView: true,
        activeMonth: monday.getMonth(),
        maxLanes: MAX_WEEK_LANES
      });
      els.calendarSurface.innerHTML = dowHeader + rowHtml;
    } else if (state.calView === "timeline") {
      renderTimelineIntoSurface(filteredRoster, filteredLeaves);
    } else {
      els.periodTitle.textContent = `${formatMonthYear(state.viewYear, state.viewMonth)} Agenda`;
      const monthStartIso = formatIso(new Date(state.viewYear, state.viewMonth, 1));
      const monthEndIso = formatIso(new Date(state.viewYear, state.viewMonth + 1, 0));

      const monthLeaves = filteredLeaves
        .filter((l) => l.end >= monthStartIso && l.start <= monthEndIso)
        .sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end));

      if (!monthLeaves.length) {
        els.calendarSurface.innerHTML =
          '<div class="empty">No leaves plotted for this month under the current filters.</div>';
      } else {
        els.calendarSurface.innerHTML = `<div class="agenda-list">${monthLeaves
          .map((l) => {
            const member = memberMap.get(l.memberId);
            if (!member) return "";
            const days = diffCalendarDays(l.start, l.end);
            const tierCls = getTierClass(member.group);
            return `
              <button type="button" class="agenda-card" data-open-leave="${escapeHtml(l.id)}">
                <div class="person">
                  <span class="avatar ${tierCls}" aria-hidden="true">${escapeHtml(getInitials(member.name))}</span>
                  <div>
                    <strong>${escapeHtml(member.name)}</strong>
                    <small>${escapeHtml(member.role)}${l.notes ? ` · ${escapeHtml(l.notes)}` : ""}</small>
                  </div>
                </div>
                <div class="agenda-card-meta">
                  <span class="group-tag ${tierCls}">${escapeHtml(GROUPS[member.group] || "Key HQ")}</span>
                  <span class="agenda-dates">${escapeHtml(formatRange(l.start, l.end))} (${days}d)</span>
                </div>
              </button>
            `;
          })
          .join("")}</div>`;
      }
    }

    if (state.calView !== "timeline") {
      renderDayPanel();
    }
    restoreSurfaceFocus(focusKey);
  }

  function renderDayPanel() {
    const selIso = state.selectedDate;
    const selDt = parseIso(selIso) || todayDate;
    const isToday = selIso === todayIso;
    const weekday = selDt.toLocaleDateString("en-US", { weekday: "long" });
    const monthDay = selDt.toLocaleDateString("en-US", { month: "long", day: "numeric" });

    const filteredRoster = getFilteredRoster();
    const filteredLeaves = getFilteredLeaves();
    const memberMap = getMemberMap();

    const dayLeaves = filteredLeaves
      .filter((l) => l.start <= selIso && l.end >= selIso)
      .sort((a, b) => {
        const ma = memberMap.get(a.memberId);
        const mb = memberMap.get(b.memberId);
        return (ma ? ma.name : "").localeCompare(mb ? mb.name : "");
      });

    const outIds = new Set(dayLeaves.map((l) => l.memberId));
    const availableCount = Math.max(0, filteredRoster.length - outIds.size);

    const listHtml = dayLeaves.length
      ? `<ul class="day-leave-list">${dayLeaves
          .map((l) => {
            const member = memberMap.get(l.memberId);
            if (!member) return "";
            const tierCls = getTierClass(member.group);
            return `
              <li>
                <button type="button" class="agenda-row" data-open-leave="${escapeHtml(l.id)}">
                  <span class="person">
                    <span class="avatar ${tierCls}" aria-hidden="true">${escapeHtml(getInitials(member.name))}</span>
                    <span>
                      <strong>${escapeHtml(member.name)}</strong>
                      <small>${escapeHtml(formatRange(l.start, l.end))} · ${escapeHtml(member.role)}</small>
                    </span>
                  </span>
                </button>
              </li>
            `;
          })
          .join("")}</ul>`
      : '<p class="muted">Everyone in this view is scheduled to be in.</p>';

    const adminActionHtml = state.isAdmin
      ? `<div class="day-panel-actions">
           <button type="button" class="btn btn-subtle btn-sm" id="btnDayPanelPlot">+ Plot leave on this day</button>
         </div>`
      : "";

    els.dayPanel.innerHTML = `
      <div class="day-panel-heading">
        <p>${escapeHtml(weekday)}${isToday ? " · Today" : ""}</p>
        <h2>${escapeHtml(monthDay)}</h2>
        <div class="day-panel-stat">${dayLeaves.length} on leave · ${availableCount} available</div>
      </div>
      <div class="day-panel-section">
        <h3>On Leave</h3>
        ${listHtml}
      </div>
      ${adminActionHtml}
    `;

    const dayPlotBtn = document.getElementById("btnDayPanelPlot");
    if (dayPlotBtn) {
      dayPlotBtn.addEventListener("click", (e) => openLeaveDialog(null, selIso, e.currentTarget));
    }
  }

  function renderRosterScreen() {
    els.rosterFooterSummary.textContent = `${state.roster.length} preselected members`;
    if (!state.roster.length) {
      const colSpan = state.isAdmin ? 5 : 4;
      els.rosterTableBody.innerHTML = `<tr><td colspan="${colSpan}" class="empty">No roster members configured.</td></tr>`;
      return;
    }

    els.rosterTableBody.innerHTML = state.roster
      .map((member) => {
        const tierCls = getTierClass(member.group);
        const isArmed = state.removeMemberArmedId === member.id;
        const leaveCount = state.leaves.filter((l) => l.memberId === member.id).length;
        const removeLabel = isArmed
          ? `Confirm?${leaveCount ? ` (${leaveCount})` : ""}`
          : "Remove";
        const actionsCell = state.isAdmin
          ? `<td>
               <div class="upload-row">
                 <button type="button" class="btn btn-subtle btn-sm" data-edit-member="${escapeHtml(member.id)}">Edit</button>
                 <button type="button" class="btn btn-danger btn-sm${isArmed ? " is-armed" : ""}" data-remove-member="${escapeHtml(member.id)}">${escapeHtml(removeLabel)}</button>
               </div>
             </td>`
          : "";

        return `
          <tr>
            <td>
              <div class="person">
                <span class="avatar ${tierCls}" aria-hidden="true">${escapeHtml(getInitials(member.name))}</span>
                <strong>${escapeHtml(member.name)}</strong>
              </div>
            </td>
            <td>${escapeHtml(member.role)}</td>
            <td><span class="group-tag ${tierCls}">${escapeHtml(GROUPS[member.group] || "Key HQ Personnel")}</span></td>
            <td>${escapeHtml(member.office)}</td>
            ${actionsCell}
          </tr>
        `;
      })
      .join("");
  }

  function openDetailDialog(leaveId, triggerEl = null) {
    const leave = state.leaves.find((l) => l.id === leaveId);
    if (!leave) return;
    const member = state.roster.find((m) => m.id === leave.memberId);
    if (!member) return;

    state.lastDialogTrigger = triggerEl || document.activeElement;
    state.activeDetailLeaveId = leave.id;
    state.deleteArmedId = null;
    els.btnDetailDelete.textContent = "Delete";
    els.btnDetailDelete.classList.remove("is-armed");

    const calDays = diffCalendarDays(leave.start, leave.end);
    const workDays = countWeekdays(leave.start, leave.end);

    els.detailDialogTitle.textContent = `${member.name}`;
    els.detailDialogSub.textContent = `${member.role} · ${member.office}`;

    els.detailDialogBody.innerHTML = `
      <dl class="request-facts">
        <div>
          <dt>Member</dt>
          <dd>${escapeHtml(member.name)}</dd>
        </div>
        <div>
          <dt>Group</dt>
          <dd>${escapeHtml(GROUPS[member.group] || "Key HQ Personnel")}</dd>
        </div>
        <div>
          <dt>Dates</dt>
          <dd>${escapeHtml(formatRange(leave.start, leave.end))}</dd>
        </div>
        <div>
          <dt>Duration</dt>
          <dd>${calDays} calendar ${calDays === 1 ? "day" : "days"} (${workDays} ${workDays === 1 ? "weekday" : "weekdays"})</dd>
        </div>
        ${
          leave.notes
            ? `<div><dt>Note</dt><dd>${escapeHtml(leave.notes)}</dd></div>`
            : ""
        }
      </dl>
    `;

    els.detailDialogActions.classList.toggle("is-hidden", !state.isAdmin);
    if (!els.detailDialog.open) {
      els.detailDialog.showModal();
    }
  }

  function clearFieldValidation(fields, errorBox) {
    fields.forEach((f) => {
      f.removeAttribute("aria-invalid");
      f.removeAttribute("aria-describedby");
    });
    errorBox.classList.add("is-hidden");
    errorBox.textContent = "";
  }

  function setFieldInvalid(field, errorBox, errorId, message) {
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", errorId);
    errorBox.textContent = message;
    errorBox.classList.remove("is-hidden");
    field.focus();
  }

  function openLeaveDialog(leaveToEdit = null, prefillDate = null, triggerEl = null) {
    if (!state.isAdmin) return;
    state.lastDialogTrigger = triggerEl || document.activeElement;
    clearFieldValidation(
      [els.leaveMemberSelect, els.leaveStartInput, els.leaveEndInput],
      els.leaveFormError
    );

    els.leaveMemberSelect.innerHTML = GROUP_ORDER.map((groupKey) => {
      const members = state.roster.filter((m) => m.group === groupKey);
      if (!members.length) return "";
      const opts = members
        .map(
          (m) =>
            `<option value="${escapeHtml(m.id)}">${escapeHtml(m.name)} (${escapeHtml(m.role)})</option>`
        )
        .join("");
      return `<optgroup label="${escapeHtml(GROUPS[groupKey])}">${opts}</optgroup>`;
    }).join("");

    if (leaveToEdit) {
      els.leaveDialogTitle.textContent = "Edit Plotted Leave";
      els.editLeaveId.value = leaveToEdit.id;
      els.leaveMemberSelect.value = leaveToEdit.memberId;
      els.leaveStartInput.value = leaveToEdit.start;
      els.leaveEndInput.value = leaveToEdit.end;
      els.leaveNotesInput.value = leaveToEdit.notes || "";
      els.btnSaveLeave.textContent = "Save Changes";
    } else {
      const startIso = prefillDate || state.selectedDate || todayIso;
      els.leaveDialogTitle.textContent = "Plot Leave";
      els.editLeaveId.value = "";
      if (state.roster.length) {
        els.leaveMemberSelect.value = state.roster[0].id;
      }
      els.leaveStartInput.value = startIso;
      els.leaveEndInput.value = startIso;
      els.leaveNotesInput.value = "";
      els.btnSaveLeave.textContent = "Save Leave";
    }

    updateLeaveFormSummary();
    if (!els.leaveDialog.open) {
      els.leaveDialog.showModal();
    }
    els.leaveMemberSelect.focus();
  }

  function updateLeaveFormSummary() {
    const startIso = els.leaveStartInput.value;
    const endIso = els.leaveEndInput.value;
    const memberId = els.leaveMemberSelect.value;
    const editingId = els.editLeaveId.value;

    const calDays = diffCalendarDays(startIso, endIso);
    if (calDays > 0) {
      const workDays = countWeekdays(startIso, endIso);
      els.leaveDurationSummary.textContent = `${calDays} calendar ${calDays === 1 ? "day" : "days"} (${workDays} ${workDays === 1 ? "weekday" : "weekdays"})`;
      els.leaveDurationSummary.classList.remove("is-hidden");

      const overlappingNames = [];
      const seen = new Set();
      state.leaves.forEach((l) => {
        if (l.id === editingId || l.memberId === memberId) return;
        if (l.start <= endIso && l.end >= startIso && !seen.has(l.memberId)) {
          const m = state.roster.find((r) => r.id === l.memberId);
          if (m) {
            seen.add(m.id);
            overlappingNames.push(m.name);
          }
        }
      });

      if (overlappingNames.length) {
        els.leaveOverlapNote.textContent = `Heads-up: Also on leave during these dates: ${overlappingNames.join(", ")}.`;
        els.leaveOverlapNote.classList.remove("is-hidden");
      } else {
        els.leaveOverlapNote.classList.add("is-hidden");
      }
    } else {
      els.leaveDurationSummary.classList.add("is-hidden");
      els.leaveOverlapNote.classList.add("is-hidden");
    }
  }

  function handleLeaveFormSubmit(event) {
    event.preventDefault();
    if (!state.isAdmin) return;
    clearFieldValidation(
      [els.leaveMemberSelect, els.leaveStartInput, els.leaveEndInput],
      els.leaveFormError
    );

    const memberId = els.leaveMemberSelect.value;
    const start = els.leaveStartInput.value;
    const end = els.leaveEndInput.value;
    const notes = els.leaveNotesInput.value.trim();
    const editId = els.editLeaveId.value;

    if (!memberId || !state.roster.some((m) => m.id === memberId)) {
      setFieldInvalid(
        els.leaveMemberSelect,
        els.leaveFormError,
        "leaveFormError",
        "Please select a Top 20 member."
      );
      return;
    }
    if (!parseIso(start)) {
      setFieldInvalid(
        els.leaveStartInput,
        els.leaveFormError,
        "leaveFormError",
        "Please enter a valid start date."
      );
      return;
    }
    if (!parseIso(end)) {
      setFieldInvalid(
        els.leaveEndInput,
        els.leaveFormError,
        "leaveFormError",
        "Please enter a valid end date."
      );
      return;
    }
    if (end < start) {
      setFieldInvalid(
        els.leaveEndInput,
        els.leaveFormError,
        "leaveFormError",
        "End date must be on or after the start date."
      );
      return;
    }

    const member = state.roster.find((m) => m.id === memberId);
    if (editId) {
      const idx = state.leaves.findIndex((l) => l.id === editId);
      if (idx !== -1) {
        state.leaves[idx] = { id: editId, memberId, start, end, notes };
      }
      showToast(`Updated leave for ${member.name}.`);
    } else {
      state.leaves.push({
        id: generateId("lv"),
        memberId,
        start,
        end,
        notes
      });
      showToast(`Plotted leave for ${member.name}.`);
    }

    const startDt = parseIso(start);
    state.viewYear = startDt.getFullYear();
    state.viewMonth = startDt.getMonth();
    state.selectedDate = start;

    saveData();
    els.leaveDialog.close();
    renderAll();
  }

  function handleDetailDeleteClick() {
    if (!state.isAdmin || !state.activeDetailLeaveId) return;
    if (state.deleteArmedId !== state.activeDetailLeaveId) {
      state.deleteArmedId = state.activeDetailLeaveId;
      els.btnDetailDelete.textContent = "Confirm Delete";
      els.btnDetailDelete.classList.add("is-armed");
      return;
    }

    const target = state.leaves.find((l) => l.id === state.activeDetailLeaveId);
    const snapshot = cloneSnapshot();
    state.leaves = state.leaves.filter((l) => l.id !== state.activeDetailLeaveId);
    saveData();
    els.detailDialog.close();
    renderAll();
    const member = target ? state.roster.find((m) => m.id === target.memberId) : null;
    showToast(`Deleted leave${member ? ` for ${member.name}` : ""}.`, snapshot);
  }

  function openMemberDialog(memberToEdit = null, triggerEl = null) {
    if (!state.isAdmin) return;
    state.lastDialogTrigger = triggerEl || document.activeElement;
    clearFieldValidation([els.memberNameInput, els.memberRoleInput], els.memberFormError);

    if (memberToEdit) {
      els.memberDialogTitle.textContent = "Edit Roster Member";
      els.editMemberId.value = memberToEdit.id;
      els.memberNameInput.value = memberToEdit.name;
      els.memberRoleInput.value = memberToEdit.role;
      els.memberGroupSelect.value = memberToEdit.group;
      els.memberOfficeInput.value = memberToEdit.office;
      els.btnSaveMember.textContent = "Save Changes";
    } else {
      els.memberDialogTitle.textContent = "Add Roster Member";
      els.editMemberId.value = "";
      els.memberNameInput.value = "";
      els.memberRoleInput.value = "";
      els.memberGroupSelect.value = "hq";
      els.memberOfficeInput.value = "Dubai HQ";
      els.btnSaveMember.textContent = "Add Member";
    }

    if (!els.memberDialog.open) {
      els.memberDialog.showModal();
    }
    els.memberNameInput.focus();
  }

  function handleMemberFormSubmit(event) {
    event.preventDefault();
    if (!state.isAdmin) return;
    clearFieldValidation([els.memberNameInput, els.memberRoleInput], els.memberFormError);

    const editId = els.editMemberId.value;
    const name = els.memberNameInput.value.trim();
    const role = els.memberRoleInput.value.trim();
    const group = GROUPS[els.memberGroupSelect.value] ? els.memberGroupSelect.value : "hq";
    const office = els.memberOfficeInput.value.trim() || "Dubai HQ";

    if (!name) {
      setFieldInvalid(
        els.memberNameInput,
        els.memberFormError,
        "memberFormError",
        "Full name is required."
      );
      return;
    }
    if (!role) {
      setFieldInvalid(
        els.memberRoleInput,
        els.memberFormError,
        "memberFormError",
        "Role / Title is required."
      );
      return;
    }

    if (editId) {
      const idx = state.roster.findIndex((m) => m.id === editId);
      if (idx !== -1) {
        state.roster[idx] = { id: editId, name, role, group, office };
      }
      showToast(`Updated ${name} on the roster.`);
    } else {
      state.roster.push({
        id: generateId("m"),
        name,
        role,
        group,
        office
      });
      showToast(`Added ${name} to the roster.`);
    }

    saveData();
    els.memberDialog.close();
    renderAll();
  }

  function handleRemoveMemberClick(memberId) {
    if (!state.isAdmin) return;
    const member = state.roster.find((m) => m.id === memberId);
    if (!member) return;

    if (state.removeMemberArmedId !== memberId) {
      state.removeMemberArmedId = memberId;
      if (state.removeMemberTimer) clearTimeout(state.removeMemberTimer);
      state.removeMemberTimer = setTimeout(() => {
        state.removeMemberArmedId = null;
        if (state.screen === "roster") renderRosterScreen();
      }, 4000);
      renderRosterScreen();
      return;
    }

    if (state.removeMemberTimer) {
      clearTimeout(state.removeMemberTimer);
      state.removeMemberTimer = null;
    }
    state.removeMemberArmedId = null;
    const snapshot = cloneSnapshot();
    state.roster = state.roster.filter((m) => m.id !== memberId);
    state.leaves = state.leaves.filter((l) => l.memberId !== memberId);
    saveData();
    renderAll();
    showToast(`Removed ${member.name} from the roster.`, snapshot);
  }

  function openPinDialog(triggerEl = null) {
    state.lastDialogTrigger = triggerEl || document.activeElement;
    clearFieldValidation([els.pinInput], els.pinError);
    els.pinInput.value = "";
    if (!els.pinDialog.open) {
      els.pinDialog.showModal();
    }
    els.pinInput.focus();
  }

  function handlePinSubmit(event) {
    event.preventDefault();
    clearFieldValidation([els.pinInput], els.pinError);
    const entered = els.pinInput.value.trim();
    if (entered !== getStoredPin()) {
      setFieldInvalid(
        els.pinInput,
        els.pinError,
        "pinError",
        "Incorrect PIN. Try again (demo PIN: 1234)."
      );
      els.pinInput.select();
      return;
    }
    state.isAdmin = true;
    sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
    els.pinDialog.close();
    renderAll();
    showToast("HQ Admin mode unlocked.");
  }

  function parseCsvText(text) {
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i += 1) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"' && text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(field.trim());
        field = "";
      } else if (ch === "\r") {
        // Skip CR
      } else if (ch === "\n") {
        row.push(field.trim());
        if (row.some((cell) => cell !== "")) rows.push(row);
        row = [];
        field = "";
      } else {
        field += ch;
      }
    }
    row.push(field.trim());
    if (row.some((cell) => cell !== "")) rows.push(row);
    return rows;
  }

  function parseFlexibleDate(raw, formatPref = "DMY") {
    const str = String(raw || "").trim();
    if (!str) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
      return parseIso(str) ? str : null;
    }
    const ymdSlash = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/.exec(str);
    if (ymdSlash) {
      const iso = `${ymdSlash[1]}-${ymdSlash[2].padStart(2, "0")}-${ymdSlash[3].padStart(2, "0")}`;
      return parseIso(iso) ? iso : null;
    }
    const slash = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(str);
    if (slash) {
      const p1 = Number(slash[1]);
      const p2 = Number(slash[2]);
      const y = Number(slash[3]);
      let day = p1;
      let month = p2;
      if (formatPref === "MDY") {
        month = p1;
        day = p2;
        if (p1 > 12 && p2 <= 12) {
          day = p1;
          month = p2;
        }
      } else {
        // DMY default for Dubai / UK / Intl
        day = p1;
        month = p2;
        if (p2 > 12 && p1 <= 12) {
          month = p1;
          day = p2;
        }
      }
      const iso = `${y}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      return parseIso(iso) ? iso : null;
    }
    const parsed = new Date(str);
    if (!Number.isNaN(parsed.getTime())) {
      return formatIso(parsed);
    }
    return null;
  }

  function normalizeName(name) {
    return String(name || "")
      .trim()
      .toLowerCase()
      .replace(/[-_.,]+/g, " ")
      .replace(/\s+/g, " ");
  }

  function matchRosterMember(rawName) {
    const clean = normalizeName(rawName);
    if (!clean) return null;
    const exact = state.roster.find((m) => normalizeName(m.name) === clean);
    if (exact) return exact;
    const partial = state.roster.filter((m) => {
      const n = normalizeName(m.name);
      return n.includes(clean) || clean.includes(n);
    });
    return partial.length === 1 ? partial[0] : null;
  }

  function handleCsvFileSelected(file) {
    if (!file) return;
    const dateFormat = els.csvDateFormat ? els.csvDateFormat.value : "DMY";
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "").replace(/^\uFEFF/, "");
      const rows = parseCsvText(text);
      if (rows.length < 2) {
        els.importPreview.innerHTML =
          "<strong>Could not read CSV.</strong> Make sure it has a header row and at least one leave row.";
        els.importPreview.classList.remove("is-hidden");
        return;
      }

      const headers = rows[0].map((h) => h.toLowerCase());
      const nameIdx = headers.findIndex((h) => h.includes("name") || h.includes("employee") || h.includes("staff"));
      const startIdx = headers.findIndex((h) => h.includes("start") || h.includes("from"));
      const endIdx = headers.findIndex((h) => h.includes("end") || h.includes("to"));
      const noteIdx = headers.findIndex((h) => h.includes("note") || h.includes("remark") || h.includes("reason"));

      if (nameIdx === -1 || startIdx === -1 || endIdx === -1) {
        els.importPreview.innerHTML =
          "<strong>Missing required columns.</strong> Expected headers including <code>Name</code>, <code>Start Date</code>, and <code>End Date</code>.";
        els.importPreview.classList.remove("is-hidden");
        return;
      }

      const matched = [];
      const unmatchedNames = [];
      const unmatchedSet = new Set();
      let skippedNotInRoster = 0;
      let skippedInvalid = 0;
      let skippedDuplicate = 0;

      const existingKeys = new Set(state.leaves.map((l) => `${l.memberId}|${l.start}|${l.end}`));

      for (let i = 1; i < rows.length; i += 1) {
        const cols = rows[i];
        const rawName = String(cols[nameIdx] || "").trim();
        const member = matchRosterMember(rawName);
        if (!member) {
          skippedNotInRoster += 1;
          if (rawName && !unmatchedSet.has(rawName)) {
            unmatchedSet.add(rawName);
            unmatchedNames.push(rawName);
          }
          continue;
        }
        const start = parseFlexibleDate(cols[startIdx], dateFormat);
        const end = parseFlexibleDate(cols[endIdx], dateFormat);
        if (!start || !end || end < start) {
          skippedInvalid += 1;
          continue;
        }
        const key = `${member.id}|${start}|${end}`;
        if (existingKeys.has(key)) {
          skippedDuplicate += 1;
          continue;
        }
        existingKeys.add(key);
        matched.push({
          memberId: member.id,
          memberName: member.name,
          start,
          end,
          notes: noteIdx !== -1 ? String(cols[noteIdx] || "").trim() : ""
        });
      }

      state.pendingImportRows = matched;
      const summaryParts = [
        `<strong>${matched.length}</strong> new leave ${matched.length === 1 ? "entry" : "entries"} ready to import (${escapeHtml(dateFormat)})`
      ];
      if (skippedNotInRoster) summaryParts.push(`${skippedNotInRoster} non-Top-20 skipped`);
      if (skippedDuplicate) summaryParts.push(`${skippedDuplicate} duplicates skipped`);
      if (skippedInvalid) summaryParts.push(`${skippedInvalid} invalid dates skipped`);

      const previewList = matched
        .slice(0, 6)
        .map(
          (r) =>
            `<div>${escapeHtml(r.memberName)}: <strong>${escapeHtml(formatRange(r.start, r.end))}</strong></div>`
        )
        .join("");

      const unmatchedHtml = unmatchedNames.length
        ? `<div class="import-unmatched"><strong>Skipped names not matched to Top 20:</strong> ${escapeHtml(unmatchedNames.slice(0, 8).join(", "))}${unmatchedNames.length > 8 ? ` (+${unmatchedNames.length - 8} more)` : ""}</div>`
        : "";

      els.importPreview.innerHTML = `
        <div>${summaryParts.join(" · ")}</div>
        ${previewList ? `<div>${previewList}${matched.length > 6 ? `<div class="muted">...and ${matched.length - 6} more</div>` : ""}</div>` : ""}
        ${unmatchedHtml}
        <div class="upload-row">
          ${
            matched.length
              ? `<button type="button" class="btn btn-primary btn-sm" id="btnConfirmImport">Confirm Import (${matched.length})</button>`
              : ""
          }
          <button type="button" class="btn btn-subtle btn-sm" id="btnDismissImport">Dismiss</button>
        </div>
      `;
      els.importPreview.classList.remove("is-hidden");

      const confirmBtn = document.getElementById("btnConfirmImport");
      if (confirmBtn) {
        confirmBtn.addEventListener("click", () => {
          const snapshot = cloneSnapshot();
          state.pendingImportRows.forEach((row) => {
            state.leaves.push({
              id: generateId("lv"),
              memberId: row.memberId,
              start: row.start,
              end: row.end,
              notes: row.notes
            });
          });
          const count = state.pendingImportRows.length;
          state.pendingImportRows = [];
          state.lastSyncAt = new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
          });
          els.importPreview.classList.add("is-hidden");
          saveData();
          renderAll();
          showToast(`Imported ${count} leave ${count === 1 ? "entry" : "entries"} from HRIS CSV.`, snapshot);
        });
      }

      const dismissBtn = document.getElementById("btnDismissImport");
      if (dismissBtn) {
        dismissBtn.addEventListener("click", () => {
          state.pendingImportRows = [];
          els.importPreview.classList.add("is-hidden");
        });
      }
    };
    reader.readAsText(file);
  }

  function csvSafeCell(value) {
    let str = String(value ?? "");
    if (/^[=+\-@\t\r]/.test(str)) {
      str = `'${str}`;
    }
    return `"${str.replace(/"/g, '""')}"`;
  }

  function triggerDownload(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadSampleCsv() {
    const y = state.viewYear;
    const m = state.viewMonth;
    const d1 = formatIso(new Date(y, m, 10));
    const d2 = formatIso(new Date(y, m, 13));
    const d3 = formatIso(new Date(y, m, 19));
    const d4 = formatIso(new Date(y, m, 24));
    const sampleNames = state.roster.slice(0, 3).map((r) => r.name);
    const lines = [
      ["Name", "Start Date", "End Date", "Notes"].map(csvSafeCell).join(","),
      [sampleNames[0] || "Marcus Vance", d1, d2, "HRIS Self-Service Export"].map(csvSafeCell).join(","),
      [sampleNames[1] || "Nadia Al-Hashimi", d3, d4, "Annual leave"].map(csvSafeCell).join(","),
      ["Non-Roster Staff Example", d1, d2, "Will be skipped automatically"].map(csvSafeCell).join(",")
    ];
    triggerDownload("hris-leave-template.csv", "\uFEFF" + lines.join("\r\n"), "text/csv;charset=utf-8");
    showToast("Downloaded sample HRIS CSV template.");
  }

  function exportMonthCsv() {
    const monthStartIso = formatIso(new Date(state.viewYear, state.viewMonth, 1));
    const monthEndIso = formatIso(new Date(state.viewYear, state.viewMonth + 1, 0));
    const memberMap = getMemberMap();
    const rows = state.leaves
      .filter((l) => l.end >= monthStartIso && l.start <= monthEndIso)
      .sort((a, b) => a.start.localeCompare(b.start));

    const header = ["Name", "Role", "Group", "Start Date", "End Date", "Calendar Days", "Notes"];
    const lines = [header.map(csvSafeCell).join(",")];
    rows.forEach((l) => {
      const m = memberMap.get(l.memberId);
      if (!m) return;
      lines.push(
        [
          m.name,
          m.role,
          GROUPS[m.group] || "Key HQ Personnel",
          l.start,
          l.end,
          diffCalendarDays(l.start, l.end),
          l.notes || ""
        ]
          .map(csvSafeCell)
          .join(",")
      );
    });
    const ym = `${state.viewYear}-${String(state.viewMonth + 1).padStart(2, "0")}`;
    triggerDownload(`idg-top20-leave-${ym}.csv`, "\uFEFF" + lines.join("\r\n"), "text/csv;charset=utf-8");
    showToast(`Exported ${rows.length} leave entries for ${formatMonthYear(state.viewYear, state.viewMonth)}.`);
  }

  function exportJsonBackup() {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        lastSyncAt: state.lastSyncAt,
        roster: state.roster,
        leaves: state.leaves
      },
      null,
      2
    );
    triggerDownload(`idg-portal-leave-backup-${todayIso}.json`, payload, "application/json;charset=utf-8");
    showToast("Exported JSON backup.");
  }

  function handleJsonImport(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        if (!parsed || !Array.isArray(parsed.roster) || !Array.isArray(parsed.leaves)) {
          showToast("Invalid JSON backup format.");
          return;
        }
        const snapshot = cloneSnapshot();
        state.roster = parsed.roster
          .filter((m) => m && m.id && m.name)
          .map((m) => ({
            id: String(m.id),
            name: String(m.name).trim(),
            role: String(m.role || "Leadership").trim(),
            office: String(m.office || "Dubai HQ").trim(),
            group: GROUPS[m.group] ? m.group : "hq"
          }));
        const memberIds = new Set(state.roster.map((m) => m.id));
        state.leaves = parsed.leaves
          .filter((l) => l && l.id && memberIds.has(l.memberId) && parseIso(l.start) && parseIso(l.end))
          .map((l) => ({
            id: String(l.id),
            memberId: String(l.memberId),
            start: l.start <= l.end ? l.start : l.end,
            end: l.start <= l.end ? l.end : l.start,
            notes: String(l.notes || "").trim()
          }));
        state.lastSyncAt = typeof parsed.lastSyncAt === "string" ? parsed.lastSyncAt : "";
        saveData();
        renderAll();
        showToast(`Restored ${state.roster.length} members and ${state.leaves.length} leaves.`, snapshot);
      } catch (_err) {
        showToast("Could not parse JSON backup file.");
      }
    };
    reader.readAsText(file);
  }

  function shiftPeriod(delta) {
    if (state.screen === "calendar" && state.calView === "week") {
      const sel = parseIso(state.selectedDate) || new Date(state.viewYear, state.viewMonth, 1);
      const next = addDays(sel, delta * 7);
      state.selectedDate = formatIso(next);
      state.viewYear = next.getFullYear();
      state.viewMonth = next.getMonth();
    } else {
      const nextMonthDate = new Date(state.viewYear, state.viewMonth + delta, 1);
      state.viewYear = nextMonthDate.getFullYear();
      state.viewMonth = nextMonthDate.getMonth();
    }
    renderCurrentScreen();
  }

  function jumpToToday() {
    state.viewYear = todayDate.getFullYear();
    state.viewMonth = todayDate.getMonth();
    state.selectedDate = todayIso;
    renderCurrentScreen();
  }

  function bindDialogCloseBehavior(dialogEl) {
    dialogEl.addEventListener("click", (event) => {
      if (event.target === dialogEl) {
        dialogEl.close();
      }
    });
    dialogEl.addEventListener("close", () => {
      const trig = state.lastDialogTrigger;
      state.lastDialogTrigger = null;
      if (trig && document.contains(trig) && typeof trig.focus === "function") {
        trig.focus();
      }
    });
  }

  function bindEvents() {
    els.btnThemeToggle.addEventListener("click", cycleTheme);

    els.btnAdminToggle.addEventListener("click", (e) => {
      if (state.isAdmin) {
        state.isAdmin = false;
        sessionStorage.removeItem(ADMIN_SESSION_KEY);
        renderAll();
        showToast("Switched to View-Only (SMT) mode.");
      } else {
        openPinDialog(e.currentTarget);
      }
    });

    els.navItems.forEach((btn) => {
      btn.addEventListener("click", () => setScreen(btn.dataset.screen));
    });

    els.mobileTabs.forEach((btn) => {
      btn.addEventListener("click", () => setScreen(btn.dataset.screen));
    });

    els.btnMobileFilters.addEventListener("click", () => {
      state.mobileFiltersOpen = !state.mobileFiltersOpen;
      els.calendarFiltersBar.classList.toggle("is-open", state.mobileFiltersOpen);
      els.btnMobileFilters.setAttribute("aria-expanded", String(state.mobileFiltersOpen));
    });

    els.btnPlotLeave.addEventListener("click", (e) =>
      openLeaveDialog(null, state.selectedDate, e.currentTarget)
    );
    els.btnPrevPeriod.addEventListener("click", () => shiftPeriod(-1));
    els.btnNextPeriod.addEventListener("click", () => shiftPeriod(1));
    els.btnToday.addEventListener("click", jumpToToday);

    els.viewButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.calView = btn.dataset.calView;
        renderCalendarScreen();
      });
    });

    els.filterGroup.addEventListener("change", () => {
      state.filterGroup = els.filterGroup.value;
      updateClearFiltersButton();
      renderCalendarScreen();
    });

    els.searchPerson.addEventListener("input", () => {
      state.searchQuery = els.searchPerson.value;
      updateClearFiltersButton();
      renderCalendarScreen();
    });

    els.btnClearFilters.addEventListener("click", () => {
      state.filterGroup = "all";
      state.searchQuery = "";
      els.filterGroup.value = "all";
      els.searchPerson.value = "";
      updateClearFiltersButton();
      renderCalendarScreen();
    });

    els.calendarSurface.addEventListener("click", (event) => {
      const leaveBtn = event.target.closest("[data-open-leave]");
      if (leaveBtn) {
        openDetailDialog(leaveBtn.dataset.openLeave, leaveBtn);
        return;
      }
      const dateEl = event.target.closest("[data-select-date]");
      if (dateEl) {
        const clickedMore = Boolean(event.target.closest(".more-link-btn"));
        state.selectedDate = dateEl.dataset.selectDate;
        renderCalendarScreen();
        if (clickedMore && window.matchMedia("(max-width: 1200px)").matches) {
          els.dayPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      }
    });

    els.dayPanel.addEventListener("click", (event) => {
      const leaveBtn = event.target.closest("[data-open-leave]");
      if (leaveBtn) {
        openDetailDialog(leaveBtn.dataset.openLeave, leaveBtn);
      }
    });

    els.btnAddMember.addEventListener("click", (e) => openMemberDialog(null, e.currentTarget));

    els.rosterTableBody.addEventListener("click", (event) => {
      const editBtn = event.target.closest("[data-edit-member]");
      if (editBtn) {
        const m = state.roster.find((r) => r.id === editBtn.dataset.editMember);
        if (m) openMemberDialog(m, editBtn);
        return;
      }
      const remBtn = event.target.closest("[data-remove-member]");
      if (remBtn) {
        handleRemoveMemberClick(remBtn.dataset.removeMember);
      }
    });

    // Admin actions
    els.btnDownloadTemplate.addEventListener("click", downloadSampleCsv);
    els.btnChooseCsv.addEventListener("click", () => els.hrisCsvInput.click());
    els.hrisCsvInput.addEventListener("change", () => {
      const file = els.hrisCsvInput.files && els.hrisCsvInput.files[0];
      if (file) handleCsvFileSelected(file);
      els.hrisCsvInput.value = "";
    });

    els.btnExportMonthCsv.addEventListener("click", exportMonthCsv);
    els.btnExportJson.addEventListener("click", exportJsonBackup);
    els.btnImportJson.addEventListener("click", () => els.jsonBackupInput.click());
    els.jsonBackupInput.addEventListener("change", () => {
      const file = els.jsonBackupInput.files && els.jsonBackupInput.files[0];
      if (file) handleJsonImport(file);
      els.jsonBackupInput.value = "";
    });

    els.btnUpdatePin.addEventListener("click", () => {
      const nextPin = els.newPinInput.value.trim();
      if (nextPin.length < 4) {
        showToast("PIN must be at least 4 characters.");
        return;
      }
      localStorage.setItem(PIN_KEY, nextPin);
      els.newPinInput.value = "";
      showToast("HQ Admin PIN updated.");
    });

    els.btnResetDemo.addEventListener("click", () => {
      if (!state.resetArmed) {
        state.resetArmed = true;
        els.btnResetDemo.textContent = "Confirm Reset?";
        els.btnResetDemo.classList.add("is-armed");
        setTimeout(() => {
          state.resetArmed = false;
          els.btnResetDemo.textContent = "Reset Demo Data";
          els.btnResetDemo.classList.remove("is-armed");
        }, 4000);
        return;
      }
      state.resetArmed = false;
      els.btnResetDemo.textContent = "Reset Demo Data";
      els.btnResetDemo.classList.remove("is-armed");
      const snapshot = cloneSnapshot();
      state.roster = (window.PORTAL_DEFAULT_ROSTER || []).map((m) => ({ ...m }));
      state.leaves =
        typeof window.buildDefaultPortalLeaves === "function"
          ? window.buildDefaultPortalLeaves(todayDate)
          : [];
      state.lastSyncAt = "";
      saveData();
      renderAll();
      showToast("Demo roster and sample leaves restored.", snapshot);
    });

    // Dialog controls
    els.btnCloseDetail.addEventListener("click", () => els.detailDialog.close());
    els.btnDetailEdit.addEventListener("click", () => {
      const leave = state.leaves.find((l) => l.id === state.activeDetailLeaveId);
      const trigger = state.lastDialogTrigger;
      els.detailDialog.close();
      if (leave) openLeaveDialog(leave, null, trigger);
    });
    els.btnDetailDelete.addEventListener("click", handleDetailDeleteClick);

    els.btnCloseLeaveDialog.addEventListener("click", () => els.leaveDialog.close());
    els.btnCancelLeave.addEventListener("click", () => els.leaveDialog.close());
    els.leaveForm.addEventListener("submit", handleLeaveFormSubmit);
    els.leaveMemberSelect.addEventListener("change", updateLeaveFormSummary);
    els.leaveStartInput.addEventListener("change", () => {
      if (els.leaveEndInput.value && els.leaveEndInput.value < els.leaveStartInput.value) {
        els.leaveEndInput.value = els.leaveStartInput.value;
      }
      updateLeaveFormSummary();
    });
    els.leaveEndInput.addEventListener("change", updateLeaveFormSummary);

    els.btnCloseMemberDialog.addEventListener("click", () => els.memberDialog.close());
    els.btnCancelMember.addEventListener("click", () => els.memberDialog.close());
    els.memberForm.addEventListener("submit", handleMemberFormSubmit);

    els.btnClosePinDialog.addEventListener("click", () => els.pinDialog.close());
    els.btnCancelPin.addEventListener("click", () => els.pinDialog.close());
    els.pinForm.addEventListener("submit", handlePinSubmit);

    [els.detailDialog, els.leaveDialog, els.memberDialog, els.pinDialog].forEach(
      bindDialogCloseBehavior
    );

    els.btnToastUndo.addEventListener("click", () => {
      if (!state.undoSnapshot) return;
      state.roster = state.undoSnapshot.roster;
      state.leaves = state.undoSnapshot.leaves;
      state.lastSyncAt = state.undoSnapshot.lastSyncAt || "";
      state.undoSnapshot = null;
      saveData();
      els.toast.classList.add("is-hidden");
      renderAll();
      showToast("Change undone.");
    });

    document.addEventListener("keydown", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const tag = event.target && event.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (
        els.detailDialog.open ||
        els.leaveDialog.open ||
        els.memberDialog.open ||
        els.pinDialog.open
      ) {
        return;
      }
      if (event.key === "[") {
        shiftPeriod(-1);
      } else if (event.key === "]") {
        shiftPeriod(1);
      } else if (event.key === "t" || event.key === "T") {
        jumpToToday();
      } else if ((event.key === "n" || event.key === "N") && state.isAdmin) {
        event.preventDefault();
        openLeaveDialog(null, state.selectedDate, els.btnPlotLeave);
      }
    });
  }

  initTheme();
  loadData();
  bindEvents();
  renderAll();
})();
