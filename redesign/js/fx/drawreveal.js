/* Drawing-process reveal + line boil + hand-drawn doodles.
   Replicates the manga process references (230339 → 230438: pencil sketch → inked lines → hatching/tone → colour)
   and the Wandance author's hand-drawn animation (lines that "boil": 2–3 redrawn frames swapped at ~10 fps).

   1) <section data-fx="draw" data-layers="a.jpg,b.jpg,c.jpg,d.jpg" data-labels="Sketch,Ink,Tone,Colour"
               data-ar="0.72" data-boil></section>
      A tall section with a pinned frame; scrolling through it inks each stage over the last with a moving pen.
      data-boil: once fully coloured, the drawing keeps a gentle hand-drawn boil.
   2) <img data-boil-img src="..."> — any line drawing boils (3 slightly shifted copies swapped at 10 fps).
   3) <span data-doodle="circle|underline|arrow|scribble" data-doodle-color="..."></span> wraps inline text;
      the hand-drawn mark draws on when seen, then wobbles (boil). */
(function () {
  const FX = window.FX;

  /* ---------- 1. drawing process ---------- */
  function draw(el) {
    if (el.__draw) return; el.__draw = 1;
    const srcs = el.dataset.layers.split(",").map((s) => s.trim());
    const labels = (el.dataset.labels || "").split(",").map((s) => s.trim()).filter(Boolean);
    el.style.setProperty("--stages", srcs.length);
    el.style.setProperty("--ar", el.dataset.ar || 0.72);
    el.innerHTML = `<div class="fx-draw-sticky"><div class="fx-draw-frame">${srcs.map((s, i) => `<div class="layer" style="z-index:${i + 1}"><div class="inner"><img src="${s}" alt="${i === srcs.length - 1 ? (el.dataset.alt || "") : ""}" ${i ? 'loading="lazy"' : ""} decoding="async"></div></div>`).join("")}<span class="pen" aria-hidden="true"></span></div>
      ${labels.length ? `<div class="fx-draw-steps" aria-hidden="true">${labels.map((l) => `<span>${l}</span>`).join("")}</div>` : ""}</div>`;
    const frame = el.querySelector(".fx-draw-frame"), layers = [...el.querySelectorAll(".layer")], pen = el.querySelector(".pen"), steps = [...el.querySelectorAll(".fx-draw-steps span")];
    if (FX.reduce) { layers.forEach((l) => (l.style.transform = "none")); steps.forEach((s) => s.classList.add("on")); return; }
    let boilT = 0;
    function render(p) {
      const n = layers.length, w = frame.clientWidth;
      // first layer is already drawn when the frame arrives; the rest ink in, one per stage
      let active = -1, activeW = 0;
      layers.forEach((L, i) => {
        if (i === 0) { L.style.transform = "translateX(0)"; L.firstChild.style.transform = "translateX(0)"; return; }
        const a = (i - 1) / (n - 1), b = i / (n - 1);
        const k = FX.ease.inOut(FX.clamp((p - a) / (b - a) * 1.15));
        L.style.transform = `translateX(${(k - 1) * 100}%)`;
        L.firstChild.style.transform = `translateX(${(1 - k) * 100}%)`;
        if (k > 0 && k < 1) { active = i; activeW = k; }
      });
      pen.style.opacity = active > 0 ? 1 : 0;
      pen.style.transform = `translateX(${activeW * w}px)`;
      const stage = Math.min(n - 1, Math.floor(p * (n - 1) + 0.15));
      steps.forEach((s, i) => s.classList.toggle("on", i === stage));
      const last = layers[n - 1].firstChild.firstChild;
      if (el.hasAttribute("data-boil") && p > 0.985 && !boilT) {
        let f = 0; const offs = [[0, 0, 0], [0.7, -0.5, 0.12], [-0.5, 0.6, -0.1]];
        boilT = setInterval(() => { const o = offs[f++ % 3]; last.style.transform = `translate(${o[0]}px, ${o[1]}px) rotate(${o[2]}deg)`; }, 100);
      } else if (p <= 0.985 && boilT) { clearInterval(boilT); boilT = 0; last.style.transform = ""; }
    }
    FX.through(el, render);
  }

  /* ---------- 2. boiling line drawings ---------- */
  function boilImg(img) {
    if (img.__boil || FX.reduce) return; img.__boil = 1;
    const w = document.createElement("span"); w.className = "fx-boil";
    img.replaceWith(w);
    const offs = [[0, 0, 0], [0.8, -0.6, 0.15], [-0.6, 0.7, -0.12]];
    offs.forEach((o, i) => { const c = i ? img.cloneNode() : img; c.classList.add("b"); if (i) c.alt = ""; c.style.transform = `translate(${o[0]}px, ${o[1]}px) rotate(${o[2]}deg)`; w.append(c); });
  }

  /* ---------- 3. hand-drawn doodles ---------- */
  function wobble(points, seed, amt) {
    const r = FX.rand(seed);
    return points.map(([x, y]) => [x + (r() - 0.5) * amt, y + (r() - 0.5) * amt]);
  }
  function smooth(pts) {
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length - 1; i++) { const xc = (pts[i][0] + pts[i + 1][0]) / 2, yc = (pts[i][1] + pts[i + 1][1]) / 2; d += ` Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${xc.toFixed(1)} ${yc.toFixed(1)}`; }
    const l = pts[pts.length - 1]; return d + ` L${l[0].toFixed(1)} ${l[1].toFixed(1)}`;
  }
  const SHAPES = {
    circle: (w, h) => { const pts = []; for (let i = 0; i <= 26; i++) { const a = -0.4 + (i / 24) * Math.PI * 2.12; pts.push([w / 2 + Math.cos(a) * (w / 2 + 10), h / 2 + Math.sin(a) * (h / 2 + 8)]); } return pts; },
    underline: (w, h) => { const pts = []; for (let i = 0; i <= 10; i++) pts.push([-4 + (w + 8) * (i / 10), h + 6 + Math.sin(i * 0.9) * 2]); return pts; },
    scribble: (w, h) => { const pts = []; for (let i = 0; i <= 18; i++) pts.push([-4 + (w + 8) * (i / 18), h + 4 + (i % 2 ? 5 : -1)]); return pts; },
    arrow: (w, h) => [[w + 70, -34], [w + 50, -26], [w + 28, -12], [w + 10, h * 0.25]],
  };
  function doodle(el) {
    if (el.__dd) return; el.__dd = 1;
    const kind = el.dataset.doodle || "circle";
    if (getComputedStyle(el).position === "static") el.style.position = "relative";
    if (getComputedStyle(el).display === "inline") el.style.display = "inline-block";
    const make = () => {
      const w = el.offsetWidth, h = el.offsetHeight;
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "fx-doodle"); svg.setAttribute("aria-hidden", "true");
      const pad = 90; svg.setAttribute("viewBox", `${-pad} ${-pad} ${w + pad * 2} ${h + pad * 2}`);
      svg.style.cssText = `left:${-pad}px;top:${-pad}px;width:${w + pad * 2}px;height:${h + pad * 2}px;${el.dataset.doodleColor ? "color:" + el.dataset.doodleColor : ""}`;
      const base = SHAPES[kind](w, h);
      for (let f = 0; f < 3; f++) {
        const g = document.createElementNS(svg.namespaceURI, "g"); g.setAttribute("class", "f");
        const p = document.createElementNS(svg.namespaceURI, "path"); p.setAttribute("d", smooth(wobble(base, 11 + f * 7, 5)));
        g.append(p);
        if (kind === "arrow") { const e = base[base.length - 1], hd = document.createElementNS(svg.namespaceURI, "path"); hd.setAttribute("d", smooth(wobble([[e[0] - 4, e[1] - 18], [e[0], e[1]], [e[0] + 16, e[1] - 8]], 30 + f, 3))); g.append(hd); }
        svg.append(g);
      }
      el.append(svg);
      svg.querySelectorAll("path").forEach((p) => p.style.setProperty("--len", Math.ceil(p.getTotalLength() + 2)));
      if (FX.reduce) svg.classList.add("in"); else FX.inView(el, () => requestAnimationFrame(() => svg.classList.add("in")), "0px 0px -18% 0px");
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(make);
  }

  document.querySelectorAll('[data-fx="draw"]').forEach(draw);
  document.querySelectorAll("[data-boil-img]").forEach(boilImg);
  document.querySelectorAll("[data-doodle]").forEach(doodle);
  Object.assign(window.FX, { draw, boilImg, doodle });
})();
