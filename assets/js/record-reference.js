"use strict";

const recordReference = (() => {
  const environment = globalThis.argEnvironment;
  const storageKey = environment?.key("record-reference:" + environment.root);
  const references = new Map([
    ["7c2e", "PL-A"],
    ["9f14", "PL-B"],
    ["3b86", "PL-C"]
  ]);
  const versions = new Set(references.values());

  function current() {
    if (!storageKey) return null;
    try {
      const stored = localStorage.getItem(storageKey);
      return versions.has(stored) ? stored : null;
    } catch {
      return null;
    }
  }

  function withAssignmentLock(update) {
    return navigator.locks ? navigator.locks.request(storageKey, update) : update();
  }

  async function assignFromUrl() {
    const url = new URL(location.href);
    const values = url.searchParams.getAll("ref");
    if (!values.length) return;

    url.searchParams.delete("ref");
    history.replaceState(history.state, "", url);
    const version = values.length === 1 ? references.get(values[0]) : null;
    if (!version || !storageKey) return;

    try {
      await withAssignmentLock(() => {
        if (!current()) localStorage.setItem(storageKey, version);
      });
    } catch {
      // An unavailable store leaves the ordinary archive usable.
    }
  }

  function reset() {
    if (!environment?.developmentRequested() || !storageKey) return;
    return withAssignmentLock(() => localStorage.removeItem(storageKey));
  }

  return { current, assignFromUrl, reset };
})();
