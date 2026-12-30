/* Shared shell: header, footer, day/night switch, smooth scroll, reveals, data.
   Every page: <body data-page="home|writing|post|projects|project|campus|outing|cv|contact|404">
   then <script src="js/site.js"></script> before its own script. Exposes window.Site. */
(function () {
  const root = document.documentElement;
  const page = document.body.dataset.page || "";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // theme before first paint (also set inline in <head> on each page to avoid a flash)
  let night = false;
  try { night = localStorage.getItem("theme") === "night"; } catch (e) {}
  root.classList.toggle("night", night);

  const PEACOCK = `<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.4">
    <path d="M20 37c-4-6-4-13 0-20 4 7 4 14 0 20z" fill="oklch(52% 0.11 165)" stroke="none"/>
    <path d="M20 17c-6-4-10-9-9-14M20 17c0-6 0-10 0-14M20 17c6-4 10-9 9-14"/>
    <circle cx="11" cy="4" r="2.6" fill="oklch(45% 0.12 250)" stroke="none"/><circle cx="20" cy="3" r="2.6" fill="oklch(45% 0.12 250)" stroke="none"/><circle cx="29" cy="4" r="2.6" fill="oklch(45% 0.12 250)" stroke="none"/>
    <circle cx="11" cy="4" r="1" fill="oklch(78% 0.14 85)" stroke="none"/><circle cx="20" cy="3" r="1" fill="oklch(78% 0.14 85)" stroke="none"/><circle cx="29" cy="4" r="1" fill="oklch(78% 0.14 85)" stroke="none"/></g></svg>`;

  const LINKS = [["index.html", "Home", "home"], ["writing.html", "Writing", "writing"], ["projects.html", "Projects", "projects"],
    ["campus.html", "Campus", "campus"], ["cv.html", "CV", "cv"], ["contact.html", "Contact", "contact"]];
  const SWITCH = `<button class="switch${night ? " on" : ""}" id="theme" role="switch" aria-checked="${night}" aria-label="Night mode">
    <span class="halo c"></span><span class="halo b"></span><span class="halo a"></span>
    <span class="tstars"><b></b><b></b><b></b><b></b><b></b></span>
    <span class="orb"><span class="crater c1"></span><span class="crater c2"></span><span class="crater c3"></span></span>
    <span class="clouds back"><i></i><i></i><i></i></span><span class="clouds front"><i></i><i></i><i></i><i></i></span></button>`;

  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `<div class="wrap"><a class="brand" href="index.html"><span class="brand-logo" data-fx-logo="hover" data-size="34px">${PEACOCK}</span><span>Satwik Mahapatra</span></a>
    <nav class="nav"><div class="links">${LINKS.map(([h, t, k]) => `<a href="${h}"${k === page || (k === "writing" && page === "post") || (k === "projects" && page === "project") || (k === "campus" && page === "outing") ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</div>
    ${SWITCH}<button class="menu-btn" aria-label="Menu" aria-expanded="false"><svg width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" stroke-width="1.5"><path d="M3 7h16M3 15h16"/></svg></button></nav></div>`;
  if (!document.body.hasAttribute("data-no-header")) document.body.prepend(header);
  document.body.insertAdjacentHTML("afterbegin", `<div class="sky" aria-hidden="true"></div><div class="grain" aria-hidden="true"></div>`);

  const menu = header.querySelector(".menu-btn");
  menu.addEventListener("click", () => { const o = header.querySelector(".nav").classList.toggle("open"); menu.setAttribute("aria-expanded", o); });

  // ---- day / night ----
  const btn = header.querySelector("#theme");
  const listeners = [];
  function setPage(n) {
    root.classList.add("theme-switching");
    root.classList.toggle("night", n);
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
    listeners.forEach((f) => f(n));
  }
  btn.addEventListener("click", () => {
    night = !night;
    btn.classList.toggle("on", night);
    btn.setAttribute("aria-checked", String(night));
    try { localStorage.setItem("theme", night ? "night" : "day"); } catch (e) {}
    const r = btn.getBoundingClientRect();
    root.style.setProperty("--vx", r.left + r.width / 2 + "px");
    root.style.setProperty("--vy", r.top + r.height / 2 + "px");
    if (!document.startViewTransition || reduce) { setPage(night); return; }
    setTimeout(() => {
      root.classList.add("vt-run");
      const t = document.startViewTransition(() => setPage(night));
      t.finished.finally(() => root.classList.remove("vt-run"));
    }, 700);
  });

  // ---- header hides on scroll down, returns on scroll up ----
  let lastY = 0;
  addEventListener("scroll", () => {
    const y = scrollY;
    header.classList.toggle("hide", y > 160 && y > lastY && !header.querySelector(".nav.open"));
    lastY = y;
  }, { passive: true });

  // ---- footer: one reference variant per page (Outrider 222925/222943, Parley 222933, Sirocco 222952, Herald 223000, Vesper 223018) ----
  const FOOT = {
    home: ["outrider", "img/footer/footer-home.jpg"], writing: ["parley", "img/footer/footer-parley.jpg"], post: ["parley", "img/footer/footer-parley.jpg"],
    projects: ["outrider", "img/footer/footer-projects.jpg"], project: ["outrider", "img/footer/footer-projects.jpg"],
    campus: ["sirocco", "img/footer/footer-sirocco.jpg"], outing: ["sirocco", "img/footer/footer-sirocco.jpg"],
    cv: ["herald", "img/footer/footer-herald.jpg"], contact: ["vesper", "img/footer/footer-vesper.jpg"], "404": ["vesper", "img/footer/footer-vesper.jpg"],
  };
  const ICON = {
    mail: '<path d="M2 4h20v16H2z" fill="none" stroke="currentColor" stroke-width="2"/><path d="m2 5 10 8 10-8" fill="none" stroke="currentColor" stroke-width="2"/>',
    in: '<path d="M4 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM2.5 9h3v12h-3zM9 9h2.9v1.7h.1c.4-.8 1.4-1.9 3.2-1.9 3.4 0 4 2.2 4 5.2V21h-3v-6.2c0-1.5 0-3.3-2-3.3s-2.3 1.6-2.3 3.2V21H9z"/>',
    gh: '<path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/>',
  };
  if (!document.body.hasAttribute("data-no-footer")) {
    const [v, img] = FOOT[page] || FOOT.home;
    const f = document.createElement("footer");
    f.className = "site-footer v-" + v;
    const ic = (k, href, label) => `<a href="${href}" aria-label="${label}"><svg viewBox="0 0 24 24">${ICON[k]}</svg></a>`;
    f.innerHTML = `<div class="wrap">
      <div class="about"><a class="fbrand" href="index.html">${PEACOCK}<span>Satwik</span></a>
        <p class="lede">Essays, reading notes and lab days from a biology undergraduate at IISc Bengaluru.</p>
        <div class="social">${ic("mail", "mailto:satwik3105@gmail.com", "Email")}${ic("in", "https://www.linkedin.com/in/satwik-mahapatra-748424413/", "LinkedIn")}${ic("gh", "https://github.com/satwik3105-art", "GitHub")}</div></div>
      <div class="col"><h4>Writing</h4><a href="writing.html">All writing</a><a href="writing.html#notes">Reading notes</a><a href="writing.html#essays">Essays</a></div>
      <div class="col"><h4>Work</h4><a href="projects.html">Projects</a><a href="cv.html">CV</a></div>
      <div class="col"><h4>Life</h4><a href="campus.html">Campus</a><a href="contact.html">Contact</a></div>
      <div class="base"><span>Written and designed by Satwik Mahapatra</span><span>© ${new Date().getFullYear()} Satwik Mahapatra. All rights reserved.</span></div></div>
      <div class="photo" style="background-image:url('${img}')" role="img" aria-label="Footer photograph"></div>`;
    document.body.append(f);
  }

  // ---- reveals ----
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  function observe(scope) { (scope || document).querySelectorAll("[data-reveal]:not(.in)").forEach((el) => reduce ? el.classList.add("in") : io.observe(el)); }
  addEventListener("DOMContentLoaded", () => observe());

  // ---- smooth scroll (Lenis) if loaded; GSAP ScrollTrigger kept in sync ----
  let lenis = null;
  function startLenis() {
    if (reduce || !window.Lenis || lenis) return;
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    if (window.gsap && window.ScrollTrigger) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  addEventListener("load", startLenis);

  // ---- data ----
  const cache = {};
  async function data(name) {
    if (cache[name]) return cache[name];
    const r = await fetch(`data/${name}.json`);
    cache[name] = await r.json();
    return cache[name];
  }
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtDate = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const readMins = (html) => Math.max(1, Math.round(String(html).replace(/<[^>]+>/g, " ").split(/\s+/).length / 220));
  const param = (k) => new URLSearchParams(location.search).get(k);
  // long reading notes get the science-post layout, short ones the essay layout
  const kind = (p) => (String(p.body || "").length > 4000 ? "science" : "essay");

  window.Site = { data, esc, fmtDate, readMins, param, kind, observe, reduce, onTheme: (f) => listeners.push(f), get night() { return night; }, get lenis() { return lenis; } };
})();
