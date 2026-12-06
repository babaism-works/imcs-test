"use strict";

const sessionKey = portalKey("session");
const discoveryKey = portalKey("discovery");
const mailReadPrefix = portalKey("mail-read:");
const documentHistoryPrefix = portalKey("document-history:");
const legacyUnlockKey = portalKey("legacy:asakura:unlocked");
const legacyHistoryKey = portalKey("legacy:asakura:history");
const basicCreditsFlag = "basic-credits-shown";
const recordPreservationFlag = "record-preservation-confirmed";

function portalKey(suffix) {
  return globalThis.argEnvironment?.key(suffix) ?? null;
}

function portalDevelopmentRequested() {
  return globalThis.argEnvironment?.developmentRequested() ?? false;
}

function readPortalStorage(key, scope = "local") {
  if (!key) return null;
  try {
    return (scope === "session" ? sessionStorage : localStorage).getItem(key);
  } catch {
    return null;
  }
}

function writePortalStorage(key, value, scope = "local") {
  if (!key) throw new Error("Storage is unavailable for this placement.");
  (scope === "session" ? sessionStorage : localStorage).setItem(key, value);
}

function removePortalSession() {
  if (sessionKey) sessionStorage.removeItem(sessionKey);
}

function readPortalJSON(key) {
  try {
    return JSON.parse(readPortalStorage(key));
  } catch {
    return null;
  }
}

const portalStringList = (value) => Array.isArray(value)
  ? [...new Set(value.filter((entry) => typeof entry === "string" && entry.length))]
  : [];

function portalStoredMail(account) {
  if (!mailReadPrefix) return [];
  try {
    const prefix = mailReadPrefix + account + ":";
    return Object.keys(localStorage)
      .filter((key) => key.startsWith(prefix) && readPortalStorage(key) === "1")
      .map((key) => key.slice(prefix.length));
  } catch {
    return [];
  }
}

function portalProgress() {
  const stored = readPortalJSON(discoveryKey);
  if (stored?.version !== 1) return { version: 1, flags: [], effects: [], hints: {} };
  const hints = Object.create(null);
  for (const [key, stage] of Object.entries(stored.hints ?? {})) {
    if (Number.isSafeInteger(stage) && stage > 0) hints[key] = stage;
  }
  return { version: 1, flags: portalStringList(stored.flags), effects: portalStringList(stored.effects), hints };
}

function setPortalMilestone(type, id) {
  if (!["flags", "effects"].includes(type) || typeof id !== "string" || !id.trim()) return false;
  const state = portalProgress();
  if (state[type].includes(id)) return true;
  state[type].push(id);
  return writePortalProgress(state);
}

function writePortalProgress(state) {
  try {
    writePortalStorage(discoveryKey, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

function portalStateSnapshot(accountIds = []) {
  const current = readPortalStorage(sessionKey, "session");
  return {
    account: accountIds.includes(current) ? current : null,
    accounts: Object.fromEntries(accountIds.map((id) => [id, {
      openedMail: portalStoredMail(id),
      documents: portalStringList(readPortalJSON(portalKey("document-history:" + id)))
    }])),
    legacyUnlocked: readPortalStorage(legacyUnlockKey) === "1",
    legacyDocuments: portalStringList(readPortalJSON(legacyHistoryKey)),
    progress: portalProgress()
  };
}

// Conditions only read the supplied snapshot. Undefined means no extra restriction.
function matchesPortalCondition(condition, state) {
  if (condition == null) return true;
  switch (condition.type) {
    case "account": return typeof condition.id === "string" && state.account === condition.id;
    case "mailOpened": return Object.hasOwn(state.accounts, condition.account) &&
      state.accounts[condition.account].openedMail.includes(condition.id);
    case "documentViewed": return Object.hasOwn(state.accounts, condition.account) &&
      state.accounts[condition.account].documents.includes(condition.id);
    case "legacyUnlocked": return state.legacyUnlocked;
    case "legacyViewed": return state.legacyDocuments.includes(condition.id);
    case "flag": return state.progress.flags.includes(condition.id);
    case "effect": return state.progress.effects.includes(condition.id);
    case "all":
    case "any":
      if (!Array.isArray(condition.conditions) || !condition.conditions.length) return false;
      return condition.type === "all"
        ? condition.conditions.every((entry) => entry != null && matchesPortalCondition(entry, state))
        : condition.conditions.some((entry) => entry != null && matchesPortalCondition(entry, state));
    default: return false;
  }
}

function canPrepareRecordPreservation(state) {
  return state.legacyUnlocked && state.legacyDocuments.includes("INT-08");
}

function resetPortalState() {
  if (!portalDevelopmentRequested()) return;
  removePortalSession();
  for (const key of [discoveryKey, legacyUnlockKey, legacyHistoryKey]) localStorage.removeItem(key);
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith(mailReadPrefix) || key.startsWith(documentHistoryPrefix)) localStorage.removeItem(key);
  }
}
