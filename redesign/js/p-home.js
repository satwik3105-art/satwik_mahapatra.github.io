/* Home: who I am, then the latest writing, projects and campus notes. */
(async function () {
  const { esc, fmt, get, typo } = S;
  const app = document.getElementById("app");
  const [site, posts, projects, campus] = await Promise.all([get("site"), get("posts"), get("projects"), get("campus").catch(() => [])]);
  const latest = [...posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const row = (href, p) => `<li class="row" data-rise><time datetime="${p.date}">${fmt(p.date, { month: "short", year: "numeric" })}</time><div><a class="t" href="${href}">${typo(esc(p.title))}</a>${p.summary ? `<p>${typo(esc(p.summary))}</p>` : ""}</div></li>`;
  app.innerHTML = `<main id="main" class="page">
    <section class="intro" data-rise>${(site.bioParagraphs || []).map((b, k) => `<p class="${k ? "" : "lead"}">${typo(esc(b))}</p>`).join("")}</section>
    <section class="group"><h2>Latest writing</h2><div><ol class="rows">${latest.map((p) => row(`post.html?id=${encodeURIComponent(p.id)}`, p)).join("")}</ol><a class="more" href="writing.html">All writing</a></div></section>
    <section class="group"><h2>Projects</h2><div><ol class="rows">${[...projects].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3).map((p) => row(`project.html?id=${encodeURIComponent(p.id)}`, p)).join("")}</ol><a class="more" href="projects.html">All projects</a></div></section>
    ${campus.length ? `<section class="group"><h2>Campus</h2><div><ol class="rows">${campus.map((c) => row(`outing.html?id=${encodeURIComponent(c.id)}`, c)).join("")}</ol></div></section>` : ""}
  </main>`;
  S.opening(app, { scene: "neurons", title: esc(site.name || "Satwik Mahapatra"), kind: "Biology at IISc Bengaluru", meta: "Essays, reading notes and projects on how cells decide what to become, and what happens when they stop listening." });
  S.footer(); S.reveal(app); S.ready();
})();
