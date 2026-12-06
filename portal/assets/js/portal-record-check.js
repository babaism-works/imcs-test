"use strict";

function renderPortalRecordCheck() {
  const assigned = recordReference.current();
  const different = assigned === "PL-B";
  const matchingText = "保存された記録と現在の参照内容の間に差異は認められなかった。";
  const differingText = "保存された記録と現在の参照内容の間に差異が認められた。";

  portalElement("record-result").textContent = different ? "不一致" : "一致";
  portalElement("record-detail-text").textContent = different ? differingText : matchingText;
  portalElement("record-saved-text").textContent = differingText;
  portalElement("record-saved").open = false;

  const supplement = portalElement("record-supplement");
  supplement.replaceChildren();
  if (assigned !== "PL-C") {
    supplement.append(portalElement("record-supplement-template").content.cloneNode(true));
  }
}
