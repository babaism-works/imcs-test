import {url, save, opinions, findings, settings} from "./progress.js";
import {summary, candidates, table, headings, comparison} from "./analysis.js";

const reportId = "MR-001-P04-RV01";
function issue(view, result) {
  document.title = reportId;
  const head = page => `<div class="rule"><strong>IMCS　／　REVERB</strong><span>${reportId}　　0${page} / 02</span></div>`;
  view.innerHTML = `<div class="output issuer" tabindex="-1">
      <strong>IMCS　／　REVERB研究部門</strong>
      <span>追加検証完了</span>
    </div>
    <article class="sheet">${head(1)}
      <h1>複合情報追加検証報告書</h1><strong>ADDITIONAL CROSS-VERIFICATION REPORT</strong>
      <p>発行元　記憶情報科学研究所 REVERB研究部門<br>責任者名　真壁 慎一</p>
      <h2>01　検証概要</h2>
      <p>MR-001の観測点P04において確認された未対応出力について、時間・音声・感情の各評価系を対象とした追加検証を実施した。</p><p>本検証では、各評価系の詳細解析、評価系間の統合照合、および参照条件の変更による比較評価を実施した。</p>
      <h2>02　個別解析結果</h2>
      ${table([["評価系","追加照合対象"],...candidates.map((list,i)=>[["時間","音声","感情"][i],list.join("・")])])}
      <h2>03　統合照合結果</h2><p>時間参照補正および評価系間の対応関係を適用した結果、すべての抽出条件を満たす共通検証対象が特定された。</p>
      ${summary()}
    </article>
    <article class="sheet">${head(2)}
      <h2>04　参照条件別追加検証</h2>
      ${table([headings,...settings.map(comparison)])}
      <p>すべての有効な検証条件において、対象となる未対応出力が検出された。映像情報および行動情報を評価時の参照対象から除外した場合においても、高い感情評価が維持された。</p>
      <h2>05　追加検出項目</h2><p>評価系間関連性解析の結果、個別評価記録には記載されていなかった関連項目が検出された。当該項目の関連性を支持する参照情報は、現時点では十分に特定できていない。</p>
      <div class="diagram"><div><span>時間 T03</span><span>音声 S03</span><span>感情 E04</span></div>
        <strong>追加関連項目</strong></div>
      <h2>06　結論</h2>
      <p>本検証により、対象出力が複数の参照条件下で検出されること、および統合評価時に追加の関連項目が検出されることを確認した。</p><p>ただし、これらの結果は当該出力の発生源、実際の体験の存在、または記憶の所有者を特定するものではない。</p><p>検証結果は未確定事項を含む研究記録として保持する。</p>
      <h2>07　調査協力者所見</h2>
      <p>調査協力者名・チーム名　<span id="team"></span></p>
      <p>所見　${opinions[result.choice]}</p><p>補足所見　<span id="note"></span></p>
    </article>
    <div class="output report-actions">
      <button id="print"><svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <path d="M10 2v11m-5-5 5 5 5-5M3 13v4h14v-4"/></svg>印刷・PDF保存</button>
      <p role="status"></p>
      <a class="action message" href="${url('complete/')}">真壁からのメッセージを確認する <span aria-hidden="true">→</span></a>
    </div>`;
  // User text never passes through HTML parsing or URL parameters.
  for (const key of ["team","note"]) view.querySelector("#"+key).textContent = result[key] || "—";
  view.querySelector("#print").onclick = () => {
    try { window.print(); }
    catch { view.querySelector('[role="status"]').textContent = "印刷を開けません。端末の印刷機能をお試しください。保存せずにメッセージを確認できます。"; }
  };
  view.querySelector(".issuer").focus({preventScroll:true});
  window.scrollTo(0, 0);
}

export function report(view) {
  const result = findings();
  if (result) return issue(view,result);
  view.innerHTML = `<div class="mono">CORRELATION RECORD : RETAINED</div><h1>検証結果の確認</h1>
    <div class="grid"><section class="panel">${summary()}
    <h3>参照条件の比較</h3>${table([headings,...settings.map(comparison)])}
    <p>すべての有効な検証条件において、対象となる未対応出力が検出された。映像情報および行動情報を評価時の参照対象から除外した場合においても、高い感情評価が維持された。</p><h3>追加関連項目</h3><p>評価系間関連性解析の結果、個別評価記録には記載されていなかった関連項目が検出された。当該項目の関連性を支持する参照情報は、現時点では十分に特定できていない。</p>
    <p>追加関連項目の時間位置は未特定です。ただし、これらの結果は当該出力の発生源、実際の体験の存在、または記憶の所有者を特定するものではない。</p>
    <a href="${url('correlation/')}">解析記録を再生する</a></section>
    <form class="panel" autocomplete="off"><fieldset><legend>最終所見</legend>
      ${opinions.map((s,i)=>`<label class="radio"><input required name="choice" type="radio" value="${i}">${s}</label>`).join("")}
      <label>補足所見（任意・200文字以内）<textarea maxlength="200" rows="4" name="note" spellcheck="false"></textarea></label>
      <label>調査協力者名・チーム名（任意・60文字以内）<input type="text" maxlength="60" name="team" spellcheck="false"></label>
      <details class="privacy"><summary>入力情報の取り扱い（外部送信なし）</summary>
        <p>確定した所見と氏名はこのブラウザーだけに保存されます。研究所への送信はありません。共有端末では個人を特定できる情報の入力をお控えください。</p>
      </details>
      <button class="primary">所見を確定して報告書を発行</button>
    </fieldset></form></div>`;
  view.querySelector("form").onsubmit = event => {
    event.preventDefault();
    const existing = findings();
    if (existing) return issue(view,existing);
    const values = new FormData(event.target);
    const data = {choice:Number(values.get("choice")), team:values.get("team").trim(), note:values.get("note").trim()};
    if (save("findings",data)) issue(view,data);
  };
}

export function complete(view) {
  view.innerHTML = `<div class="letter panel final">
    <div class="mono">IMCS　/　真壁 慎一</div><h1>追加検証への御礼</h1>
      <p>皆様</p>
      <p>追加検証の結果を確認いたしました。</p>
      <p>時間、音声、感情。それぞれの情報を個別に確認していたときには、見えていなかったものがありました。皆様がそれぞれの情報を持ち寄ったことで、私たちは、その関連性を確認することができました。</p>
      <p>残念ながら、それが何に由来するものなのか、現時点では分かっていません。しかし、説明できないという理由だけで、その結果をなかったことにはしたくありません。</p>
      <p>何が分かっていて、何がまだ分かっていないのか。それを記録しておくことにも、意味があると考えています。</p>
      <p>今回の検証結果と、皆様からいただいた所見は、大切に保管させていただきます。</p>
      <p>ご協力、本当にありがとうございました。</p>
      <p>記憶情報科学研究所<br>真壁 慎一</p>
    </div>
    <section class="finish"><strong class="mono">VERIFICATION COMPLETE</strong>
    <p>P04 REVERIFICATION PROTOCOL</p><h2>追加調査が完了しました。</h2>
    <p class="mono">${reportId}</p>
    <a class="action" href="${url('report/')}">検証結果書を確認する</a>
    <a class="action" href="${url('correlation/')}">解析記録を再生する</a>
    <a class="action" href="${url('../../../')}">公開アーカイブに戻る</a></section>`;
}
