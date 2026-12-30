/* Editor's cuts for the web ("The Art Of Editing" qETWhpCPauw, glitch painting 235217, photobash yE2x2cW1Ljk).
   1) Painterly smear page transition on every internal link: diagonal strips of a painted, dragged texture
      wipe across from the centre outward (cut on action), the next page opens under the same strips sliding away.
      Off for a page: <body data-fx-transition="off">; off for a link: data-no-fx.
   2) Match cut: <a data-match="x"> containing an <img> → on the next page the element
      <img data-fx="matchcut" data-match="x"> grows out of the clicked image's exact position (FLIP).
   3) J-cut entrances: <section data-fx="jcut"> with children .lead (image starts first) and .follow (text follows 350 ms later).
   4) Speed ramp: [data-ramp] elements stretch slightly with scroll velocity and settle when scrolling stops. */
(function () {
  const FX = window.FX;
  const BASE = (document.currentScript && document.currentScript.src.replace(/js\/fx\/transition\.js.*$/, "")) || "";
  const TEX = `url("${BASE}img/fx/smear.jpg")`;
  const N = 9;

  function overlay(mode) {
    const o = document.createElement("div"); o.className = "fx-smear " + mode; o.style.setProperty("--tex", TEX); o.setAttribute("aria-hidden", "true");
    const rot = document.createElement("div"); rot.className = "rot"; o.append(rot);
    const mid = (N - 1) / 2;
    for (let i = 0; i < N; i++) {
      for (const ghost of [false, true]) {
        const s = document.createElement("div"); s.className = "strip" + (ghost ? " ghost" : "");
        const h = 100 / N;
        s.style.top = `${i * h - (ghost ? 0.6 : 0)}%`; s.style.height = `${h + (ghost ? 0.4 : 0.15)}%`;
        s.style.backgroundPosition = `${(i * 37) % 100}% ${(i * 53) % 100}%`;
        const d = Math.abs(i - mid) * 34 + (ghost ? 46 : 0);
        s.style.setProperty("--delay", d + "ms");
        s.style.setProperty("--dur", mode === "cover" ? "560ms" : "700ms");
        rot.append(s);
      }
    }
    document.body.append(o);
    return { el: o, total: (mode === "cover" ? 560 : 700) + mid * 34 + 46 };
  }

  /* ----- reveal on arrival (index.js may have put up a cover already) ----- */
  function arrive() {
    let flag = null;
    try { flag = sessionStorage.getItem("fx-smear"); sessionStorage.removeItem("fx-smear"); } catch (e) {}
    if (flag && Date.now() - +flag < 4000 && !FX.reduce) {
      const r = overlay("reveal");
      document.documentElement.classList.remove("fx-pre");
      setTimeout(() => r.el.remove(), r.total + 60);
    } else document.documentElement.classList.remove("fx-pre");
    matchArrive();
  }

  /* ----- leaving ----- */
  function internal(a) {
    if (!a || a.hasAttribute("data-no-fx") || a.target === "_blank" || a.hasAttribute("download")) return false;
    const href = a.getAttribute("href") || "";
    if (!href || href.startsWith("#") || /^(mailto|tel|javascript):/i.test(href)) return false;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin) return false;
    if (u.pathname === location.pathname && u.search === location.search && u.hash) return false;
    return u;
  }
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a"); const u = internal(a);
    if (!u || document.body.dataset.fxTransition === "off" || FX.reduce) return;
    e.preventDefault();
    if (a.dataset.match) { matchLeave(a, u); return; }
    const c = overlay("cover");
    try { sessionStorage.setItem("fx-smear", String(Date.now() + c.total)); } catch (err) {}
    setTimeout(() => (location.href = u.href), c.total);
  });
  // back/forward cache: never come back to a covered page
  addEventListener("pageshow", (e) => { if (e.persisted) document.querySelectorAll(".fx-smear").forEach((o) => o.remove()); });

  /* ----- match cut ----- */
  function matchLeave(a, u) {
    const img = a.querySelector("img"); const r = (img || a).getBoundingClientRect();
    try { sessionStorage.setItem("fx-match", JSON.stringify({ id: a.dataset.match, src: img ? img.currentSrc || img.src : "", x: r.left, y: r.top, w: r.width, h: r.height })); } catch (err) {}
    // a hard cut, the way an editor cuts on a matching shape: everything but the image dips out fast
    document.body.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: "ease-in", fill: "forwards" });
    setTimeout(() => (location.href = u.href), 200);
  }
  function matchArrive() {
    let m = null; try { m = JSON.parse(sessionStorage.getItem("fx-match")); sessionStorage.removeItem("fx-match"); } catch (e) {}
    if (!m || FX.reduce) return;
    const sel = `[data-fx="matchcut"][data-match="${CSS.escape(m.id)}"]`;
    const found = document.querySelector(sel);
    if (!found) { // detail pages render from data after load: wait (max 2.5 s) for the target to appear
      const mo = new MutationObserver(() => { const el = document.querySelector(sel); if (el) { mo.disconnect(); run(el); } });
      mo.observe(document.body, { childList: true, subtree: true }); setTimeout(() => mo.disconnect(), 2500); return;
    }
    run(found);
    function run(t) {
    const go = () => {
      const r = t.getBoundingClientRect(); if (!r.width) return;
      const ghost = document.createElement("img"); ghost.className = "fx-match"; ghost.src = m.src || t.currentSrc || t.src; ghost.alt = "";
      Object.assign(ghost.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", objectFit: getComputedStyle(t).objectFit || "cover" });
      document.body.append(ghost); t.style.opacity = 0;
      const sx = m.w / r.width, sy = m.h / r.height;
      const a = ghost.animate([{ transform: `translate(${m.x - r.left}px, ${m.y - r.top}px) scale(${sx}, ${sy})` }, { transform: "none" }], { duration: 900, easing: "cubic-bezier(.22,1,.36,1)" });
      a.onfinish = () => { t.style.opacity = ""; ghost.remove(); };
    };
    if (t.complete) requestAnimationFrame(go); else t.addEventListener("load", go, { once: true });
    }
  }

  /* ----- J-cut entrances ----- */
  document.querySelectorAll('[data-fx="jcut"]').forEach((el) => (FX.reduce ? el.classList.add("in") : FX.inView(el, (x) => x.classList.add("in"), "0px 0px -15% 0px")));

  /* ----- speed ramp ----- */
  const ramps = document.querySelectorAll("[data-ramp]");
  if (ramps.length && !FX.reduce) {
    let lastY = scrollY, v = 0, cur = 0;
    (function loop() {
      const y = scrollY; v = y - lastY; lastY = y;
      cur += (FX.clamp(v / 60, -1, 1) - cur) * 0.12;
      if (Math.abs(cur) > 0.001) ramps.forEach((el) => (el.style.transform = `skewY(${cur * -2.2}deg) scaleY(${1 + Math.abs(cur) * 0.035})`));
      else ramps.forEach((el) => (el.style.transform = ""));
      requestAnimationFrame(loop);
    })();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrive); else arrive();
})();
