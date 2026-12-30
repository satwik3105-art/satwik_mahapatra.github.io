/* Fragment assemble — replicates the "Fragment Tower / Red Barn / Stone Bridge / Water Tower" series
   (230625, 230647, 230658): a cut-out object is made of rectangular shards that float apart on a clean sky
   and fly together as you scroll.

   <div data-fx="fragments" data-src="img/fx/frag-tree.webp" data-cols="16" data-mode="scroll|load"
        data-spread="1" style="width:min(560px,80vw)"></div>
   data-cols   shards across (rows follow the image ratio)        default 16
   data-mode   scroll: progress follows scroll (scrubbed, reversible); load: plays once when in view
   data-spread how far shards fly (1 = reference look)            default 1
   data-start / data-end  viewport fractions for scroll mode      default .95 / .35 */
(function () {
  const FX = window.FX;
  async function init(el) {
    if (el.__frag) return; el.__frag = 1;
    const src = el.dataset.src, cols = +(el.dataset.cols || 16), spread = +(el.dataset.spread || 1);
    const img = await FX.load(src);
    const ar = img.naturalHeight / img.naturalWidth;
    const rows = Math.max(4, Math.round(cols * ar * 1.1));
    // alpha map: keep only shards that contain the object
    const c = document.createElement("canvas"); c.width = cols * 8; c.height = rows * 8;
    const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, c.width, c.height);
    const data = g.getImageData(0, 0, c.width, c.height).data;
    const cover = (cx, cy) => { let n = 0; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (data[((cy * 8 + y) * c.width + cx * 8 + x) * 4 + 3] > 40) n++; return n / 64; };

    const box = document.createElement("div"); box.className = "fx-frag";
    box.style.aspectRatio = `${img.naturalWidth} / ${img.naturalHeight}`;
    el.append(box);
    const whole = document.createElement("div"); whole.className = "whole"; whole.style.backgroundImage = `url("${src}")`; box.append(whole);
    const rnd = FX.rand(7 + cols);
    const tiles = [];
    const frag = document.createDocumentFragment();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const cv = cover(x, y); if (cv < 0.06) continue;
      const t = document.createElement("div"); t.className = "tile";
      const w = 100 / cols, h = 100 / rows;
      // slight overlap hides hairline seams once assembled
      t.style.cssText = `left:${x * w}%;top:${y * h}%;width:calc(${w}% + 1px);height:calc(${h}% + 1px);background-image:url("${src}");background-size:${cols * 100}% ${rows * 100}%;background-position:${(x / (cols - 1)) * 100}% ${(y / (rows - 1)) * 100}%`;
      // the reference keeps the object's silhouette but lifts shards outward and upward, larger near the edges
      const nx = (x + 0.5) / cols - 0.5, ny = (y + 0.5) / rows - 0.5;
      const edge = Math.min(1, Math.hypot(nx, ny) * 2.2);
      const m = (0.35 + edge * 0.9 + rnd() * 0.5) * spread;
      t._v = { dx: (nx * 520 + (rnd() - 0.5) * 160) * m, dy: (ny * 380 - 90 - rnd() * 120) * m, r: (rnd() - 0.5) * 16 * m, s: 0.86 + rnd() * 0.22, d: rnd() * 0.32 + edge * 0.18 };
      tiles.push(t); frag.append(t);
    }
    box.append(frag);

    let settledTimer = 0;
    function render(p) {
      for (const t of tiles) {
        const v = t._v; const l = FX.clamp((p - v.d) / (1 - 0.5));
        const e = FX.ease.outQuint(l), k = 1 - e;
        t.style.transform = `translate3d(${v.dx * k}px, ${v.dy * k}px, 0) rotate(${v.r * k}deg) scale(${1 - (1 - v.s) * k})`;
        t.style.opacity = FX.clamp(l * 2.4 + 0.15);
      }
      const done = p >= 0.999;
      box.classList.toggle("done", done);
      clearTimeout(settledTimer);
      if (done) settledTimer = setTimeout(() => box.classList.add("settled"), 480); else box.classList.remove("settled");
    }
    if (FX.reduce) { render(1); return; }
    if (el.dataset.mode === "load") {
      render(0);
      FX.inView(el, () => { const t0 = performance.now(), dur = 2000; (function f(now) { const p = FX.clamp((now - t0) / dur); render(p); if (p < 1) requestAnimationFrame(f); })(t0); }, "0px 0px -20% 0px");
    } else {
      FX.progress(el, render, { start: +(el.dataset.start || 0.95), end: +(el.dataset.end || 0.35) });
    }
  }
  document.querySelectorAll('[data-fx="fragments"]').forEach(init);
  window.FX.fragments = init;
})();
