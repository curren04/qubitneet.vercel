const CACHE_KEY = "neet.tracker.cache.v1";
const QUEUE_KEY = "neet.tracker.queue.v1";

const safeParse = (raw, fallback) => {
  try {
    const value = JSON.parse(raw);
    return value ?? fallback;
  } catch {
    return fallback;
  }
};

export function readCache() {
  if (typeof window === "undefined") return null;
  try {
    return safeParse(window.localStorage.getItem(CACHE_KEY), null);
  } catch {
    return null;
  }
}

export function writeCache(payload) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    /* Storage can be full or disabled by the browser. */
  }
}

export function readQueue() {
  if (typeof window === "undefined") return [];
  try {
    const list = safeParse(window.localStorage.getItem(QUEUE_KEY), []);
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function writeQueue(list) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(QUEUE_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

/** Add an operation, keeping only the newest change per subtopic. */
export function mergeOp(queue, op) {
  const rest = queue.filter((item) => item.topic_key !== op.topic_key);
  return [...rest, op];
}

export function mergeOps(queue, ops) {
  const keys = new Set(ops.map((op) => op.topic_key));
  return [...queue.filter((item) => !keys.has(item.topic_key)), ...ops];
}
