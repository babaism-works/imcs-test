"use strict";

// Fictional puzzle data. These checks do not protect resources.
const accounts = new Map([
  ["IMCS-T015", "T0152023"],
  ["IMCS-R024", "SAKI0721"]
]);
const login = document.getElementById("login");

if (login) {
  const notice = document.getElementById("notice");
  const show = (message) => {
    notice.textContent = message;
    notice.hidden = false;
  };
  const reset = document.getElementById("reset");
  if (reset && portalDevelopmentRequested()) {
    reset.hidden = false;
    const legacy = document.createElement("a");
    legacy.href = "legacy/?dev=1";
    legacy.textContent = "旧ワークスペースの動作確認";
    const tools = document.createElement("p");
    tools.append(legacy);
    reset.after(tools);
    reset.addEventListener("click", async () => {
      if (!portalDevelopmentRequested()) return;
      if (!confirm("ポータルのログイン、メール既読、資料履歴、旧ワークスペースの解除・履歴、進行フラグ、ヒント、演出状態、個別の参照設定を初期化しますか？")) return;
      try {
        await recordReference.reset();
        resetPortalState();
        login.reset();
        show("ポータルの状態をリセットしました。");
        document.dispatchEvent(new Event("portal-state-reset"));
      } catch {
        show("ブラウザの保存設定を確認してください。");
      }
    });
  }
  login.addEventListener("submit", (event) => {
    event.preventDefault();
    const id = document.getElementById("employee").value.trim().toUpperCase();
    const code = document.getElementById("code").value.trim().toUpperCase();
    if (accounts.get(id) !== code) {
      show("職員IDまたは認証コードを確認してください。");
      return;
    }
    try {
      writePortalStorage(sessionKey, id, "session");
      location.href = "dashboard/";
    } catch {
      show("ブラウザの保存設定を確認してください。");
    }
  });
} else {
  function renderDashboard() {
    const dashboard = document.getElementById("dashboard");
    dashboard.hidden = true;
    const id = readPortalStorage(sessionKey, "session");
    if (!accounts.has(id)) {
      location.replace("../");
      return;
    }
    if (portalPage === "record-check" &&
        !matchesPortalCondition({ type: "effect", id: "members-overview-revised" }, portalStateSnapshot())) {
      location.replace("../history/");
      return;
    }
    renderPortalPage(id);
    dashboard.hidden = false;
  }
  window.addEventListener("pageshow", renderDashboard);
  document.getElementById("dashboard").addEventListener("click", (event) => {
    if (!event.target.closest("[data-logout]")) return;
    removePortalSession();
    renderDashboard();
  });
}
