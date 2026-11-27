import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { localClient } from "@/api/localClient";
import { CHAPTER_SEED, topicId } from "@/lib/chapterSeed";
import { computeStats } from "@/lib/progress";
import { mergeOp, mergeOps, readCache, readQueue, writeCache, writeQueue } from "@/lib/offlineStore";
import { registerServiceWorker } from "@/lib/serviceWorker";

export default function useTracker() {
  const chapters = CHAPTER_SEED;
  const [progress, setProgress] = useState({});
  const [ready, setReady] = useState(false);
  const progressRef = useRef({});
  const idsRef = useRef({});
  const flushing = useRef(false);

  const persist = useCallback((overrides = {}) => {
    writeCache({ progress: progressRef.current, ids: idsRef.current, ...overrides });
  }, []);

  const applyProgress = useCallback((next) => {
    progressRef.current = next;
    setProgress({ ...next });
  }, []);

  const flush = useCallback(async () => {
    if (flushing.current) return;
    flushing.current = true;
    try {
      let queue = readQueue();
      while (queue.length > 0) {
        const op = queue[0];
        const payload = {
          topic_key: op.topic_key,
          chapter_key: op.chapter_key,
          done: op.done,
          client_updated_at: op.at,
        };
        const existingId = idsRef.current[op.topic_key];
        try {
          if (existingId) {
            await localClient.entities.TopicProgress.update(existingId, payload);
          } else {
            const created = await localClient.entities.TopicProgress.create(payload);
            if (created?.id) idsRef.current[op.topic_key] = created.id;
          }
        } catch (error) {
          if (error?.status === 404 && existingId) {
            const created = await localClient.entities.TopicProgress.create(payload);
            if (created?.id) idsRef.current[op.topic_key] = created.id;
          } else {
            throw error;
          }
        }
        queue = queue.slice(1);
        writeQueue(queue);
      }
      persist();
    } catch {
      // Keep the queued changes so a later save attempt can retry them.
    } finally {
      flushing.current = false;
    }
  }, [persist]);

  const refresh = useCallback(async () => {
    try {
      const page = await localClient.entities.TopicProgress.filter({}, { limit: 5000 });
      const stored = {};
      for (const record of page.items || []) {
        if (!record?.topic_key) continue;
        idsRef.current[record.topic_key] = record.id;
        stored[record.topic_key] = !!record.done;
      }
      const merged = { ...stored };
      for (const op of readQueue()) merged[op.topic_key] = op.done;
      applyProgress(merged);
      persist({ progress: merged });
      await flush();
    } catch {
      const cached = readCache();
      if (cached?.progress) applyProgress(cached.progress);
    }
  }, [applyProgress, flush, persist]);

  useEffect(() => {
    const cached = readCache();
    const queue = readQueue();
    if (cached?.ids) idsRef.current = cached.ids;
    const initial = { ...(cached?.progress || {}) };
    for (const op of queue) initial[op.topic_key] = op.done;
    applyProgress(initial);
    setReady(true);
    registerServiceWorker();
    refresh();
  }, [applyProgress, refresh]);

  useEffect(() => localClient.entities.TopicProgress.subscribe((event) => {
    if (event?.type === "refresh") {
      refresh();
      return;
    }
    const record = event?.data;
    if (!record?.topic_key) return;
    if (readQueue().some((op) => op.topic_key === record.topic_key)) return;
    if (event.type === "delete") delete idsRef.current[record.topic_key];
    else idsRef.current[record.topic_key] = record.id;
    applyProgress({
      ...progressRef.current,
      [record.topic_key]: event.type === "delete" ? false : !!record.done,
    });
    persist({ progress: progressRef.current });
  }), [applyProgress, persist, refresh]);

  const commit = useCallback((ops) => {
    if (!ops.length) return;
    writeQueue(mergeOps(readQueue(), ops));
    persist({ progress: progressRef.current });
    flush();
  }, [flush, persist]);

  const toggleTopic = useCallback((chapterKey, index) => {
    const key = topicId(chapterKey, index);
    const next = !progressRef.current[key];
    applyProgress({ ...progressRef.current, [key]: next });
    writeQueue(mergeOp(readQueue(), {
      topic_key: key,
      chapter_key: chapterKey,
      done: next,
      at: new Date().toISOString(),
    }));
    persist({ progress: progressRef.current });
    flush();
  }, [applyProgress, flush, persist]);

  const toggleChapter = useCallback((chapter) => {
    const allDone = chapter.topics.every((_, index) => progressRef.current[topicId(chapter.key, index)]);
    const next = { ...progressRef.current };
    const stamp = new Date().toISOString();
    const operations = chapter.topics.map((_, index) => {
      const key = topicId(chapter.key, index);
      next[key] = !allDone;
      return { topic_key: key, chapter_key: chapter.key, done: !allDone, at: stamp };
    });
    applyProgress(next);
    writeQueue(mergeOps(readQueue(), operations));
    persist({ progress: next });
    flush();
  }, [applyProgress, flush, persist]);

  const resetAll = useCallback(async () => {
    applyProgress({});
    writeQueue([]);
    persist({ progress: {} });
    try {
      await localClient.entities.TopicProgress.updateMany({}, { $set: { done: false } });
    } catch {
      // Browser storage may be unavailable; visible progress stays reset until reload.
    }
  }, [applyProgress, persist]);

  const importProgress = useCallback((map) => {
    const next = { ...progressRef.current };
    const stamp = new Date().toISOString();
    const operations = [];
    Object.entries(map).forEach(([topic_key, done]) => {
      if (!done) return;
      next[topic_key] = true;
      operations.push({ topic_key, chapter_key: topic_key.split("#")[0], done: true, at: stamp });
    });
    applyProgress(next);
    writeQueue(mergeOps(readQueue(), operations));
    persist({ progress: next });
    flush();
  }, [applyProgress, flush, persist]);

  const stats = useMemo(() => computeStats(chapters, progress), [chapters, progress]);
  return { chapters, progress, stats, ready, refresh, toggleTopic, toggleChapter, resetAll, importProgress, commit };
}
