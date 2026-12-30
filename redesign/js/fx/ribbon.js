/* Text behind subject, with a ribbon passing in front of and behind it.
   Replicates RIBBON FINALS (231049), SPRING SEASON (231833), MOVE FREELY (232130), WRIGHT MODE (224351),
   Mended in Gold (231932) and Squeeze the sun (232140): a giant condensed italic serif split around a cut-out
   subject; a Blender-rendered satin (or chrome) ribbon flows in, front half over the subject, back half under the words.

   <section data-fx="stage" data-bg="img/fx/stage-green.jpg" data-subject="img/fx/subject-statue.webp"
            data-back="img/fx/ribbon-gold-back.png" data-front="img/fx/ribbon-gold-front.png"
            data-words="Senescence|Season" data-alt="Laocoön and His Sons, marble">
     <p class="cap tl">…</p> <p class="cap br">…</p> <a class="go" href="…"><i>→</i>Read the essay</a>
   </section>
   Motion: ribbon wipes in along its length (two opposing transforms), words slide in from the sides, subject rises from .97;
   on scroll the layers separate at different speeds; on pointer they drift (≤ 10 px), front more than back. */
(function () {
  const FX = window.FX;
  function init(el) {
    if (el.__stage) return; el.__stage = 1;
    const d = el.dataset, [w1, w2] = (d.words || "Ribbon|Finals").split("|");
    el.classList.add("fx-stage");
    if (d.bg) el.style.backgroundImage = `url("${d.bg}")`;
    el.insertAdjacentHTML("afterbegin", `
      ${d.back ? `<div class="ribw back" aria-hidden="true"><div class="inner"><img class="rib back" src="${d.back}" alt="" decoding="async"></div></div>` : ""}
      <h2 class="title"><span class="w w1">${w1}</span><span class="w w2">${w2 || ""}</span></h2>
      ${d.subject ? `<img class="subject" src="${d.subject}" alt="${d.alt || ""}" decoding="async">` : ""}
      ${d.front ? `<div class="ribw front" aria-hidden="true"><div class="inner"><img class="rib front" src="${d.front}" alt="" decoding="async"></div></div>` : ""}`);
    const $ = (s) => el.querySelector(s);
    const W1 = $(".w1"), W2 = $(".w2"), SUB = $(".subject"), RB = $(".ribw.back"), RF = $(".ribw.front");
    const caps = el.querySelectorAll(".cap, .go");
    if (FX.reduce) return;

    // entrance (runs once when the stage is in view)
    const set = (n, t, o) => { if (!n) return; n.style.transform = t; if (o != null) n.style.opacity = o; };
    set(W1, "translateX(-9vw)", 0); set(W2, "translateX(9vw)", 0); set(SUB, "translateY(24px) scale(.97)", 0);
    [RB, RF].forEach((r) => { if (r) { r.style.transform = "translateX(-100%)"; r.firstElementChild.style.transform = "translateX(100%)"; } });
    caps.forEach((c) => (c.style.opacity = 0));
    let entered = false;
    FX.inView(el, () => {
      const E = "cubic-bezier(.22,1,.36,1)", flow = "cubic-bezier(.65,0,.35,1)";
      const an = (n, k, o) => n && n.animate(k, Object.assign({ fill: "forwards" }, o));
      an(RB, [{ transform: "translateX(-100%)" }, { transform: "translateX(0)" }], { duration: 1700, easing: flow, delay: 100 });
      an(RB && RB.firstElementChild, [{ transform: "translateX(100%)" }, { transform: "translateX(0)" }], { duration: 1700, easing: flow, delay: 100 });
      an(W1, [{ transform: "translateX(-9vw)", opacity: 0 }, { transform: "translateX(0)", opacity: 1 }], { duration: 1300, easing: E, delay: 250 });
      an(W2, [{ transform: "translateX(9vw)", opacity: 0 }, { transform: "translateX(0)", opacity: 1 }], { duration: 1300, easing: E, delay: 380 });
      an(SUB, [{ transform: "translateY(24px) scale(.97)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 1400, easing: E, delay: 420 });
      an(RF, [{ transform: "translateX(-100%)" }, { transform: "translateX(0)" }], { duration: 1700, easing: flow, delay: 620 });
      an(RF && RF.firstElementChild, [{ transform: "translateX(100%)" }, { transform: "translateX(0)" }], { duration: 1700, easing: flow, delay: 620 });
      caps.forEach((c, i) => c.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 800, easing: E, delay: 1300 + i * 90, fill: "forwards" }));
      setTimeout(() => {   // hand over to the live layer once the entrance has settled
        [W1, W2, SUB, RB, RF, RB && RB.firstElementChild, RF && RF.firstElementChild].forEach((n) => { if (n) { n.getAnimations().forEach((a) => { a.commitStyles?.(); a.cancel(); }); } });
        entered = true; apply();
      }, 2500);
    }, "0px 0px -10% 0px");

    // live layer: scroll separation + pointer drift
    let sp = 0, px = 0, py = 0, tx = 0, ty = 0, raf = 0;
    function apply() {
      if (!entered) return;
      const s = sp - 0.5;
      if (RB) RB.style.transform = `translate(${tx * 4}px, ${s * 50 + ty * 4}px)`;
      if (RF) RF.style.transform = `translate(${tx * 10}px, ${s * -80 + ty * 10}px)`;
      if (W1) W1.style.transform = `translateX(${s * -40 + tx * 3}px)`;
      if (W2) W2.style.transform = `translateX(${s * 40 + tx * 3}px)`;
      if (SUB) SUB.style.transform = `translate(${tx * 6}px, ${s * 24}px)`;
    }
    FX.progress(el, (p) => { sp = p; apply(); }, { start: 1, end: -0.2, by: "top" });
    if (matchMedia("(hover: hover)").matches) {
      el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - 0.5; py = (e.clientY - r.top) / r.height - 0.5; if (!raf) raf = requestAnimationFrame(loop); });
      el.addEventListener("pointerleave", () => { px = py = 0; if (!raf) raf = requestAnimationFrame(loop); });
    }
    function loop() { tx += (px * 2 - tx) * 0.08; ty += (py * 2 - ty) * 0.08; apply(); raf = Math.abs(px * 2 - tx) + Math.abs(py * 2 - ty) > 0.002 ? requestAnimationFrame(loop) : 0; }
  }
  document.querySelectorAll('[data-fx="stage"]').forEach(init);
  window.FX.stage = init;
})();
