/* One essay or reading note. Text from data/posts.json; pull quotes from data/notes.json. */
(async function () {
  const { esc, fmt, slug, get, mins, param, typo, kind } = S;
  const app = document.getElementById("app");
  let posts, notes;
  var ph; try { [posts, notes, ph] = await Promise.all([get("posts"), get("notes").catch(() => ({})), S.photos()]); }
  catch (e) { app.innerHTML = `<p class="page">This page could not load its text.</p>`; return; }
  const sorted = [...posts].sort((a, b) => a.date.localeCompare(b.date));
  const i = sorted.findIndex((p) => p.id === (param("id") || sorted[sorted.length - 1].id));
  if (i < 0) { app.innerHTML = `<p class="page">There is no post here. <a href="writing.html">See all writing</a>.</p>`; return; }
  const post = sorted[i];
  document.title = `${post.title} · Satwik Mahapatra`;

  const parts = typo(post.body).split(/<h2>/);
  const intro = parts.shift();
  const secs = parts.map((c, k) => { const [t, ...r] = c.split("</h2>"); return { t, html: r.join("</h2>"), id: `${k + 1}-${slug(t)}` }; });
  const quotes = (notes[post.id] || []).filter((x) => x.type === "quote");
  const navNames = (notes._nav || {})[post.id] || [];
  const withQuotes = (html) => { let out = html; for (const q of quotes) { const at = out.indexOf(typo(q.text).slice(0, 40)); if (at < 0) continue; const end = out.indexOf("</p>", at); out = out.slice(0, end + 4) + `<blockquote class="quote" data-rise><p>${typo(esc(q.text))}</p></blockquote>` + out.slice(end + 4); } return out; };

  const f = S.photoFor(ph, post.id);
  app.innerHTML = `
  ${post.summary ? `<section class="stand" data-rise><p>${typo(esc(post.summary))}</p></section>` : ""}
  ${f ? `<figure class="plate wide-plate" data-rise><img src="img/bw/${f.name}-plate.jpg" alt="${esc(f.caption)}" width="2000" height="857"><figcaption>${S.credit(f)}</figcaption></figure>` : ""}
  <main id="main" class="read">
    ${secs.length ? `<nav class="toc" aria-label="Contents"><p>Contents</p><ol>${secs.map((s, k) => `<li><a href="#${s.id}" data-sec="${s.id}">${esc(navNames[k] || s.t.split(":")[0])}</a></li>`).join("")}</ol><button class="linkbtn" type="button" data-print>Save as PDF</button></nav>` : ""}
    ${withQuotes(intro)}
    ${secs.map((s) => `<h2 id="${s.id}">${s.t}</h2>${withQuotes(s.html)}`).join("")}
    ${secs.length ? "" : '<p><button class="linkbtn" type="button" data-print>Save as PDF</button></p>'}
  </main>`;
  S.opening(app, { scene: "tme", kind: kind(post), title: esc(post.title), meta: `Satwik Mahapatra · ${fmt(post.date)} · ${mins(post.body)} min read` });

  const prev = sorted[i - 1], next = sorted[i + 1];
  S.endPanel(app, `<div class="next"><small>${next ? "Next" : "Earlier"}</small><a href="post.html?id=${encodeURIComponent((next || prev).id)}">${esc((next || prev).title)}</a></div>
    <div class="pair">${prev && next ? `<a href="post.html?id=${encodeURIComponent(prev.id)}">Earlier: ${esc(prev.title.split(":")[0])}</a>` : ""}<a href="writing.html">All writing</a></div>`);
  S.footer();

  const ids = secs.map((s) => s.id);
  let frame = 0, last = -2;
  const track = () => { frame = 0; let idx = -1; ids.forEach((id, k) => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < innerHeight * 0.35) idx = k; }); if (idx !== last) { last = idx; app.querySelectorAll("[data-sec]").forEach((a, k) => { a.classList.toggle("is-on", k === idx); k === idx ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); }); } };
  addEventListener("scroll", () => { if (!frame) frame = requestAnimationFrame(track); }, { passive: true });
  app.querySelectorAll(".toc a").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); document.getElementById(a.hash.slice(1))?.scrollIntoView({ behavior: S.reduce ? "auto" : "smooth" }); history.replaceState(null, "", a.hash); }));
  app.querySelectorAll("[data-print]").forEach((b) => b.addEventListener("click", () => print()));
  S.reveal(app); S.ready(); track();
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
})();
