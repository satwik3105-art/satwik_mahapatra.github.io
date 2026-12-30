/* writing.html — list, topic filter and live search over all posts */
{
  const { data, esc, fmtDate, readMins, kind, observe } = window.Site;
  const A = window.WritingArt;
  const $ = (id) => document.getElementById(id);
  let posts = [], tag = "All", q = "", idle;

  const plain = (h) => String(h).replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/g, " ");
  const hi = (s) => {
    const e = esc(s);
    if (!q) return e;
    const rx = new RegExp("(" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
    return e.replace(rx, "<mark>$1</mark>");
  };
  function row(p) {
    const a = A.artFor(p)[0];
    return `<li class="row" data-reveal><a href="post.html?id=${encodeURIComponent(p.id)}" data-match="p-${p.id}">
      <span class="date">${fmtDate(p.date)}<br>${readMins(p.body)} min</span>
      <div><h3>${hi(p.title)}</h3><p>${hi(p.summary || "")}</p><div class="tags">${p.tags.map(esc).join(" · ")}</div></div>
      <span class="thumb"><img class="${a.ink ? "ink" : a.photo ? "" : "plate"}" src="${a.src}" alt="" loading="lazy" decoding="async"></span></a></li>`;
  }
  function render() {
    const needle = q.toLowerCase();
    const list = posts.filter((p) => (tag === "All" || p.tags.includes(tag)) &&
      (!needle || (p.title + " " + p.summary + " " + p.tags.join(" ") + " " + plain(p.body)).toLowerCase().includes(needle)));
    const notes = list.filter((p) => kind(p) === "science"), essays = list.filter((p) => kind(p) === "essay");
    $("list-notes").innerHTML = notes.map(row).join("");
    $("list-essays").innerHTML = essays.map(row).join("");
    $("notes").classList.toggle("empty", !notes.length);
    $("essays").classList.toggle("empty", !essays.length);
    // reward early: the count updates as you type; the "nothing found" note waits until you pause
    clearTimeout(idle);
    if (q && !list.length) { $("hits").textContent = ""; idle = setTimeout(() => ($("hits").textContent = `Nothing mentions “${q}” yet. Try a broader word.`), 700); }
    else $("hits").textContent = q ? `${list.length} ${list.length === 1 ? "piece mentions" : "pieces mention"} “${q}”` : "";
    observe($("main"));
  }
  function chips() {
    const counts = {};
    posts.forEach((p) => p.tags.forEach((t) => (counts[t] = (counts[t] || 0) + 1)));
    const tags = ["All", ...Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b))];
    $("chips").innerHTML = tags.map((t) => `<button class="chip" type="button" aria-pressed="${t === tag}" data-t="${esc(t)}">${esc(t)}<small>${t === "All" ? posts.length : counts[t]}</small></button>`).join("");
  }
  $("chips").addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (!b) return;
    tag = b.dataset.t; chips(); render();
  });
  $("q").addEventListener("input", (e) => { q = e.target.value.trim(); render(); });
  $("q").addEventListener("keydown", (e) => { if (e.key === "Escape") { e.target.value = ""; q = ""; render(); } });
  addEventListener("keydown", (e) => { if (e.key === "/" && document.activeElement !== $("q")) { e.preventDefault(); $("q").focus(); } });

  (async function () {
    posts = (await data("posts")).slice().sort((a, b) => b.date.localeCompare(a.date));
    const n = posts.filter((p) => kind(p) === "science").length;
    $("dek").textContent = `${posts.length} pieces: ${n} long reading notes and ${posts.length - n} shorter essays, on how cells decide what to become and what happens when they stop listening.`;
    const used = new Set(posts.map((p) => A.artFor(p)[0].key)); used.add("p_jelly");
    $("credits").innerHTML = "<b>Images.</b> " + [...used].map((k) => esc(A.ART[k].cap)).join(" ");
    chips(); render();
    if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
  })();
}
