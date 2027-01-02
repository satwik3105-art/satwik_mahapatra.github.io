/* Shared shell for every page: theme, top bar with reading progress, footer,
   reveals and small helpers. Pages set <body data-page="home|writing|post|projects|campus|cv|contact">.
   Exposes window.S. */
(function () {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let night = false;
  try { night = localStorage.getItem("theme") === "night"; } catch (e) {}
  root.classList.toggle("night", night);

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (d, o = { day: "numeric", month: "long", year: "numeric" }) => new Date(d + "T00:00:00").toLocaleDateString("en-GB", o);
  const slug = (s) => String(s).toLowerCase().replace(/<[^>]+>/g, "").replace(/&[a-z]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50);
  const get = async (n) => { const r = await fetch(`data/${n}.json`); if (!r.ok) throw new Error(`data/${n}.json`); return r.json(); };
  const mins = (html) => Math.max(1, Math.round(String(html).replace(/<[^>]+>/g, " ").split(/\s+/).length / 220));
  const param = (k) => new URLSearchParams(location.search).get(k);
  // typography for running text: curly quotes, dashes and short words that never strand at a line edge
  const typo = (html) => (">" + html + "<").replace(/>([^<]+)</g, (m, t) => ">" + t
    .replace(/&mdash;/g, "\u2014").replace(/&ndash;/g, "\u2013").replace(/&#0?39;|&apos;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, "\u00A0")
    .replace(/(^|[\s(\[—–-])'/g, "$1\u2018").replace(/'/g, "\u2019")
    .replace(/(^|[\s(\[—–-])"/g, "$1\u201C").replace(/"/g, "\u201D")
    .replace(/ — /g, "\u00A0\u2014 ").replace(/ – /g, "\u00A0\u2013 ")
    .replace(/(^|\s)(a|I|an|to|of|in|on|by|or|is|as|at)\s/g, "$1$2\u00A0")
    .replace(/(\d) (percent|%|bp|kb|Hz|mV|ms)/g, "$1\u00A0$2").replace(/\b([TB]) (cells?|cell receptors?)/g, "$1\u00A0$2") + "<").slice(1, -1);
  const kind = (p) => (String(p.body || "").includes("<h2>") ? "Reading notes" : "Essay");

  const page = document.body.dataset.page || "";
  const LINKS = [["writing.html", "Writing", "writing"], ["projects.html", "Projects", "projects"], ["campus.html", "Campus", "campus"], ["cv.html", "CV", "cv"], ["contact.html", "Contact", "contact"]];
  const bar = document.createElement("header");
  bar.className = "bar";
  bar.innerHTML = `<a class="name" href="index.html"${page === "home" ? ' aria-current="page"' : ""}>Satwik Mahapatra</a>
    <nav id="bar-nav" aria-label="Site">${LINKS.map(([h, t, k]) => `<a href="${h}"${k === page || (k === "writing" && page === "post") || (k === "projects" && page === "project") || (k === "campus" && page === "outing") ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>
    <button class="switch${night ? " on" : ""}" type="button" role="switch" aria-checked="${night}" aria-label="Night mode"><span class="halo c"></span><span class="halo b"></span><span class="halo a"></span><span class="tstars"><b></b><b></b><b></b><b></b><b></b></span><span class="orb"><span class="crater c1"></span><span class="crater c2"></span><span class="crater c3"></span></span><span class="clouds back"><i></i><i></i><i></i></span><span class="clouds front"><i></i><i></i><i></i><i></i></span></button>
    <button class="menu" type="button" aria-expanded="false" aria-controls="bar-nav"><i></i><i></i><span class="vh">Menu</span></button>
    <span class="progress" aria-hidden="true"></span>`;
  document.body.prepend(bar);
  document.body.insertAdjacentHTML("afterbegin", '<a class="skip" href="#main">Skip to content</a>');
  const menu = bar.querySelector(".menu");
  menu.addEventListener("click", () => { const o = bar.classList.toggle("open"); menu.setAttribute("aria-expanded", String(o)); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && bar.classList.contains("open")) { bar.classList.remove("open"); menu.setAttribute("aria-expanded", "false"); menu.focus(); } });

  const themeHooks = [];
  const sw = bar.querySelector(".switch");
  const apply = (n) => { root.classList.add("theme-switching"); root.classList.toggle("night", n); themeHooks.forEach((f) => f(n)); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching"))); };
  sw.addEventListener("click", () => {
    night = !night; sw.classList.toggle("on", night); sw.setAttribute("aria-checked", String(night));
    try { localStorage.setItem("theme", night ? "night" : "day"); } catch (e) {}
    const r = sw.getBoundingClientRect(); root.style.setProperty("--vx", r.left + r.width / 2 + "px"); root.style.setProperty("--vy", r.top + r.height / 2 + "px");
    if (!document.startViewTransition || reduce) return apply(night);
    setTimeout(() => { root.classList.add("vt-run"); document.startViewTransition(() => apply(night)).finished.finally(() => root.classList.remove("vt-run")); }, 700);
  });

  // reading progress across the whole page, and the bar's colour over dark openings
  const prog = bar.querySelector(".progress");
  let frame = 0;
  const darks = () => [...document.querySelectorAll("[data-dark]")];
  const tick = () => {
    frame = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0})`;
    const y = 32; let dark = false;
    for (const d of darks()) { const r = d.getBoundingClientRect(); if (r.top <= y && r.bottom >= y && !d.classList.contains("veiled")) { dark = true; break; } }
    bar.classList.toggle("on-dark", dark);
    bar.classList.toggle("scrolled", scrollY > 8);
  };
  addEventListener("scroll", () => { if (!frame) frame = requestAnimationFrame(tick); }, { passive: true });
  addEventListener("resize", () => { if (!frame) frame = requestAnimationFrame(tick); });

  function footer() {
    const f = document.createElement("footer");
    f.className = "foot";
    f.innerHTML = `<span>© ${new Date().getFullYear()} Satwik Mahapatra · Biology at IISc Bengaluru</span>
      <nav aria-label="Elsewhere"><a href="mailto:satwik3105@gmail.com">Email</a><a href="https://github.com/satwik3105-art">GitHub</a><a href="https://www.linkedin.com/in/satwik-mahapatra-748424413/">LinkedIn</a></nav>`;
    document.body.append(f);
  }
  function reveal(scope = document) {
    const els = [...scope.querySelectorAll("[data-rise]")];
    if (reduce || param("still") !== null) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((e) => io.observe(e));
  }
  function ready() { tick(); }
  // black-and-white nature photographs: one per post or project, cropped for each slot
  let photoData = null;
  async function photos() { if (!photoData) photoData = await get("photos").catch(() => ({ assign: {}, photos: {} })); return photoData; }
  function photoFor(d, id) { const n = d.assign[id]; return n ? { name: n, ...d.photos[n] } : null; }
  // a photograph as two baked versions; CSS shows the one for the current theme
  const bwImg = (name, slot, alt = "", attrs = "") => `<span class="bwp ${slot}"><img class="bw day" src="img/bwv/${name}-${slot}-day.webp" alt="${esc(alt)}" ${attrs}><img class="bw night" src="img/bwv/${name}-${slot}-night.webp" alt="" aria-hidden="true" ${attrs}></span>`;
  const credit = (ph) => `${esc(ph.caption)}. Photo: ${esc(ph.author)}, ${esc(ph.license)}, <a href="${esc(ph.url)}">Wikimedia Commons</a>; converted to black and white and cropped.`;

  window.S = { photos, photoFor, credit, bwImg, esc, fmt, slug, get, mins, param, typo, kind, reduce, footer, reveal, ready, tick, onTheme: (f) => themeHooks.push(f), get night() { return night; }, bar };
})();
