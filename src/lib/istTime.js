// All study/exam dates are calendar dates (YYYY-MM-DD) in Asia/Kolkata.
export const IST_TZ = "Asia/Kolkata";

export const todayIST = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: IST_TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);

export const dateOfIso = (iso) => todayIST(new Date(iso));

export const istToMs = (date, time = "00:00") => new Date(`${date}T${time}:00+05:30`).getTime();

export const addDays = (date, n) => {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};

export const daysBetween = (a, b) =>
  Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);

export const weekdayOf = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();

export const formatDate = (date, opts = {}) =>
  new Date(`${date}T12:00:00+05:30`).toLocaleDateString("en-IN", {
    timeZone: IST_TZ,
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...opts,
  });

export const formatTime = (hhmm) => {
  if (!hhmm) return "";
  const [h, m] = hhmm.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

export const addMinutes = (hhmm, min) => {
  const [h, m] = hhmm.split(":").map(Number);
  const t = h * 60 + m + min;
  return `${String(Math.floor(t / 60) % 24).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

export const countdownParts = (targetMs, nowMs) => {
  const diff = targetMs - nowMs;
  if (diff <= 0) return { done: true, days: 0, hours: 0, minutes: 0 };
  return {
    done: false,
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
  };
};