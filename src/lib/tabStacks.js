// Per-tab navigation stacks persisted for the current browser session.
// Switching tabs restores that tab's last route; Back pops only the active tab.
const STORAGE_KEY = "neet.tab-stacks.v2";

const TABS = {
  tracker: "/",
  schedule: "/schedule",
  "study-log": "/study-log",
  insights: "/insights",
  history: "/history",
};

const rootFor = (tab) => TABS[tab] || "/";

function readStacks() {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

const STACKS = readStacks();

function persistStacks() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(STACKS));
  } catch {
    // Routing remains functional for this page load if storage is unavailable.
  }
}

function getStack(tab) {
  if (!Array.isArray(STACKS[tab])) {
    STACKS[tab] = [];
  }
  return STACKS[tab];
}

export function tabForPath(pathname) {
  if (!pathname) return "tracker";
  if (pathname.startsWith("/schedule")) return "schedule";
  if (pathname.startsWith("/study-log")) return "study-log";
  if (pathname.startsWith("/insights")) return "insights";
  if (pathname.startsWith("/history")) return "history";
  return "tracker";
}

export function topOf(tab) {
  const stack = getStack(tab);
  return stack[stack.length - 1] || rootFor(tab);
}

export function recordPath(pathname) {
  if (!pathname) return null;
  const tab = tabForPath(pathname);
  const stack = getStack(tab);
  const existing = stack.lastIndexOf(pathname);

  if (existing >= 0) {
    stack.splice(existing + 1);
  } else {
    stack.push(pathname);
  }

  persistStacks();
  return tab;
}

export function popTabPath(pathname) {
  const tab = tabForPath(pathname);
  const stack = getStack(tab);
  const currentIndex = stack.lastIndexOf(pathname);

  if (currentIndex >= 0) {
    stack.splice(currentIndex);
  } else if (stack.length && stack[stack.length - 1] === pathname) {
    stack.pop();
  }

  persistStacks();
  return stack.length ? stack[stack.length - 1] : null;
}

export function resetTab(tab) {
  STACKS[tab] = [rootFor(tab)];
  persistStacks();
  return rootFor(tab);
}
