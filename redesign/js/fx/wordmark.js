/* Letterform wordmarks — the word acts out its meaning, like the saved logo references
   (LOOK 223643, scooter 223714, MUSIC 230509, SLICE 230045, eye 232341, CAT 232409, chicken 234729, tea logo frames).
   One letter is an object drawn in the letters' own weight; it draws on, then does its small action
   and repeats it every few seconds while visible.

   <span data-fx="wordmark" data-word="look|cell|root|neuron" data-caption="optional line under it"></span>
   Size follows font-size (default clamp(56px, 11vw, 168px)); colour follows currentColor / --ink. */
(function () {
  const FX = window.FX;
  const SW = 15; // stroke in a 100-unit box ≈ heavy cap stroke
  const eye = (id) => `<svg class="obj" viewBox="-4 -26 108 130" aria-hidden="true">
      <path class="draw" style="--len:330;--dd:350ms" d="M50 4a46 46 0 1 1 0 92a46 46 0 1 1 0-92z" fill="none" stroke="currentColor" stroke-width="${SW}"/>
      <g class="pupil" data-p="${id}"><circle cx="58" cy="58" r="17" fill="currentColor"/></g>
      <path class="draw" style="--len:80;--dd:900ms" d="M${id ? "30 -12 L70 -20" : "30 -20 L70 -12"}" stroke="currentColor" stroke-width="9" stroke-linecap="round" fill="none"/>
      <rect class="lid" x="-6" y="-2" width="112" height="104" rx="52" fill="var(--paper, #fff)"/></svg>`;
  const T = {
    look: { letters: ["L", eye(0), eye(1), "K"], cap: "", act: lookAct },
    clone: { letters: ["C", "L", `<svg class="obj" viewBox="-4 -4 108 108" aria-hidden="true" style="overflow:visible">
        <g class="half" data-h="l"><circle class="draw" style="--len:300" cx="50" cy="50" r="42" fill="none" stroke="currentColor" stroke-width="${SW}"/><circle cx="50" cy="50" r="11" fill="currentColor"/></g>
        <g class="half" data-h="r"><circle class="draw" style="--len:300" cx="50" cy="50" r="42" fill="none" stroke="currentColor" stroke-width="${SW}"/><circle cx="50" cy="50" r="11" fill="currentColor"/></g></svg>`, "N", "E"], act: cellAct },
    root: { letters: ["R", "O", `<svg class="obj" viewBox="-4 -4 108 108" aria-hidden="true" style="overflow:visible">
        <path class="sprout" d="M50 8 C50 -6 44 -14 30 -20 C38 -10 46 -6 50 8z M50 8 C52 -8 62 -16 76 -18 C68 -8 58 -2 50 8z" fill="oklch(55% 0.13 145)"/>
        <circle class="draw" style="--len:300;--dd:300ms" cx="50" cy="50" r="42" fill="none" stroke="currentColor" stroke-width="${SW}"/>
        <path class="draw" style="--len:260;--dd:1100ms" d="M50 92 C48 112 40 126 26 150 M50 96 C54 116 62 130 78 152 M49 104 C44 116 34 120 18 124 M52 108 C62 118 74 120 90 118 M50 100 L50 158" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>`, "T"], act: rootAct },
    neuron: { letters: ["N", "E", "U", "R", `<svg class="obj" viewBox="-24 -52 148 210" aria-hidden="true" style="height:1.05em;margin-bottom:-.22em">
        <path class="draw" style="--len:420;--dd:300ms" d="M36 14 C30 -4 18 -18 0 -30 M24 -4 C14 -6 2 -2 -12 -6 M50 8 L50 -46 M64 14 C70 -4 84 -18 100 -28 M76 -4 C88 -8 100 -4 112 -10" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
        <circle class="draw" style="--len:300;--dd:150ms" cx="50" cy="50" r="40" fill="none" stroke="currentColor" stroke-width="${SW}"/>
        <circle cx="50" cy="50" r="10" fill="currentColor"/>
        <path class="draw" style="--len:80;--dd:1000ms" d="M50 92 L50 150" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>
        <path class="pulse" style="--plen:120" d="M50 92 L50 150" fill="none" stroke="oklch(75% 0.17 75)" stroke-width="8" stroke-linecap="round" stroke-dasharray="12 120"/></svg>`, "N"], act: neuronAct },
  };

  function lookAct(el) {
    const ps = el.querySelectorAll(".pupil");
    const seq = [[-14, -6], [14, -6], [0, 10], [-4, -14], [8, 6]];
    let i = 0;
    const step = () => { const [x, y] = seq[i++ % seq.length]; ps.forEach((p) => (p.style.transform = `translate(${x}px, ${y}px)`)); };
    return () => { step(); setTimeout(step, 700); setTimeout(() => { el.classList.remove("blink"); void el.offsetWidth; el.classList.add("blink"); }, 1500); setTimeout(step, 2100); };
  }
  function cellAct(el) {
    const l = el.querySelector('[data-h="l"]'), r = el.querySelector('[data-h="r"]');
    return () => { l.style.transform = "translateX(-26px)"; r.style.transform = "translateX(26px)"; setTimeout(() => { l.style.transform = ""; r.style.transform = ""; }, 2100); };
  }
  function rootAct(el) {
    const s = el.querySelector(".sprout");
    return () => { s.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(-7deg)" }, { transform: "rotate(5deg)" }, { transform: "rotate(0deg)" }], { duration: 1600, easing: "ease-in-out" }); };
  }
  function neuronAct(el) {
    return () => { el.classList.remove("fire"); void el.offsetWidth; el.classList.add("fire"); };
  }

  function init(el) {
    if (el.__wm) return; el.__wm = 1;
    const t = T[el.dataset.word] || T.look;
    el.classList.add("fx-wm");
    el.setAttribute("role", "img"); el.setAttribute("aria-label", el.dataset.word);
    el.innerHTML = t.letters.map((x, i) => `<span class="l" style="--d:${i * 70}ms">${x}</span>`).join("");
    if (el.dataset.caption) el.insertAdjacentHTML("afterend", `<span class="fx-wm-cap">${el.dataset.caption}</span>`);
    if (FX.reduce) { el.classList.add("in"); return; }
    const act = t.act(el);
    let timer = 0, visible = false;
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !el.classList.contains("in")) { el.classList.add("in"); timer = setTimeout(function loop() { if (visible) act(); timer = setTimeout(loop, 5200); }, 2000); }
    }, { rootMargin: "0px 0px -10% 0px" }).observe(el);
    el.addEventListener("pointerenter", () => act());
  }
  document.querySelectorAll('[data-fx="wordmark"]').forEach(init);
  window.FX.wordmark = init;
})();
