"use strict";

// Set this to the approved public work introduction URL when it is available.
const workShareIntroductionUrl = "";
const workShareText = "『残響証明』を体験しました。\n\nあなたには、どんな記憶が残るでしょうか。\n\n#残響証明";

function configureWorkShare(credits, introductionUrl = workShareIntroductionUrl) {
  const link = credits.querySelector("[data-work-share]");
  if (!link) return;

  link.hidden = true;
  link.removeAttribute("href");
  const introduction = URL.canParse(introductionUrl) ? new URL(introductionUrl) : null;
  if (!introduction || introduction.protocol !== "https:" || introduction.username ||
      introduction.password || introduction.search || introduction.hash) return;

  const intent = new URL("https://twitter.com/intent/tweet");
  intent.search = new URLSearchParams({ text: workShareText, url: introduction.href });
  link.href = intent.href;
  link.hidden = false;
}

configureWorkShare(document);
