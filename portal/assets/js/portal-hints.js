"use strict";

function portalHintKey(hint, state) {
  if (hint.scope === "browser") return `browser:${hint.id}`;
  if (hint.scope === "account" && state.account && Object.hasOwn(state.accounts, state.account)) {
    return `account:${state.account}:${hint.id}`;
  }
  return null;
}

function renderPortalHints(host, hints, readState, { development = false } = {}) {
  const state = readState();
  host.replaceChildren();
  for (const hint of hints) {
    if ((hint.developmentOnly && !development) || !matchesPortalCondition(hint.condition, state)) continue;
    const key = portalHintKey(hint, state);
    if (!key || !hint.levels.length) continue;
    const card = document.createElement("details");
    card.className = "record";
    const title = document.createElement("summary");
    title.textContent = hint.title;
    const stages = document.createElement("ol");
    const message = document.createElement("p");
    message.setAttribute("role", "status");
    const next = document.createElement("button");
    next.type = "button";
    next.className = "secondary";
    function update(shown) {
      stages.replaceChildren(...hint.levels.slice(0, shown).map((level) => {
        const item = document.createElement("li");
        item.textContent = level;
        return item;
      }));
      next.disabled = shown >= hint.levels.length;
      next.textContent = next.disabled ? "すべての段階を表示済み" : `Level ${shown + 1} を表示`;
    }
    update(readHintLevel(state, key, hint.levels.length));
    next.addEventListener("click", () => {
      const current = readState();
      if (portalHintKey(hint, current) !== key || !matchesPortalCondition(hint.condition, current)) {
        renderPortalHints(host, hints, readState, { development });
        return;
      }
      const shown = readHintLevel(current, key, hint.levels.length);
      if (shown === hint.levels.length) return;
      current.progress.hints[key] = shown + 1;
      if (!writePortalProgress(current.progress)) {
        message.textContent = "ヒントの表示状態を保存できません。";
        return;
      }
      update(shown + 1);
      message.textContent = `Level ${shown + 1} を表示しました。`;
      host.dispatchEvent(new Event("portal-hint-updated"));
    });
    card.append(title, stages, next, message);
    host.append(card);
  }
}

function readHintLevel(state, key, maximum) {
  return Math.min(state.progress.hints[key] ?? 0, maximum);
}
