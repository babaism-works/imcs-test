"use strict";

const portalSessionStart = { id: "session-start", time: "00:00:00", target: "職員ポータル", action: "セッション開始" };
const portalResearcherSave = {
  id: "researcher-profile-save", time: "00:00:00", target: "研究員紹介", action: "保存完了", copy: "members-copy"
};
const portalEarlyReferences = {
  "IMCS-T015": { id: "early-reference-int04", time: "-00:00:17", target: "INT-04", action: "参照完了" },
  "IMCS-R024": { id: "early-reference-int05", time: "-00:00:17", target: "INT-05", action: "参照完了" }
};

const portalReferenceCopies = {
  "members-copy": [
    {
      id: "members-copy-makabe",
      heading: "研究部門 — 真壁",
      text: "記憶を単なる情報の蓄積としてではなく、複数の情報が関係し合うことで成立するものとして捉え、その構造と再現性に関する研究を続けている。"
    },
    {
      id: "members-copy-takase",
      heading: "情報解析部門 — 高瀬",
      text: "2023年には、旧形式データの移行および互換性検証に携わった。"
    },
    {
      id: "members-copy-saeki",
      heading: "認知科学部門 — 佐伯",
      text: "主な研究領域：認知モデル、時間的連続性、エピソード記憶"
    }
  ]
};

function renderPortalHistory(account) {
  const available = new Map(visiblePortalDocuments(account).map((record) => [record.id, record]));
  const recent = portalElement("history-recent");
  recent.replaceChildren();
  for (const id of portalDocumentHistory(account)) {
    const record = available.get(id);
    if (!record) continue;
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = portalDocumentLink(record);
    link.textContent = record.title;
    item.append(link);
    recent.append(item);
  }
  portalElement("history-empty").hidden = recent.childElementCount > 0;
  portalElement("history-account").textContent = account;

  const body = portalElement("history-operations");
  body.replaceChildren();
  portalElement("members-copy").hidden = true;
  portalElement("members-copy-text").replaceChildren();

  const revised = matchesPortalCondition({ type: "effect", id: "members-overview-revised" }, portalStateSnapshot());
  const records = revised
    ? [portalResearcherSave, portalSessionStart, portalEarlyReferences[account]]
    : [portalSessionStart];

  for (const record of records) {
    const row = body.insertRow();
    row.dataset.recordId = record.id;
    row.insertCell().textContent = record.time;
    const target = row.insertCell();
    target.textContent = record.target;
    if (record.copy) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "portal-copy-toggle";
      button.textContent = "参照時の控え";
      button.setAttribute("aria-controls", record.copy);
      button.setAttribute("aria-expanded", "false");
      button.addEventListener("click", () => {
        const copy = portalElement(record.copy);
        copy.hidden = !copy.hidden;
        button.setAttribute("aria-expanded", String(!copy.hidden));
      });
      target.append(button);
      const text = portalElement("members-copy-text");
      for (const fragment of portalReferenceCopies[record.copy]) {
        const heading = document.createElement("h4");
        heading.id = fragment.id;
        heading.textContent = fragment.heading;
        const paragraph = document.createElement("p");
        paragraph.textContent = fragment.text;
        text.append(heading, paragraph);
      }
    }
    row.insertCell().textContent = record.action;
  }
}
