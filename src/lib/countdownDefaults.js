// Planning dates checked on 14 Nov 2026. Dates marked tentative are not official announcements.
export const COUNTDOWN_DEFAULTS = [
  {
    key: "neet",
    label: "NEET UG 2027",
    status: "tentative",
    date: "2027-05-02",
    time: "14:00",
    source_url: "https://neet.nta.nic.in/",
    note: "Tentative planning date based on the first-Sunday-of-May pattern.",
  },
  {
    key: "jee_main",
    label: "JEE Main 2027 Session 1",
    status: "official",
    date: "2027-01-20",
    time: "09:00",
    source_url: "https://jeemain.nta.nic.in/",
    note: "Official Session 1 start date; examination days include 20–24 and 28 January 2027.",
  },
  {
    key: "iat",
    label: "IAT 2027",
    status: "tentative",
    date: "2027-06-06",
    time: "09:00",
    source_url: "https://www.iiseradmission.in/",
    note: "Tentative planning date following the first-Sunday-of-June pattern.",
  },
  {
    key: "nest",
    label: "NEST 2027",
    status: "tentative",
    date: "2027-06-05",
    time: "14:00",
    source_url: "https://www.nestexam.in/",
    note: "Tentative planning date based on the recent early-June schedule.",
  },
];

export const mergeCountdowns = (records) =>
  COUNTDOWN_DEFAULTS.map((def) => {
    const rec = (records || []).find((r) => r.key === def.key);
    return rec ? { ...def, ...rec, time: rec.time || def.time, label: def.label } : def;
  });
