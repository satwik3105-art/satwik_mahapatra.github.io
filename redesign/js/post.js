/* post.html?id=post-8 — renders one post with the essay or the science template. */
{
  const { data, esc, fmtDate, readMins, param, kind, observe, reduce } = window.Site;
  const A = window.WritingArt;
  const main = document.getElementById("main");

  const SPARK = `<svg class="spark" viewBox="0 0 34 46" aria-hidden="true"><path d="M17 0C18 15 20 21 34 23 20 25 18 31 17 46 16 31 14 25 0 23 14 21 16 15 17 0Z" fill="currentColor"/></svg>`;

  function splitTitle(t) {
    // arc line = first words up to ~14 characters; the rest sets large underneath (Light Academia: LIGHT / ACADEMIA)
    const w = t.split(/\s+/);
    let arc = w.shift();
    while (w.length > 1 && (arc + " " + w[0]).length <= 14) arc += " " + w.shift();
    return [arc, w.join(" ")];
  }

  function figHTML(a, cls) {
    const isPlate = !a.ink && !a.photo;
    const kindCls = a.ink ? "ink" : isPlate ? "plate" : "";
    return `<img class="${kindCls}" src="${a.src}" alt="" loading="lazy" decoding="async"><figcaption>${esc(a.cap)}</figcaption>`;
  }

  function nextList(all, post, k) {
    const pool = all.filter((p) => p.id !== post.id && kind(p) === k).sort((a, b) => b.date.localeCompare(a.date));
    const sameTag = pool.filter((p) => p.tags.some((t) => post.tags.includes(t)));
    const pick = [...sameTag, ...pool.filter((p) => !sameTag.includes(p))].slice(0, 3);
    return `<section class="next wrap" data-reveal><h3>Keep reading</h3><ul>${pick.map((p) => {
      const a = A.artFor(p)[0];
      return `<li><a href="post.html?id=${encodeURIComponent(p.id)}"><img class="${a.ink ? "ink" : "plate"}" src="${a.src}" alt="" loading="lazy">
        <div><strong>${esc(p.title)}</strong><span>${fmtDate(p.date)} · ${readMins(p.body)} min</span></div></a></li>`;
    }).join("")}</ul></section>`;
  }

  // ---------------------------------------------------------------- essay
  function renderEssay(post, all) {
    const [arc, rest] = splitTitle(post.title);
    const pill = A.pillFor(post);
    const paras = post.body.match(/<p>[\s\S]*?<\/p>/g) || [post.body];
    // pull quote: a sentence from the essay itself (never the summary, which already sits under the title)
    const sentences = paras.slice(1).join(" ").replace(/<[^>]+>/g, " ").split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter((x) => x.length > 50 && x.length < 150);
    const pullText = post.body.length > 900 && sentences.length ? sentences.sort((a, b) => b.length - a.length)[0] : "";
    const pull = pullText ? `<blockquote class="pull">${pullText}</blockquote>` : "";
    const body = paras.length > 2 ? paras.slice(0, 2).join("") + pull + paras.slice(2).join("") : paras.join("") + pull;
    const len = arc.length;
    main.innerHTML = `
      <article class="essay">
        <header class="essay-head">
          <img class="burst" src="img/writing/starburst.webp" alt="">
          <img class="barcode" src="img/writing/barcode.webp" alt="">
          <div class="wrap">
            <svg class="arc" viewBox="0 0 640 330" role="img" aria-label="${esc(post.title)}">
              <path id="arcpath" d="M 30 320 C 90 150, 240 50, 600 40" fill="none"/>
              <text font-size="${len > 10 ? 74 : 92}"><textPath href="#arcpath" startOffset="2%" textLength="${Math.min(560, 46 * len + 40)}" lengthAdjust="spacing">${esc(arc)}</textPath></text>
            </svg>
            <div class="pill" data-pill><div class="frame"><img src="${pill.src}" alt=""></div>${SPARK.replace('class="spark"', 'class="spark s1"')}${SPARK.replace('class="spark"', 'class="spark s2"')}</div>
            <h1 class="essay-title${rest.length > 34 ? " long" : ""}"><span class="visually-hidden">${esc(arc)} </span>${esc(rest)}</h1>
          </div>
        </header>
        <div class="wrap essay-meta">
          <p class="dek">${esc(post.summary || "")}</p>
          <p class="byline"><span>Satwik Mahapatra</span><span>${fmtDate(post.date)}</span><span>${readMins(post.body)} min</span><span>${post.tags.map(esc).join(" · ")}</span></p>
        </div>
        <div class="wrap essay-body">
          <aside class="cairn" aria-hidden="true"><div class="stack">
            <img src="img/writing/stone1.webp" alt=""><img src="img/writing/stone2.webp" alt=""><img src="img/writing/stone3.webp" alt=""></div>
            <div class="count">0 / 3</div></aside>
          <div class="prose">${body}</div>
        </div>
        <div class="wrap"><p class="credits" style="margin-top:56px"><b>Images.</b> ${esc(pill.cap)} Marble by Jebulon, CC0. Plaster from “Peeling paint 1” by Daniel Schwen, CC BY-SA 4.0, with Luigi Lucioni's “Hilltop Elms” (1955). Stones cut from a photograph by KeepActive Australia, CC BY-SA 4.0.</p></div>
      </article>
      ${nextList(all, post, "essay")}`;
    // pill settles once in view
    const pillEl = main.querySelector("[data-pill]");
    requestAnimationFrame(() => pillEl.classList.add("in"));

    // cairn = reading progress: a stone per third of the essay
    const stones = [...main.querySelectorAll(".cairn img")];
    const count = main.querySelector(".cairn .count");
    const prose = main.querySelector(".prose");
    function progress() {
      const r = prose.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / Math.max(1, r.height)));
      const n = p > 0.92 ? 3 : p > 0.5 ? 2 : p > 0.08 ? 1 : 0;
      stones.forEach((s, i) => s.classList.toggle("on", i === n - 1));
      count.textContent = n + " / 3";
    }
    addEventListener("scroll", progress, { passive: true });
    progress();
    peel(post.id);
  }

  // peeling plaster: once per post per browser session
  function peel(id) {
    let seen = false;
    try { seen = sessionStorage.getItem("peeled:" + id) === "1"; sessionStorage.setItem("peeled:" + id, "1"); } catch (e) {}
    if (seen || reduce) return;
    const n = 18, pts = [];
    for (let i = 0; i <= n; i++) pts.push([(i / n) * 100, 52 + Math.sin(i * 1.7) * 3 + (Math.random() - 0.5) * 6]);
    const line = pts.map((p) => `${p[0]}% ${p[1]}%`).join(", ");
    const ov = document.createElement("div");
    ov.className = "peel";
    ov.style.setProperty("--top-clip", `polygon(0 0, 100% 0, ${pts.slice().reverse().map((p) => `${p[0]}% ${p[1]}%`).join(", ")})`);
    ov.style.setProperty("--bot-clip", `polygon(${line}, 100% 100%, 0 100%)`);
    ov.innerHTML = `<div class="half bot"></div><div class="half top"></div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M ${pts.map((p) => p.join(" ")).join(" L ")}"/></svg>
      <span class="skip">Tap to open</span>`;
    document.body.append(ov);
    document.documentElement.style.overflow = "hidden";
    const path = ov.querySelector("path");
    const top = ov.querySelector(".top"), bot = ov.querySelector(".bot");
    const done = () => { ov.remove(); document.documentElement.style.overflow = ""; };
    if (!window.gsap) { setTimeout(done, 300); return; }
    const L = path.getTotalLength();
    gsap.set(path, { strokeDasharray: L, strokeDashoffset: L });
    const tl = gsap.timeline({ onComplete: done });
    tl.to(path, { strokeDashoffset: 0, duration: 0.55, ease: "power2.out", delay: 0.35 })
      .to(top, { yPercent: -108, rotation: -2.5, transformOrigin: "0% 0%", duration: 1.05, ease: "power3.in" }, "+=0.1")
      .to(bot, { yPercent: 108, rotation: 1.5, transformOrigin: "100% 100%", duration: 1.05, ease: "power3.in" }, "<")
      .to(path, { opacity: 0, duration: 0.2 }, "<");
    ov.addEventListener("click", () => tl.progress(1));
  }

  // ---------------------------------------------------------------- science
  function renderScience(post, all) {
    const art = A.artFor(post);
    const [hero, fig2, fig3] = art;
    let title = post.title, sub = post.summary || "";
    const colon = post.title.indexOf(":");
    if (colon > 8 && colon < post.title.length - 6) { title = post.title.slice(0, colon); sub = post.title.slice(colon + 1).trim().replace(/^./, (c) => c.toUpperCase()) + ". " + sub; }
    const size = title.length > 44 ? "s" : title.length > 26 ? "m" : "";

    // split body into sections at h2; place art into the flow
    const doc = new DOMParser().parseFromString(`<div>${post.body}</div>`, "text/html").body.firstChild;
    const h2s = [...doc.querySelectorAll("h2")];
    h2s.forEach((h, i) => (h.id = "s" + (i + 1)));
    const [, ink1, ink2, photo1, photo2] = art;
    // inks float into the text and the words wrap their outline (dilated alpha mask, so lines keep a margin)
    function floatFig(a, left) {
      const f = document.createElement("figure");
      f.className = "float-art" + (left ? " left" : "");
      f.style.shapeOutside = `url("${A.shapeOf(a)}")`;
      f.innerHTML = `<img class="${a.ink ? "ink" : "plate"}" src="${a.src}" alt="" loading="lazy" decoding="async">`;
      return f;
    }
    const ps = doc.querySelectorAll(":scope > p");
    if (ps[1] && ink1) ps[1].before(floatFig(ink1, false));
    if (ink2) { const anchor = h2s[3] || h2s[2]; const np = anchor && anchor.nextElementSibling; if (np) np.before(floatFig(ink2, true)); }
    // photos: shown inline on narrow screens; on wide screens the sticky side column carries them
    [[photo1, h2s[1]], [photo2, h2s[4] || h2s[2]]].forEach(([ph, at]) => {
      if (!ph || !at) return;
      const f = document.createElement("figure");
      f.className = "inline-fig photo-fig";
      f.innerHTML = figHTML(ph);
      at.before(f);
    });

    const refs = Array.isArray(post.references) && post.references.length ? `<section class="refs" id="refs"><h2>References</h2><ol>${post.references.map((r) =>
      `<li>${esc(r.authors)} (${esc(r.year)}). ${r.url ? `<a href="${esc(r.url)}">${esc(r.title)}</a>` : esc(r.title)}. <span class="src">${esc(r.source)}</span>.</li>`).join("")}</ol></section>` : "";

    const sideArt = [photo1, photo2].filter(Boolean);
    const bubbles = Array.from({ length: 9 }, (_, i) => `<i style="left:${8 + i * 10}%;bottom:${-5 - (i % 3) * 4}%;width:${6 + (i % 4) * 4}px;height:${6 + (i % 4) * 4}px;animation-delay:${-i * 1.1}s;animation-duration:${8 + (i % 3) * 3}s"></i>`).join("");

    main.innerHTML = `
      <article class="science">
        <header class="sci-head">
          <div class="blob tr"></div><div class="blob bl"></div><div class="bubbles" aria-hidden="true">${reduce ? "" : bubbles}</div>
          <div class="wrap">
            <div>
              <h1 class="headline ${size}">${esc(title)}</h1>
              <p class="sci-sub">${esc(sub)}</p>
              <p class="byline"><b>Satwik Mahapatra</b><span>${fmtDate(post.date)}</span><span>${readMins(post.body)} min read</span><span>${post.tags.map(esc).join(" · ")}</span></p>
            </div>
            <figure class="hero-art">${figHTML(hero)}</figure>
          </div>
        </header>
        <div class="waves" aria-hidden="true"><div></div></div>
        <div class="wrap sci-body">
          <div class="prose">${doc.innerHTML}${refs}
            <p class="credits" style="margin-top:2.4em"><b>Images.</b> ${art.map((a) => esc(a.cap)).join(" ")}</p></div>
          <div class="side-figs" aria-hidden="true">${sideArt.map((a, i) => `<figure data-i="${i}">${figHTML(a)}</figure>`).join("")}</div>
          <nav class="gauge" aria-label="Sections">
            <span class="read">0% read</span><div class="line"></div>
            ${h2s.map((h, i) => `<a href="#${h.id}" data-i="${i}">${esc(h.textContent.length > 30 ? h.textContent.slice(0, 28).trim() + "…" : h.textContent)}</a>`).join("")}
            <span class="mark"></span><span class="floor">${refs ? "References" : "End"}</span>
          </nav>
        </div>
      </article>
      ${nextList(all, post, "science")}`;

    // entrances: engraving inks in top to bottom, headline shadow slides out
    requestAnimationFrame(() => setTimeout(() => {
      main.querySelector(".hero-art").classList.add("in");
      main.querySelector(".headline").classList.add("in");
    }, 120));

    // gauge layout: ticks at each section's share of the article
    const prose = main.querySelector(".prose");
    const gauge = main.querySelector(".gauge");
    const ticks = [...gauge.querySelectorAll("a")];
    const mark = gauge.querySelector(".mark"), read = gauge.querySelector(".read");
    const waves = main.querySelector(".waves");
    const sideFigs = [...main.querySelectorAll(".side-figs figure")];
    const secEls = h2s.map((h) => prose.querySelector("#" + h.id));
    function layoutTicks() {
      const total = prose.offsetHeight;
      const gh = gauge.clientHeight - 52;
      // ideal positions follow each section's share of the article; then push apart so labels never touch
      const gap = 44, ys = secEls.map((el) => 26 + (el.offsetTop / total) * gh);
      for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i], ys[i - 1] + gap);
      const over = ys.length ? ys[ys.length - 1] - (gh + 10) : 0;
      if (over > 0) for (let i = ys.length - 1; i >= 0; i--) ys[i] = Math.min(ys[i] - over, i < ys.length - 1 ? ys[i + 1] - gap : Infinity);
      ticks.forEach((t, i) => (t.style.top = Math.max(26, ys[i]) + "px"));
    }
    function onScroll() {
      const r = prose.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.35 - r.top) / Math.max(1, r.height - innerHeight * 0.3)));
      const gh = gauge.clientHeight - 52;
      mark.style.top = 26 + p * gh + "px";
      read.textContent = Math.round(p * 100) + "% read";
      waves.style.setProperty("--p", (0.08 + p * 0.85).toFixed(3));
      let cur = -1;
      secEls.forEach((el, i) => { if (el.getBoundingClientRect().top < innerHeight * 0.45) cur = i; });
      ticks.forEach((t, i) => t.classList.toggle("past", i <= cur));
      const fi = Math.max(0, cur) % Math.max(1, sideFigs.length);
      sideFigs.forEach((f, i) => f.classList.toggle("on", i === fi));
    }
    ticks.forEach((t) => t.addEventListener("click", (e) => {
      e.preventDefault();
      const el = document.getElementById(t.getAttribute("href").slice(1));
      if (window.Site.lenis) window.Site.lenis.scrollTo(el, { offset: -90 }); else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    }));
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", () => { layoutTicks(); onScroll(); });
    // images change heights as they load
    main.querySelectorAll("img").forEach((im) => im.addEventListener("load", () => { layoutTicks(); onScroll(); }, { once: true }));
    layoutTicks(); onScroll();
  }

  (async function () {
    const id = param("id");
    const all = await data("posts");
    const post = all.find((p) => p.id === id) || all.slice().sort((a, b) => b.date.localeCompare(a.date))[0];
    document.title = post.title + " · Satwik Mahapatra";
    if (kind(post) === "science") renderScience(post, all); else renderEssay(post, all);
    observe(main);
  })();
}
