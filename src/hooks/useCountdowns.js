import { useCallback, useEffect, useMemo, useState } from "react";
import { localClient } from "@/api/localClient";
import { mergeCountdowns } from "@/lib/countdownDefaults";

export default function useCountdowns() {
  const [records, setRecords] = useState([]);

  const load = useCallback(async () => {
    try {
      const page = await localClient.entities.ExamCountdown.list({ limit: 20 });
      setRecords(page?.items || []);
    } catch {
      /* defaults still show */
    }
  }, []);

  useEffect(() => {
    load();
    const unsubscribe = localClient.entities.ExamCountdown.subscribe(() => load());
    return unsubscribe;
  }, [load]);

  const countdowns = useMemo(() => mergeCountdowns(records), [records]);
  return { countdowns, reload: load };
}
