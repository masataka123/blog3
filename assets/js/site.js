(() => {
  'use strict';
  const menu = document.getElementById('menu');
  const button = menu.querySelector('summary');
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      button.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
  });
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target)) menu.open = false;
  });

  // 同じ見出しが繰り返されるときも、Jekyll が生成した固有の ID をそのまま使う。
  const section = document.body.dataset.section;
  const headings = Array.from(document.querySelectorAll('#markdown > :is(h1,h2)[id]'));
  const toc = document.getElementById('toc');
  const jump = document.getElementById('toc-link');
  const related = {
    publications: '/blog3/notes/',
    notes: '/blog3/sub2/',
    puzzles: '/blog3/others/',
    others: '/blog3/sub6/'
  };
  if (headings.length < 2 && !related[section]) return;
  const box = document.createElement('details');
  const title = document.createElement('summary');
  title.textContent = 'このページの目次';
  box.append(title);
  const list = document.createElement('ul');
  for (const heading of headings) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = '#' + encodeURIComponent(heading.id);
    link.textContent = heading.textContent.trim();
    if (heading.matches('h1')) item.className = 'chapter';
    item.append(link);
    list.append(item);
  }
  box.append(list);
  // 研究と研究室紹介の入口をまとめても、学生が目次から直接 PDF を開けるようにする。
  if (section === 'research') {
    const guide = [...document.querySelectorAll('#markdown a[href$=".pdf"]')]
      .find(a => a.textContent.trim() === '研究室紹介');
    if (guide) {
      const guideLink = guide.cloneNode(true);
      guideLink.className = 'related';
      guideLink.append('（PDF）');
      box.append(guideLink);
    }
  }
  if (related[section]) {
    const url = new URL(related[section], location.href);
    const target = [...document.querySelectorAll('#site-menu a')].find(a =>
      a.pathname.replace(/index\.html$/, '').endsWith(url.pathname));
    if (target) {
      const extra = target.cloneNode(true);
      extra.className = 'related';
      extra.append(' →');
      box.append(extra);
    }
  }
  toc.append(box);
  toc.hidden = false;
  box.open = section !== 'home' && (headings.length < 8 || matchMedia('(min-width: 680px)').matches);
  jump.hidden = false;
  jump.addEventListener('click', () => { box.open = true; });
  if (section === 'home') {
    const bar = document.querySelector('.toolbar');
    const atTop = new IntersectionObserver(([entry]) => {
      bar.classList.toggle('over-intro', entry.isIntersecting);
    });
    atTop.observe(document.querySelector('.intro'));
  }
})();
