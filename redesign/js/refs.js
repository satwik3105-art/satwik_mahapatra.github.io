/* Behaviour for the reference replications in css/refs.css (pages/audit team, wave 2).
   Every effect respects prefers-reduced-motion and only runs while its section is on screen. */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vis = new WeakMap();
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    vis.set(e.target, e.isIntersecting);
    if (e.isIntersecting) e.target.classList.add("in");
  }), { rootMargin: "0px 0px -12% 0px" });
  document.querySelectorAll(".rf").forEach((el) => { io.observe(el); if (reduce) el.classList.add("in"); });
  const on = (el) => vis.get(el) && !document.hidden;

  // stagger index for letters / inline objects
  document.querySelectorAll(".r-earn .letters span, .r-loot .word span, .r-dedicated img").forEach((s, i) => s.style.setProperty("--i", i % 6));

  // catching my eye (193633): the eye blinks every few seconds
  document.querySelectorAll(".r-eye").forEach((el) => {
    if (reduce) return;
    setInterval(() => { if (!on(el)) return; el.classList.add("blink"); setTimeout(() => el.classList.remove("blink"), 150); }, 3400);
  });

  // tea logo (194947 → 195026): the flask pours, then the scene changes colour, like the four saved frames
  document.querySelectorAll(".mk-tea").forEach((el) => {
    const bgs = ["#eef0ef", "#aab3f0", "#36d684", "#f1902c"]; let k = 0;
    if (reduce) { el.classList.add("go"); return; }
    setInterval(() => {
      if (!on(el.closest(".rf"))) return;
      if (!el.classList.contains("go")) el.classList.add("go");
      else { el.classList.remove("go"); k = (k + 1) % bgs.length; el.style.setProperty("--tbg", bgs[k]); }
    }, 1900);
  });

  // RODEO tee (190332): Muybridge's horse gallops (12 plates, 12 fps)
  document.querySelectorAll("[data-muy]").forEach((img) => {
    const frames = Array.from({ length: 12 }, (_, i) => `img/refs/muy_${String(i + 1).padStart(2, "0")}.webp`);
    frames.forEach((f) => { const i = new Image(); i.src = f; });
    if (reduce) return; let i = 0;
    setInterval(() => { if (!on(img.closest(".rf"))) return; i = (i + 1) % 12; img.src = frames[i]; }, 83);
  });

  // Asker x KODA slider (195913)
  document.querySelectorAll(".r-asker").forEach((el) => {
    const slides = [...el.querySelectorAll(".slide")], big = el.querySelector(".big"), num = el.querySelector(".num b"); let i = 0;
    const show = (n) => { i = (n + slides.length) % slides.length; slides.forEach((s, j) => s.classList.toggle("on", j === i)); big.textContent = slides[i].dataset.word; num.textContent = String(i + 1).padStart(2, "0"); };
    el.querySelector(".prev").addEventListener("click", () => show(i - 1));
    el.querySelector(".next").addEventListener("click", () => show(i + 1));
    show(0);
    if (!reduce) setInterval(() => on(el) && show(i + 1), 5200);
  });

  // like counters (195810, 195939)
  document.querySelectorAll("[data-like]").forEach((b) => {
    let n = +b.dataset.like; const out = b.querySelector("span");
    b.addEventListener("click", () => { const liked = b.classList.toggle("liked"); n += liked ? 1 : -1; out.textContent = n; b.animate([{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], { duration: 300, easing: "cubic-bezier(.34,1.56,.64,1)" }); });
  });

  // Ideas (185916): the pixel quarter-circle in the corner
  document.querySelectorAll(".r-ideas .pix").forEach((p) => {
    let h = ""; for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { const d = Math.hypot(12 - x, 12 - y); h += `<i class="${d > 11.5 || (d < 7 && d > 4.5) || (x + y) % 5 === 0 ? "o" : ""}"></i>`; }
    p.innerHTML = h;
  });

  // pages that render from data, then call the FX modules for anything added here
  if (window.FX && FX.scan) FX.scan();
})();
