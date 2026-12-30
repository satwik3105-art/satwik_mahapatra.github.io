/* Home page behaviour: intro, hero parallax, posters, quote split, film strip, projects, ticket. */
{
  const S = window.Site, esc = S.esc, reduce = S.reduce;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  const slug = (s) => String(s).toLowerCase().replace(/&/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  // cover image for a post or project, by topic
  const COVER = [["Stem Cell", "stem"], ["Oncology", "oncology"], ["Neuro", "neuro"], ["Immuno", "immuno"], ["Organ-on-Chip", "organ"], ["Bioengineering", "organ"],
    ["Organoids", "organoid"], ["Campus", "campus"], ["Epigenetics", "epigen"], ["Developmental", "devbio"], ["CRISPR", "crispr"], ["Genomics", "genomics"],
    ["Aging", "aging"], ["Microbiome", "microbiome"], ["Systems", "systems"], ["Microscopy", "organ"], ["Lab Skills", "organ"], ["Reflections", "reflect"]];
  const cover = (tags) => { const t = (tags || []).join(" "); const m = COVER.find(([k]) => t.includes(k)); return `img/home/covers/${m ? m[1] : "default"}.webp`; };

  // ------------------------------------------------------------ 1 · intro (once per session)
  const intro = document.getElementById("intro");
  let heroIn = () => {};
  let seen = false;
  try { seen = sessionStorage.getItem("introSeen") === "1"; } catch (e) {}
  if (!seen && !reduce && hasGsap) {
    intro.hidden = false;
    document.documentElement.style.overflow = "hidden";
    const svg = intro.querySelector(".peacock");
    const draws = svg.querySelectorAll(".draw");
    draws.forEach((p) => { const l = p.getTotalLength(); p.style.strokeDasharray = l; p.style.strokeDashoffset = l; });
    gsap.set(svg.querySelectorAll(".eyes g, .body, .head circle, .head path:not(.draw)"), { opacity: 0, scale: 0.97, transformOrigin: "50% 50%" });
    const brand = document.querySelector(".site-header .brand svg");
    const tl = gsap.timeline({ defaults: { ease: "power2.out" }, onComplete: done });
    tl.to(svg.querySelectorAll(".quills .draw:not(.barb)"), { strokeDashoffset: 0, duration: 0.9, stagger: 0.12 })
      .to(svg.querySelectorAll(".barb"), { strokeDashoffset: 0, duration: 0.6 }, "-=0.45")
      .to(svg.querySelectorAll(".eyes g"), { opacity: 1, scale: 1, duration: 0.5, stagger: 0.08, ease: "back.out(2)" }, "-=0.35")
      .to(svg.querySelectorAll(".neck .draw"), { strokeDashoffset: 0, duration: 0.7 }, "-=0.4")
      .to(svg.querySelectorAll(".body, .head circle, .head path:not(.draw)"), { opacity: 1, scale: 1, duration: 0.45, stagger: 0.06 }, "-=0.3")
      .to(svg.querySelectorAll(".head .draw"), { strokeDashoffset: 0, duration: 0.3 }, "-=0.2")
      .to(".intro-name", { opacity: 1, y: 0, duration: 0.6 }, "-=0.3")
      .add(() => {}, "+=0.35");
    // fly into the header mark
    tl.add(() => {
      const a = svg.getBoundingClientRect(), b = brand.getBoundingClientRect();
      const s = b.width / a.width;
      gsap.to(svg, { x: b.left + b.width / 2 - (a.left + a.width / 2), y: b.top + b.height / 2 - (a.top + a.height / 2), scale: s, duration: 0.85, ease: "power3.inOut" });
      gsap.to(".intro-name", { opacity: 0, y: -10, duration: 0.35 });
      gsap.to(intro, { backgroundColor: "rgba(0,0,0,0)", duration: 0.7, delay: 0.25, ease: "power1.in" });
    });
    tl.add(() => {}, "+=0.95");
    function done() {
      try { sessionStorage.setItem("introSeen", "1"); } catch (e) {}
      gsap.to(intro, { opacity: 0, duration: 0.25, onComplete: () => { intro.hidden = true; } });
      heroIn();
      document.documentElement.style.overflow = "";
    }
    const skip = () => { tl.progress(1); };
    intro.querySelector(".intro-skip").addEventListener("click", skip);
    intro.addEventListener("click", (e) => { if (!e.target.closest(".intro-skip")) skip(); });
    addEventListener("keydown", function k(e) { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") { skip(); removeEventListener("keydown", k); } });
  }

  // ------------------------------------------------------------ 1 · hero parallax (scroll-linked)
  if (hasGsap && !reduce) {
    const hero = document.querySelector(".hero-frame");
    document.querySelectorAll(".isle").forEach((el) => {
      const sp = parseFloat(el.dataset.speed || "0.5");
      gsap.to(el, { yPercent: -60 * sp - 10, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
    });
    gsap.to(".i-main", { scale: 1.12, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero-title", { y: -70, opacity: 0.15, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "70% top", scrub: true } });
    gsap.to(".hero-sky", { y: 60, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
    // islands rise on first load (after the intro, if it plays)
    const introOn = !intro.hidden;
    gsap.set(".isle img, .ht-in, .pill", { opacity: 0, y: 60 });
    heroIn = () => {
      gsap.to(".isle img", { y: 0, opacity: 1, duration: 1.4, ease: "power3.out", stagger: 0.08, clearProps: "transform,opacity,translate" });
      gsap.to(".ht-in, .pill", { y: 0, opacity: 1, duration: 1.1, ease: "power3.out", delay: 0.1 });
    };
    if (!introOn) heroIn();
  }

  // ------------------------------------------------------------ 2 · posters
  const POSTER = {
    "Oncology": { word: ["R", "O", "G", "U", "E"], art: "img/home/poster-oncology.webp", alt: "Mouse kidney cells under a fluorescence microscope, screen-printed" },
    "Stem Cell Biology": { word: ["B", "E", "C", "O", "M", "E"], art: "img/home/poster-stem.webp", alt: "Dandelion seed head, screen-printed" },
    "Research": { word: ["L", "O", "O", "K"], art: "img/home/poster-research.webp", alt: "Microscope objective lenses, screen-printed" },
    "Reading & Writing": { word: ["R", "E", "A", "D"], art: "img/home/poster-reading.webp", alt: "Haeckel's jellyfish plate, screen-printed" },
  };
  const JIG = [[-10, -4], [6, 3], [-14, -2], [4, 5], [-6, -3], [10, 2]];
  Promise.all([S.data("site"), S.data("posts"), S.data("projects"), S.data("campus")]).then(([site, posts, projects, campus]) => {
    const count = (tags) => posts.filter((p) => (p.tags || []).some((t) => tags.includes(t))).length;
    document.getElementById("posters").innerHTML = site.interests.map((it, i) => {
      const P = POSTER[it.title] || POSTER["Research"];
      const word = `<span class="w" style="display:contents">` + P.word.map((c, j) => `<span style="--ty:${JIG[(j + i) % 6][0] * 0.6}%;--r:${JIG[(j + i) % 6][1]}deg">${c}</span>`).join("") + "</span>";
      const n = count(it.relatedTags);
      return `<a class="poster" href="writing.html#${slug(it.title)}" data-reveal style="transition-delay:${i * 80}ms">
        <div class="poster-paper">
          <div class="poster-art"><img src="${P.art}" alt="${esc(P.alt)}" loading="lazy" width="900" height="1000"></div>
          <p class="poster-word" aria-hidden="true" style="--n:${P.word.length}">${word}</p>
          <div class="poster-meta"><b>${esc(it.title)}</b><small>${esc(it.text)}</small></div>
          <div class="poster-foot"><span class="mark">SM</span><span class="go">${n} post${n === 1 ? "" : "s"}</span></div>
        </div></a>`;
    }).join("");

    // ---------- 4 · film strip of latest posts
    const latest = [...posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 9);
    const ALT = ["default", "devbio", "systems", "microbiome", "epigen", "aging"]; let prev = "", ai = 0;
    const covers = latest.map((p) => { let c = cover(p.tags); if (c === prev) c = `img/home/covers/${ALT[ai++ % ALT.length]}.webp`; prev = c; return c; });
    document.getElementById("strip").innerHTML = latest.map((p, i) => `<a class="frame" href="post.html?id=${encodeURIComponent(p.id)}">
      <div class="pic"><img src="${covers[i]}" alt="" loading="lazy" width="640" height="480"></div>
      <div class="cap"><b>${esc(p.title)}</b><span>${esc(S.fmtDate(p.date))} · ${S.readMins(p.body)} min</span></div></a>`).join("");

    // ---------- 5 · projects
    const pl = [...projects].sort((a, b) => b.date.localeCompare(a.date));
    document.getElementById("plist").innerHTML = pl.map((p) => `<li data-reveal><a href="project.html?id=${encodeURIComponent(p.id)}" data-cover="${cover(p.tags)}">
      <span class="t">${esc(p.title)}</span><span class="d">${esc(new Date(p.date + "T00:00:00").toLocaleDateString("en-GB", { month: "short", year: "numeric" }))}</span>
      <span class="g">${esc((p.tags || []).join(" · "))}</span></a></li>`).join("");
    const fl = document.getElementById("pfloat");
    if (matchMedia("(hover: hover)").matches) {
      document.querySelectorAll(".plist a").forEach((a) => {
        a.addEventListener("pointerenter", () => { fl.src = a.dataset.cover; fl.classList.add("on"); });
        a.addEventListener("pointerleave", () => fl.classList.remove("on"));
        a.addEventListener("pointermove", (e) => { fl.style.transform = `translate(${e.clientX + 24}px, ${e.clientY - 90}px)`; });
      });
    }

    // ---------- 5 · campus ticket
    const c = campus[0];
    if (c) {
      document.getElementById("ticket").href = `outing.html?id=${encodeURIComponent(c.id)}`;
      document.getElementById("t-title").textContent = c.title;
      document.getElementById("t-date").textContent = new Date(c.date + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
      let photos = c.photos;
      if (typeof photos === "string") { try { photos = JSON.parse(photos.replace(/'/g, '"')); } catch (e) { photos = null; } }
      if (Array.isArray(photos)) document.getElementById("t-count").textContent = photos.length;
      document.getElementById("t-sum").textContent = c.summary || "";
    }
    S.observe();
  });

  // film strip controls: buttons + arrow keys
  const strip = document.getElementById("strip");
  const step = (d) => { const f = strip.querySelector(".frame"); strip.scrollBy({ left: d * (f ? f.offsetWidth : 300), behavior: reduce ? "auto" : "smooth" }); };
  document.querySelectorAll(".nb-btn").forEach((b) => b.addEventListener("click", () => step(+b.dataset.dir)));
  strip.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { e.preventDefault(); step(1); } if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); } });

  // ------------------------------------------------------------ 3 · quote: the radiolarian pushes the words apart
  if (hasGsap && !reduce) {
    const q = { trigger: ".quote", start: "top 85%", end: "bottom 35%", scrub: true };
    gsap.fromTo(".q-l", { x: "1.5vw" }, { x: "-6vw", ease: "none", scrollTrigger: q });
    gsap.fromTo(".q-r", { x: "-1.5vw" }, { x: "6vw", ease: "none", scrollTrigger: q });
    gsap.fromTo(".q-radio", { scale: 0.55, rotate: -40 }, { scale: 1.08, rotate: 12, ease: "none", scrollTrigger: q });
    gsap.from(".quote .q-row:not(.q-split)", { y: 40, opacity: 0, scale: 0.97, stagger: 0.12, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".quote", start: "top 75%" } });
    // the boarding pass stub tears a little as it arrives
    gsap.fromTo(".t-stub", { rotate: 0 }, { rotate: 2.5, x: 4, ease: "none", scrollTrigger: { trigger: ".ticket", start: "top 90%", end: "top 40%", scrub: true } });
  }
}
