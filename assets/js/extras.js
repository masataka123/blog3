(() => {
  const article = document.getElementById("markdown");
  if (!article) return;

  const random = document.getElementById("random-puzzle");
  if (random) {
    const list = article.querySelector("ul");
    if (!list) return;
    const puzzles = list.querySelectorAll("li a[href]");
    if (!puzzles.length) return;
    list.classList.add("puzzle-index");
    random.hidden = false;
    random.addEventListener("click", () => {
      puzzles[Math.floor(Math.random() * puzzles.length)].click();
    });
    return;
  }

  const input = document.getElementById("links-query");
  if (!input) return;
  const search = input.closest(".guide-search");
  const clear = search.querySelector("button");
  const output = search.querySelector("output");
  const normalize = text => text.normalize("NFKC").toLowerCase();
  const entries = [];
  const groups = [];
  let headings = [];

  // 見出しも検索対象にし、該当した項目の見出しとリストだけを残す。
  for (const node of article.children) {
    if (node.matches("h1,h2,h3,h4,h5,h6")) {
      const level = Number(node.tagName[1]);
      headings = headings.filter(h => Number(h.tagName[1]) < level);
      headings.push(node);
      groups.push(node);
      continue;
    }
    const list = node.matches("ul,ol");
    if (list) groups.push(node);
    for (const entry of list ? node.children : [node]) {
      const context = [...headings];
      const text = normalize([...context, entry].map(e => e.textContent).join(" "));
      if (list) context.push(node);
      entries.push({ entry, context, text });
    }
  }

  function filter() {
    const query = normalize(input.value).trim();
    const terms = query.split(/\s+/);
    let count = 0;
    for (const group of groups) group.hidden = !!query;
    for (const { entry, context, text } of entries) {
      entry.hidden = !terms.every(term => text.includes(term));
      if (!entry.hidden) {
        for (const node of context) node.hidden = false;
        count++;
      }
    }
    document.body.classList.toggle("filtering-links", !!query);
    output.textContent = query ? (count ? count + "件" : "該当なし") : "";
    clear.hidden = !query;
  }

  function reset() {
    input.value = "";
    filter();
  }
  search.hidden = false;
  input.addEventListener("input", filter);
  clear.addEventListener("click", () => { reset(); input.focus(); });
  window.addEventListener("pageshow", filter);
  window.addEventListener("hashchange", () => {
    if (!input.value || !location.hash) return;
    const target = document.querySelector(":target");
    if (!target || !article.contains(target)) return;
    reset();
    target.scrollIntoView();
  });
  filter();
})();
