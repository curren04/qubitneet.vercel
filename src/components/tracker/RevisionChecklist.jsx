import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { localClient } from "@/api/localClient";
import { REVISION_ITEMS, formatRevisionDate } from "@/lib/revisionSchedule";
import { todayIST } from "@/lib/istTime";
import { ensureExamSchedule } from "@/lib/ensureExamSchedule";
import SubjectFolder from "./SubjectFolder";

const entryId = (exam, lesson) => `${exam.id}::${lesson.id}`;

const BOTANY = /plant|photosynthesis|respiration in plants|growth and development|cell: the unit|cell cycle|living world|biological classification|plant kingdom|morphology of flowering|anatomy of flowering|inheritance|molecular basis|evolution|ecology|ecosystem|biodiversity|biotechnology|population/i;
const ZOOLOGY = /animal|cockroach|frog|breathing|body fluids|circulation|excretory|locomotion|neural control|chemical coordination|human reproduction|reproductive health|human health|microbes|reproduction unit/i;

function subjectsForLesson(exam, title) {
  if (exam.subject.startsWith("Physics")) return ["Physics"];
  if (exam.subject.startsWith("Chemistry")) return ["Chemistry"];
  if (!exam.subject.startsWith("Biology")) return [];
  if (/reproduction unit fully/i.test(title)) return ["Botany", "Zoology"];
  if (ZOOLOGY.test(title)) return ["Zoology"];
  if (BOTANY.test(title)) return ["Botany"];
  return ["Zoology"];
}

function upcomingFolders(schedule, today, query) {
  const exams = schedule.map((row) => ({
    id: row.schedule_id,
    date: row.date,
    subject: row.subject,
    lessons: row.chapters || [],
    scope: row.scope,
    note: row.note || "",
  }));
  const nextDate = exams.filter((exam) => exam.date >= today).map((exam) => exam.date).sort()[0];
  if (!nextDate) return [];
  const grouped = new Map();
  for (const exam of exams.filter((item) => item.date === nextDate)) {
    for (const lesson of exam.lessons) {
      if (query && !lesson.title.toLowerCase().includes(query)) continue;
      for (const subject of subjectsForLesson(exam, lesson.title)) {
        const group = grouped.get(subject) || { subject, entries: [], details: new Set() };
        group.entries.push({ exam, lesson });
        const subjectName = exam.subject.replace(/-XI$/, "").replace(/\s*\(Evening\)$/, "");
        group.details.add(`${formatRevisionDate(exam.date)} · ${subjectName}`);
        grouped.set(subject, group);
      }
    }
  }
  return ["Physics", "Chemistry", "Botany", "Zoology"]
    .map((subject) => grouped.get(subject))
    .filter(Boolean)
    .map((group) => ({ ...group, detail: [...group.details].join(" · ") }));
}

export default function RevisionChecklist({ query = "", closedSubjects = {}, onToggleSubject = () => {} }) {
  const [today, setToday] = useState(() => todayIST());
  const [checks, setChecks] = useState({});
  const [recordIds, setRecordIds] = useState({});
  const [saving, setSaving] = useState({});
  const [openLessons, setOpenLessons] = useState({});
  const [schedule, setSchedule] = useState([]);
  const [scheduleLoading, setScheduleLoading] = useState(true);
  const [scheduleFailed, setScheduleFailed] = useState(false);

  useEffect(() => {
    const update = () => setToday(todayIST());
    const timer = window.setInterval(update, 30000);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("focus", update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("focus", update);
    };
  }, []);

  useEffect(() => {
    let active = true;
    ensureExamSchedule().then((rows) => {
      if (!active) return;
      setSchedule(rows);
      setScheduleLoading(false);
    }).catch(() => {
      if (!active) return;
      setScheduleFailed(true);
      setScheduleLoading(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    localClient.entities.RevisionCheck.filter({}, { limit: 5000 }).then((page) => {
      if (!active) return;
      const next = {};
      const ids = {};
      for (const record of page.items || []) {
        if (!record?.entry_id || !record?.item_key) continue;
        const key = `${record.entry_id}::${record.item_key}`;
        next[key] = !!record.done;
        ids[key] = record.id;
      }
      setChecks(next);
      setRecordIds(ids);
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  const folders = useMemo(() => upcomingFolders(schedule, today, query.trim().toLowerCase()), [schedule, today, query]);

  const toggle = async (exam, lesson, item) => {
    const rowId = entryId(exam, lesson);
    const key = `${rowId}::${item}`;
    if (saving[key]) return;
    const done = !checks[key];
    setChecks((current) => ({ ...current, [key]: done }));
    setSaving((current) => ({ ...current, [key]: true }));
    try {
      const payload = { entry_id: rowId, item_key: item, done };
      const saved = recordIds[key]
        ? await localClient.entities.RevisionCheck.update(recordIds[key], payload)
        : await localClient.entities.RevisionCheck.create(payload);
      if (saved?.id) setRecordIds((current) => ({ ...current, [key]: saved.id }));
    } catch {
      setChecks((current) => ({ ...current, [key]: !done }));
    } finally {
      setSaving((current) => ({ ...current, [key]: false }));
    }
  };

  if (scheduleLoading) return <p className="mb-3 text-[12px] text-muted-foreground">Loading the registered exam schedule…</p>;
  const scheduleFallback = schedule.some((row) => row.is_seed_fallback);
  if (scheduleFailed) return <p className="mb-3 rounded-md border border-destructive/40 p-3 text-[12px] text-destructive" role="alert">Could not load the registered exam schedule from your account. Check sync and refresh.</p>;
  if (!folders.length) return <p className="mb-3 text-[12px] text-muted-foreground">No Physics, Chemistry, Botany, or Zoology chapters are in the next scheduled exam.</p>;

  return (
    <div className="mb-3" aria-label="Next exam chapters">
      {scheduleFallback && <p className="mb-2 text-[12px] text-muted-foreground" role="status">Showing the registered PDF schedule while account sync finishes.</p>}
      {folders.map((folder) => {
        const total = folder.entries.length * REVISION_ITEMS.length;
        const done = folder.entries.reduce((sum, { exam, lesson }) => sum + REVISION_ITEMS.filter((item) => checks[`${entryId(exam, lesson)}::${item}`]).length, 0);
        const open = !closedSubjects[folder.subject];
        return (
          <SubjectFolder
            key={folder.subject}
            subject={folder.subject}
            detail={folder.detail}
            done={done}
            total={total}
            open={open}
            onToggle={() => onToggleSubject(folder.subject)}
          >
            {folder.entries.map(({ exam, lesson }) => {
              const rowId = entryId(exam, lesson);
              const isOpen = !!openLessons[rowId];
              const lessonDone = REVISION_ITEMS.filter((item) => checks[`${rowId}::${item}`]).length;
              return (
                <article key={rowId} className="overflow-hidden rounded-md border border-[#353535] bg-[#050505]">
                  <button type="button" aria-expanded={isOpen} onClick={() => setOpenLessons((current) => ({ ...current, [rowId]: !current[rowId] }))} className="flex min-h-[42px] w-full items-center gap-2 px-3 py-2 text-left hover:bg-[#0c0b08]">
                    <span className="min-w-0 flex-1 text-[13px] font-semibold text-foreground">{lesson.title}</span>
                    <span className="text-[11px] tabular-nums text-muted-foreground">{lessonDone}/{REVISION_ITEMS.length}</span>
                    <ChevronDown className={`h-4 w-4 flex-none text-[#b8954c] transition-transform ${isOpen ? "" : "-rotate-90"}`} />
                  </button>
                  {isOpen && (
                    <div className="grid gap-1.5 border-t border-[#292929] p-2 sm:grid-cols-2">
                      {REVISION_ITEMS.map((item) => {
                        const key = `${rowId}::${item}`;
                        const checked = !!checks[key];
                        return (
                          <label key={item} className="flex cursor-pointer items-center gap-2 rounded-md border border-[#292929] px-2.5 py-2 text-xs text-foreground hover:bg-[#11100c]">
                            <input type="checkbox" checked={checked} disabled={!!saving[key]} onChange={() => toggle(exam, lesson, item)} className="sr-only" />
                            <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${checked ? "border-[#b8954c] bg-[#b8954c] text-black" : "border-[#666]"}`} aria-hidden="true">{checked && <Check className="h-3 w-3" />}</span>
                            <span>{item}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </article>
              );
            })}
          </SubjectFolder>
        );
      })}
    </div>
  );
}

