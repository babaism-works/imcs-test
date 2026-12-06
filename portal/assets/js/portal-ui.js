"use strict";

const portalElement = (id) => document.getElementById(id);
const portalRoot = portalElement("dashboard");
const portalPage = portalRoot.dataset.page;
const portalMain = portalRoot.querySelector("main");
portalRoot.innerHTML = `
  <a class="skip-link" href="#portal-main">本文へ移動</a>
  <header><div class="portal-header">
    <a href="../dashboard/"><span class="mark">IMCS</span><span>記憶情報科学研究所<small lang="en">Institute of Memory and Cognitive Science</small><small lang="en">INTERNAL INFORMATION SYSTEM</small></span></a>
    <div class="session-actions"><span id="header-name"></span><button type="button" data-logout>ログアウト</button></div>
  </div></header>
  <div class="portal-layout">
    <details id="portal-menu" open>
      <summary>メニュー <span class="menu-location"></span></summary>
      <nav aria-label="職員専用ポータル"><ul id="navigation"></ul></nav>
    </details>
  </div>
  <footer>© 2024 Institute of Memory and Cognitive Science</footer>`;
portalRoot.querySelector(".portal-layout").append(portalMain);
portalMain.id = "portal-main";
portalMain.tabIndex = -1;
const pageTitle = portalMain.querySelector("h1").textContent;
portalElement("portal-menu").querySelector(".menu-location").textContent = portalPage === "dashboard" ? "ホーム" : pageTitle;
if (portalPage !== "dashboard") {
  const breadcrumb = document.createElement("nav");
  breadcrumb.className = "breadcrumb";
  breadcrumb.setAttribute("aria-label", "現在の位置");
  breadcrumb.innerHTML = '<ol><li><a href="../dashboard/">ホーム</a></li><li><span aria-current="page"></span></li></ol>';
  breadcrumb.querySelector("[aria-current]").textContent = pageTitle;
  portalMain.prepend(breadcrumb);
}

function setPortalDetailBreadcrumb(label) {
  const breadcrumb = portalMain.querySelector(".breadcrumb ol");
  if (breadcrumb.children.length === 3) breadcrumb.lastElementChild.remove();
  const current = document.createElement(label ? "a" : "span");
  current.textContent = pageTitle;
  if (label) current.href = "./";
  else current.setAttribute("aria-current", "page");
  breadcrumb.lastElementChild.replaceChildren(current);
  if (label) {
    const detail = document.createElement("li");
    detail.textContent = label;
    detail.setAttribute("aria-current", "page");
    breadcrumb.append(detail);
  }
}
const menu = portalElement("portal-menu");
const compact = window.matchMedia("(max-width: 800px)");
function syncMenu() {
  menu.open = !compact.matches;
}
compact.addEventListener("change", syncMenu);
syncMenu();

for (const item of portalShared.menu) {
  const li = document.createElement("li");
  const entry = document.createElement(item.page ? "a" : item.logout ? "button" : "span");
  entry.textContent = item.label;
  if (item.page) {
    entry.href = `../${item.page}/`;
    if (item.page === portalPage) entry.setAttribute("aria-current", "page");
  } else if (item.logout) {
    entry.type = "button";
    entry.dataset.logout = "";
  } else {
    entry.className = "pending";
    const status = document.createElement("small");
    status.textContent = "準備中";
    entry.append(status);
  }
  li.append(entry);
  portalElement("navigation").append(li);
}

function renderPortalPage(id) {
  const staff = portalStaff.find((person) => person.id === id);
  portalElement("header-name").textContent = staff.name;
  if (portalPage === "dashboard") renderPortalHome(id, staff);
  if (portalPage === "mail") renderPortalMail(id);
  if (portalPage === "history") renderPortalHistory(id);
  if (portalPage === "record-check") renderPortalRecordCheck();
  if (portalPage === "documents" || portalPage === "archive") renderPortalDocuments(id);
}

function noticeTime(date, separator) {
  const time = document.createElement("time");
  time.dateTime = date;
  time.textContent = date.replaceAll("-", separator);
  return time;
}

function renderPortalHome(id, staff) {
  for (const key of ["name", "assignment", "role"]) {
    portalElement(key).textContent = staff[key];
  }
  portalElement("greeting").textContent = `お疲れ様です、${staff.name}さん。`;
  portalElement("project").textContent = portalShared.project;
  portalElement("system-status").textContent = portalShared.status;
  portalElement("unread").textContent = `${portalInbox(id).filter((mail) => !readPortalMail(id, mail)).length}件`;
  portalElement("notices").replaceChildren(...portalNotices.slice(0, 3).map((notice) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = `../notices/#${notice.id}`;
    link.textContent = notice.title;
    item.append(noticeTime(notice.date, "."), link);
    return item;
  }));
  portalElement("recent").replaceChildren(...recentPortalDocuments(id).map((record) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = portalDocumentLink(record);
    link.textContent = record.title;
    item.append(link);
    return item;
  }));
}

function detailRows(fields) {
  const details = document.createElement("dl");
  details.className = "record-detail";
  for (const [label, value] of fields) {
    if (!value) continue;
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = value;
    details.append(term, description);
  }
  return details;
}

function portalContentText({ body, sections = [] }) {
  return [body, ...sections.flatMap(({ heading, text, items, tableTitle, table, turns, quote, textAfter }) =>
    [heading, text, items?.join(" "), tableTitle, table?.flat().join(" "),
      ...((turns ?? []).flatMap(({ speaker, text }) => [speaker, text])), quote, textAfter]
  )].filter(Boolean).join("\n");
}

function appendPortalContent(host, { body, sections = [] }) {
  function appendParagraphs(text, target = host) {
    if (!text) return;
    for (const paragraph of text.split("\n\n")) {
      const element = document.createElement("p");
      element.textContent = paragraph;
      target.append(element);
    }
  }
  appendParagraphs(body);
  for (const { heading, text, items, tableTitle, table, turns, quote, textAfter } of sections) {
    if (heading) {
      const element = document.createElement("h3");
      element.textContent = heading;
      host.append(element);
    }
    appendParagraphs(text);
    if (items) {
      const list = document.createElement("ul");
      for (const item of items) {
        const element = document.createElement("li");
        element.textContent = item;
        list.append(element);
      }
      host.append(list);
    }
    if (table) {
      const element = document.createElement("table");
      element.className = "portal-content-table";
      if (tableTitle) element.createCaption().textContent = tableTitle;
      const [columns, ...rows] = table;
      const header = element.createTHead().insertRow();
      for (const label of columns) {
        const cell = document.createElement("th");
        cell.scope = "col";
        cell.textContent = label;
        header.append(cell);
      }
      const tableBody = element.createTBody();
      for (const [label, ...values] of rows) {
        const row = tableBody.insertRow();
        const cell = document.createElement("th");
        cell.scope = "row";
        cell.textContent = label;
        row.append(cell);
        for (const value of values) row.insertCell().textContent = value;
      }
      host.append(element);
    }
    if (turns) {
      const dialogue = document.createElement("dl");
      dialogue.className = "portal-dialogue";
      for (const { speaker, text } of turns) {
        const term = document.createElement("dt");
        term.textContent = speaker;
        const response = document.createElement("dd");
        appendParagraphs(text, response);
        dialogue.append(term, response);
      }
      host.append(dialogue);
    }
    if (quote) {
      const quotation = document.createElement("blockquote");
      appendParagraphs(quote, quotation);
      host.append(quotation);
    }
    appendParagraphs(textAfter);
  }
}

if (portalPage === "directory") {
  const search = portalElement("staff-search");
  const department = portalElement("staff-department");
  for (const label of new Set(portalStaff.map((staff) => staff.department))) {
    department.add(new Option(label, label));
  }
  const normalize = (value) => value.replace(/\s+/g, "").toUpperCase();
  function renderDirectory() {
    const query = normalize(search.value);
    const matches = portalStaff.filter((staff) =>
      (!department.value || staff.department === department.value) &&
      [staff.name, staff.reading, staff.id, staff.department, staff.specialty]
        .some((value) => value && normalize(value).includes(query))
    );
    portalElement("staff-count").textContent = matches.length ? `${matches.length}件` : "条件に一致する職員が見つかりません。";
    portalElement("staff-results").replaceChildren(...matches.map((staff) => {
      const record = document.createElement("details");
      record.className = "record";
      const summary = document.createElement("summary");
      const name = document.createElement("strong");
      name.textContent = staff.name;
      const row = document.createElement("span");
      row.className = "staff-summary";
      row.append(name, ...[staff.id, staff.department, staff.role].map((value) => {
        const cell = document.createElement("span");
        cell.textContent = value;
        return cell;
      }));
      summary.append(row);
      record.append(summary, detailRows([
        ["氏名", staff.name], ["ふりがな", staff.reading], ["職員ID", staff.id], ["生年月日", staff.birth],
        ["入所年", staff.joined], ["所属部署", staff.department], ["役職", staff.role],
        ["専門分野", staff.specialty], ["REVERB担当区分", staff.assignment]
      ]));
      return record;
    }));
  }
  search.addEventListener("input", renderDirectory);
  department.addEventListener("change", renderDirectory);
  renderDirectory();
}

if (portalPage === "notices") {
  for (const notice of portalNotices) {
    const record = document.createElement("details");
    record.className = "record";
    record.id = notice.id;
    const summary = document.createElement("summary");
    const title = document.createElement("strong");
    title.textContent = notice.title;
    const sender = document.createElement("span");
    sender.textContent = `発信元：${notice.sender}`;
    const body = document.createElement("p");
    body.textContent = notice.body;
    summary.append(noticeTime(notice.date, "/"), title, sender);
    record.append(summary, body);
    portalElement("notice-results").append(record);
  }
  const openLinkedNotice = () => {
    const record = portalElement(location.hash.slice(1));
    if (record?.parentElement === portalElement("notice-results")) {
      record.open = true;
      // The authentication handler reveals the page before the next frame.
      requestAnimationFrame(() => record.scrollIntoView({ block: "nearest" }));
    }
  };
  window.addEventListener("pageshow", openLinkedNotice);
  window.addEventListener("hashchange", openLinkedNotice);
}
