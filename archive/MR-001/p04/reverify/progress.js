// Each role and each condition has a separate key so different tabs don't clobber each other.
const root = new URL("./", import.meta.url);
const prefix = "imcs.co01.v1:" + root.pathname + ":";
export const url = path => new URL(path, root).href;
export const roles = ["time", "audio", "emotion"];
export const settings = ["111", "011", "101", "001"];
export const opinions = [
  "再構成処理に起因する出力の可能性がある。",
  "未確認の参照情報が存在する可能性がある。",
  "既存の評価方法では説明できない可能性がある。",
  "現時点では判断できない。"
];

let db;
for (const type of ["localStorage", "sessionStorage"]) {
  try {
    const candidate = window[type];
    candidate.setItem(prefix + "test", "1");
    candidate.removeItem(prefix + "test");
    db = candidate;
    break;
  } catch {}
}

export function save(key, value) {
  try {
    db.setItem(prefix + key, JSON.stringify(value));
    return true;
  } catch {
    const alert = document.querySelector("#warning");
    alert.textContent = "検証記録を保存できません。ブラウザーの空き容量・サイトデータの保存設定を確認して再試行してください。";
    alert.focus();
    return false;
  }
}

function read(key, valid, fallback = false) {
  try {
    const raw = db?.getItem(prefix + key);
    if (raw == null) return fallback;
    const data = JSON.parse(raw);
    if (valid(data)) return data;
  } catch {}
  document.querySelector("#warning").textContent =
    "一部の記録を読み込めません。未完了の工程から再度進めてください。";
  return fallback;
}

export function findings() {
  return read("findings", v => v && Number.isInteger(v.choice) && opinions[v.choice] &&
    typeof v.team === "string" && v.team.length <= 60 &&
    typeof v.note === "string" && v.note.length <= 200, null);
}

export function historyRows() {
  return Array.from({length: 8}, (_, i) => i.toString(2).padStart(3, "0"))
    .map(key => ({key, time: read("run-" + key, t => Number.isSafeInteger(t) && t > 0)}))
    .filter(row => row.time).sort((a,b) => b.time - a.time);
}

export const passed = key => read(key, value => value === true);
export function stage() {
  if (!passed("integrated")) return 0;
  const runs = historyRows();
  if (!settings.every(k => runs.some(r => r.key === k))) return 1;
  if (!passed("played")) return 2;
  return findings() ? 4 : 3;
}

export function watch() {
  const warning = document.querySelector("#warning");
  if (!db) warning.textContent = "保存が無効です。サイトデータの保存を許可し、再読み込みしてください。";
  else if (db === window.sessionStorage) warning.textContent = "このタブでのみ保存します。タブを閉じずにご利用ください。";
  window.addEventListener("pageshow", e => { if (e.persisted) location.reload(); });
  window.addEventListener("storage", e => {
    if (e.key?.startsWith(prefix) && !e.key.endsWith(":test")) {
      document.querySelector("#sync").hidden = false;
    }
  });
}
