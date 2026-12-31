import {url, roles, passed, watch, stage} from "./progress.js";
import {terminal, integration, verification} from "./analysis.js";
import {correlation} from "./correlation.js";
import {report, complete} from "./report.js";

const page = document.body.dataset.page;
const pages = ["integration", "verification", "correlation", "report", "complete"];
const steps = ["評価系間統合検証", "参照条件別追加検証", "関連性解析", "最終所見", "調査完了"];
const names = ["時間情報解析", "音声情報解析", "感情情報評価"];
const channels = ["TIME", "AUDIO", "EMOTION"];
const app = document.querySelector("#app");
const archive = url("../../../");
const link = (path, text) => `<a class="action" href="${url(path)}">${text} →</a>`;
app.innerHTML = `<header><a class="identity" href="${url('./')}">
  <img src="${url('../../../../assets/images/imcs-mark.png')}" alt="IMCS" width="42" height="42">REVERB</a>
  <span class="mono">MR-001 / P04</span><a href="${archive}">公開アーカイブ ↗</a></header>
  <p id="warning" role="alert" tabindex="-1"></p>
  <p id="sync" hidden>別タブで進行が更新されました。<a href="">最新の状態を表示</a></p>
  <div id="view"></div><footer>IMCS　記憶情報科学研究所　／　SOURCE DATA : READ ONLY</footer>`;
watch();
const view = document.querySelector("#view");
const current = stage();
const required = pages.indexOf(page);
const params = new URLSearchParams(location.search);
const role = params.getAll("role").length === 1 ? params.get("role") : null;
const switcher = `<nav aria-label="担当切替">担当切替　${roles.map((r,i) =>
  `<a href="${url("terminal/?role="+r)}">${names[i]}</a>`).join("")}<a href="${url('./')}">入口へ</a></nav>`;

function home() {
  view.innerHTML = `<div class="intro">
    <div class="mono">EXTERNAL VERIFICATION ENVIRONMENT</div>
    <h1>P04 再検証プロトコル</h1>
    <div class="mono meta"><span>TARGET : MR-001 / P04</span><span>SESSION TYPE : ADDITIONAL VERIFICATION</span>
      <span>ACCESS LEVEL : LIMITED</span><span>SOURCE DATA : READ ONLY</span><span>STATUS : READY</span></div>
    <p>本環境での操作によって、既存の再構成記録および原データが変更されることはありません。</p></div>
    <div class="grid entry"><section class="panel letter"><div class="mono">IMCS　/　追加調査依頼</div>
        <p>外部調査協力者の皆様へ</p>
        <p>MR-001の観測点P04について、現在、追加検証を進めています。</p>
        <p>時間、音声、感情という異なる評価系において、同一の観測点で未対応出力が確認されています。</p>
        <p>これらの情報は、これまで個別の評価系を中心に検証されてきました。</p>
        <p>しかし、各評価系の情報をより詳細に照合することで、新たな知見が得られる可能性があります。</p>
        <p>そこで、外部調査協力者向けの追加解析環境をご用意しました。</p>
        <p>本検証にご協力いただけるようでしたら、各評価系の解析結果をご確認いただけますでしょうか。</p>
        <p>皆様だからこそ、気付けることがあるかもしれません。</p>
        <p>記憶情報科学研究所<br>真壁 慎一</p>
    </section>
    <section><h2>解析担当を選択</h2>
    <p>所要時間 約20〜30分 ｜ 1〜4人</p>
    <p>各担当の結果と追加資料を持ち寄ります。お一人の場合は担当を切り替えて3系統を解析してください。</p>
    ${roles.map((r,i)=>`<a class="panel card" href="${url('terminal/?role='+r)}">
      <span class="mono">TERMINAL ${'ABC'[i]}　/　${channels[i]}</span>
      <strong>${names[i]}　${passed(r)?'結果を確認':'→'}</strong></a>`).join('')}
    <h2>統合担当・調査の再開</h2>
    <p>代表者は個別解析を省略できます。進行はこのブラウザーに保存され、他の端末とは同期されません。</p>
    ${link(pages[current]+'/',steps[current])}
    ${current ? `<p><a href="${url('integration/')}">統合照合結果から確認</a></p>` : ''}</section></div>`;
}

if (required > current) {
  view.innerHTML = `<section class="panel"><h1>未完了の工程があります</h1>
  <p>このブラウザーでは「${steps[current]}」が完了していません。代表者を交代した場合は、共有した結果を使って入力し直してください。</p>
  ${link(pages[current]+'/',steps[current]+'へ戻る')}</section>${switcher}`;
} else if (page === "terminal") {
  if (roles.includes(role)) terminal(view, role);
  else view.innerHTML = "<h1>担当を選択してください</h1><p>担当指定を確認できませんでした。</p>";
  view.insertAdjacentHTML("beforeend",switcher);
} else if (page === "home") {
  home();
} else {
  ({integration, verification, correlation, report, complete})[page](view);
  if (page === "integration") view.insertAdjacentHTML("beforeend",switcher);
}
