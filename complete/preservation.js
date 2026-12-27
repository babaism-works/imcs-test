"use strict";

(() => {
  if (typeof portalStateSnapshot !== "function") return;

  const prepared = canPrepareRecordPreservation;
  const canConfirm = (state) => prepared(state) && state.progress.flags.includes(basicCreditsFlag);
  const completed = (state) => canConfirm(state) && state.progress.flags.includes(recordPreservationFlag);
  const byId = (id) => document.getElementById(id);

  function watchProgress(refresh) {
    window.addEventListener("pageshow", refresh);
    window.addEventListener("storage", (event) => {
      if ([null, discoveryKey, legacyUnlockKey, legacyHistoryKey].includes(event.key)) refresh();
    });
    refresh();
  }

  const form = byId("preservation-form");
  if (form) {
    const button = byId("preservation-confirm");
    const message = byId("preservation-message");
    const choices = [...form.querySelectorAll("input")];

    function refreshForm() {
      const state = portalStateSnapshot();
      const ready = prepared(state);
      const done = completed(state);
      byId("preservation-unavailable").hidden = ready;
      byId("preservation-completed").hidden = !done;
      byId("preservation-note").hidden = !ready;
      form.hidden = !ready || done;
      if (!ready || done) choices.forEach((choice) => { choice.checked = false; });
      message.textContent = ready && !canConfirm(state)
        ? "調査の終了が確認されていないため、保存処理は確定できません。公開アーカイブの閲覧は続けられます。"
        : "";
      button.disabled = !canConfirm(state) || done || !choices.some((choice) => choice.checked);
    }

    form.addEventListener("change", refreshForm);
    button.addEventListener("click", () => {
      refreshForm();
      if (button.disabled) return;
      if (setPortalMilestone("flags", recordPreservationFlag)) {
        location.replace("../closing/");
      } else {
        message.textContent = "処理を確定できません。ブラウザーの保存設定を確認してください。";
      }
    });
    watchProgress(refreshForm);
  }

  const closing = byId("closing-content");
  if (!closing) return;

  let story = null;
  let cancelPhotos = null;

  function playPhotos(host) {
    const showReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const section = byId("closing-photos").content.firstElementChild.cloneNode(true);
    let timeout;
    let removed = false;

    function removePhotos() {
      if (removed) return;
      removed = true;
      clearTimeout(timeout);
      const focused = section.contains(document.activeElement);
      section.remove();
      const text = byId("closing-text");
      text.classList.add("closing-revealed");
      if (focused) text.focus();
    }

    section.querySelector("a").addEventListener("click", (event) => {
      event.preventDefault();
      removePhotos();
      byId("closing-text").focus();
    });
    const images = [...section.querySelectorAll("img")];
    for (const image of images) image.addEventListener("error", removePhotos, { once: true });
    if (!showReduced) {
      function fadePhotos() {
        if (removed) return;
        clearTimeout(timeout);
        timeout = setTimeout(() => {
          section.classList.add("closing-fade");
          timeout = setTimeout(removePhotos, 1200);
        }, 5000);
      }

      timeout = setTimeout(fadePhotos, 2000);
      for (const image of images) {
        image.addEventListener("load", () => {
          if (images.every((photo) => photo.complete && photo.naturalWidth)) fadePhotos();
        }, { once: true });
      }
    }
    host.prepend(section);
    return removePhotos;
  }

  function refreshClosing() {
    const state = portalStateSnapshot();
    const allowed = completed(state);
    byId("closing-unavailable").hidden = allowed;
    byId("closing-return").hidden = !prepared(state);
    if (!allowed) {
      if (cancelPhotos) cancelPhotos();
      if (story) story.remove();
      story = cancelPhotos = null;
    } else if (!story) {
      story = document.createElement("div");
      story.append(byId("closing-story").content.cloneNode(true));
      if (typeof configureWorkShare === "function") configureWorkShare(story);
      closing.append(story);
      if (typeof setupPostCredits === "function") setupPostCredits(story);
      if (location.hash) {
        document.getElementById(location.hash.slice(1))?.scrollIntoView();
      } else {
        try {
          cancelPhotos = playPhotos(story);
        } catch {
          // The text and credits remain available even if the photo sequence fails.
        }
      }
    }
  }

  watchProgress(refreshClosing);
})();
