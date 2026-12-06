
(() => {
  recordReference.assignFromUrl();
  const input = document.getElementById('archive-search');
  const cards = [...document.querySelectorAll('.archive-card')];
  const empty = document.getElementById('no-results');
  const count = document.getElementById('result-count');

  if (!input) return;

  const normalize = value =>
    value.toLocaleLowerCase().replace(/[\s　]+/g, ' ').trim();

  const update = () => {
    const q = normalize(input.value);
    let visible = 0;

    cards.forEach(card => {
      const secret = card.dataset.secret;
      const isSecret = Boolean(secret);

      // 通常資料は従来どおり検索
      const matchNormal = normalize(card.textContent).includes(q);

      // 隠し資料は指定キーワードでのみ表示
      const matchSecret = isSecret && q === normalize(secret);

      const match = isSecret ? matchSecret : matchNormal;

      card.hidden = !match;

      if (match) visible++;
    });

    if (empty) empty.hidden = visible !== 0;

    if (count) {
      count.textContent = `${visible}件の資料を表示しています`;
    }
  };

  input.addEventListener('input', update);
  input.addEventListener('search', update);
  update();
})();
