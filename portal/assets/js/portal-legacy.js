"use strict";

// Standalone game gate for a saved workspace, not a staff login.
const params = new URLSearchParams(location.search);
const development = portalDevelopmentRequested();
const legacyForm = document.getElementById("legacy-unlock");
const workspace = document.getElementById("legacy-workspace");
const legacyReturn = document.getElementById("legacy-return");
const legacyViews = { home: "ホーム", mail: "保存メール", documents: "作業資料", notes: "個人メモ" };

function legacyUrl(path, values = {}) {
  const query = new URLSearchParams(values);
  if (development) query.set("dev", "1");
  return query.size ? `${path}?${query}` : path;
}

function legacyIsUnlocked() {
  return readPortalStorage(legacyUnlockKey) === "1";
}

if (development) legacyReturn.href = legacyUrl(legacyForm ? "../" : "../../");

if (legacyForm) {
  const continueLink = document.getElementById("legacy-open");
  const field = document.getElementById("legacy-key");
  const message = document.getElementById("legacy-message");
  continueLink.href = legacyUrl("workspace/");
  function refreshUnlock() {
    const unlocked = legacyIsUnlocked();
    legacyForm.hidden = unlocked;
    continueLink.hidden = !unlocked;
  }
  window.addEventListener("pageshow", refreshUnlock);
  refreshUnlock();

  legacyForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = field.value.trim();
    if (value !== "20170812024") {
      message.textContent = value ? "解除キーを確認してください。" : "解除キーを入力してください。";
      message.hidden = false;
      field.focus();
      return;
    }
    try {
      writePortalStorage(legacyUnlockKey, "1");
      location.href = legacyUrl("workspace/");
    } catch {
      message.textContent = "解除状態を保存できません。ブラウザの保存設定を確認してください。";
      message.hidden = false;
    }
  });
}

function legacyText(tag, value) {
  const node = document.createElement(tag);
  node.textContent = value;
  return node;
}

function legacyCard(title) {
  const card = document.createElement("section");
  card.className = "legacy-card";
  if (title) card.append(legacyText("h2", title));
  return card;
}

function legacyFields(fields) {
  const list = document.createElement("dl");
  for (const [label, value] of fields) {
    list.append(legacyText("dt", label), legacyText("dd", value));
  }
  return list;
}

const legacyDate = (value) => value.replaceAll("-", "/").replace("T", " ");

function legacyFileLinks(files, source) {
  const list = document.createElement("ul");
  list.className = "legacy-files";
  for (const file of files) {
    const item = document.createElement("li");
    const link = legacyText("a", file.title);
    link.href = legacyUrl("./", source ? { id: file.id, from: source.id } : { id: file.id });
    const date = source ? file.created : file.updated;
    const label = source ? date.replaceAll("-", ".") : legacyDate(date);
    const metadata = legacyText("span", file.referenceLabel && source ? ` / ${file.referenceLabel}` : ` / ${legacyViews[file.kind]}`);
    const time = legacyText("time", label);
    time.dateTime = date;
    const detail = legacyText("div", "");
    detail.className = "legacy-file-meta";
    detail.append(time, metadata);
    item.append(link, detail);
    list.append(item);
  }
  return list;
}

function recordLegacyView(id) {
  try {
    const previous = portalStringList(readPortalJSON(legacyHistoryKey));
    const history = [id, ...previous.filter((entry) => entry !== id)];
    writePortalStorage(legacyHistoryKey, JSON.stringify(history));
  } catch {
    // The file remains readable if additional storage writes are blocked.
  }
}

function renderLegacyHome(content, files) {
  const info = legacyCard("保存領域情報");
  info.append(legacyFields([
    ["領域識別子", asakuraWorkspace.identifier], ["所有者", asakuraWorkspace.owner],
    ["退職時の所属", asakuraWorkspace.department], ["保存日", asakuraWorkspace.retired],
    ["状態", "読み取り専用"]
  ]));
  const records = legacyCard("保存ファイル");
  records.append(legacyFileLinks(files));
  content.append(info, records);
}

function appendLegacyBody(host, body) {
  if (!body) return;
  const text = legacyText("p", body);
  text.className = "legacy-body";
  host.append(text);
}

function legacyTable([headings, ...rows]) {
  const table = document.createElement("table");
  table.className = "portal-content-table";
  const header = table.createTHead().insertRow();
  for (const heading of headings) {
    const cell = legacyText("th", heading);
    cell.scope = "col";
    header.append(cell);
  }
  const body = table.createTBody();
  for (const [label, value] of rows) {
    const row = body.insertRow();
    const cell = legacyText("th", label);
    cell.scope = "row";
    row.append(cell, legacyText("td", value));
  }
  return table;
}

function renderLegacyFile(content, file, files) {
  const card = legacyCard();
  const eyebrow = file.eyebrow ?? (file.kind === "mail" ? "LEGACY / SAVED MAIL" : "");
  if (eyebrow) {
    const label = legacyText("p", eyebrow);
    label.lang = "en";
    label.className = "muted";
    card.append(label);
  }
  if (file.subtitle) card.append(legacyText("h2", file.subtitle));
  const fields = [["分類", file.category ?? legacyViews[file.kind]]];
  if (file.kind === "mail") {
    fields.push(["差出人", file.sender], ["宛先", file.recipientLabel ?? asakuraWorkspace.owner], ["送信日時", legacyDate(file.created)]);
  } else {
    fields.push(["作成者", asakuraWorkspace.owner], ["作成日", legacyDate(file.created)], ["状態", "読み取り専用"]);
    if (file.updated !== file.created) fields.push(["最終更新日", legacyDate(file.updated)]);
  }
  card.append(legacyFields([...fields, ...(file.fields ?? [])]));
  appendLegacyBody(card, file.body);
  if (file.quote) {
    const quote = document.createElement("blockquote");
    appendLegacyBody(quote, file.quote.body);
    card.append(legacyText("h2", `引用メール：${legacyDate(file.quote.date)} ${file.quote.sender}`), quote);
  }
  for (const section of file.sections ?? []) {
    const article = document.createElement("section");
    article.className = "legacy-section";
    article.append(legacyText("h2", section.heading));
    appendLegacyBody(article, section.body);
    if (section.table) article.append(legacyTable(section.table));
    appendLegacyBody(article, section.after);
    card.append(article);
  }
  if (file.note) {
    const note = legacyText("p", file.note);
    note.className = "muted";
    card.append(note);
  }
  for (const image of file.images) {
    const link = document.createElement("a");
    link.href = image.href;
    const picture = document.createElement("img");
    picture.src = image.href;
    picture.alt = image.label;
    picture.width = image.width;
    picture.height = image.height;
    picture.loading = "lazy";
    const figure = document.createElement("figure");
    figure.className = "legacy-photo";
    const caption = legacyText("figcaption", image.caption);
    link.append(picture);
    figure.append(link, caption);
    card.append(figure);
  }
  if (file.attachments.length) {
    const list = document.createElement("ul");
    for (const attachment of file.attachments) {
      const item = document.createElement("li");
      const link = legacyText("a", attachment.label);
      link.href = attachment.href;
      item.append(link);
      list.append(item);
    }
    card.append(legacyText("h2", "添付資料"), list);
  }
  const related = file.related.flatMap((id) => files.filter((entry) => entry.id === id));
  if (related.length) card.append(legacyText("h2", "関連資料"), legacyFileLinks(related, file));
  const source = files.find((entry) => entry.id === params.get("from") && entry.related.includes(file.id));
  if (source) {
    const returnLink = legacyText("a", "元の保存メールへ戻る");
    returnLink.href = legacyUrl("./", { id: source.id });
    card.append(returnLink);
  }
  const back = legacyText("a", `${legacyViews[file.kind]}の一覧へ戻る`);
  back.href = legacyUrl("./", { view: file.kind });
  content.append(card);
  recordLegacyView(file.id);
  if (file.id === "INT-08" && canPrepareRecordPreservation(portalStateSnapshot())) {
    const action = legacyText("a", "調査メモをまとめる");
    action.href = "../../../complete/record/";
    const navigation = document.createElement("p");
    navigation.append(action);
    content.append(navigation);
  }
  content.append(back);
}

function renderLegacyWorkspace() {
  workspace.hidden = true;
  const content = document.getElementById("legacy-content");
  content.replaceChildren();
  const heading = document.getElementById("legacy-heading");
  heading.textContent = "";
  if (!legacyIsUnlocked()) {
    location.replace(legacyUrl("../"));
    return;
  }

  const files = [...asakuraFiles].sort((a, b) => b.updated.localeCompare(a.updated));
  const id = params.get("id");
  const requestedView = params.get("view");
  const file = id === null ? undefined : files.find((entry) => entry.id === id);
  const view = file?.kind ?? (id === null && Object.hasOwn(legacyViews, requestedView) ? requestedView : "home");
  for (const link of workspace.querySelectorAll("[data-view]")) {
    const target = link.dataset.view;
    link.href = legacyUrl("./", target === "home" ? {} : { view: target });
    if (target === view) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }

  if (file) {
    heading.textContent = file.title;
    renderLegacyFile(content, file, files);
  } else if (id !== null) {
    heading.textContent = "資料を表示できません";
    content.append(legacyText("p", "一覧に戻り、閲覧できる資料を選択してください。"));
  } else if (view === "home") {
    heading.textContent = "保存済みワークスペース";
    renderLegacyHome(content, files);
  } else {
    heading.textContent = legacyViews[view];
    const card = legacyCard();
    card.append(legacyFileLinks(files.filter((entry) => entry.kind === view)));
    content.append(card);
  }
  workspace.hidden = false;
}

if (workspace) window.addEventListener("pageshow", renderLegacyWorkspace);
