import { SUBJECT_ORDER } from "@/lib/chapterSeed";
import { formatDate, formatTime } from "@/lib/istTime";
import { projectFromHistory, sortByDate } from "@/lib/scoreProjection";

const MAX_MARKS = { neet: 720, jee_main: 300, iat: 240, nest: 180 };
const LABELS = { neet: "NEET", jee_main: "JEE Main", iat: "IAT", nest: "NEST" };

function dateTime(value) {
  return value ? formatDate(value) : "—";
}

export default function PrintBundle({ chapters, progress, exams, exam, countdowns, logs, sessions, scores, stats }) {
  const byKind = (kind) => sortByDate((scores || []).filter((s) => s.kind === kind && !s.skipped));
  const neet = byKind("neet");
  const neetTrend = projectFromHistory(neet, MAX_MARKS.neet);

  return (
    <main className="print-bundle">
      <div className="print-page">
        <header className="print-header">
          <h1>NEET Pulse</h1>
          <p>Study dashboard · Generated {new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</p>
        </header>
        <section>
          <h2>Current exam</h2>
          <p className="print-strong">{exam?.name || "No upcoming school test"}</p>
          {exam && <p>{formatDate(exam.date)} · {formatTime(exam.start)}–{formatTime(exam.end)} IST</p>}
          <p>{stats.done} / {stats.total} subtopics completed · {stats.percent}%</p>
          <table>
            <thead><tr><th>Exam</th><th>Target date</th><th>Status</th></tr></thead>
            <tbody>
              {(countdowns || []).map((item) => (
                <tr key={item.key}>
                  <td>{item.label}</td>
                  <td>{item.date ? dateTime(item.date) : "Not set"}</td>
                  <td>{item.status === "official" ? "Official" : item.status === "tentative" ? "Tentative" : "Awaiting date"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section>
          <h2>Subject progress</h2>
          <table>
            <thead><tr><th>Subject</th><th>Completed</th><th>Progress</th></tr></thead>
            <tbody>
              {(stats.subjects || []).map((s) => (
                <tr key={s.subject}><td>{s.subject}</td><td>{s.done}/{s.total}</td><td>{s.percent}%</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <div className="print-page">
        <h2>Exam schedule</h2>
        <table>
          <thead><tr><th>Exam</th><th>Date</th><th>Time</th><th>Coverage</th></tr></thead>
          <tbody>
            {(exams || []).map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{dateTime(item.date)}</td>
                <td>{formatTime(item.start)}–{formatTime(item.end)} IST</td>
                <td>{item.syllabus}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="print-page">
        <h2>Study schedule</h2>
        <table>
          <thead><tr><th>Date</th><th>Time</th><th>Subject</th><th>Session</th><th>Status</th></tr></thead>
          <tbody>
            {(sessions || []).slice().sort((a, b) => a.date.localeCompare(b.date) || (a.start_time || "").localeCompare(b.start_time || "")).map((item) => (
              <tr key={item.id}>
                <td>{dateTime(item.date)}</td>
                <td>{item.start_time || "—"} · {item.duration_min} min</td>
                <td>{item.subject || "Buffer"}</td>
                <td>{item.title}</td>
                <td>{item.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h2>Study log</h2>
        <table>
          <thead><tr><th>Date</th><th>Chapter</th><th>Time</th><th>Note</th></tr></thead>
          <tbody>
            {(logs || []).map((item) => (
              <tr key={item.id}>
                <td>{dateTime((item.ended_at || item.created_date || "").slice(0, 10))}</td>
                <td>{item.chapter_title || item.chapter_key}</td>
                <td>{Math.round((item.duration_seconds || 0) / 60)} min</td>
                <td>{item.note || ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="print-page">
        <h2>Score history</h2>
        <table>
          <thead><tr><th>Exam</th><th>Date</th><th>Marks</th></tr></thead>
          <tbody>
            {(scores || []).filter((s) => !s.skipped).slice().sort((a, b) => (a.taken_on || "").localeCompare(b.taken_on || "")).map((item) => (
              <tr key={item.id}>
                <td>{item.label || LABELS[item.kind] || item.kind}</td>
                <td>{dateTime(item.taken_on)}</td>
                <td>{item.score}/{item.max_score}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h2>Projected marks</h2>
        <table>
          <thead><tr><th>Exam</th><th>Estimate</th><th>Basis</th></tr></thead>
          <tbody>
            {["neet", "jee_main", "iat", "nest"].map((kind) => {
              const own = projectFromHistory(byKind(kind), MAX_MARKS[kind]);
              const estimate = own.ok
                ? own.projected
                : kind === "neet" || !neetTrend.ok
                  ? null
                  : Math.round((neetTrend.pct / 100) * MAX_MARKS[kind] * ({ jee_main: 0.88, iat: 0.92, nest: 0.88 }[kind]));
              return (
                <tr key={kind}>
                  <td>{LABELS[kind]}</td>
                  <td>{estimate === null ? "More mock scores needed" : `${estimate}/${MAX_MARKS[kind]}`}</td>
                  <td>{own.ok ? "Own mock trend" : "Difficulty-adjusted estimate"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="print-page">
        <h2>Chapter checklist</h2>
        {SUBJECT_ORDER.map((subject) => (
          <section key={subject}>
            <h3>{subject}</h3>
            {(chapters || []).filter((chapter) => chapter.subject === subject).map((chapter) => (
              <div className="print-chapter" key={chapter.key}>
                <h4>{chapter.title}</h4>
                <ul>
                  {chapter.topics.map((topic, index) => (
                    <li key={index}>{progress[`${chapter.key}#${index}`] ? "☑" : "☐"} {topic}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
