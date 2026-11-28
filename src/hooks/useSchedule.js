import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { localClient } from "@/api/localClient";
import { DEFAULT_PREFS, findRescheduleDate } from "@/lib/planner";

export default function useSchedule() {
  const [sessions, setSessions] = useState([]);
  const [prefsRecord, setPrefsRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      const [sessionPage, prefsPage] = await Promise.all([
        localClient.entities.StudySession.list({ sort: "date", limit: 1000 }),
        localClient.entities.StudyPrefs.list({ limit: 1 }),
      ]);
      setSessions(sessionPage?.items || []);
      setPrefsRecord((prefsPage?.items || [])[0] || null);
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const prefs = useMemo(() => ({ ...DEFAULT_PREFS, ...(prefsRecord || {}), subject_priority: { ...DEFAULT_PREFS.subject_priority, ...(prefsRecord?.subject_priority || {}) } }), [prefsRecord]);

  const guard = useCallback(async (fn, message) => {
    try {
      await fn();
      await load();
      return true;
    } catch {
      toast.error(message);
      return false;
    }
  }, [load]);

  const savePrefs = (values) =>
    guard(async () => {
      const patch = Object.fromEntries(Object.keys(DEFAULT_PREFS).map((key) => [key, values[key]]));
      if (prefsRecord) await localClient.entities.StudyPrefs.update(prefsRecord.id, patch);
      else await localClient.entities.StudyPrefs.create(patch);
      toast.success("Preferences saved");
    }, "Settings could not be saved.");

  // Replaces only untouched future sessions of this exam; done and missed history is kept.
  const replacePlan = (examId, today, newSessions) =>
    guard(async () => {
      await localClient.entities.StudySession.deleteMany({ exam_id: examId, status: "planned", date: { $gte: today } });
      if (newSessions.length) await localClient.entities.StudySession.bulkCreate(newSessions);
    }, "The plan could not be saved.");

  // Optimistic: patch local state immediately, revert on failure.
  const optimisticPatch = useCallback((id, patch) => {
    let prev = null;
    setSessions((cur) => cur.map((s) => {
      if (s.id !== id) return s;
      prev = s;
      return { ...s, ...patch };
    }));
    return () => { if (prev) setSessions((cur) => cur.map((s) => (s.id === id ? prev : s))); };
  }, []);

  const optimisticRemove = useCallback((id) => {
    let prev = null;
    setSessions((cur) => {
      prev = cur.find((s) => s.id === id) || null;
      return cur.filter((s) => s.id !== id);
    });
    return () => { if (prev) setSessions((cur) => [...cur, prev].sort((a, b) => (a.date || "").localeCompare(b.date || ""))); };
  }, []);

  const optimisticAdd = useCallback((data) => {
    let temp = null;
    setSessions((cur) => {
      temp = { ...data, id: `tmp-${Date.now()}`, created_date: new Date().toISOString() };
      return [...cur, temp].sort((a, b) => (a.date || "").localeCompare(b.date || ""));
    });
    return () => { if (temp) setSessions((cur) => cur.filter((s) => s.id !== temp.id)); };
  }, []);

  const updateSession = useCallback(async (id, patch) => {
    const revert = optimisticPatch(id, patch);
    try {
      await localClient.entities.StudySession.update(id, patch);
      await load();
      return true;
    } catch {
      revert();
      await load();
      toast.error("Session could not be updated.");
      return false;
    }
  }, [optimisticPatch, load]);

  const removeSession = useCallback(async (id) => {
    const revert = optimisticRemove(id);
    try {
      await localClient.entities.StudySession.delete(id);
      return true;
    } catch {
      revert();
      toast.error("Session could not be deleted.");
      return false;
    }
  }, [optimisticRemove]);

  const addSession = useCallback(async (data) => {
    const revert = optimisticAdd(data);
    try {
      await localClient.entities.StudySession.create(data);
      await load();
      return true;
    } catch {
      revert();
      toast.error("Session could not be added.");
      return false;
    }
  }, [optimisticAdd, load]);

  // Marking done records the minutes you enter as a study-log entry, so actual time is never invented.
  const markDone = useCallback(async (session, minutes) => {
    const revert = optimisticPatch(session.id, { status: "done", actual_minutes: minutes });
    try {
      const ended = new Date();
      const log = await localClient.entities.StudyLog.create({
        chapter_key: session.chapter_key || "general",
        chapter_title: session.title,
        duration_seconds: Math.round(minutes * 60),
        note: "Manual entry from a planned session",
        started_at: new Date(ended.getTime() - minutes * 60000).toISOString(),
        ended_at: ended.toISOString(),
      });
      await localClient.entities.StudySession.update(session.id, { status: "done", actual_minutes: minutes, log_id: log?.id });
      await load();
      return true;
    } catch {
      revert();
      await load();
      toast.error("Could not record this session.");
      return false;
    }
  }, [optimisticPatch, load]);

  const markMissed = useCallback(async (id) => {
    const revert = optimisticPatch(id, { status: "missed" });
    try {
      await localClient.entities.StudySession.update(id, { status: "missed" });
      await load();
      return true;
    } catch {
      revert();
      await load();
      toast.error("Could not update the session.");
      return false;
    }
  }, [optimisticPatch, load]);

  // Moves the same record to a new day (no copy), so missed work is never duplicated.
  const reschedule = async (session, today, examDate) => {
    const date = findRescheduleDate({ session, sessions, prefs, today, examDate });
    if (!date) {
      toast.error("No day with enough room before the exam. Shorten the session or raise your daily study time.");
      return false;
    }
    const revert = optimisticPatch(session.id, { date, status: "planned", reschedule_count: (session.reschedule_count || 0) + 1 });
    try {
      await localClient.entities.StudySession.update(session.id, { date, status: "planned", reschedule_count: (session.reschedule_count || 0) + 1 });
      await load();
      return true;
    } catch {
      revert();
      await load();
      toast.error("Could not reschedule.");
      return false;
    }
  };

  return { sessions, prefs, loading, failed, reload: load, savePrefs, replacePlan, updateSession, removeSession, addSession, markDone, markMissed, reschedule };
}
