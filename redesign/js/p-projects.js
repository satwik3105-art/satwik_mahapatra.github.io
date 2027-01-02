(async function () {
  const { esc, fmt, get, typo, param, mins } = S;
  const app = document.getElementById("app");
  const projects = [...await get("projects")].sort((a, b) => b.date.localeCompare(a.date)), ph = await S.photos();
  const thumb = (p) => { const f = S.photoFor(ph, p.id); return f ? `<a class="thumb" href="project.html?id=${encodeURIComponent(p.id)}" tabindex="-1" aria-hidden="true"><img src="img/bw/${f.name}-thumb-sm.jpg" srcset="img/bw/${f.name}-thumb-sm.jpg 360w, img/bw/${f.name}-thumb.jpg 720w" sizes="(max-width: 600px) 76px, 128px" alt="" loading="lazy" width="360" height="360"></a>` : ""; };
  const plate = (id) => { const f = S.photoFor(ph, id); return f ? `<figure class="plate" data-rise><img src="img/bw/${f.name}-plate.jpg" alt="${esc(f.caption)}" width="2000" height="857" loading="lazy"><figcaption>${S.credit(f)}</figcaption></figure>` : ""; };
  if (document.body.dataset.page === "project") {
    const p = projects.find((x) => x.id === param("id")) || projects[0];
    document.title = `${p.title} · Satwik Mahapatra`;
    app.innerHTML = `<main id="main" class="read" style="padding-top:clamp(56px,9vh,104px)"><p class="byline">${fmt(p.date)} · ${(p.tags || []).map(esc).join(", ")}</p>${p.summary ? `<p style="font-size:1.15em">${typo(esc(p.summary))}</p>` : ""}${plate(p.id)}${typo(p.body)}</main>`;
    S.opening(app, { scene: "colony", tall: false, kind: "Project", title: typo(esc(p.title)) });
    const i = projects.indexOf(p), n = projects[i + 1] || projects[0];
    S.endPanel(app, `<div class="next"><small>Another project</small><a href="project.html?id=${encodeURIComponent(n.id)}">${esc(n.title)}</a></div><div class="pair"><a href="projects.html">All projects</a></div>`);
  } else {
    app.innerHTML = `<main id="main" class="page"><section class="group"><h2>Projects<small>${projects.length} so far</small></h2><ol class="rows">${projects.map((p) => `<li class="row" data-rise><time datetime="${p.date}">${fmt(p.date, { month: "short", year: "numeric" })}</time><div><a class="t" href="project.html?id=${encodeURIComponent(p.id)}">${typo(esc(p.title))}</a><p>${typo(esc(p.summary || ""))}</p><div class="tags">${(p.tags || []).map(esc).join(" · ")}</div></div>${thumb(p)}</li>`).join("")}</ol></section></main>`;
    S.opening(app, { scene: "colony", tall: false, title: "Projects", meta: "Small computational and reading projects, mostly on cell fate, cancer and evolution." });
  }
  S.footer(); S.reveal(app); S.ready();
})();
