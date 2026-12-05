const STORAGE_KEY = "neet-pulse.local-data.v1";
const OWNER_KEY = "neet-pulse.local-owner.v1";
const SESSION_KEY = "neet-pulse.auth-session.v1";
const LEGACY_MIGRATION_KEY = "neet-pulse.legacy-imported.v1";
const LAST_SYNC_KEY = "neet-pulse.last-sync.v1";
const SYNC_EVENT = "neet-pulse:sync";
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const listeners = new Map();
const remoteLoaded = new Set();

function makeId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `local-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function ownerId() {
  if (typeof window === "undefined") return "local-server-render";
  let id = window.localStorage.getItem(OWNER_KEY);
  if (!id) {
    id = makeId();
    window.localStorage.setItem(OWNER_KEY, id);
  }
  return id;
}

function readDatabase() {
  if (typeof window === "undefined") return {};
  try {
    const value = JSON.parse(window.localStorage.getItem(activeStorageKey()) || "{}");
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

function writeDatabase(database) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(activeStorageKey(), JSON.stringify(database));
  } catch {
    throw new Error("This browser could not save NEET Pulse data. Export a backup and free up browser storage.");
  }
}

function activeSession() {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(window.localStorage.getItem(SESSION_KEY) || "null"); } catch { return null; }
}

async function freshSession() {
  const session = activeSession();
  if (!session?.access_token || !session.refresh_token || !SUPABASE_URL || !SUPABASE_KEY) return session;
  const expiry = Number(session.expires_at || 0) * (Number(session.expires_at) < 1e12 ? 1000 : 1);
  if (!expiry || expiry > Date.now() + 30_000) return session;
  const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST", headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: session.refresh_token }),
  });
  if (!response.ok) throw new Error("Your session expired. Please sign in again to sync your data.");
  const updated = await response.json();
  const next = { ...session, ...updated, expires_at: updated.expires_at || Math.floor(Date.now() / 1000) + Number(updated.expires_in || 3600), user: session.user };
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(next));
  return next;
}

function syncStorageKey(userId) { return `${LAST_SYNC_KEY}.${userId}`; }

export function getLastSyncTimestamp() {
  if (typeof window === "undefined") return null;
  const userId = activeSession()?.user?.id;
  if (!userId) return null;
  return window.localStorage.getItem(syncStorageKey(userId));
}

function recordSync(userId, value = new Date().toISOString()) {
  if (typeof window === "undefined" || !userId) return;
  window.localStorage.setItem(syncStorageKey(userId), value);
  window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: value }));
}

function activeStorageKey() {
  const userId = activeSession()?.user?.id;
  return userId ? `${STORAGE_KEY}.${userId}` : STORAGE_KEY;
}

async function prepareDatabase() {
  const session = await freshSession();
  const userId = session?.user?.id;
  if (!userId || !SUPABASE_URL || !SUPABASE_KEY || remoteLoaded.has(userId)) return;
  const headers = { apikey: SUPABASE_KEY, Authorization: `Bearer ${session.access_token}` };
  const response = await fetch(`${SUPABASE_URL}/rest/v1/neet_pulse_user_data?select=payload,updated_at&user_id=eq.${encodeURIComponent(userId)}&limit=1`, { headers });
  if (!response.ok) throw new Error("Could not load your synced study data.");
  const rows = await response.json();
  let database;
  if (rows[0]?.payload && typeof rows[0].payload === "object") database = rows[0].payload;
  else {
    // Import unowned legacy browser data into the first account only. Never
    // copy the same shared browser data into every account on this device.
    const alreadyMigrated = window.localStorage.getItem(LEGACY_MIGRATION_KEY) === "1";
    database = alreadyMigrated ? {} : (JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}") || {});
    await persistRemote(database, session);
    if (!alreadyMigrated) {
      window.localStorage.setItem(LEGACY_MIGRATION_KEY, "1");
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }
  window.localStorage.setItem(`${STORAGE_KEY}.${userId}`, JSON.stringify(database));
  if (rows[0]?.updated_at) recordSync(userId, rows[0].updated_at);
  remoteLoaded.add(userId);
}

async function persistRemote(database, session) {
  session = session || await freshSession();
  const userId = session?.user?.id;
  if (!userId || !SUPABASE_URL || !SUPABASE_KEY) return;
  const response = await fetch(`${SUPABASE_URL}/rest/v1/neet_pulse_user_data?on_conflict=user_id`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ user_id: userId, payload: database, updated_at: new Date().toISOString() }),
  });
  if (!response.ok) throw new Error("Your change is saved on this device, but could not sync to Supabase.");
  recordSync(userId);
}

async function saveDatabase(database) {
  writeDatabase(database);
  await persistRemote(database);
}

function matches(value, condition) {
  if (condition && typeof condition === "object" && !Array.isArray(condition)) {
    return Object.entries(condition).every(([operator, expected]) => {
      if (operator === "$gte") return value >= expected;
      if (operator === "$gt") return value > expected;
      if (operator === "$lte") return value <= expected;
      if (operator === "$lt") return value < expected;
      if (operator === "$ne") return value !== expected;
      if (operator === "$in") return Array.isArray(expected) && expected.includes(value);
      return false;
    });
  }
  return value === condition;
}

function queryRows(rows, query = {}, options = {}) {
  let result = rows.filter((row) => Object.entries(query).every(([key, value]) => matches(row[key], value)));
  if (options.sort) {
    const descending = options.sort.startsWith("-");
    const key = descending ? options.sort.slice(1) : options.sort;
    result = [...result].sort((a, b) => {
      const left = a[key] ?? "";
      const right = b[key] ?? "";
      const order = left < right ? -1 : left > right ? 1 : 0;
      return descending ? -order : order;
    });
  }
  if (Number.isFinite(options.limit)) result = result.slice(0, Math.max(0, options.limit));
  return result;
}

function emit(entityName, type, data) {
  for (const listener of listeners.get(entityName) || []) listener({ type, data });
}

function entity(entityName) {
  return {
    async list(options = {}) {
      await prepareDatabase();
      const items = queryRows(readDatabase()[entityName] || [], {}, options);
      return { items, count: items.length };
    },
    async filter(query = {}, options = {}) {
      await prepareDatabase();
      const items = queryRows(readDatabase()[entityName] || [], query, options);
      return { items, count: items.length };
    },
    async create(input) {
      await prepareDatabase();
      const database = readDatabase();
      const now = new Date().toISOString();
      const record = {
        ...input,
        id: input?.id || makeId(),
        created_by_id: ownerId(),
        created_date: input?.created_date || now,
        updated_date: now,
      };
      database[entityName] = [...(database[entityName] || []), record];
      await saveDatabase(database);
      emit(entityName, "create", record);
      return record;
    },
    async bulkCreate(inputs) {
      const created = [];
      for (const input of inputs || []) created.push(await this.create(input));
      return created;
    },
    async update(id, patch) {
      await prepareDatabase();
      const database = readDatabase();
      const rows = database[entityName] || [];
      const index = rows.findIndex((row) => row.id === id);
      if (index < 0) throw new Error("Record not found in this browser.");
      const record = { ...rows[index], ...patch, id, updated_date: new Date().toISOString() };
      database[entityName] = rows.map((row, rowIndex) => rowIndex === index ? record : row);
      await saveDatabase(database);
      emit(entityName, "update", record);
      return record;
    },
    async delete(id) {
      await prepareDatabase();
      const database = readDatabase();
      const rows = database[entityName] || [];
      const record = rows.find((row) => row.id === id);
      database[entityName] = rows.filter((row) => row.id !== id);
      await saveDatabase(database);
      if (record) emit(entityName, "delete", record);
      return { id };
    },
    async deleteMany(query = {}) {
      await prepareDatabase();
      const database = readDatabase();
      const rows = database[entityName] || [];
      const removed = rows.filter((row) => Object.entries(query).every(([key, value]) => matches(row[key], value)));
      database[entityName] = rows.filter((row) => !removed.includes(row));
      await saveDatabase(database);
      removed.forEach((record) => emit(entityName, "delete", record));
      return { deleted: removed.length };
    },
    async updateMany(query = {}, update = {}) {
      await prepareDatabase();
      const database = readDatabase();
      const rows = database[entityName] || [];
      const patch = update.$set || update;
      const changed = [];
      database[entityName] = rows.map((row) => {
        if (!Object.entries(query).every(([key, value]) => matches(row[key], value))) return row;
        const record = { ...row, ...patch, updated_date: new Date().toISOString() };
        changed.push(record);
        return record;
      });
      await saveDatabase(database);
      changed.forEach((record) => emit(entityName, "update", record));
      return { updated: changed.length };
    },
    subscribe(listener) {
      const subscriptions = listeners.get(entityName) || new Set();
      subscriptions.add(listener);
      listeners.set(entityName, subscriptions);
      const onStorage = (event) => {
        if (event.key !== activeStorageKey()) return;
        listener({ type: "refresh", data: null });
      };
      if (typeof window !== "undefined") window.addEventListener("storage", onStorage);
      return () => {
        subscriptions.delete(listener);
        if (typeof window !== "undefined") window.removeEventListener("storage", onStorage);
      };
    },
  };
}

const entityNames = ["TopicProgress", "StudyLog", "ExamScore", "StudySession", "StudyPrefs", "DayReview", "ExamCountdown", "StudyNote", "RevisionCheck"];

export const localClient = {
  entities: Object.fromEntries(entityNames.map((name) => [name, entity(name)])),
};

export async function clearLocalStudyData() {
  if (typeof window === "undefined") return;
  await prepareDatabase();
  await saveDatabase({});
  window.localStorage.removeItem(STORAGE_KEY);
  const suffix = activeSession()?.user?.id || "guest";
  window.localStorage.removeItem(`neet.tracker.cache.v1.${suffix}`);
  window.localStorage.removeItem(`neet.tracker.queue.v1.${suffix}`);
  window.localStorage.removeItem("neet_offline_tracker_v1");
  for (const name of entityNames) emit(name, "refresh", null);
}

export const LOCAL_STORAGE_NOTICE = "When you’re signed in, your study data syncs securely through your NEET Pulse account. You can also export a backup.";

