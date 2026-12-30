/* Campus list + single outing. Data: data/campus.json (photos in img/campus/) */
{
  const { data, esc, fmtDate, param, observe, reduce } = window.Site;
  const fix = (s) => String(s || "").replace(/''/g, "'");
  const PLANE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8.5l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>';
  const thumb = (src) => src.replace("img/campus/", "img/campus/thumb/");
  const n = (src) => src.match(/sankey-(\d+)/)?.[1];

  const SEQ = 16; // hyperlapse frames made by prep_portfolio.py, sunset -> streetlights

  // the boarding pass, built in HTML so every word stays real text (ref 185948)
  function pass(o, href) {
    const tag = href ? "a" : "div";
    return `<${tag} class="pass"${href ? ` href="${href}" data-match="o-${o.id}"` : ""} aria-label="${esc(o.title)}, ${fmtDate(o.date)}">
      <div class="main"><div class="bar">${PLANE}<span>Campus Field Pass</span></div><span class="code" aria-hidden="true"></span>
        <h3>${esc(o.title)}</h3>
        <div class="fields">
          <div>From<span>IISc, Bengaluru</span></div><div>To<span>${esc(o.title)}</span></div><div>Date<span>${fmtDate(o.date)}</span></div>
          <div>Departure<span>Evening, before sunset</span></div><div>Photos<span>${(o.photos || []).length} frames</span></div><div>Passenger<span>Satwik Mahapatra</span></div>
        </div></div>
      <div class="stub" aria-hidden="true"><div class="bar">${PLANE}</div><span class="city">IISc</span><span class="plane">${PLANE}</span><span class="city">${esc(o.title)}</span><span class="code2"></span></div>
    </${tag}>`;
  }

  // horizontal snap gallery with buttons, arrow keys and a lightbox
  function gallery(el, photos) {
    el.innerHTML = photos.map((p, i) => `<figure class="${/0[13457]|1[2458]|2[0-3]|3[45]|4[2-57-9]|5[0-3]/.test(n(p.src)) ? "tall" : ""}">
      <button type="button" data-i="${i}" aria-label="Open photo ${i + 1}: ${esc(p.caption)}"><img src="${thumb(p.src)}" alt="${esc(p.caption)}" loading="lazy"></button>
      <figcaption>${String(i + 1).padStart(2, "0")} · ${esc(p.caption)}</figcaption></figure>`).join("");
    const step = (d) => { const f = el.querySelector("figure"); el.scrollBy({ left: d * (f.offsetWidth + 14) * 2, behavior: reduce ? "auto" : "smooth" }); };
    const nav = el.parentElement.querySelector(".snap-nav");
    if (nav) { nav.querySelector(".prev").onclick = () => step(-1); nav.querySelector(".next").onclick = () => step(1); }
    el.tabIndex = 0; el.setAttribute("aria-label", "Photo gallery, use the arrow keys to move");
    el.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { e.preventDefault(); step(1); } if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); } });
    const lb = document.getElementById("lb");
    if (!lb) return;
    let cur = 0;
    const show = (i) => { cur = (i + photos.length) % photos.length; lb.querySelector("img").src = photos[cur].src; lb.querySelector("img").alt = photos[cur].caption;
      lb.querySelector(".t").textContent = `${cur + 1} / ${photos.length} · ${photos[cur].caption}`; };
    el.addEventListener("click", (e) => { const b = e.target.closest("button[data-i]"); if (!b) return; show(+b.dataset.i); lb.showModal(); });
    lb.querySelector(".p").onclick = () => show(cur - 1); lb.querySelector(".n").onclick = () => show(cur + 1); lb.querySelector(".x").onclick = () => lb.close();
    lb.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") show(cur + 1); if (e.key === "ArrowLeft") show(cur - 1); });
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
  }

  async function list() {
    const os = await data("campus");
    document.getElementById("passes").innerHTML = os.map((o) => pass(o, `outing.html?id=${encodeURIComponent(o.id)}`)).join("");
    const all = os.flatMap((o) => o.photos.map((p) => ({ ...p, id: o.id })));
    gallery(document.getElementById("snap"), all);
    const w = document.querySelector(".words");
    const ioW = new IntersectionObserver(([e]) => { if (e.isIntersecting) { w.classList.add("in"); ioW.disconnect(); } }, { threshold: .2 });
    reduce ? w.classList.add("in") : ioW.observe(w);
    w.querySelectorAll(".print").forEach((p, i) => (p.style.transitionDelay = i * 110 + "ms"));
    observe();
  }

  async function one() {
    const os = await data("campus");
    const o = os.find((x) => x.id === param("id")) || os[0];
    document.title = o.title + " · Campus · Satwik Mahapatra";
    let body = fix(o.body);
    // a framed print floats into the story after the first paragraph; text wraps its edge
    body = body.replace("</p>", `</p><figure><img src="img/campus/prints/print-12.jpg" alt="Watching the light change over the water"><figcaption>Just before the streetlights came on.</figcaption></figure>`);
    const frames = Array.from({ length: SEQ }, (_, i) => `img/campus/seq/seq-${String(i).padStart(2, "0")}.jpg`);
    document.getElementById("main").innerHTML = `
      <section class="outing-hero"><div class="wrap"><a class="back" href="campus.html">← All of campus life</a>${pass(o)}</div></section>
      <section class="wrap story"><p class="mono muted" style="margin-bottom:18px">${esc(o.summary)}</p><div class="prose">${body}</div></section>
      <section class="lapse" aria-label="The lake from sunset to streetlights">
        <div class="pin">${frames.map((f, i) => `<img src="${f}" alt="" ${i ? 'loading="lazy"' : `data-fx="matchcut" data-match="o-${o.id}"`}>`).join("")}
          <div class="track"><i></i></div><div class="scrim"></div>
          <div class="cap"><h2>Sunset to streetlights</h2><p id="lapse-n">Keep scrolling to walk the loop. Frame 1 of ${SEQ}.</p></div></div>
      </section>
      <section><div class="wrap strip-head"><h2>Every photo from the evening</h2><div class="snap-nav"><button class="prev" aria-label="Previous photos"><svg viewBox="0 0 20 20"><path d="M12 4 6 10l6 6"/></svg></button><button class="next" aria-label="Next photos"><svg viewBox="0 0 20 20"><path d="m8 4 6 6-6 6"/></svg></button></div></div>
        <div class="snap" id="snap"></div><p class="wrap credits mono muted" style="margin-top:24px">Photos by Satwik Mahapatra.</p></section>`;
    gallery(document.getElementById("snap"), o.photos);
    observe();

    // hyperlapse: the frame is pinned and scrolling steps through the walk
    const imgs = [...document.querySelectorAll(".lapse img")], bar = document.querySelector(".lapse .track i"), lab = document.getElementById("lapse-n"), sec = document.querySelector(".lapse");
    imgs[0].classList.add("on");
    let last = 0;
    const update = () => {
      const r = sec.getBoundingClientRect(), total = sec.offsetHeight - innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / total));
      const i = Math.min(imgs.length - 1, Math.floor(p * imgs.length));
      bar.style.width = p * 100 + "%";
      if (i !== last) { imgs[last].classList.remove("on"); imgs[i].classList.add("on"); last = i; lab.textContent = `Keep scrolling to walk the loop. Frame ${i + 1} of ${SEQ}.`; }
    };
    if (!reduce) { addEventListener("scroll", update, { passive: true }); update(); }
    // preload the rest once the hero is on screen
    setTimeout(() => imgs.forEach((im) => (im.loading = "eager")), 1500);

    // the stub tears away as you scroll past the hero
    if (!reduce && window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      gsap.to(".outing-hero .stub", { x: 60, y: 40, rotate: 9, ease: "none", scrollTrigger: { trigger: ".outing-hero", start: "top top", end: "bottom top", scrub: true } });
    }
  }

  (document.body.dataset.page === "outing" ? one : list)();
}
