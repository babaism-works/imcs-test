"use strict";

if (new URLSearchParams(location.search).get("dev") === "1") {
  const panel = document.getElementById("portal-dev");
  const output = document.getElementById("portal-state");
  const hintArea = document.getElementById("portal-dev-hints");
  const readState = () => portalStateSnapshot([...accounts.keys()]);
  const hints = [
    {
      id: "TMP-HINT-01", area: "development", puzzle: "sample",
      title: "段階ヒントの動作確認", scope: "browser",
      levels: ["サンプル資料の見出しを確認します。", "資料名と分類を見比べます。", "試験用資料の見出しから分類を選ぶ例です。"],
      condition: null, documentIds: [], temporary: true, developmentOnly: true
    },
    {
      id: "TMP-HINT-02", area: "development", puzzle: "account-sample",
      title: "職員別保存の動作確認", scope: "account",
      levels: ["この段階は現在の職員セッションに対応します。", "別の職員では開示状態を別に記録します。", "同じ職員では開示済みの段階を再確認できます。"],
      condition: { type: "any", conditions: [...accounts.keys()].map((id) => ({ type: "account", id })) },
      documentIds: [], temporary: true, developmentOnly: true
    }
  ];
  function showState() {
    output.textContent = JSON.stringify(readState(), null, 2);
  }
  function refreshDev() {
    showState();
    renderPortalHints(hintArea, hints, readState, { development: true });
  }
  panel.hidden = false;
  document.getElementById("portal-dev-refresh").addEventListener("click", refreshDev);
  hintArea.addEventListener("portal-hint-updated", showState);
  document.addEventListener("portal-state-reset", refreshDev);
  window.addEventListener("pageshow", refreshDev);
}
