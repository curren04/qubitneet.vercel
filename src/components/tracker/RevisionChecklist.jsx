import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, ClipboardCheck } from "lucide-react";
import { localClient } from "@/api/localClient";
import { REVISION_EXAMS, REVISION_ITEMS, defaultRevisionExam, formatRevisionDate } from "@/lib/revisionSchedule";
import { todayIST } from "@/lib/istTime";

const entryId = (exam, lesson) => `${exam.id}::${lesson.id}`;

export default function RevisionChecklist() {
  const [today, setToday] = useState(() => todayIST());
  const [selectedId, setSelectedId] = useState(() => defaultRevisionExam(todayIST())?.id || "");
  const [lessonId, setLessonId] = useState("");
  const [checks, setChecks] = useState({});
  const [recordIds, setRecordIds] = useState({});
  const [saving, setSaving] = useState({});

  useEffect(() => {
    const update = () => setToday(todayIST());
    const timer = window.setInterval(update, 60000);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("focus", update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("focus", update);
    };
  }, []);

  useEffect(() => {
    setSelectedId(defaultRevisionExam(today)?.id || "");
    setLessonId("");
  }, [today]);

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

  const exam = useMemo(() => REVISION_EXAMS.find((item) => item.id === selectedId) || null, [selectedId]);
  const lesson = exam?.lessons.find((item) => item.id === lessonId) || null;

  const selectExam = (id) => {
    setSelectedId(id);
    setLessonId("");
  };

  const toggle = async (itemKey) => {
    if (!exam || !lesson || saving[itemKey]) return;
    const rowId = entryId(exam, lesson);
    const storageKey = `${rowId}::${itemKey}`;
    const done = !checks[storageKey];
    setChecks((current) => ({ ...current, [storageKey]: done }));
    setSaving((current) => ({ ...current, [itemKey]: true }));
    try {
      const payload = { entry_id: rowId, item_key: itemKey, done };
      const saved = recordIds[storageKey]
        ? await localClient.entities.RevisionCheck.update(recordIds[storageKey], payload)
        : await localClient.entities.RevisionCheck.create(payload);
      if (saved?.id) setRecordIds((current) => ({ ...current, [storageKey]: saved.id }));
    } catch {
      setChecks((current) => ({ ...current, [storageKey]: !done }));
    } finally {
      setSaving((current) => ({ ...current, [itemKey]: false }));
    }
  };

  const status = exam && exam.date === today ? "Today’s exam" : exam ? "Next scheduled exam" : "No upcoming exam";

  return (
    <section className="mb-4 rounded-xl border border-[#2a2a2a] bg-[#101010] p-4 text-[#e3e1da]" aria-label="Scheduled exam revision tasks">
      <div className="mb-3 flex items-center gap-2">
        <ClipboardCheck className="h-4 w-4 text-[#b9e986]" />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] text-[#a3a3a3]">{exam ? `${status} · switches at 00:00 IST` : today > REVISION_EXAMS.at(-1).date ? "All scheduled tests have passed." : "The next test appears automatically at 00:00 IST on its date."}</p>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <label className="block text-[11px] text-[#a3a3a3]">
          Test · date and subject
          <span className="relative mt-1 block">
            <select value={selectedId} onChange={(event) => selectExam(event.target.value)} className="w-full appearance-none rounded-md border border-[#363636] bg-[#171717] px-3 py-2 pr-8 text-xs text-[#e3e1da] focus:outline-none focus:ring-1 focus:ring-[#b9e986]" aria-label="Test date and subject">
              <option value="">Select a test</option>
              {REVISION_EXAMS.map((item) => (
                <option key={item.id} value={item.id}>{formatRevisionDate(item.date)} · {item.subject}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-2 h-4 w-4" />
          </span>
        </label>

        <label className="block text-[11px] text-[#a3a3a3]">
          Subject lesson / chapter
          <span className="relative mt-1 block">
            <select value={lessonId} onChange={(event) => setLessonId(event.target.value)} disabled={!exam} className="w-full appearance-none rounded-md border border-[#363636] bg-[#171717] px-3 py-2 pr-8 text-xs text-[#e3e1da] disabled:opacity-50 focus:outline-none focus:ring-1 focus:ring-[#b9e986]" aria-label="Lesson or chapter">
              <option value="">Choose a lesson or chapter</option>
              {exam?.lessons.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-2 h-4 w-4" />
          </span>
        </label>
      </div>

      {exam?.scope !== "part" && exam && <p className="mt-2 text-[10px] uppercase tracking-wide text-[#b9e986]">{exam.scope === "cumulative" ? "Cumulative exam" : exam.scope === "full" ? "Full portion" : "Optional practice"}{exam.note ? ` · ${exam.note}` : ""}</p>}

      {lesson ? (
        <div className="mt-3 rounded-lg border border-[#292929] bg-[#151515] p-3">
          <div className="mb-2 text-xs font-medium">{lesson.title}</div>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {REVISION_ITEMS.map((item) => {
              const key = `${entryId(exam, lesson)}::${item}`;
              const done = !!checks[key];
              return (
                <label key={item} className="flex cursor-pointer items-center gap-2 rounded-md border border-[#292929] px-2.5 py-2 text-xs hover:bg-[#1b1b1b]">
                  <input type="checkbox" checked={done} disabled={!!saving[item]} onChange={() => toggle(item)} className="sr-only" />
                  <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${done ? "border-[#b9e986] bg-[#b9e986] text-[#101010]" : "border-[#666]"}`} aria-hidden="true">{done && <Check className="h-3 w-3" />}</span>
                  <span>{item}</span>
                </label>
              );
            })}
          </div>
        </div>
      ) : <p className="mt-3 text-[11px] text-[#a3a3a3]">Choose a lesson to open its four revision checks. All {exam?.lessons.length || 0} lessons for this test are in the list.</p>}
    </section>
  );
}
