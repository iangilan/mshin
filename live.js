// Keep the static Pages copy usable offline. Only the production site follows main.
(() => {
  if (location.origin !== "https://iangilan.github.io" || !location.pathname.startsWith("/mshin/")) return;
  const raw = "https://raw.githubusercontent.com/iangilan/mshin/main/";
  const snapshot = window.LAB;
  const baseline = JSON.stringify(snapshot);
  const sections = Object.keys(snapshot);
  const fields = ["photo", "thumbnail", "url", "location", "original", "video"];
  const existing = new Set();
  function media(source, visit) {
    for (const section of sections)
      for (const item of source[section])
        for (const key of fields)
          if (/^(?:photos|small|portraits|media)\/[\w.-]+\.webp$/i.test(item[key])) visit(item, key);
  }
  media(snapshot, (item, key) => existing.add(item[key]));
  const cacheKey = "scicom-last-update";
  let latest = "",
    pending,
    checking = false,
    lastCheck = 0,
    activeAt = Date.now();

  function apply(next) {
    const dialog = document.querySelector("dialog[open]");
    if (dialog) {
      if (!pending)
        dialog.addEventListener(
          "close",
          () => {
            const value = pending;
            pending = null;
            apply(value);
          },
          { once: true },
        );
      pending = next;
      return;
    }
    refreshSite(next);
  }

  function update(text, fromGitHub) {
    if (text === latest) return;
    const match = /^window\.LAB\s*=\s*(\{[\s\S]*\})\s*;?\s*$/.exec(text);
    if (!match) throw new Error("Invalid data file");
    // Never evaluate downloaded JavaScript.
    const next = JSON.parse(match[1]);
    for (const name of sections) {
      if (
        !Array.isArray(next[name]) ||
        !next[name].every(
          (item) =>
            item &&
            typeof item.en === "string" &&
            typeof item.ko === "string" &&
            Object.values(item).every((value) => typeof value === "string"),
        )
      )
        throw new Error("Invalid section");
    }
    if (!next.lab.length || !next.pi.length || !next.statement.length) throw new Error("Incomplete site");
    const changed = JSON.stringify(next) !== baseline;
    // The editor assigns new paths to new photos. Pages may not have those files yet.
    if (fromGitHub)
      media(next, (item, key) => {
        if (!existing.has(item[key])) item[key] = raw + item[key];
      });
    apply(next);
    latest = text;
    // Carry updates across page visits only while the deployed copy is unchanged.
    try {
      if (fromGitHub && changed)
        sessionStorage.setItem(cacheKey, JSON.stringify({ time: Date.now(), base: baseline, text }));
      else sessionStorage.removeItem(cacheKey);
    } catch {}
  }

  async function fetchText(url) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      // A unique URL bypasses the CDN's cached branch URL as well as the browser cache.
      const res = await fetch(url + "?live=" + Date.now(), {
        cache: "no-store",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        signal: controller.signal,
      });
      if (!res.ok) throw new Error("Cannot load current site");
      return await res.text();
    } finally {
      clearTimeout(timeout);
    }
  }

  let confirmed = false;
  async function check() {
    if (checking || (lastCheck && document.hidden) || !navigator.onLine || Date.now() - lastCheck < 1000)
      return;
    checking = true;
    lastCheck = Date.now();
    try {
      const text = await fetchText(raw + "content.js");
      update(text, true);
      confirmed = true;
    } catch {
      // Do not roll a live update back to an older Pages build during a temporary outage.
      if (!confirmed) {
        try {
          update(await fetchText("content.js"), false);
        } catch {}
      }
    } finally {
      checking = false;
    }
  }
  try {
    const saved = JSON.parse(sessionStorage.getItem(cacheKey));
    if (saved?.base === baseline && Date.now() - saved.time < 600000) {
      update(saved.text, true);
      confirmed = true;
    }
  } catch {}
  function resume() {
    if (document.hidden) return;
    activeAt = Date.now();
    check();
  }
  window.addEventListener("focus", resume);
  window.addEventListener("online", resume);
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) resume();
  });
  document.addEventListener("visibilitychange", resume);
  // Stop polling idle or background tabs. Returning to the tab rechecks immediately.
  function interact() {
    if (Date.now() - activeAt > 600000) check();
    activeAt = Date.now();
  }
  for (const type of ["pointerdown", "keydown", "scroll"])
    window.addEventListener(type, interact, { passive: true });
  setInterval(() => {
    if (Date.now() - activeAt < 600000) check();
  }, 30000);
  check();
})();
