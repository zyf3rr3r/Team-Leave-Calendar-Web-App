window.PORTAL_GROUPS = {
  exec: "Executive Management",
  directors: "Non-Executive Directors",
  hq: "Key HQ Personnel"
};

window.PORTAL_DEFAULT_ROSTER = [
  { id: "m01", name: "Marcus Vance", role: "Chief Executive Officer (CEO)", office: "Dubai HQ", group: "exec" },
  { id: "m02", name: "Nadia Al-Hashimi", role: "HR Director (HRD)", office: "Dubai HQ", group: "exec" },
  { id: "m03", name: "Tariq Al-Mansoor", role: "Chief Financial Officer (CFO)", office: "Dubai HQ", group: "exec" },
  { id: "m04", name: "Elena Rostova", role: "Chief Operating Officer (COO)", office: "Dubai HQ", group: "exec" },
  { id: "m05", name: "Daniel Mercer", role: "Commercial Director", office: "Dubai HQ", group: "exec" },
  { id: "m06", name: "Samir Haddad", role: "Regional Security Director", office: "MENA", group: "exec" },
  { id: "m07", name: "Graham Whitfield", role: "Non-Executive Director", office: "London / Dubai", group: "directors" },
  { id: "m08", name: "Owen Gallagher", role: "Non-Executive Director", office: "UK / UAE", group: "directors" },
  { id: "m09", name: "Fatima Al-Nuaimi", role: "Non-Executive Director", office: "Abu Dhabi", group: "directors" },
  { id: "m10", name: "Jordan Ellis", role: "Director - Americas", office: "Virginia, USA", group: "directors" },
  { id: "m11", name: "Karim Al-Jabouri", role: "Country Manager - Iraq", office: "Baghdad", group: "directors" },
  { id: "m12", name: "David Al-Hassan", role: "Country Manager - Afghanistan", office: "Kabul", group: "directors" },
  { id: "m13", name: "Claire Beaumont", role: "Legal & Compliance Lead", office: "Dubai HQ", group: "hq" },
  { id: "m14", name: "Rohan Deshmukh", role: "IT & Systems Manager", office: "Dubai HQ", group: "hq" },
  { id: "m15", name: "Hannah Brooks", role: "HQ Operations Coordinator", office: "Dubai HQ", group: "hq" },
  { id: "m16", name: "Lina Morales", role: "Logistics & Fleet Lead", office: "Dubai HQ", group: "hq" },
  { id: "m17", name: "Vikram Singh", role: "Country Manager - India", office: "Dehradun", group: "hq" },
  { id: "m18", name: "Prakash Gurung", role: "Country Manager - Nepal", office: "Lalitpur", group: "hq" },
  { id: "m19", name: "Kyaw Min Thu", role: "Country Manager - Myanmar", office: "Yangon", group: "hq" },
  { id: "m20", name: "Yusuf Karimi", role: "Deputy Operations Lead", office: "Dubai / Kabul", group: "hq" }
];

window.buildDefaultPortalLeaves = function buildDefaultPortalLeaves(anchorDate) {
  const base = anchorDate
    ? new Date(anchorDate.getFullYear(), anchorDate.getMonth(), anchorDate.getDate())
    : new Date();
  const y = base.getFullYear();
  const m = base.getMonth();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const fmt = (d) => {
    const yy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yy}-${mm}-${dd}`;
  };
  const inMonth = (dayNum) => fmt(new Date(y, m, Math.max(1, Math.min(daysInMonth, dayNum))));
  const shift = (offset) => {
    const d = new Date(base);
    d.setDate(d.getDate() + offset);
    return fmt(d);
  };

  return [
    {
      id: "lv01",
      memberId: "m04",
      start: shift(-1),
      end: shift(4),
      notes: "Annual leave plotted in HRIS."
    },
    {
      id: "lv02",
      memberId: "m11",
      start: shift(0),
      end: shift(6),
      notes: "Scheduled rotation leave."
    },
    {
      id: "lv03",
      memberId: "m03",
      start: inMonth(4),
      end: inMonth(9),
      notes: "Annual leave."
    },
    {
      id: "lv04",
      memberId: "m13",
      start: inMonth(8),
      end: inMonth(12),
      notes: "Annual leave."
    },
    {
      id: "lv05",
      memberId: "m12",
      start: inMonth(14),
      end: inMonth(22),
      notes: "Scheduled R&R break."
    },
    {
      id: "lv06",
      memberId: "m01",
      start: inMonth(18),
      end: inMonth(27),
      notes: "Executive annual leave."
    },
    {
      id: "lv07",
      memberId: "m02",
      start: inMonth(21),
      end: inMonth(26),
      notes: "Annual leave."
    },
    {
      id: "lv08",
      memberId: "m08",
      start: inMonth(22),
      end: inMonth(29),
      notes: "Family leave."
    },
    {
      id: "lv09",
      memberId: "m15",
      start: inMonth(15),
      end: inMonth(17),
      notes: "Personal leave."
    },
    {
      id: "lv10",
      memberId: "m16",
      start: fmt(new Date(y, m + 1, 4)),
      end: fmt(new Date(y, m + 1, 11)),
      notes: "Next-month annual leave."
    }
  ];
};
