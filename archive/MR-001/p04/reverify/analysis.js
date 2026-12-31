import {url, roles, save, passed, settings, historyRows} from "./progress.js";

const data = [
  {
    "kind": "time",
    "title": "時間情報解析",
    "rule": "差の絶対値が0.50以上。",
    "columns": ["区分","参照推定値","再構成出力値"],
    "rows": [
      ["T01","1.20","1.30"],
      ["T02","1.80","2.40"],
      ["T03","2.40","3.05"],
      ["T04","3.00","3.80"],
      ["T05","3.60","3.75"],
      ["T06","4.20","4.30"]
    ],
    "tableName": "時間・音声区分対応表",
    "table": [
      ["時間","音声"],
      ["T01","S04"],
      ["T02","S05"],
      ["T03","S03"],
      ["T04","S06"],
      ["T05","S02"],
      ["T06","S01"]
    ]
  },
  {
    "kind": "audio",
    "title": "音声情報解析",
    "rule": "参照情報に含まれない音声成分が再構成出力に存在すること。",
    "columns": ["区分","参照情報","再構成出力"],
    "rows": [
      ["S01","F1・F2","F1・F2"],
      ["S02","F1","F1・F4"],
      ["S03","F1・F2","F1・F2・F3"],
      ["S04","F2","F2・F3"],
      ["S05","F1","F1・F4"],
      ["S06","F1・F2","F1・F2"]
    ],
    "tableName": "音声・感情区分対応表",
    "table": [
      ["音声","感情"],
      ["S01","E06"],
      ["S02","E05"],
      ["S03","E04"],
      ["S04","E03"],
      ["S05","E02"],
      ["S06","E01"]
    ]
  },
  {
    "kind": "emotion",
    "title": "感情情報評価",
    "rule": "感情評価強度70以上、かつ参照情報支持度30以下。",
    "columns": ["区分","感情評価強度","参照情報支持度","分類"],
    "rows": [
      ["E01","48","72","不安"],
      ["E02","86","25","喪失"],
      ["E03","91","18","伝達の不成立"],
      ["E04","88","21","伝達の不成立"],
      ["E05","82","67","別離"],
      ["E06","39","55","緊張"]
    ],
    "tableName": "時間参照補正表",
    "table": [
      ["時間区分","補正値"],
      ["T01","0.00"],
      ["T02","+0.40"],
      ["T03","0.00"],
      ["T04","+0.10"],
      ["T05","0.00"],
      ["T06","0.00"]
    ]
  }
];
const [time, audio, emotion] = data;
const correction = Object.fromEntries(emotion.table.slice(1));
const components = ["F1","F2","F3","F4"];
const cents = value => Math.round(Number(value)*100);
function matches(type, [id, a, b], corrected = false) {
  if (type === time) {
    return Math.abs(cents(b) - cents(a) - (corrected ? cents(correction[id]) : 0)) >= 50;
  }
  if (type === audio) return b.split("・").some(f => !a.split("・").includes(f));
  return Number(a) >= 70 && Number(b) <= 30;
}
export const candidates = data.map(type => type.rows.filter(row => matches(type,row)).map(row => row[0]));
export function validSet(index, selection) {
  return candidates[index].length === selection.length && candidates[index].every(id => selection.includes(id));
}
export function integrated([t,s,e]) {
  return time.rows.some(r => r[0] === t && matches(time,r,true)) &&
    time.table.some(row => row[0] === t && row[1] === s) &&
    audio.table.some(row => row[0] === s && row[1] === e) &&
    candidates[1].includes(s) && candidates[2].includes(e);
}
export function table([headers,...rows]) {
  return `<table class="${headers === headings ? "comparisons" : ""}"><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join("")}</tr></thead>
    <tbody>${rows.map(([id,...r])=>`<tr><th scope="row">${id}</th>${r.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}

function plot() {
  const x = i => 48+i*86;
  const y = n => 214-Number(n)*42;
  const series = [1,2].map(k=>{
    const pts = time.rows.map((row,i)=>[x(i),y(row[k])]);
    return `<g stroke="${k===1?'#ffce91':'#78e6ff'}" stroke-width="2.5">
      <polyline points="${pts.join(' ')}" fill="none" stroke-dasharray="${k===1?'6 5':'none'}"/>
      ${pts.map(([u,v])=>k===1 ? `<circle cx="${u}" cy="${v}" r="4" fill="#102438"/>` :
        `<rect x="${u-3}" y="${v-3}" width="6" height="6" fill="#78e6ff"/>`).join('')}</g>`;
  });
  return `<p class="legend">○ 参照推定値（破線）　<span>■ 再構成出力値</span></p>
    <svg viewBox="0 0 508 248" aria-hidden="true" class="plot">
    ${[0,1,2,3,4,5].map(n=>`<path d="M36 ${y(n)}H494" stroke="#35506a"/><text x="9" y="${y(n)+6}">${n}</text>`).join('')}
    ${time.rows.map((r,i)=>`<text x="${x(i)}" text-anchor="middle" y="239">${r[0]}</text>`).join('')}
    ${series.join('')}</svg>`;
}
function matrix() {
  const cells = text => components.map(f=>`<td aria-label="${text.includes(f)?'検出':'なし'}">${text.includes(f)?'●':'·'}</td>`).join("");
  return `<p>F1　低周波環境音　／　F2　走行・機械音<br>F3　人声様成分　／　F4　分類未確定成分</p>
    <table class="matrix"><thead><tr><th rowspan="2">区分</th><th colspan="4">参照情報</th><th colspan="4">再構成出力</th></tr>
    <tr>${components.concat(components).map(f=>`<th>${f}</th>`).join('')}</tr></thead><tbody>
    ${audio.rows.map(([id,a,b])=>`<tr><th>${id}</th>${cells(a)}${cells(b)}</tr>`).join('')}</tbody></table>
    <p>● 検出あり　· 検出なし</p>`;
}
function bars() {
  return `<p class="legend">上段　感情評価強度　<span>下段　参照情報支持度</span></p>
  ${emotion.rows.map(([id,a,b,z])=>`<div class="bars"><strong>${id}</strong>
    <div><div><i style="width:${a}%"></i></div><div><i style="width:${b}%"></i></div></div>
    <span>${a}<br>${b}</span></div>`).join('')}`;
}

function primaryResult(target, type, index) {
  const result = candidates[index].join("・");
  const extra = index===2 ? "補正後参照推定値＝参照推定値＋補正値" : "";
  const text = ["MR-001 / P04　"+type.title, "抽出結果　"+result, type.rule,
    [type.columns,...type.rows].map(r=>r.join("　")).join("\n"),type.tableName,
    type.table.map(r=>r.join("　")).join("\n"),extra].join("\n");
  target.innerHTML = `<div class="mono">PRIMARY ANALYSIS COMPLETE</div>
    <h2 tabindex="-1">抽出結果</h2><strong>${result}</strong>
    <h3>${type.tableName}</h3>${table(type.table)}<p>${extra}</p>
    <p>統合担当者への共有項目<br>元の解析値・抽出結果・追加照合資料</p>
    <div class="share-tools"><button id="copy" aria-label="共有内容をコピー">
      <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <rect x="7" y="7" width="10" height="11" rx="1"/><path d="M4 13H2V2h10v2"/></svg>コピー</button>
      <span role="status"></span></div>
    <details><summary>共有内容</summary><textarea readonly rows="9" aria-label="共有内容"></textarea></details>
    <a class="action" href="${url('integration/')}">統合検証へ →</a>`;
  const area = target.querySelector("textarea");
  area.value = text;
  target.querySelector("#copy").onclick = async () => {
    const status = target.querySelector('[role="status"]');
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = "コピーしました。";
    } catch {
      area.parentElement.open = true;
      area.select();
      status.textContent = "選択した内容を手動でコピーしてください。";
    }
  };
}

export function terminal(view, role) {
  const index = roles.indexOf(role);
  const type = data[index];
  view.innerHTML = `<div class="mono">TERMINAL ${'ABC'[index]}　/　${role.toUpperCase()}</div>
    <h1>${type.title}</h1>
    <p>T・S・EはP04内部の詳細解析区分です。番号が同じでも解析対象が同じとは限りません。</p>
    <div class="grid"><section class="panel"><h2>観測データ</h2>
    ${[plot,matrix,bars][index]()}${index===1?'':table([type.columns,...type.rows])}
    <p class="hint">${["数値は正規化された解析指標であり、実際の時刻・経過時間ではありません。","音声成分の検出状態を示す模式図です。","感情の主体や対象を特定するものではありません。"][index]}</p></section>
    <section class="panel" id="primary"></section></div>`;
  const target = view.querySelector("#primary");
  if (passed(role)) return primaryResult(target,type,index);
  target.innerHTML = `<form><fieldset><legend>追加照合対象の抽出</legend>
    <p>${type.rule}</p><p>該当する区分をすべて選択してください。</p>
    <div class="choices">${type.rows.map(([id])=>`<label><input type="checkbox" value="${id}">${id}</label>`).join("")}</div>
    <button class="primary">解析結果を確認</button></fieldset>
    <p role="status"></p></form>`;
  target.querySelector("form").onsubmit = event => {
    event.preventDefault();
    const selected = [...target.querySelectorAll(":checked")].map(box => box.value);
    const status = target.querySelector('[role="status"]');
    if (!validSet(index,selected)) {
      status.textContent = selected.length ? "抽出条件と一致しません。選択した区分を再確認してください。" : "区分を選択してください。";
      return;
    }
    if (!save(role,true)) return;
    target.querySelector("fieldset").disabled = true;
    status.textContent = "PRIMARY ANALYSIS COMPLETE　一次解析完了";
    setTimeout(()=>{
      primaryResult(target,type,index);
      target.querySelector("h2").focus();
    },1200);
  };
}

export function summary() {
  return `<h2>T03 / S03 / E04</h2>
  <dl>${[["補正後時間差分","0.65"],["未対応音声成分","F3"],["感情評価分類","伝達の不成立"],["感情評価強度","88"],["参照情報支持度","21"]].map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>`;
}
export function integration(view) {
  const result = () => {
    view.innerHTML = `<div class="mono">CROSS REFERENCE : VERIFIED</div><h1 tabindex="-1">統合照合結果</h1>
      <section class="panel">${summary()}<a class="action" href="${url("verification/")}">参照条件別追加検証へ →</a></section>`;
    view.querySelector("h1").focus();
  };
  if (passed("integrated")) return result();
  view.innerHTML = `<div class="mono">CROSS REFERENCE</div><h1>評価系間統合検証</h1>
    <div class="grid"><section class="panel"><h2>検証対象の特定</h2>
    <p>三評価系の一次解析結果と追加照合資料を照合し、各評価系の抽出条件と対応関係をすべて満たす組み合わせを特定してください。</p>
    <p>時間情報は参照推定値に補正値を加えて再判定します。</p>
    <h3>評価系別の一次解析</h3>
    ${roles.map((r,i)=>`<p><a href="${url('terminal/?role='+r)}">${data[i].title}　${passed(r)?'結果を確認':'解析へ'} ↗</a></p>`).join("")}
    </section>
    <form class="panel"><fieldset><legend>区分を選択</legend>
    ${data.map(d=>`<label>${d.title}<select><option value="">未選択</option>${d.rows.map(([id])=>`<option>${id}</option>`).join("")}</select></label>`).join("")}
    <button class="primary">統合照合を実行</button></fieldset><p role="status"></p></form></div>`;
  view.querySelector("form").onsubmit = event => {
    event.preventDefault();
    const status = view.querySelector('[role="status"]');
    if (!integrated([...view.querySelectorAll("select")].map(s=>s.value))) {
      status.textContent = "指定された組み合わせは、統合検証の条件を満たしていません。\n各評価系の抽出条件および追加照合情報を再確認してください。";
      return;
    }
    if (!save("integrated",true)) return;
    view.querySelector("fieldset").disabled = true;
    status.className = "mono";
    const lines = ["TIME CORRECTION : APPLIED","TIME ANALYSIS : MATCHED","AUDIO ANALYSIS : MATCHED",
      "EMOTION ANALYSIS : MATCHED","CROSS REFERENCE : VERIFIED","TARGET SELECTION : COMPLETE"];
    lines.forEach((line,i)=>setTimeout(()=>status.textContent = lines.slice(0,i+1).join("\n"),550*i));
    setTimeout(result,3800);
  };
}

export const comparison = key => [
  ...[...key].map(bit => bit==="1"?"ON":"OFF"),
  settings.includes(key) ? 88-settings.indexOf(key) : "—",
  settings.includes(key) ? "DETECTED":"評価不可"
];
export const headings = ["映像","行動","時間","感情強度","出力"];
export function verification(view) {
  view.innerHTML = `<div class="mono">REFERENCE CONDITIONS</div><h1>参照条件別追加検証</h1>
    <p>同じ再構成出力について、参照条件を変えて有効な4通りを比較してください。</p>
    <div class="grid"><section class="panel"><h2>検証履歴</h2><div id="runs"></div></section>
    <form class="panel"><fieldset><legend>参照条件</legend>
    ${["映像情報","行動情報","時間位置情報"].map(name=>`<label class="toggle">${name}<input type="checkbox" role="switch" checked><span aria-hidden="true"></span></label>`).join("")}
    <button class="primary">検証する</button></fieldset><p role="status"></p><div id="next"></div></form></div>`;
  function refresh() {
    const rows = historyRows();
    const count = rows.filter(r=>settings.includes(r.key)).length;
    view.querySelector("#runs").innerHTML = `<p class="mono">有効条件　${count}/4</p>
      <progress max="4" value="${count}" aria-label="検証済みの有効条件数"></progress>
      ${table([headings,...rows.map(row=>comparison(row.key))])}`;
    if (count===4) view.querySelector("#next").innerHTML = `<a class="action" href="${url('correlation/')}">関連性解析へ →</a>`;
  }
  refresh();
  view.querySelector("form").onsubmit = event => {
    event.preventDefault();
    const key = [...view.querySelectorAll("input")].map(i=>Number(i.checked)).join("");
    const repeat = historyRows().some(r=>r.key===key);
    if (!save("run-"+key, Date.now())) return;
    refresh();
    const total = historyRows().filter(r=>settings.includes(r.key)).length;
    view.querySelector('[role="status"]').textContent = `有効条件 ${total}/4\n` + (settings.includes(key)
      ? `DETECTED　感情強度 ${comparison(key)[3]}${repeat?"（検証済み）":""}`
      : "評価不可　時間位置情報がOFFのため検証対象を特定できません。出力の消失を示すものではありません。");
  };
}
