
(() => {
  recordReference.assignFromUrl();
  const input = document.getElementById('archive-search');
  const cards = [...document.querySelectorAll('.archive-card')];
  const empty = document.getElementById('no-results');
  const count = document.getElementById('result-count');

  if (!input) return;

  const extra = document.createElement('button');
  extra.type = 'button';
  extra.textContent = '検出した記録を開く';
  extra.hidden = true;
  count.after(extra);
  const birthday = () => /^echo365$/i.test(input.value.trim());
  const openExtra = () => {
    if (!birthday()) return;
    sessionStorage.setItem('imcs-test:echo365', '1');
    location.assign('./extra/');
  };
  extra.addEventListener('click', openExtra);
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing && birthday()) {
      event.preventDefault();
      openExtra();
    }
  });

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

    extra.hidden = !birthday();
    if (empty) empty.hidden = visible !== 0 || !extra.hidden;
    if (!extra.hidden) {
      count.textContent = '対象記録を検出しました。';
      return;
    }

    if (count) {
      count.textContent = `${visible}件の資料を表示しています`;
    }
  };

  input.addEventListener('input', update);
  input.addEventListener('search', update);
  update();
})();
