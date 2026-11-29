"use strict";

const documentIndex = portalElement("document-index");
const documentDetail = portalElement("document-detail");
const documentQuery = portalElement("document-query");
const documentCategory = portalElement("document-category");
const documentYear = portalElement("document-year");
const documentSort = portalElement("document-sort");
let documentRecords = [];

function resetFilter(select, values) {
  const previous = select.value;
  select.options.length = 1;
  for (const value of new Set(values)) select.add(new Option(value, value));
  if ([...select.options].some((option) => option.value === previous)) select.value = previous;
}

const normalizeDocumentQuery = (value) => value.normalize("NFKC").replace(/\s+/g, "").toLocaleLowerCase();

function renderDocumentList() {
  const query = normalizeDocumentQuery(documentQuery.value);
  const matches = documentRecords.filter((record) =>
    (!documentCategory.value || record.category === documentCategory.value) &&
    (!documentYear?.value || record.created.slice(0, 4) === documentYear.value) &&
    [record.title, record.id, record.author, record.summary ?? "", portalContentText(record), ...(record.keywords ?? []),
      portalPage === "archive" ? record.created.slice(0, 4) : ""
    ].some((value) => normalizeDocumentQuery(value).includes(query))
  );
  matches.sort(documentSort?.value === "title"
    ? (a, b) => a.title.localeCompare(b.title, "ja")
    : (a, b) => b.created.localeCompare(a.created));
  portalElement("document-count").textContent = matches.length ? `${matches.length}件` : "条件に一致する資料が見つかりません。";
  portalElement("document-results").replaceChildren(...matches.map((record) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = portalDocumentLink(record);
    link.textContent = record.title;
    const meta = document.createElement("p");
    meta.textContent = [record.temporary ? record.id : null, record.category, record.author, record.created.replaceAll("-", "/")].filter(Boolean).join(" ／ ");
    const classification = document.createElement("span");
    classification.className = "classification";
    classification.textContent = record.classificationLabel ?? record.classification;
    meta.append(" ", classification);
    item.append(link, meta);
    return item;
  }));
}

function appendDocumentLinks(host, title, links) {
  if (!links.length) return;
  const heading = document.createElement("h3");
  heading.textContent = title;
  const list = document.createElement("ul");
  for (const { label, href, description } of links) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.textContent = label;
    link.href = href;
    item.append(link);
    if (description) {
      const details = document.createElement("p");
      details.className = "muted";
      details.textContent = description;
      item.append(details);
    }
    list.append(item);
  }
  host.append(heading, list);
}

function renderPortalDocuments(account) {
  const available = visiblePortalDocuments(account);
  documentRecords = available.filter((record) => record.kind === portalPage);
  const id = new URLSearchParams(location.search).get("id");
  documentIndex.hidden = id !== null;
  documentDetail.hidden = id === null;
  if (id === null) {
    setPortalDetailBreadcrumb();
    resetFilter(documentCategory, documentRecords.map((record) => record.category));
    if (documentYear) resetFilter(documentYear, documentRecords.map((record) => record.created.slice(0, 4)).sort().reverse());
    renderDocumentList();
    return;
  }

  const heading = portalElement("document-heading");
  const content = portalElement("document-content");
  content.replaceChildren();
  const record = documentRecords.find((entry) => entry.id === id);
  if (!record) {
    heading.textContent = "資料を表示できません";
    setPortalDetailBreadcrumb(heading.textContent);
    content.textContent = "一覧に戻り、閲覧できる資料を選択してください。";
    return;
  }
  heading.textContent = record.title;
  setPortalDetailBreadcrumb(record.title);
  if (record.eyebrow) {
    const eyebrow = document.createElement("p");
    eyebrow.className = "document-eyebrow";
    eyebrow.lang = "en";
    eyebrow.textContent = record.eyebrow;
    content.append(eyebrow);
  }
  content.append(detailRows([
    ["管理番号", record.temporary ? record.id : null], ["資料区分", record.category],
    ["情報区分", record.classificationLabel ?? record.classification],
    [record.authorLabel ?? "作成者", record.author], ["作成日", record.created.replaceAll("-", "/")],
    [record.updatedLabel ?? "更新日", record.updated?.replaceAll("-", "/")], ["担当部門", record.department],
    ["対象", record.subject], ["個人識別情報", record.identification]
  ]));
  const body = document.createElement("div");
  body.className = "document-body";
  const sections = record.summary
    ? [{ heading: "概要", text: record.summary }, { heading: "本文", text: record.body }]
    : record.sections;
  appendPortalContent(body, { sections });
  const blogHome = portalRoot.dataset.blogHome;
  if (record.id === "INT-06" && blogHome) {
    const reference = [...body.children].find((node) =>
      node.tagName === "P" && node.textContent === "日々の断片"
    );
    if (reference) {
      const link = document.createElement("a");
      link.href = blogHome;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = reference.textContent;
      reference.replaceChildren(link);
    }
  }
  content.append(body);
  appendDocumentLinks(content, "関連資料", record.related.flatMap((relatedId) => {
    const target = available.find((entry) => entry.id === relatedId);
    return target ? [{
      label: target.title, href: portalDocumentLink(target),
      description: target.kind === "archive" ? "分類：内部アーカイブ" : undefined
    }] : [];
  }));
  appendDocumentLinks(content, "関連リンク", record.relatedLinks ?? []);
  appendDocumentLinks(content, "添付資料", record.attachments);
  recordPortalDocumentView(account, record.id);
}

documentQuery.addEventListener("input", renderDocumentList);
for (const filter of [documentCategory, documentYear, documentSort]) {
  filter?.addEventListener("change", renderDocumentList);
}
