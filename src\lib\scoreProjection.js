export const KIND_LABELS = {
  neet: "NEET mock / revision test",
  jee_main: "JEE Main mock",
  iat: "IAT mock",
  nest: "NEST mock",
  school: "School / NCERT test",
};

export const percentOf = (entry) =>
  entry && !entry.skipped && entry.max_score > 0 && typeof entry.score === "number"
    ? (entry.score / entry.max_score) * 100
    : null;

const clamp = (v) => Math.max(0, Math.min(100, v));
const avg = (a) => a.reduce((s, v) => s + v, 0) / a.length;

export const sortByDate = (entries) =>
  [...entries].sort((a, b) => (a.taken_on || "").localeCompare(b.taken_on || ""));

// Trend line through your own recent results, expressed as a percentage of full marks.
export function projectFromHistory(entries, scale) {
  const pts = sortByDate(entries).map(percentOf).filter((v) => v !== null);
  if (pts.length < 2) return { ok: false, n: pts.length };
  const recent = pts.slice(-6);
  const n = recent.length;
  const xs = recent.map((_, i) => i);
  const mx = avg(xs);
  const my = avg(recent);
  const slope =
    xs.reduce((s, x, i) => s + (x - mx) * (recent[i] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0);
  const next = clamp(my + slope * (n - mx));
  const sd = Math.sqrt(avg(recent.map((v) => (v - my) ** 2)));
  const spread = Math.max(5, sd);
  return {
    ok: true,
    n: pts.length,
    slope,
    pct: next,
    low: clamp(next - spread),
    high: clamp(next + spread),
    projected: Math.round((next / 100) * scale),
    projectedLow: Math.round((clamp(next - spread) / 100) * scale),
    projectedHigh: Math.round((clamp(next + spread) / 100) * scale),
  };
}

// Deliberately coarse: same-percentage assumption with a wide band, never a rank or percentile.
export function roughCrossExamBand(neetPct) {
  return {
    lowPct: Math.round(clamp(neetPct - 20)),
    highPct: Math.round(clamp(neetPct + 10)),
    confidence: "low",
    assumptions: [
      "Assumes you would score a similar percentage of full marks, which is often untrue: syllabus, marking scheme, time pressure and difficulty differ.",
      "NEET mocks do not test the maths-heavy or aptitude style of JEE Main, IAT or NEST; the band is shifted down to reflect that.",
      "This is not a validated prediction. Enter exam-specific mocks to replace it with a trend from real data.",
    ],
  };
}