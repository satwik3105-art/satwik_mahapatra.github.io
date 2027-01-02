(async function () {
  const { esc, get, typo } = S;
  const app = document.getElementById("app");
  const page = document.body.dataset.page;
  if (page === "cv") {
    const cv = await get("cv");
    const real = cv.timeline.filter((t) => !/^add details/i.test(t.description || ""));   // placeholder entries stay hidden until filled in
    app.innerHTML = `<main id="main" class="page" style="padding-top:clamp(120px,18vh,180px)">
      <section class="intro"><h1 style="margin:0 0 18px;font-size:clamp(36px,4vw,56px);font-weight:600;letter-spacing:-.03em">CV</h1><p>${cv.pdfUrl ? `<a href="${esc(cv.pdfUrl)}">Download the full CV (PDF)</a>` : ""}</p></section>
      <section class="group"><h2>Timeline</h2><div>${real.map((t) => `<div class="cv-row" data-rise><span class="y">${esc(t.year)}</span><div><h3>${typo(esc(t.title))}</h3>${t.org ? `<p class="org">${esc(t.org)}</p>` : ""}${t.description ? `<p>${typo(esc(t.description))}</p>` : ""}</div></div>`).join("")}</div></section></main>`;
  } else if (page === "contact") {
    const site = await get("site");
    const soc = site.socials || {};
    const links = Array.isArray(soc) ? soc : Object.entries(soc).map(([k, v]) => ({ label: { email: "Email", linkedin: "LinkedIn", github: "GitHub" }[k] || k, url: k === "email" ? "mailto:" + v : v }));
    app.innerHTML = `<main id="main" class="page" style="padding-top:clamp(120px,18vh,180px)"><section class="intro"><h1 style="margin:0 0 18px;font-size:clamp(36px,4vw,56px);font-weight:600;letter-spacing:-.03em">Contact</h1>
      <p class="lead">The best way to reach me is email: <a href="mailto:satwik3105@gmail.com">satwik3105@gmail.com</a>. I'm happy to talk about cancer biology, stem cells, or anything I've written here.</p>
      <p>${links.filter((l) => l && (l.url || l.href)).map((l) => `<a href="${esc(l.url || l.href)}">${esc(l.label || l.name || l.platform || "Link")}</a>`).join(" · ")}</p></section></main>`;
  } else {
    app.innerHTML = '<main id="main"></main>';
    S.endPanel(document.getElementById("main"), `<div class="next"><small>404</small><a href="index.html">This page doesn't exist. Go home</a></div><div class="pair"><a href="writing.html">Writing</a><a href="projects.html">Projects</a></div>`);
  }
  S.footer(); S.reveal(app); S.ready();
})();
