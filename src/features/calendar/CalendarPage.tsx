import { Button, Input, Select } from '@fluentui/react-components';
import type { DayCellContentArg } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import FullCalendar from '@fullcalendar/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DateNavigation } from '../../components/DateNavigation';
import { Empty, GroupTag, PageHeader, Person, tierClass } from '../../components/ui';
import {
  addDays,
  calendarDaysInclusive,
  dateRange,
  daysInMonth,
  formatDate,
  getShortName,
  isoWeekNumber,
} from '../../domain/dates';
import {
  GROUP_LABELS,
  GROUP_ORDER,
  GROUP_SHORT_LABELS,
  type CalendarViewMode,
  type LeaveEntry,
  type LeadershipGroup,
  type RosterMember,
} from '../../domain/models';
import { portalCalendarEvents } from './events';

const plugins = [dayGridPlugin, interactionPlugin];

function shiftMonthIso(iso: string, deltaMonths: number): string {
  const y = Number(iso.slice(0, 4));
  const m = Number(iso.slice(5, 7)) - 1;
  const target = new Date(Date.UTC(y, m + deltaMonths, 1));
  return target.toISOString().slice(0, 10);
}

export function CalendarPage({
  roster,
  leaves,
  todayIso,
  lastSyncAt,
  isAdmin,
  openDetail,
  openPlot,
  modalOpen,
}: {
  roster: RosterMember[];
  leaves: LeaveEntry[];
  todayIso: string;
  lastSyncAt: string;
  isAdmin: boolean;
  openDetail: (leaveId: string) => void;
  openPlot: (start?: string, end?: string) => void;
  modalOpen: boolean;
}) {
  const calendar = useRef<FullCalendar>(null);
  const dayPanelRef = useRef<HTMLElement>(null);

  const initialMobile =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(max-width: 780px)').matches;

  const [view, setView] = useState<CalendarViewMode>(initialMobile ? 'agenda' : 'month');
  const [selected, setSelected] = useState(todayIso);
  const [cursorIso, setCursorIso] = useState(todayIso);
  const [filterGroup, setFilterGroup] = useState<'all' | LeadershipGroup>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filteredRoster = roster.filter((member) => {
    if (filterGroup !== 'all' && member.group !== filterGroup) return false;
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const hay = `${member.name} ${member.role} ${member.office}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const visibleIds = new Set(filteredRoster.map((m) => m.id));
  const filteredLeaves = leaves.filter((l) => visibleIds.has(l.memberId));
  const memberMap = new Map(roster.map((m) => [m.id, m]));

  const viewYear = Number(cursorIso.slice(0, 4));
  const viewMonthIndex = Number(cursorIso.slice(5, 7)) - 1;
  const monthPrefix = cursorIso.slice(0, 7);
  const monthStartIso = `${monthPrefix}-01`;
  const monthDaysCount = daysInMonth(viewYear, viewMonthIndex);
  const monthEndIso = `${monthPrefix}-${String(monthDaysCount).padStart(2, '0')}`;

  const defaultMonthTitle = formatDate(monthStartIso, { month: 'long', year: 'numeric' });
  const [fcTitle, setFcTitle] = useState(defaultMonthTitle);

  const activeTitle =
    view === 'month' || view === 'week'
      ? fcTitle
      : view === 'timeline'
        ? `${defaultMonthTitle} Timeline`
        : `${defaultMonthTitle} Agenda`;

  const dayLeaves = filteredLeaves
    .filter((l) => l.start <= selected && l.end >= selected)
    .sort((a, b) => {
      const ma = memberMap.get(a.memberId);
      const mb = memberMap.get(b.memberId);
      return (ma?.name ?? '').localeCompare(mb?.name ?? '');
    });

  const dayOutIds = new Set(dayLeaves.map((l) => l.memberId));
  const dayAvailableCount = Math.max(0, filteredRoster.length - dayOutIds.size);

  function selectDate(iso: string, scrollMobile = false) {
    setSelected(iso);
    if (
      scrollMobile &&
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 1200px)').matches
    ) {
      dayPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  const stepPeriod = useCallback(
    (delta: number) => {
      if (view === 'month' || view === 'week') {
        const api = calendar.current?.getApi();
        if (api) {
          if (delta < 0) api.prev();
          else api.next();
          const nextIso = api.getDate().toISOString().slice(0, 10);
          setCursorIso(nextIso);
          setSelected(nextIso);
          return;
        }
      }
      const nextIso = shiftMonthIso(cursorIso, delta);
      setCursorIso(nextIso);
      setSelected(nextIso);
    },
    [cursorIso, view],
  );

  const jumpToToday = useCallback(() => {
    setCursorIso(todayIso);
    setSelected(todayIso);
    if (view === 'month' || view === 'week') {
      calendar.current?.getApi().gotoDate(todayIso);
    }
  }, [todayIso, view]);

  function switchView(nextView: CalendarViewMode) {
    const wasFullCalendar = view === 'month' || view === 'week';
    setView(nextView);
    if (wasFullCalendar && (nextView === 'month' || nextView === 'week')) {
      const fcView = nextView === 'month' ? 'dayGridMonth' : 'dayGridWeek';
      calendar.current?.getApi().changeView(fcView, selected);
    }
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey || modalOpen) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable
      ) {
        return;
      }

      if (event.key === '[') {
        stepPeriod(-1);
      } else if (event.key === ']') {
        stepPeriod(1);
      } else if (event.key === 't' || event.key === 'T') {
        jumpToToday();
      } else if ((event.key === 'n' || event.key === 'N') && isAdmin) {
        event.preventDefault();
        openPlot(selected, selected);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isAdmin, jumpToToday, modalOpen, openPlot, selected, stepPeriod]);

  function renderDayCell(arg: DayCellContentArg) {
    const iso = arg.date.toISOString().slice(0, 10);
    const isSelected = iso === selected;
    const isToday = iso === todayIso;
    const isMonday = arg.date.getUTCDay() === 1;
    const weekNum = isMonday ? isoWeekNumber(iso) : null;

    return (
      <div className="fc-day-top-inner">
        {weekNum !== null && <span className="week-num-tag">Week {weekNum}</span>}
        <button
          type="button"
          className="calendar-day"
          aria-pressed={isSelected}
          aria-current={isToday ? 'date' : undefined}
          aria-label={formatDate(iso, { dateStyle: 'full' })}
          onClick={() => selectDate(iso)}
        >
          {arg.dayNumberText}
        </button>
      </div>
    );
  }

  const hasFilters = filterGroup !== 'all' || searchQuery.trim() !== '';

  const agendaLeaves = filteredLeaves
    .filter((l) => l.end >= monthStartIso && l.start <= monthEndIso)
    .sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end));

  const timelineDays = Array.from({ length: monthDaysCount }, (_, idx) => {
    const dayNum = idx + 1;
    const iso = `${monthPrefix}-${String(dayNum).padStart(2, '0')}`;
    const dow = new Date(`${iso}T00:00:00.000Z`).getUTCDay();
    return {
      dayNum,
      iso,
      dowShort: formatDate(iso, { weekday: 'narrow' }),
      isOff: dow === 0 || dow === 6,
      isToday: iso === todayIso,
    };
  });

  const timelineDailyCounts = timelineDays.map((info) => {
    const ids = new Set<string>();
    for (const l of filteredLeaves) {
      if (l.start <= info.iso && l.end >= info.iso) ids.add(l.memberId);
    }
    return ids.size;
  });

  return (
    <>
      <PageHeader
        title="Leave Calendar"
        subtitle="See who is on leave across Executive Management, Non-Executive Directors, and Key HQ Personnel."
        actionLabel={isAdmin ? 'Plot Leave' : undefined}
        onAction={isAdmin ? () => openPlot(selected, selected) : undefined}
      />

      <div className={`calendar-layout${view === 'timeline' ? ' is-timeline' : ''}`}>
        <section className="calendar-panel" aria-label="Shared leave calendar">
          <div className="calendar-toolbar">
            <DateNavigation
              title={activeTitle}
              previous={() => stepPeriod(-1)}
              next={() => stepPeriod(1)}
              today={jumpToToday}
            />

            <div className="toolbar-right">
              <div className="view-switch" role="group" aria-label="Calendar view">
                {(
                  [
                    ['month', 'Month'],
                    ['week', 'Week'],
                    ['timeline', 'Timeline'],
                    ['agenda', 'Agenda'],
                  ] as const
                ).map(([key, label]) => (
                  <Button
                    key={key}
                    size="small"
                    appearance="subtle"
                    aria-pressed={view === key}
                    onClick={() => switchView(key)}
                  >
                    {label}
                  </Button>
                ))}
              </div>

              <Button
                size="small"
                className="mobile-filter-toggle"
                aria-expanded={mobileFiltersOpen}
                onClick={() => setMobileFiltersOpen((v) => !v)}
              >
                Filters
              </Button>
            </div>
          </div>

          <div className={`calendar-filters${mobileFiltersOpen ? ' is-open' : ''}`}>
            <div className="filter-controls">
              <Select
                size="small"
                aria-label="Filter by leadership group"
                value={filterGroup}
                onChange={(_, data) => setFilterGroup(data.value as 'all' | LeadershipGroup)}
              >
                <option value="all">All Leadership</option>
                <option value="exec">Executive Management</option>
                <option value="directors">Non-Executive Directors</option>
                <option value="hq">Key HQ Personnel</option>
              </Select>

              <Input
                size="small"
                type="search"
                aria-label="Search member name or role"
                placeholder="Search name or role..."
                value={searchQuery}
                onChange={(_, data) => setSearchQuery(data.value)}
              />

              {hasFilters && (
                <Button
                  size="small"
                  onClick={() => {
                    setFilterGroup('all');
                    setSearchQuery('');
                  }}
                >
                  Clear
                </Button>
              )}
            </div>

            <div className="legend" aria-label="Leadership tier color key">
              <span>
                <i className="swatch swatch-exec" />
                {GROUP_SHORT_LABELS.exec}
              </span>
              <span>
                <i className="swatch swatch-directors" />
                {GROUP_SHORT_LABELS.directors}
              </span>
              <span>
                <i className="swatch swatch-hq" />
                {GROUP_SHORT_LABELS.hq}
              </span>
              <span className="local-hint">
                {lastSyncAt ? `Last imported: ${lastSyncAt}` : 'Plotted from HRIS'}
              </span>
            </div>
          </div>

          {(view === 'month' || view === 'week') && (
            <div className="calendar-grid">
              <FullCalendar
                ref={calendar}
                plugins={plugins}
                initialView={view === 'week' ? 'dayGridWeek' : 'dayGridMonth'}
                initialDate={selected}
                now={todayIso}
                timeZone="UTC"
                firstDay={1}
                headerToolbar={false}
                height="auto"
                fixedWeekCount={false}
                dayHeaderFormat={{ weekday: 'short' }}
                dayMaxEvents={5}
                displayEventTime={false}
                selectable={isAdmin}
                selectMinDistance={8}
                events={portalCalendarEvents(filteredLeaves, roster)}
                datesSet={({ view: fcView, startStr, endStr }) => {
                  if (fcView.type === 'dayGridWeek') {
                    setFcTitle(
                      `Week ${isoWeekNumber(startStr.slice(0, 10))} (${dateRange(
                        startStr.slice(0, 10),
                        addDays(endStr.slice(0, 10), -1),
                      )})`,
                    );
                  } else {
                    setFcTitle(fcView.title);
                  }
                }}
                dayCellContent={renderDayCell}
                dayCellClassNames={({ date }) => {
                  const iso = date.toISOString().slice(0, 10);
                  const dow = date.getUTCDay();
                  const isOff = dow === 0 || dow === 6;
                  return [
                    iso === selected ? 'day-selected' : '',
                    isOff ? 'day-off' : '',
                  ];
                }}
                dateClick={({ dateStr }) => selectDate(dateStr, true)}
                select={({ startStr, endStr, view: fcView }) => {
                  fcView.calendar.unselect();
                  if (isAdmin) openPlot(startStr, addDays(endStr, -1));
                }}
                eventClick={({ event }) => {
                  const leaveId: unknown = event.extendedProps.leaveId;
                  if (typeof leaveId === 'string') openDetail(leaveId);
                }}
              />
            </div>
          )}

          {view === 'timeline' &&
            (filteredRoster.length ? (
              <>
                <div
                  className="coverage-scroll"
                  tabIndex={0}
                  role="region"
                  aria-label="Monthly leadership timeline"
                >
                  <div
                    className="tl-grid"
                    style={{
                      gridTemplateColumns: `220px repeat(${monthDaysCount}, minmax(28px, 1fr))`,
                    }}
                  >
                    <div className="tl-corner">
                      <span>Member</span>
                      <span>{filteredRoster.length}</span>
                    </div>
                    {timelineDays.map((info) => (
                      <div
                        key={info.iso}
                        className={`tl-day-head${info.isToday ? ' is-today' : ''}`}
                      >
                        <span className="tl-dow">{info.dowShort}</span>
                        <span className="tl-dom">{info.dayNum}</span>
                      </div>
                    ))}

                    <div
                      className="tl-count-label"
                      title="Amber cells highlight 3 or more leaders on leave"
                    >
                      Total out (3+ amber)
                    </div>
                    {timelineDailyCounts.map((count, idx) => (
                      <div
                        key={timelineDays[idx].iso}
                        className={`tl-count-cell${count >= 3 ? ' is-busy' : ''}`}
                      >
                        {count || ''}
                      </div>
                    ))}

                    {GROUP_ORDER.map((groupKey) => {
                      const groupMembers = filteredRoster.filter((m) => m.group === groupKey);
                      if (!groupMembers.length) return null;
                      return (
                        <FragmentGroupTimeline
                          key={groupKey}
                          groupTitle={`${GROUP_LABELS[groupKey]} (${groupMembers.length})`}
                          members={groupMembers}
                          leaves={filteredLeaves}
                          monthStartIso={monthStartIso}
                          monthEndIso={monthEndIso}
                          monthDaysCount={monthDaysCount}
                          timelineDays={timelineDays}
                          openDetail={openDetail}
                        />
                      );
                    })}
                  </div>
                </div>
                <div className="table-footer">
                  <span>Click any bar to inspect leave dates.</span>
                  <span className="footer-right-note">
                    Amber daily counts highlight 3+ leaders on leave
                  </span>
                </div>
              </>
            ) : (
              <Empty title="No matching members">
                No roster members match the current filter.
              </Empty>
            ))}

          {view === 'agenda' &&
            (agendaLeaves.length ? (
              <div className="agenda-list">
                {agendaLeaves.map((leave) => {
                  const member = memberMap.get(leave.memberId);
                  if (!member) return null;
                  const days = calendarDaysInclusive(leave.start, leave.end);
                  return (
                    <button
                      key={leave.id}
                      type="button"
                      className="agenda-card"
                      onClick={() => openDetail(leave.id)}
                    >
                      <Person
                        member={member}
                        secondary={`${member.role}${leave.notes ? ` · ${leave.notes}` : ''}`}
                      />
                      <div className="agenda-card-meta">
                        <GroupTag group={member.group} />
                        <span className="agenda-dates">
                          {dateRange(leave.start, leave.end)} ({days}d)
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <Empty title="No leaves plotted">
                No leaves plotted for this month under the current filters.
              </Empty>
            ))}
        </section>

        <aside className="day-panel" ref={dayPanelRef} aria-label="Selected day details">
          <div className="day-panel-heading">
            <p>
              {formatDate(selected, { weekday: 'long' })}
              {selected === todayIso ? ' · Today' : ''}
            </p>
            <h2>{formatDate(selected, { month: 'long', day: 'numeric' })}</h2>
            <div className="day-panel-stat">
              {dayLeaves.length} on leave · {dayAvailableCount} available
            </div>
          </div>
          <div className="day-panel-section">
            <h3>On Leave</h3>
            {dayLeaves.length ? (
              <ul className="day-leave-list">
                {dayLeaves.map((leave) => {
                  const member = memberMap.get(leave.memberId);
                  if (!member) return null;
                  return (
                    <li key={leave.id}>
                      <button
                        type="button"
                        className="agenda-row"
                        onClick={() => openDetail(leave.id)}
                      >
                        <Person
                          member={member}
                          secondary={`${dateRange(leave.start, leave.end)} · ${member.role}`}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="muted">Everyone in this view is scheduled to be in.</p>
            )}
          </div>
          {isAdmin && (
            <div className="day-panel-actions">
              <Button size="small" onClick={() => openPlot(selected, selected)}>
                + Plot leave on this day
              </Button>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}

function FragmentGroupTimeline({
  groupTitle,
  members,
  leaves,
  monthStartIso,
  monthEndIso,
  monthDaysCount,
  timelineDays,
  openDetail,
}: {
  groupTitle: string;
  members: RosterMember[];
  leaves: LeaveEntry[];
  monthStartIso: string;
  monthEndIso: string;
  monthDaysCount: number;
  timelineDays: { iso: string; isOff: boolean; isToday: boolean }[];
  openDetail: (id: string) => void;
}) {
  return (
    <>
      <div className="tl-group-head">{groupTitle}</div>
      {members.map((member) => {
        const memberLeaves = leaves.filter(
          (l) => l.memberId === member.id && l.end >= monthStartIso && l.start <= monthEndIso,
        );
        const tier = tierClass(member.group);

        return (
          <div key={member.id} className="tl-row-fragment">
            <div className="tl-member-cell">
              <Person member={member} secondary={member.role} />
            </div>
            <div
              className="tl-track"
              style={{
                gridColumn: '2 / -1',
                gridTemplateColumns: `repeat(${monthDaysCount}, minmax(28px, 1fr))`,
              }}
            >
              {timelineDays.map((info) => (
                <div
                  key={info.iso}
                  className={`tl-slot${info.isOff ? ' is-off' : ''}${info.isToday ? ' is-today' : ''}`}
                />
              ))}
              {memberLeaves.map((leave) => {
                const clampedStart = leave.start < monthStartIso ? monthStartIso : leave.start;
                const clampedEnd = leave.end > monthEndIso ? monthEndIso : leave.end;
                const startDay = Number(clampedStart.slice(8, 10));
                const endDay = Number(clampedEnd.slice(8, 10));
                const spanDays = endDay - startDay + 1;
                const leftPct = ((startDay - 1) / monthDaysCount) * 100;
                const widthPct = (spanDays / monthDaysCount) * 100;
                const title = `${member.name} (${member.role}): ${dateRange(leave.start, leave.end)}`;

                return (
                  <button
                    key={leave.id}
                    type="button"
                    className={`tl-bar ${tier}`}
                    title={title}
                    aria-label={title}
                    style={{
                      left: `calc(${leftPct.toFixed(4)}% + 2px)`,
                      width: `calc(${widthPct.toFixed(4)}% - 4px)`,
                    }}
                    onClick={() => openDetail(leave.id)}
                  >
                    {spanDays >= 3 ? member.name : getShortName(member.name)}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </>
  );
}
