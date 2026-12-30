/* Animated peacock logo (after the Procreate Spotify logo animation zkSnhJhEt0Q: the mark is built shape by shape,
   each piece popping in with squash and stretch, then settling on springs).
   Mark: three tail feathers with eyespots, a DNA-helix neck, an emerald teardrop body, crest of three dots.

   <span data-fx-logo="intro"></span>   builds the logo and plays once when seen
   <span data-fx-logo="hover"></span>   plays on pointer enter (and once on load)
   Size: font-size (the SVG is 1.4em tall). JS: FX.logo(el, {play:true}) returns { play() }. */
(function () {
  if (!window.FX || window.FX.logo) return; // may be included statically and by the loader
  const FX = window.FX;
  const C = { em: "oklch(52% 0.12 165)", emD: "oklch(40% 0.1 165)", navy: "oklch(42% 0.13 255)", teal: "oklch(62% 0.11 195)", gold: "oklch(80% 0.14 85)", ink: "currentColor" };
  function feather(rot, id) {
    return `<g class="p fe" data-k="f${id}" style="transform-origin:60px 118px;transform:rotate(${rot}deg)">
      <path d="M60 118 L60 66" stroke="${C.ink}" stroke-width="2" stroke-linecap="round"/>
      <path d="M60 10 C38 20 38 56 60 72 C82 56 82 20 60 10z" fill="${C.em}" opacity=".92"/><path d="M60 72 L60 10" stroke="${C.emD}" stroke-width=".8" opacity=".6"/>
      <g class="eye" data-k="e${id}"><circle cx="60" cy="38" r="15" fill="oklch(70% 0.12 70)"/><circle cx="60" cy="38.5" r="12" fill="${C.navy}"/><circle cx="60" cy="39.5" r="7.5" fill="${C.teal}"/><circle cx="60" cy="40.5" r="3.6" fill="${C.gold}"/></g></g>`;
  }
  function helix() {
    let a = "", b = "";
    for (let i = 0; i <= 20; i++) { const y = 108 - i * 2.2, x = Math.sin(i * 0.62) * 5; a += `${i ? "L" : "M"}${(60 + x).toFixed(2)} ${y.toFixed(2)} `; b += `${i ? "L" : "M"}${(60 - x).toFixed(2)} ${y.toFixed(2)} `; }
    let rungs = ""; for (let i = 1; i < 20; i += 2) { const y = 108 - i * 2.2, x = Math.sin(i * 0.62) * 5; rungs += `M${(60 - x).toFixed(2)} ${y.toFixed(2)} L${(60 + x).toFixed(2)} ${y.toFixed(2)} `; }
    return `<g class="p neck" data-k="neck" fill="none" stroke="${C.ink}" stroke-linecap="round"><path class="hx" d="${a}" stroke-width="2"/><path class="hx" d="${b}" stroke-width="2"/><path d="${rungs}" stroke-width="1" opacity=".55"/></g>`;
  }
  const SVG = `<svg class="fx-logo" viewBox="0 -6 120 150" role="img" aria-label="Peacock logo"><g fill="none">
    ${feather(-30, 0)}${feather(30, 2)}${feather(0, 1)}
    <path class="p body" data-k="body" d="M60 140 C44 136 42 116 60 100 C78 116 76 136 60 140z" fill="${C.em}" stroke="${C.emD}" stroke-width="1.2"/>
    ${helix()}
    <g class="p head" data-k="head"><circle cx="60" cy="62" r="6.4" fill="${C.ink}"/><path d="M66 62 L73 64 L66 66z" fill="${C.gold}"/><circle cx="61.5" cy="61" r="1.3" fill="#fff"/>
      <g class="crest"><path d="M60 56 L56 47 M60 56 L60 45 M60 56 L64 47" stroke="${C.ink}" stroke-width="1.2"/><circle cx="56" cy="46" r="1.8" fill="${C.teal}"/><circle cx="60" cy="44" r="1.8" fill="${C.teal}"/><circle cx="64" cy="46" r="1.8" fill="${C.teal}"/></g></g>
  </g></svg>`;

  // squash-and-stretch pops, frame-by-frame feeling (steps between keys), then springs
  function play(svg) {
    const q = (k) => svg.querySelector(`[data-k="${k}"]`);
    const spring = "cubic-bezier(.34,1.56,.64,1)";
    const all = [];
    const pop = (n, delay, from = "scale(0.2, 0.2)") => n && all.push(n.animate([
      { transform: n.dataset.base + " " + from, opacity: 0 },
      { transform: n.dataset.base + " scale(1.18, 0.82)", opacity: 1, offset: 0.55 },
      { transform: n.dataset.base + " scale(0.92, 1.1)", offset: 0.78 },
      { transform: n.dataset.base + " scale(1, 1)", opacity: 1 }], { duration: 620, delay, easing: "ease-out", fill: "both" }));
    svg.querySelectorAll(".p").forEach((n) => (n.dataset.base = n.style.transform || ""));
    pop(q("body"), 0, "scale(0.3, 0.1)");
    const hx = svg.querySelectorAll(".hx");
    hx.forEach((h) => { const L = h.getTotalLength(); h.style.strokeDasharray = L; all.push(h.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 520, delay: 300, easing: "steps(8, end)", fill: "both" })); });
    pop(q("head"), 700);
    // feathers fan open from the centre: the frame-by-frame snap comes from steps()
    ["f1", "f0", "f2"].forEach((k, i) => {
      const n = q(k); const rot = n.dataset.base;
      all.push(n.animate([{ transform: "rotate(0deg) scale(.1, .1)", opacity: 0 }, { transform: rot.replace(/-?\d+deg/, (m) => parseFloat(m) * 1.2 + "deg") + " scale(1.05, 1.12)", opacity: 1, offset: 0.7 }, { transform: rot + " scale(1,1)", opacity: 1 }],
        { duration: 760, delay: 860 + i * 110, easing: spring, fill: "both" }));
    });
    ["e1", "e0", "e2"].forEach((k, i) => { const n = q(k); all.push(n.animate([{ transform: "scale(0)" }, { transform: "scale(1.35)", offset: 0.6 }, { transform: "scale(1)" }], { duration: 520, delay: 1300 + i * 90, easing: "ease-out", fill: "both" })); });
    const crest = svg.querySelector(".crest");
    all.push(crest.animate([{ transform: "translateY(4px) scaleY(.2)", opacity: 0 }, { transform: "translateY(-1px) scaleY(1.2)", opacity: 1, offset: 0.6 }, { transform: "none", opacity: 1 }], { duration: 480, delay: 1500, easing: "ease-out", fill: "both" }));
    // settle: a little head bob and a shimmer of the eyespots
    all.push(q("head").animate([{ transform: "none" }, { transform: "translateY(-2px) rotate(-6deg)" }, { transform: "none" }], { duration: 600, delay: 1900, easing: spring, composite: "add" }));
    return Promise.all(all.map((a) => a.finished.catch(() => {})));
  }
  function logo(el, o = {}) {
    if (el.__logo) return el.__logo;
    el.innerHTML = SVG;
    const svg = el.firstElementChild;
    svg.style.height = el.dataset.size || "1.4em"; svg.style.width = "auto"; svg.style.color = "var(--ink)";
    svg.querySelectorAll(".p, .eye, .crest").forEach((n) => { n.style.transformBox = "fill-box"; });
    svg.querySelectorAll(".fe").forEach((n) => { n.style.transformBox = "view-box"; });
    svg.querySelectorAll(".eye").forEach((n) => (n.style.transformOrigin = "50% 50%"));
    svg.querySelector(".crest").style.transformOrigin = "50% 100%";
    let busy = false;
    const api = { play: () => { if (FX.reduce || busy) return; busy = true; play(svg).then(() => (busy = false)); } };
    el.__logo = api;
    if (FX.reduce) return api;
    const mode = el.dataset.fxLogo || "intro";
    if (o.play !== false) FX.inView(el, () => api.play(), "0px");
    if (mode === "hover") (el.closest("a") || el).addEventListener("pointerenter", api.play);
    return api;
  }
  document.querySelectorAll("[data-fx-logo]").forEach((el) => logo(el));
  window.FX.logo = logo;
})();
