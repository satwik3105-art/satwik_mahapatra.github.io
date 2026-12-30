/* FX loader + shared helpers + micro-interactions.
   Usage on a page (after js/site.js):  <script src="js/fx/index.js" defer></script>
   It loads only the modules whose data-fx hooks are present:
     data-fx="fragments" | "wordmark" | "draw" | "stage" | "bash" | "paper" | "living" | "jcut" | "matchcut"
     data-fx-logo, data-doodle, .fx-boil  (see each module for its attributes)
   Page transition (painterly smear) is on for internal links unless <body data-fx-transition="off">. */
(function () {
  const FX = (window.FX = window.FX || {});
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const base = (document.currentScript && document.currentScript.src.replace(/index\.js.*$/, "")) || "js/fx/";
  FX.reduce = reduce;
  // arriving through the smear transition: keep the painted cover up until transition.js slides it away
  try { const t = +sessionStorage.getItem("fx-smear"); if (!reduce && t && Date.now() - t < 4000) document.documentElement.classList.add("fx-pre"); } catch (e) {}
  /* load the transition module at once (not at DOMContentLoaded) so the arrival reveal starts without a hold */
  queueMicrotask(() => { try { if (document.documentElement.classList.contains("fx-pre")) need(MODULES.transition); } catch (e) {} });
  FX.clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  FX.ease = {
    outCubic: (t) => 1 - Math.pow(1 - t, 3),
    outQuint: (t) => 1 - Math.pow(1 - t, 5),
    inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    outBack: (t) => { const c = 1.35; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  };
  FX.rand = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;   // deterministic

  /* scroll progress of an element: 0 when its top meets `start` (fraction of viewport from top),
     1 when its top meets `end`. Calls cb(p) on every frame the value changes. */
  const watchers = new Set();
  let ticking = false;
  function tick() {
    ticking = false;
    const vh = innerHeight;
    watchers.forEach((w) => {
      const r = w.el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      const ref = w.by === "bottom" ? r.bottom : w.by === "center" ? r.top + r.height / 2 : r.top;
      const p = FX.clamp((vh * w.start - ref) / (vh * (w.start - w.end) || 1));
      if (Math.abs(p - w.last) > 0.0005) { w.last = p; w.cb(p, r); }
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  FX.progress = (el, cb, o = {}) => { const w = { el, cb, start: o.start ?? 1, end: o.end ?? 0, by: o.by || "top", last: -1 }; watchers.add(w); onScroll(); return () => watchers.delete(w); };
  // progress through a tall section (0 at its top reaching viewport top, 1 at its bottom reaching viewport bottom)
  FX.through = (el, cb) => {
    let last = -1, queued = false;
    const fn = () => { queued = false; const r = el.getBoundingClientRect(); const span = r.height - innerHeight; const p = FX.clamp(-r.top / (span || 1)); if (Math.abs(p - last) > 0.0005) { last = p; cb(p); } };
    const q = () => { if (!queued) { queued = true; requestAnimationFrame(fn); } };
    addEventListener("scroll", q, { passive: true }); addEventListener("resize", q); fn();
  };
  FX.inView = (el, cb, margin = "0px 0px -12% 0px") => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); cb(e.target); } }), { rootMargin: margin });
    io.observe(el);
  };
  FX.load = (src) => new Promise((res, rej) => { const i = new Image(); i.decoding = "async"; i.onload = () => res(i); i.onerror = rej; i.src = src; });

  /* ---------- module loader ---------- */
  const MODULES = { fragments: "fragments.js", wordmark: "wordmark.js", draw: "drawreveal.js", doodle: "drawreveal.js", stage: "ribbon.js",
    bash: "collage.js", paper: "collage.js", living: "livinghero.js", logo: "logo.js", transition: "transition.js", jcut: "transition.js", matchcut: "transition.js" };
  const loaded = {};
  function need(file) {
    if (loaded[file]) return loaded[file];
    return (loaded[file] = new Promise((res) => { const s = document.createElement("script"); s.src = base + file; s.onload = res; s.onerror = res; document.head.append(s); }));
  }
  function boot() {
    const want = new Set();
    document.querySelectorAll("[data-fx]").forEach((el) => MODULES[el.dataset.fx] && want.add(MODULES[el.dataset.fx]));
    if (document.querySelector("[data-doodle]")) want.add(MODULES.doodle);
    if (document.querySelector("[data-fx-logo]")) want.add(MODULES.logo);
    if (document.body.dataset.fxTransition !== "off") want.add(MODULES.transition);
    want.forEach(need);
    micro();
  }

  /* ---------- micro-interactions ---------- */
  function micro() {
    // rolling link text: <a class="fx-roll-link">Text</a> becomes two stacked copies
    document.querySelectorAll("[data-roll]").forEach((a) => {
      if (a.querySelector(".fx-roll")) return;
      const t = a.textContent.trim();
      a.innerHTML = `<span class="fx-roll" aria-hidden="true"><span>${t}</span><span>${t}</span></span><span class="visually-hidden">${t}</span>`;
    });
    if (reduce || !matchMedia("(hover: hover)").matches) return;
    // magnetic buttons (≤ 6 px) and tilt cards with glare
    document.querySelectorAll(".fx-btn[data-magnet]").forEach((b) => {
      b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); const x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height; b.style.transform = `translate(${x * 8}px, ${y * 8}px)`; });
      b.addEventListener("pointerleave", () => { b.style.transition = "transform .6s cubic-bezier(.56,1.3,.52,1), background .35s, color .35s"; b.style.transform = ""; setTimeout(() => (b.style.transition = ""), 600); });
    });
    document.querySelectorAll(".fx-card").forEach((c) => {
      if (!c.querySelector(".glare")) c.insertAdjacentHTML("beforeend", '<span class="glare" aria-hidden="true"></span>');
      const max = +(c.dataset.tilt || 6);
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.transition = "transform .12s linear";
        c.style.transform = `perspective(900px) rotateX(${(0.5 - y) * max}deg) rotateY(${(x - 0.5) * max}deg) translateY(-4px)`;
        c.style.setProperty("--gx", x * 100 + "%"); c.style.setProperty("--gy", y * 100 + "%");
      });
      c.addEventListener("pointerleave", () => { c.style.transition = ""; c.style.transform = ""; });
    });
    // cursor label over [data-cursor="Read"]
    const targets = document.querySelectorAll("[data-cursor]");
    if (targets.length) {
      const cur = document.createElement("div"); cur.className = "fx-cursor"; cur.setAttribute("aria-hidden", "true"); document.body.append(cur);
      let x = 0, y = 0, cx = 0, cy = 0, on = false;
      addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
      (function loop() { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; cur.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(loop); })();
      targets.forEach((t) => {
        t.addEventListener("pointerenter", () => { cur.textContent = t.dataset.cursor; cur.classList.add("on"); on = true; });
        t.addEventListener("pointerleave", () => { cur.classList.remove("on"); on = false; });
      });
    }
  }
  FX.scan = boot; // pages that render from data call FX.scan() afterwards
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
