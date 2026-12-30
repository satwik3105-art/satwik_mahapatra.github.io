/* Projects list + single project page. Data: data/projects.json */
{
  const { data, esc, fmtDate, param, observe, reduce } = window.Site;
  const fix = (s) => String(s || "").replace(/''/g, "'");

  // thin line icons drawn for each topic (no emoji)
  const ICON = {
    cell: '<circle cx="13" cy="13" r="10"/><circle cx="11" cy="12" r="3.6"/><circle cx="17.5" cy="17" r="1"/><circle cx="7" cy="17.5" r=".8"/>',
    dna: '<path d="M7 3c0 7 12 7 12 13S7 23 7 23M19 3c0 7-12 7-12 13s12 7 12 7"/><path d="M9 7h8M8.5 19h9M10 11h6"/>',
    scope: '<path d="M10 3l4 2-5 9-4-2z"/><path d="M9 14l-1 3M5 22h15M14 22c3-1 5-4 4-8"/><circle cx="16" cy="12" r="2"/>',
    chart: '<path d="M3 22h20M6 18v-5M11 18V8M16 18v-7M21 18V4"/>',
    neuron: '<circle cx="12" cy="13" r="3"/><path d="M12 10V3M9.5 11.5 4 6M14.5 11.5 20 7M10 15l-5 6M14 15l3 3 4-1M12 16v3"/>',
    book: '<path d="M4 5c3-1 6-1 9 1v16c-3-2-6-2-9-1zM22 5c-3-1-6-1-9 1v16c3-2 6-2 9-1z"/>',
    flask: '<path d="M10 3h6M11 3v7L5 21h16l-6-11V3"/><path d="M8 16h10"/>',
    cal: '<rect x="3" y="5" width="20" height="17" rx="2"/><path d="M3 10h20M8 3v4M18 3v4"/>',
  };
  const TAG_ICON = { "Stem Cell Biology": "cell", Oncology: "cell", Immunology: "cell", Computational: "chart", "Literature Review": "book",
    "Lab Skills": "flask", Microscopy: "scope", Neuroscience: "neuron" };
  const ic = (k) => `<svg class="ic" viewBox="0 0 26 26" aria-hidden="true">${ICON[k] || ICON.cell}</svg>`;

  // each project gets a real specimen or instrument, cut out and toned
  const ART = {
    "proj-1": { src: "img/portfolio/p1-dandelion.webp", alt: "A dandelion seed head", credit: "Dandelion clock: Richard Bartz, CC BY-SA 2.5", big: true },
    "proj-2": { src: "img/portfolio/p2-cell.webp", alt: "Plant cells under the microscope", credit: "Tradescantia stamen hair cells: Heiti Paves, CC BY-SA 4.0" },
    "proj-3": { src: "img/portfolio/p3-microscope.webp", alt: "A lab microscope", credit: "Microscope: Adoscam, CC BY-SA 4.0" },
    "proj-4": { src: "img/portfolio/p4-tissue.webp", alt: "Fluorescent tissue section", credit: "Mouse kidney section: ZEISS Microscopy, CC BY 2.0" },
    "proj-5": { src: "img/portfolio/p5-purkinje.webp", alt: "Purkinje cells drawn by Cajal", credit: "Purkinje cells: Santiago Ramón y Cajal, 1899, public domain", ink: true },
  };
  const art = (p) => ART[p.id] || ART["proj-3"];

  // holographic tilt (pointer only, never on touch, never with reduced motion)
  function tilt(card) {
    if (reduce || !matchMedia("(hover: hover)").matches) return;
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--ry", (x - 0.5) * 10 + "deg"); card.style.setProperty("--rx", (0.5 - y) * 8 + "deg");
      card.style.setProperty("--mx", x * 100 + "%"); card.style.setProperty("--my", y * 100 + "%"); card.style.setProperty("--o", ".55");
    });
    card.addEventListener("pointerleave", () => { ["--rx", "--ry"].forEach((k) => card.style.setProperty(k, "0deg")); card.style.setProperty("--o", "0"); });
  }

  // gentle drift of the floating instruments as you scroll
  function drift(els) {
    if (reduce || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    els.forEach((el, i) => gsap.to(el, { yPercent: i % 2 ? -14 : 10, rotate: (i % 2 ? 4 : -4) + "", ease: "none",
      scrollTrigger: { trigger: el.closest(".stage"), start: "top top", end: "bottom top", scrub: true } }));
  }

  async function list() {
    const ps = (await data("projects")).slice().sort((a, b) => b.date.localeCompare(a.date));
    const tags = [...new Set(ps.flatMap((p) => p.tags))];
    document.getElementById("count").textContent = `${ps.length} projects, ${tags.length} topics`;
    document.getElementById("icons").innerHTML = ["Stem Cell Biology", "Oncology", "Microscopy", "Computational"].map((t) =>
      `<div>${ic(TAG_ICON[t])}<span><b>${esc(t)}</b><br>${ps.filter((p) => p.tags.includes(t)).length} ${ps.filter((p) => p.tags.includes(t)).length === 1 ? "project" : "projects"}</span></div>`).join("");
    const filters = document.getElementById("filters");
    filters.innerHTML = ["All", ...tags].map((t, i) => `<button type="button" aria-pressed="${i === 0}" data-t="${esc(t)}">${esc(t)}</button>`).join("");
    const grid = document.getElementById("cards");
    const draw = (t) => {
      grid.innerHTML = ps.filter((p) => t === "All" || p.tags.includes(t)).map((p) => {
        const a = art(p);
        return `<a class="card" data-reveal data-match="pr-${p.id}" href="project.html?id=${encodeURIComponent(p.id)}">
          <div class="art"><img src="${a.src}" alt="${esc(a.alt)}" loading="lazy" class="${a.ink ? "ink" : ""}${a.big ? " big" : ""}"></div>
          <div class="txt"><h3>${esc(fix(p.title))}</h3><p>${esc(fix(p.summary))}</p>
          <div class="meta"><span>${fmtDate(p.date)}</span><span>${p.tags.map(esc).join(" · ")}</span></div></div><span class="foil"></span></a>`;
      }).join("");
      grid.querySelectorAll(".card").forEach(tilt);
      observe(grid);
    };
    filters.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      filters.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      draw(b.dataset.t);
    });
    draw("All");
    document.getElementById("credits").innerHTML = "Images: " + ps.map((p) => esc(art(p).credit)).join(" · ") + " · Lady fern: W.carter, CC0 · Micropipette: CC BY-SA 4.0, Wikimedia Commons.";
    drift([...document.querySelectorAll(".sheet .stage img")]);
  }

  async function one() {
    const ps = (await data("projects")).slice().sort((a, b) => b.date.localeCompare(a.date));
    const i = Math.max(0, ps.findIndex((p) => p.id === param("id")));
    const p = ps[i], a = art(p);
    document.title = fix(p.title) + " · Satwik Mahapatra";
    const paras = fix(p.body).match(/<p>[\s\S]*?<\/p>/g) || [fix(p.body)];
    document.getElementById("main").innerHTML = `
      <section class="proj-hero">
        <div class="fern" aria-hidden="true"></div>
        <div class="head"><h1>${esc(fix(p.title))}</h1><p class="sum">${esc(fix(p.summary))}</p>
          <div class="rows"><div>${ic("cal")}<span>${fmtDate(p.date)}</span></div>
          ${p.tags.map((t) => `<div>${ic(TAG_ICON[t])}<span>${esc(t)}</span></div>`).join("")}</div></div>
        <div class="stage"><img data-fx="matchcut" data-match="pr-${p.id}" src="${a.src}" alt="${esc(a.alt)}" class="${a.ink ? "ink" : ""}"></div>
      </section>
      <section class="wrap proj-body"><h2>What I did, and why it stuck with me</h2><div class="prose" data-reveal>${paras.join("")}</div></section>
      <nav class="pager" aria-label="More projects">
        ${ps[i + 1] ? `<a href="project.html?id=${encodeURIComponent(ps[i + 1].id)}"><span>Previous</span><b>${esc(fix(ps[i + 1].title))}</b></a>` : `<a href="projects.html"><span>Back to</span><b>All projects</b></a>`}
        ${ps[i - 1] ? `<a href="project.html?id=${encodeURIComponent(ps[i - 1].id)}"><span>Next</span><b>${esc(fix(ps[i - 1].title))}</b></a>` : `<a href="projects.html"><span>Back to</span><b>All projects</b></a>`}
      </nav>
      <p class="wrap credits">Image: ${esc(a.credit)} · Lady fern: W.carter, CC0, Wikimedia Commons.</p>`;
    document.querySelector(".proj-hero .fern").className = "fern";
    document.querySelector(".proj-hero .fern").style.cssText = "background:#0f1a14 url('img/portfolio/fern-panel.jpg') center/cover";
    observe();
    drift([document.querySelector(".proj-hero .stage img")]);
  }

  (document.body.dataset.page === "project" ? one : list)();
}
