/* Living hero object ("Designing a Living Hero Section — UI/UX × 3D × Motion in Figma and Blender", q1QQN08ZK6I):
   a Blender turntable sequence drawn to a canvas that breathes, slowly turns, follows the cursor and turns with scroll.
   Adjacent frames are cross-faded, so a 36-frame turntable moves smoothly at 60 fps.

   <div data-fx="living" data-frames="img/fx/cell/c_{i}.webp" data-count="36" data-pad="2"
        data-alt="A cell: glass membrane, nucleus, mitochondria" style="width:min(520px,80vw)"></div>
   data-speed  turns per minute while idle (default 4)   data-scroll  extra turns across the section (default .5) */
(function () {
  const FX = window.FX;
  function init(el) {
    if (el.__living) return; el.__living = 1;
    const n = +(el.dataset.count || 36), pad = +(el.dataset.pad || 2);
    const url = (i) => el.dataset.frames.replace("{i}", String(i).padStart(pad, "0"));
    el.classList.add("fx-living");
    el.innerHTML = `<span class="shadow" aria-hidden="true"></span><canvas role="img" aria-label="${el.dataset.alt || ""}"></canvas>`;
    const cv = el.querySelector("canvas"), sh = el.querySelector(".shadow"), g = cv.getContext("2d");
    const frames = new Array(n);
    let pos = 0;
    let ready = 0;
    const first = FX.load(url(0)).then((im) => { frames[0] = im; ready++; size(); draw(0); });
    for (let i = 1; i < n; i++) FX.load(url(i)).then((im) => { frames[i] = im; ready++; }).catch(() => {});
    function size() { const d = Math.min(devicePixelRatio || 1, 2); const w = cv.clientWidth || 400; cv.width = Math.round(w * d); cv.height = Math.round(w * d); }
    addEventListener("resize", () => { size(); draw(pos); });
    function draw(f) {
      const i = ((Math.floor(f) % n) + n) % n, j = (i + 1) % n, k = f - Math.floor(f);
      g.clearRect(0, 0, cv.width, cv.height);
      const a = frames[i] || frames[0], b = frames[j];
      if (a) { g.globalAlpha = 1; g.drawImage(a, 0, 0, cv.width, cv.height); }
      if (b && k > 0.02) { g.globalAlpha = k; g.drawImage(b, 0, 0, cv.width, cv.height); g.globalAlpha = 1; }
    }
    if (FX.reduce) return;
    const speed = +(el.dataset.speed || 4) / 60, scrollTurns = +(el.dataset.scroll || 0.5);
    let last = performance.now(), mx = 0, my = 0, tx = 0, ty = 0, sp = 0, visible = true;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(el);
    if (matchMedia("(hover: hover)").matches) addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
    FX.progress(el, (p) => (sp = p), { start: 1, end: -0.5 });
    (function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (visible && ready) {
        tx += (mx - tx) * 0.06; ty += (my - ty) * 0.06;
        pos += dt * speed * n;
        const f = pos + tx * n * 0.18 + sp * scrollTurns * n;
        draw(f);
        const breathe = Math.sin(now / 1000 * 1.6) * 0.012;
        const lift = Math.sin(now / 1000 * 0.9) * 6 + sp * -30;
        cv.style.transform = `translate3d(${tx * 18}px, ${lift + ty * 12}px, 0) perspective(900px) rotateX(${ty * -7}deg) rotateY(${tx * 9}deg) scale(${1 + breathe})`;
        sh.style.transform = `translateX(${tx * 10}px) scale(${1 - lift / 120}, 1)`; sh.style.opacity = String(0.9 + lift / 80);
      }
      requestAnimationFrame(loop);
    })(last);
  }
  document.querySelectorAll('[data-fx="living"]').forEach(init);
  window.FX.living = init;
})();
