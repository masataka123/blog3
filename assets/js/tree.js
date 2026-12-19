// リンクの編集は _includes/menu.md、台詞の編集は _includes/dialogue.md で行います。
(() => {
  const tree = document.querySelector('.iwai-tree');
  if (!tree) return;

  const narrow = window.matchMedia('(max-width: 920px)');
  const stage = tree.querySelector('svg');
  const branches = tree.querySelector('.tree-branches');
  const bubbles = tree.querySelector('.tree-bubbles');
  const portraits = tree.querySelector('.tree-portraits');
  const portraitPath = new URL('../portraits/', tree.querySelector('.tree-picture').src);
  const change = tree.querySelector('.tree-change');
  const announcement = tree.querySelector('.tree-announcement');
  const groups = Array.from(tree.querySelectorAll('.tree-list section'), section => ({
    title: section.querySelector('h2'),
    items: Array.from(section.querySelectorAll('li a'))
  }));
  const wine = '#9f261e';

  function svg(parent, tag, attrs = {}) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    parent.append(node);
    return node;
  }

  function text(parent, x, y, label, size, maxWidth, options = {}) {
    const item = svg(parent, 'text', {
      x, y, 'text-anchor': 'middle', 'font-size': size, fill: '#2d2a24', ...options
    });
    item.textContent = label;
    const width = item.getComputedTextLength();
    if (width > maxWidth) {
      item.setAttribute('textLength', maxWidth);
      item.setAttribute('lengthAdjust', 'spacingAndGlyphs');
    }
    return Math.min(width, maxWidth);
  }

  function path(parent, d, width = 1.55, color = '#80613b') {
    svg(parent, 'path', {d, fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linecap': 'round'});
  }

  function bud(parent, x, y, direction = 1) {
    const pair = svg(parent, 'g', {transform: 'translate(' + x + ' ' + y + ') scale(' + direction + ' 1)'});
    svg(pair, 'path', {d: 'M0 0Q-6 -12 -20 -10Q-10 2 0 0', fill: '#708252'});
    svg(pair, 'path', {d: 'M-4 -3Q-8 -17 -1 -20Q4 -10 -4 -3', fill: '#93a163'});
  }

  function anchor(parent, link) {
    return svg(parent, 'a', {href: link.getAttribute('href'), 'aria-label': link.textContent.trim()});
  }

  function sign(parent, x, y, heading) {
    const link = heading.querySelector('a');
    const label = heading.textContent.trim();
    const plate = svg(link ? anchor(parent, link) : parent, 'g', {transform: 'translate(' + x + ' ' + y + ')'});
    const w = label.length <= 2 ? 46 : 56;
    svg(plate, 'path', {
      d: 'M-' + w + ' 0 q8 -8 9 -20 H' + (w-9) + ' q1 12 9 20 q-8 8 -9 20 H' + (9-w) + ' q-1 -12 -9 -20Z',
      class: 'tree-sign', fill: '#fffbed', stroke: '#927340', 'stroke-width': 1.4
    });
    path(plate, 'M-' + (w-5) + ' 0 q6 -7 7 -16 H' + (w-12) + ' q1 9 7 16 q-6 7 -7 16 H' + (12-w) + ' q-1 -9 -7 -16Z', .9, '#d5c59d');
    text(plate, link ? -3 : 1, 7.5, label, 21, 2*w - (link ? 42 : 30), {fill: '#354c32', 'font-weight': 'bold', 'letter-spacing': 2});
    if (link) path(plate, 'M' + (w-20) + ' -4 l4 4 -4 4', 1.6, '#927340');
  }

  function leaf(parent, item, x, y, left, root = false) {
    const label = item.textContent.trim();
    const link = anchor(parent, item);
    const direction = left ? -1 : 1;
    const dot = x - direction * (root ? 14 : 12);
    const latin = /^[a-z]/i.test(label);
    const size = latin ? (label.length > 21 ? 16.5 : label.length < 9 ? 22 : 19) : 20.2;
    const length = text(link, x, y + 7, label, size, 207, {
      fill: wine, 'text-anchor': left ? 'end' : 'start',
      ...(latin ? {'font-family': 'Georgia, "Hiragino Mincho ProN", serif'} : {'letter-spacing': .45})
    });
    svg(link, 'circle', {cx: dot, cy: y, r: 3.5, fill: '#933f28'});
    svg(link, 'rect', {x: left ? x-length-4 : x-18, y: y-21, width: length+22, height: 42, fill: 'transparent'});
    if (!root) path(link, 'M' + x + ' ' + (y+16) + 'h' + direction*length, .85, '#c4a989');
  }

  // １本の枝の中で項目数に応じて行間を調整する。
  function branch({title, items}, i) {
    const left = i % 2 === 0;
    const lower = i >= 2;
    const x = left ? 353 : 827;
    const y = [123, 127, 366, 371][i];
    const gap = Math.min([71, 64, 57, 70][i], (lower ? 228 : 190) / Math.max(1, items.length - 1));
    const rows = items.map((_, j) => gap * (j - (items.length - 1)/2));
    const group = svg(branches, 'g', {class: 'tree-branch', role: 'group', 'aria-label': title.textContent.trim()});
    const lines = svg(group, 'g', {transform: 'translate(' + x + ' ' + y + ') scale(' + (left ? 1 : -1) + ' 1)'});
    const stem = lower ? 'M41 0C116 0 167 27 195 86' : 'M41 0C112 -8 151 21 213 98';
    path(lines, stem, 5.4, '#fffbe0');
    path(lines, stem, 2.55, '#866137');
    svg(lines, 'circle', {cx: lower ? 195 : 213, cy: lower ? 86 : 98, r: 4.2, fill: '#fff8dc', stroke: '#967135', 'stroke-width': 1.4});
    for (const offset of rows) {
      const d = 'M-42 0C-101 0 -79 ' + offset + ' -122 ' + offset;
      path(lines, d, 3.5, '#f9f7eb');
      path(lines, d);
    }
    bud(lines, -101, rows[0]+12);
    if (rows.length > 1) bud(lines, -101, rows[rows.length-1]-11);
    sign(group, x, y, title);
    items.forEach((item, j) => leaf(group, item, left ? 219 : 961, y + rows[j], left));
  }

  function drawBranches() {
    branches.replaceChildren();
    // 項目が非常に増えた場合は、文字を重ねずスマホと同じ縦の枝で全件表示する。
    const fits = groups.length === 5 && groups.every(({items}, i) =>
      i === 4 ? items.length === 2 : items.length > 0 && items.length <= (i < 2 ? 5 : 6));
    tree.classList.remove('branched');
    if (!fits || narrow.matches) return;
    groups.slice(0, 4).forEach(branch);
    path(branches, 'M566 627C525 676 446 647 396 697H355 M614 627C655 676 734 647 784 697H825 M492 663q-18 10 -25 26M688 663q18 10 25 26', 1.6, '#8c7046');
    bud(branches, 467, 689);
    bud(branches, 713, 689, -1);
    groups[4].items.forEach((item, i) => leaf(branches, item, i ? 839 : 341, 697, !i, true));
    tree.classList.add('branched');
  }

  const people = {
    リーフェ: '04', ニーナ: '01', クラウス: '02', セラフィーナ: '03',
    エリック: '06', ノア: '11', サナエ: '07', アレン: '15', レイ: '16'
  };
  const folio = 'https://masataka123.github.io/OpenAI-Math-Digest/ja/folio/';
  const menu = new Map(groups.flatMap(({items}) => items.map(item => [item.getAttribute('href'), item])));
  const conversation = tree.querySelector('.tree-dialogue').content;
  const scenes = [];
  for (const list of conversation.querySelectorAll('ul')) {
    const target = list.querySelector('a');
    const speakers = [];
    for (const item of list.children) {
      const words = item.textContent.trim().match(/^(.+?)「(.+?)」$/);
      if (!words || !people[words[1]]) continue;
      speakers.push({name: words[1], id: people[words[1]], lines: words[2].split(/\/(.*)/s, 2)});
    }
    if (!target || !speakers.length || speakers.length > 2) continue;
    // メニューと同じ行き先なら、吹き出しにも改名を反映する。短縮した「漫画版」はそのまま。
    const match = menu.get(target.getAttribute('href'));
    const link = match && target.textContent !== '漫画版' ? match : target;
    scenes.push({speakers, link});
  }

  function bubble(speaker, right, duo, link) {
    const mobile = narrow.matches;
    const w = mobile ? 198 : 255;
    const x = mobile ? (duo ? (right ? 217 : 5) : 111) : (right ? 729 : duo ? 196 : 265);
    const y = mobile ? 103 : (duo ? (right ? 532 : 528) : 530);
    const box = svg(bubbles, 'g', {transform: 'translate(' + x + ' ' + y + ')', role: 'group', 'aria-label': speaker.name});
    const tip = duo ? 144 : 99;
    const outline = mobile ?
      'M22 0H176Q198 0 198 22V72Q198 94 176 94H' + (tip+16) + 'q-6 10 -16 13q1-6 -7-13H22Q0 94 0 72V22Q0 0 22 0Z' :
      'M22 0H233Q255 0 255 22V56Q255 78 275 87Q251 85 247 77Q247 99 231 99H22Q0 99 0 77V22Q0 0 22 0Z';
    svg(box, 'path', {d: outline, transform: right ? 'translate(' + w + ' 0) scale(-1 1)' : '', fill: '#fffdf5', stroke: '#78664a', 'stroke-width': 1.4});
    const top = (link ? 27 : 40) + (speaker.lines.length === 1 ? 12 : 0);
    speaker.lines.slice(0, 2).forEach((line, j) => text(box, w/2, top + 25*j, line, mobile ? 15.5 : 17, w-18));
    if (!link) return;
    const answer = anchor(box, link);
    svg(answer, 'rect', {x: 5, y: 54, width: w-10, height: 40, fill: 'transparent'});
    const label = link.textContent.trim();
    text(answer, w/2, 78, label + ' →', label.length > 15 ? 14 : 15.5, w-20, {fill: wine, 'font-weight': 'bold'});
  }

  function portrait(speaker, right, duo) {
    const mobile = narrow.matches;
    const x = mobile ? (duo ? (right ? 259 : 161) : 210) : (duo ? (right ? 654 : 526) : 590);
    const y = mobile ? 307 : 635;
    const size = (mobile ? 96 : 132) * (speaker.id === '04' ? .94 : 1);
    const {width, height} = stage.viewBox.baseVal;
    svg(bubbles, 'ellipse', {cx: x, cy: y-3, rx: .29*size, ry: 4, fill: '#503915', opacity: .23});
    const link = document.createElement('a');
    link.href = folio;
    link.setAttribute('aria-label', speaker.name + '（フォリオの人物帳）');
    Object.assign(link.style, {
      left: (x-size/2)/width*100 + '%', top: (y-size)/height*100 + '%',
      width: size/width*100 + '%', height: size/height*100 + '%'
    });
    const image = new Image();
    image.alt = speaker.name;
    image.src = new URL(speaker.id + '.svg', portraitPath).href;
    link.append(image);
    portraits.append(link);
  }

  // 各場面を同じ確率で選ぶ。よく会う二人には Markdown で会話を多く用意する。
  const pick = items => items[Math.floor(Math.random() * items.length)];
  const requested = new URLSearchParams(location.search).get('scene');
  const all = scenes.map((_, i) => i);
  let current = /^\d+$/.test(requested) && scenes[Number(requested)] ? Number(requested) : pick(all);
  let remaining = new Set(all);
  remaining.delete(current);

  // 一巡するまでは重複させない。できるだけ顔ぶれと案内先を両方変える。
  function nextScene() {
    if (!remaining.size) remaining = new Set(all);
    const previous = scenes[current];
    const cast = previous.speakers.map(s => s.id);
    const options = [...remaining].filter(i => i !== current);
    const fresh = options.filter(i => scenes[i].speakers.every(s => !cast.includes(s.id)));
    const different = fresh.filter(i => scenes[i].link.href !== previous.link.href);
    const next = pick(different.length ? different : fresh.length ? fresh : options);
    remaining.delete(next);
    return next;
  }

  function drawScene() {
    if (!scenes.length) return;
    bubbles.replaceChildren();
    portraits.replaceChildren();
    const {speakers, link} = scenes[current];
    speakers.forEach((speaker, i) => {
      bubble(speaker, i === 1, speakers.length === 2, i === speakers.length-1 ? link : null);
      portrait(speaker, i === 1, speakers.length === 2);
    });
    change.hidden = scenes.length < 2;
  }

  change.addEventListener('click', () => {
    current = nextScene();
    drawScene();
    const {speakers, link} = scenes[current];
    announcement.textContent = speakers.map(s => s.name + '「' + s.lines.join('') + '」').join(' ') + ' ' + link.textContent;
  });
  function draw() {
    stage.setAttribute('viewBox', narrow.matches ? '0 0 420 329' : '0 0 1180 730');
    drawBranches();
    drawScene();
  }
  draw();
  narrow.addEventListener('change', draw);
})();
