/* Collage effects.
   1) Photobash (yE2x2cW1Ljk "30 minutes to create with zero expectations"): dark ethereal collage of screen-blended
      photo layers, thin orbit arcs and a breathing haze; layers drift at different speeds on scroll and pointer.
      <section data-fx="bash" data-layers="img/fx/bash-nebula.jpg:.25, img/fx/bash-frost.jpg:.55, img/fx/bash-roots.jpg:.9:mult">
        <div class="copy">…</div></section>          (src:speed[:mult])
   2) Cut-paper stop motion (Adobe "My Creative Toolkit" intro qgha83z1yEw): real cut-out pieces with a paper edge
      pop in at 12 fps with a hard shadow, then keep a two-frame boil; condensed black caption tags.
      <section data-fx="paper"><img class="piece" src="img/fx/paper-frog.webp" style="left:8%;top:12%;width:22%;--r:-6deg;--d:0ms">
        <span class="tag" style="left:30%;top:60%">Field notes</span></section> */
(function () {
  const FX = window.FX;
  function bash(el) {
    if (el.__bash) return; el.__bash = 1;
    el.classList.add("fx-bash");
    const layers = (el.dataset.layers || "").split(",").map((s) => s.trim()).filter(Boolean).map((s) => { const [src, sp, m] = s.split(":"); return { src, sp: +(sp || 0.5), m: m === "mult" }; });
    const frag = document.createDocumentFragment();
    const els = layers.map((L) => { const d = document.createElement("div"); d.className = "bl" + (L.m ? " mult" : ""); d.style.backgroundImage = `url("${L.src}")`; d.setAttribute("aria-hidden", "true"); frag.append(d); return d; });
    const arcs = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    arcs.setAttribute("class", "arcs"); arcs.setAttribute("viewBox", "0 0 1000 1000"); arcs.setAttribute("preserveAspectRatio", "xMidYMid slice"); arcs.setAttribute("aria-hidden", "true");
    arcs.innerHTML = `<g fill="none" stroke="rgb(225 240 255 / .55)" stroke-width="1"><circle cx="560" cy="430" r="330" stroke-dasharray="620 1500"/><circle cx="560" cy="430" r="250" stroke-dasharray="300 1300" stroke-width=".7"/></g>
      <g class="rev" fill="none" stroke="rgb(225 240 255 / .4)" stroke-width=".8"><circle cx="560" cy="430" r="410" stroke-dasharray="180 900 60 600"/><path d="M80 900 Q 520 520 980 160" stroke-dasharray="4 10"/></g>`;
    frag.append(arcs);
    const hz = document.createElement("div"); hz.className = "haze"; hz.setAttribute("aria-hidden", "true"); frag.append(hz);
    el.prepend(frag);
    if (FX.reduce) return;
    let sp = 0, px = 0, py = 0, tx = 0, ty = 0;
    const apply = () => els.forEach((d, i) => { const s = layers[i].sp; d.style.transform = `translate3d(${tx * 18 * s}px, ${(sp - 0.5) * -140 * s + ty * 12 * s}px, 0) scale(${1.02 + s * 0.04})`; });
    FX.progress(el, (p) => { sp = p; apply(); }, { start: 1, end: -0.3 });
    if (matchMedia("(hover: hover)").matches) {
      el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - 0.5; py = (e.clientY - r.top) / r.height - 0.5; }, { passive: true });
      (function loop() { tx += (px * 2 - tx) * 0.05; ty += (py * 2 - ty) * 0.05; apply(); requestAnimationFrame(loop); })();
    }
  }
  function paper(el) {
    if (el.__paper) return; el.__paper = 1;
    el.classList.add("fx-paper");
    el.querySelectorAll(".piece").forEach((p, i) => {
      const r = FX.rand(i + 3);
      if (!p.style.getPropertyValue("--d")) p.style.setProperty("--d", i * 140 + "ms");
      p.style.setProperty("--fx", `${(r() - 0.5) * 120}px`); p.style.setProperty("--fy", `${40 + r() * 50}px`); p.style.setProperty("--fr", `${(r() - 0.5) * 34}deg`);
    });
    if (FX.reduce) el.classList.add("in"); else FX.inView(el, (x) => x.classList.add("in"), "0px 0px -20% 0px");
  }
  document.querySelectorAll('[data-fx="bash"]').forEach(bash);
  document.querySelectorAll('[data-fx="paper"]').forEach(paper);
  Object.assign(window.FX, { bash, paper });
})();
