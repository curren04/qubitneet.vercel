import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { localClient } from "@/api/localClient";

export default function useScores() {
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const page = await localClient.entities.ExamScore.list({ sort: "-created_date", limit: 500 });
      setScores(page?.items || []);
    } catch {
      toast.error("Could not load scores. Check your connection and refresh.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Optimistic: apply the save locally first, revert on failure.
  const save = useCallback(async (entry) => {
    const { id, ...data } = entry;
    let prev = null;
    if (id) {
      setScores((cur) => cur.map((s) => {
        if (s.id !== id) return s;
        prev = s;
        return { ...s, ...data };
      }));
    } else {
      const temp = { ...entry, id: `tmp-${Date.now()}`, created_date: new Date().toISOString() };
      setScores((cur) => [temp, ...cur]);
      const rollback = () => setScores((cur) => cur.filter((s) => s.id !== temp.id));
      try {
        const created = await localClient.entities.ExamScore.create(data);
        setScores((cur) => cur.map((s) => (s.id === temp.id ? created : s)));
        return true;
      } catch {
        rollback();
        toast.error("Score could not be saved in this browser. Free up storage and try again.");
        return false;
      }
    }
    try {
      const updated = await localClient.entities.ExamScore.update(id, data);
      setScores((cur) => cur.map((s) => (s.id === id ? updated : s)));
      return true;
    } catch {
      if (prev) setScores((cur) => cur.map((s) => (s.id === id ? prev : s)));
      toast.error("Score could not be saved in this browser. Free up storage and try again.");
      return false;
    }
  }, []);

  // Optimistic removal; restore on failure.
  const remove = useCallback(async (id) => {
    let prev = null;
    setScores((cur) => {
      prev = cur.find((s) => s.id === id) || null;
      return cur.filter((s) => s.id !== id);
    });
    try {
      await localClient.entities.ExamScore.delete(id);
    } catch {
      if (prev) setScores((cur) => [prev, ...cur]);
      toast.error("Score could not be deleted.");
    }
  }, []);

  const byExam = useMemo(() => Object.fromEntries(scores.filter((s) => s.exam_id).map((s) => [s.exam_id, s])), [scores]);

  return { scores, byExam, loading, save, remove };
}
