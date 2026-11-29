"use strict";

const sessionKey = "imcs.portal.session.v1";
const progressKey = "imcs.portal.progress.v1";
const discoveryKey = "imcs.portal.discovery.v1";
const mailReadPrefix = "imcs.portal.mail-read.v1.";
const documentHistoryPrefix = "imcs.portal.document-history.v1.";
const legacyUnlockKey = "imcs.portal.legacy.asakura.unlocked.v1";
const legacyHistoryKey = "imcs.portal.legacy.asakura.history.v1";

function readPortalStorage(key, scope = "local") {
  try {
    return (scope === "session" ? sessionStorage : localStorage).getItem(key);
  } catch {
    return null;
  }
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
  try {
    const prefix = mailReadPrefix + account + ".";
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
    localStorage.setItem(discoveryKey, JSON.stringify(state));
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
      documents: portalStringList(readPortalJSON(documentHistoryPrefix + id))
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

function resetPortalState() {
  sessionStorage.removeItem(sessionKey);
  for (const key of [progressKey, discoveryKey, legacyUnlockKey, legacyHistoryKey]) localStorage.removeItem(key);
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith(mailReadPrefix) || key.startsWith(documentHistoryPrefix)) localStorage.removeItem(key);
  }
}
