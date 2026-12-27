"use strict";

// Only the completed closing story clones the controls into the document.
function setupPostCredits(story) {
  const start = story.querySelector("#after-start");
  const dialog = story.querySelector("#after");
  if (!start || !dialog) return;
  const next = dialog.querySelector("#after-next");
  const end = dialog.querySelector("#after-end");
  const letter = dialog.querySelector("#letter");
  const paragraphs = [...letter.querySelectorAll("p")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let timer;

  function show(panel) {
    clearTimeout(timer);
    for (const item of dialog.querySelector(".after-stage").children) {
      item.hidden = item.id !== panel;
    }
    dialog.scrollTop = 0;
  }

  function later(delay, action) {
    timer = setTimeout(() => {
      if (dialog.isConnected && dialog.open) action();
    }, delay);
  }

  function ready() {
    clearTimeout(timer);
    next.textContent = "次へ";
    next.onclick = title;
  }

  function revealAll() {
    show("letter");
    for (const p of paragraphs) {
      p.hidden = false;
      p.classList.remove("appear");
    }
    ready();
  }

  function reveal(index) {
    if (reduced.matches) return revealAll();
    const p = paragraphs[index];
    p.hidden = false;
    p.classList.add("appear");
    if (index === paragraphs.length - 1) later(800, ready);
    else later([3, 4, 5].includes(index) ? 2400 : 1450, () => reveal(index + 1));
  }

  function title() {
    show(null);
    next.hidden = true;
    end.focus({preventScroll: true});
    later(2000, () => {
      show("teaser");
      end.textContent = "終了";
    });
  }

  start.hidden = false;
  start.onclick = () => {
    show(null);
    next.hidden = false;
    next.textContent = "全文を表示";
    next.onclick = revealAll;
    end.textContent = "スキップ";
    for (const p of paragraphs) p.hidden = true;
    dialog.showModal();
    later(3000, () => {
      show("incoming");
      later(2000, () => {
        show("letter");
        reveal(0);
      });
    });
  };
  end.onclick = () => dialog.close();
  dialog.onclose = () => {
    clearTimeout(timer);
    start.textContent = "クレジット後の演出をもう一度見る";
  };
}
