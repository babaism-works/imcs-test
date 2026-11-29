"use strict";

const inboxQuery = portalElement("mail-query");
const inboxUnread = portalElement("mail-unread");
const inboxLayout = portalElement("mail-layout");
const inboxBack = portalElement("mail-back");
const inboxSubject = portalElement("mail-subject");
const inboxContent = portalElement("mail-content");
let inboxAccount;
let selectedMail;

const normalizeMailQuery = (value) => value.replace(/\s+/g, "").toUpperCase();
const mailDate = (value) => value.replace(/^\d{4}-\d{2}-\d{2}/, (date) => date.replaceAll("-", "/")).replace("T", " ");

function renderPortalMail(account) {
  if (account !== inboxAccount) {
    inboxAccount = account;
    inboxQuery.value = "";
    inboxUnread.checked = false;
    closeMail();
  }
  const remembered = history.state?.portalMail;
  if (remembered?.account === account && openMail(remembered.id, false)) return;
  renderInbox();
}

function mailDocumentLinks(mail) {
  const available = visiblePortalDocuments(inboxAccount);
  return (mail.documentIds ?? []).flatMap((id) => {
    const record = available.find((entry) => entry.id === id);
    if (!record) return [];
    const details = record.mailReference ? `${record.created.replaceAll("-", ".")} / ${record.mailReference}` : null;
    return [{ label: record.title, href: portalDocumentLink(record), details }];
  });
}

function renderInbox() {
  const query = normalizeMailQuery(inboxQuery.value);
  const matches = portalInbox(inboxAccount).filter((mail) =>
    (!inboxUnread.checked || !readPortalMail(inboxAccount, mail)) &&
    [mail.subject, mail.sender, portalContentText(mail), mail.quote?.body ?? ""]
      .some((value) => normalizeMailQuery(value).includes(query))
  );
  portalElement("mail-count").textContent = matches.length ? `${matches.length}件` : "条件に一致するメールが見つかりません。";
  portalElement("mail-results").replaceChildren(...matches.map((mail) => {
    const row = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mail-row";
    button.dataset.mailId = mail.id;
    if (selectedMail === mail.id) button.setAttribute("aria-current", "true");
    const subject = document.createElement("span");
    subject.className = "mail-row-subject";
    subject.textContent = mail.subject;
    const isRead = readPortalMail(inboxAccount, mail);
    if (!isRead) button.classList.add("is-unread");
    const meta = document.createElement("span");
    meta.className = "mail-row-meta";
    meta.textContent = `${mail.sender} ／ ${mailDate(mail.sentAt)} ／ ${isRead ? "既読" : "未読"}${mail.attachments.length ? " ／ 添付あり" : ""}${mailDocumentLinks(mail).length ? " ／ 関連資料あり" : ""}`;
    button.append(subject, meta);
    button.addEventListener("click", () => openMail(mail.id));
    row.append(button);
    return row;
  }));
}

function openMail(id, focus = true) {
  const mail = portalInbox(inboxAccount).find((entry) => entry.id === id);
  if (!mail) return false;
  selectedMail = id;
  const names = (recipients) => recipients.map((recipient) =>
    portalStaff.find((person) => person.id === recipient)?.name ?? recipient
  ).join("、");
  const metadata = detailRows([
    ["差出人", mail.sender], ["宛先", mail.recipientLabel ?? names(mail.to)],
    ["CC", names(mail.cc)], ["送信日時", mailDate(mail.sentAt)]
  ]);
  const body = document.createElement("div");
  body.className = "mail-body";
  appendPortalContent(body, mail);
  if (mail.directoryLink) {
    const link = document.createElement("a");
    link.href = "../directory/";
    link.textContent = "職員名簿";
    body.append(link);
  }
  if (mail.quote) {
    const heading = document.createElement("h3");
    heading.textContent = `引用メール：${mailDate(mail.quote.sentAt)} ${mail.quote.sender}`;
    const quote = document.createElement("blockquote");
    appendPortalContent(quote, mail.quote);
    body.append(heading, quote);
  }
  inboxSubject.textContent = mail.subject;
  inboxContent.replaceChildren(metadata, body);
  function appendLinks(title, links) {
    if (!links.length) return;
    const heading = document.createElement("h3");
    heading.textContent = title;
    const list = document.createElement("ul");
    for (const attachment of links) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.textContent = attachment.label;
      link.href = attachment.href;
      item.append(link);
      if (attachment.details) {
        const details = document.createElement("span");
        details.className = "mail-row-meta";
        details.textContent = attachment.details;
        item.append(details);
      }
      list.append(item);
    }
    inboxContent.append(heading, list);
  }
  appendLinks("関連資料", mailDocumentLinks(mail));
  appendLinks("添付資料", mail.attachments);
  inboxLayout.classList.add("reading");
  inboxBack.hidden = false;
  markPortalMailRead(inboxAccount, mail);
  renderInbox();
  if (focus) {
    history.replaceState({ ...history.state, portalMail: { account: inboxAccount, id } }, "");
    inboxSubject.focus();
  }
  return true;
}

function closeMail() {
  selectedMail = undefined;
  inboxLayout.classList.remove("reading");
  inboxBack.hidden = true;
  inboxSubject.textContent = "メール本文";
  inboxContent.textContent = "受信トレイからメールを選択してください。";
}

inboxQuery.addEventListener("input", renderInbox);
inboxUnread.addEventListener("change", renderInbox);
inboxBack.addEventListener("click", () => {
  const previous = selectedMail;
  history.replaceState({ ...history.state, portalMail: null }, "");
  closeMail();
  renderInbox();
  const row = portalElement("mail-results").querySelector(`[data-mail-id="${previous}"]`);
  (row ?? inboxQuery).focus();
});
