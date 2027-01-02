/* Writing index: reading notes and essays as plain rows, newest first. */
(async function () {
  const { esc, fmt, get, mins, typo, kind } = S;
  const app = document.getElementById("app");
  let posts; try { posts = await get("posts"); } catch (e) { app.innerHTML = '<p class="page">The list could not load.</p>'; return; }
  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));
  const notes = sorted.filter((p) => kind(p) === "Reading notes"), essays = sorted.filter((p) => kind(p) === "Essay");
  const row = (p) => `<li class="row" data-rise><time datetime="${p.date}">${fmt(p.date, { day: "numeric", month: "short", year: "numeric" })}</time><div><a class="t" href="post.html?id=${encodeURIComponent(p.id)}">${typo(esc(p.title))}</a>${p.summary ? `<p>${typo(esc(p.summary))}</p>` : ""}<div class="tags">${mins(p.body)} min read</div></div></li>`;
  app.innerHTML = `<main id="main" class="page">
    <section class="group" id="notes"><h2>Reading notes<small>${notes.length} long-form notes</small></h2><ol class="rows">${notes.map(row).join("")}</ol></section>
    <section class="group" id="essays"><h2>Essays<small>${essays.length} shorter pieces</small></h2><ol class="rows">${essays.map(row).join("")}</ol></section>
  </main>`;
  S.opening(app, { scene: "diatoms", tall: false, title: "Writing", meta: "Reading notes from papers and courses, and shorter essays on what I'm learning in biology." });
  S.footer(); S.reveal(app); S.ready();
})();
