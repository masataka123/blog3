(() => {
  // Markdown の「拡大して読む」の並びをページ順にする。通常の画像リンクも残す。
  const byId = suffix => document.getElementById('comic-' + suffix);
  const reader = byId('reader');
  if (!reader || !reader.showModal) return;
  const links = [...document.querySelectorAll('#markdown a[href]')];
  const pages = links.filter(a => a.closest('.comic-open')).map(a =>
    links.find(link => link.href === a.href && link.querySelector('img'))?.querySelector('img')
  ).filter(Boolean);
  if (!pages.length) return;

  const view = byId('view');
  const image = view.querySelector('img');
  const prev = byId('prev'), next = byId('next');
  const minus = byId('minus'), plus = byId('plus'), fit = byId('fit');
  const scales = [1, 1.5, 2, 3, 4];
  let current = 0, level = 0, fitLevel = 0; // -1 は全体表示、0 は横幅に合わせる。

  function resize() {
    const page = pages[current];
    const ratio = page.naturalWidth ? page.naturalWidth / page.naturalHeight
                                    : page.getAttribute('width') / page.getAttribute('height');
    const fits = view.clientWidth <= view.clientHeight * ratio;
    if (fits && level < 0) level = 0;
    const width = level < 0 ? view.clientHeight * ratio : view.clientWidth * scales[level];
    image.style.width = Math.floor(width) + 'px';
    image.classList.toggle('zoomed', level > 0);
    minus.disabled = level < 0 || (level === 0 && fits);
    plus.disabled = level === scales.length - 1;
    fitLevel = level === 0 ? (fits ? 2 : -1) : 0;
    fit.textContent = fitLevel === 2 ? '2倍' : fitLevel < 0 ? '全体' : '横幅';
  }

  function show(index) {
    if (index < 0 || index >= pages.length) return;
    current = index;
    const page = pages[index];
    byId('title').textContent = page.alt;
    image.alt = page.alt;
    image.width = Number(page.getAttribute('width'));
    image.height = Number(page.getAttribute('height'));
    image.src = page.src;
    byId('original').href = page.src;
    byId('paging').hidden = pages.length === 1;
    byId('count').textContent = (index + 1) + ' / ' + pages.length;
    prev.disabled = index === 0;
    next.disabled = index === pages.length - 1;
    resize();
    view.scrollTo(0, 0);
  }

  // 拡大前に読んでいた箇所を画面内に保つ。
  function zoom(value, event) {
    const old = image.getBoundingClientRect();
    const x = event ? event.clientX : view.clientWidth / 2;
    const y = event ? event.clientY - view.getBoundingClientRect().top : view.clientHeight / 2;
    const fractionX = (x - old.left) / old.width;
    const fractionY = (y + view.getBoundingClientRect().top - old.top) / old.height;
    level = value;
    resize();
    view.scrollTo(fractionX * image.offsetWidth - x, fractionY * image.offsetHeight - y);
  }

  for (const link of links) {
    const index = pages.findIndex(page => page.src === link.href);
    if (index < 0) continue;
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
      event.preventDefault();
      level = 0;
      reader.showModal();
      show(index);
    });
  }
  byId('close').onclick = () => reader.close();
  prev.onclick = () => show(current - 1);
  next.onclick = () => show(current + 1);
  minus.onclick = () => zoom(level - 1);
  plus.onclick = () => zoom(level + 1);
  fit.onclick = () => zoom(fitLevel);
  image.onclick = event => zoom(level > 0 ? 0 : 2, event);
  reader.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || pages.length < 2) return;
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  window.addEventListener('resize', () => { if (reader.open) resize(); });
})();
