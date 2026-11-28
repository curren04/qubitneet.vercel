import { useCallback, useEffect, useMemo, useState } from "react";
import { localClient } from "@/api/localClient";

export default function useStudyLog() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const page = await localClient.entities.StudyLog.list({ sort: "-created_date", limit: 1000 });
      setLogs(page?.items || []);
    } catch {
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const unsubscribe = localClient.entities.StudyLog.subscribe((event) => {
      if (event?.type === "refresh") {
        load();
        return;
      }
      const record = event?.data;
      if (!record?.id) return;
      setLogs((prev) => {
        if (event.type === "delete") return prev.filter((l) => l.id !== record.id);
        const without = prev.filter((l) => l.id !== record.id);
        return [record, ...without].slice(0, 1000);
      });
    });
    return unsubscribe;
  }, [load]);

  const logSession = useCallback(async (chapter, durationSeconds, note = "") => {
    if (!chapter || !durationSeconds || durationSeconds < 1) return null;
    const endedAt = new Date().toISOString();
    const payload = {
      chapter_key: chapter.key,
      chapter_title: chapter.title,
      duration_seconds: durationSeconds,
      note,
      started_at: new Date(Date.now() - durationSeconds * 1000).toISOString(),
      ended_at: endedAt,
    };
    try {
      return await localClient.entities.StudyLog.create(payload);
    } catch {
      return null;
    }
  }, []);

  const deleteLog = useCallback(async (id) => {
    setLogs((prev) => prev.filter((l) => l.id !== id));
    try {
      await localClient.entities.StudyLog.delete(id);
    } catch {
      /* ignore — list self-corrects via subscription */
    }
  }, []);

  const totals = useMemo(() => {
    const overall = logs.reduce((sum, l) => sum + (l.duration_seconds || 0), 0);
    const byChapter = {};
    logs.forEach((l) => {
      byChapter[l.chapter_key] = (byChapter[l.chapter_key] || 0) + (l.duration_seconds || 0);
    });
    return { overall, byChapter };
  }, [logs]);

  return { logs, loading, totals, logSession, deleteLog };
}
