/* Essay page. Text from data/posts.json (only <p> and <h2>); figures, tables,
   quotes, stats and chapter words from data/notes.json. */
(async function () {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let night = false;
  try { night = localStorage.getItem("theme") === "night"; } catch (e) {}
  root.classList.toggle("night", night);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const slug = (s) => String(s).toLowerCase().replace(/<[^>]+>/g, "").replace(/&[a-z]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50);
  const host = document.getElementById("page");
  const get = async (n) => { const r = await fetch(`data/${n}.json`); if (!r.ok) throw new Error(n); return r.json(); };

  let posts, notes;
  try { [posts, notes] = await Promise.all([get("posts"), get("notes").catch(() => ({}))]); }
  catch (e) { host.innerHTML = `<p style="padding:30vh 6vw">This page could not load its text.</p>`; return; }
  const sorted = [...posts].sort((a, b) => a.date.localeCompare(b.date));
  const id = new URLSearchParams(location.search).get("id") || sorted[sorted.length - 1].id;
  const i = sorted.findIndex((p) => p.id === id);
  if (i < 0) { host.innerHTML = `<p style="padding:30vh 6vw">There is no post here. <a href="writing.html">See all writing</a>.</p>`; return; }
  const post = sorted[i];
  document.title = `${post.title} · Satwik Mahapatra`;

  // typography: curly quotes, dashes that never start a line, no one-letter word left at a line end
  const typo = (html) => html.replace(/>([^<]+)</g, (m, t) => ">" + t
    .replace(/&mdash;/g, "\u2014").replace(/&ndash;/g, "\u2013").replace(/&#0?39;|&apos;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, "\u00A0")
    .replace(/(^|[\s(\[—–-])'/g, "$1\u2018").replace(/'/g, "\u2019")
    .replace(/(^|[\s(\[—–-])\"/g, "$1\u201C").replace(/\"/g, "\u201D")
    .replace(/ — /g, "\u00A0\u2014 ").replace(/ – /g, "\u00A0\u2013 ")
    .replace(/(^|\s)(a|I|an|to|of|in|on|by|or|is|as|at)\s/g, "$1$2\u00A0")
    .replace(/(\d) (percent|%|bp|kb|Hz|mV|ms)/g, "$1\u00A0$2").replace(/\b([TB]) (cells?|cell receptors?)/g, "$1\u00A0$2") + "<");
  const parts = typo(">" + post.body + "<").slice(1, -1).split(/<h2>/);
  const intro = parts.shift();
  const secs = parts.map((c, k) => { const [t, ...r] = c.split("</h2>"); return { n: k + 1, t, html: r.join("</h2>"), id: `${k + 1}-${slug(t)}` }; });
  const extras = (notes[post.id] || []).filter((x) => x.type === "quote");   // figures, tables and stat cards are parked for now
  const navNames = (notes._nav || {})[post.id] || [];
  const words = (notes._words || {})[post.id] || [];
  const nav = (s) => navNames[s.n - 1] || s.t.split(":")[0];
  const word = (s) => words[s.n - 1] || nav(s).split(" ").pop();
  const svg = {};
  await Promise.all(extras.filter((x) => x.svg).map(async (x) => { svg[x.svg] = await (await fetch(x.svg)).text(); }));
  const mins = Math.max(1, Math.round(post.body.replace(/<[^>]+>/g, " ").split(/\s+/).length / 220));

  let fig = 0, tab = 0;
  const render = (x) => {
    if (x.type === "quote") return `<blockquote class="quote" data-rise><p>${esc(x.text)}</p></blockquote>`;
    if (x.type === "stat") return `<aside class="stat" data-rise><b>${esc(x.value)}</b><span>${esc(x.label)}</span></aside>`;
    if (x.type === "table") { tab++; return `<div class="field wide"><figure class="card" data-rise><div class="scroll-x"><table><thead><tr>${x.head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${x.rows.map((r) => `<tr>${r.map((c, k) => k ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join("")}</tr>`).join("")}</tbody></table></div><figcaption><b>Table ${tab}.</b> ${esc(x.caption)}</figcaption></figure></div>`; }
    if (x.type === "figure") {
      fig++;
      const art = x.svg ? svg[x.svg] : `<img src="${esc(x.img)}" alt="${esc(x.alt || "")}" loading="lazy">`;
      return `<div class="field wide"><i class="blob b1" aria-hidden="true"></i><i class="blob b2" aria-hidden="true"></i><figure class="card" data-rise><div class="scroll-x"><button class="art" type="button" aria-label="Open figure ${fig} larger">${art}</button></div><figcaption><b>Figure ${fig}.</b> ${esc(x.caption)}${x.credit ? ` ${esc(x.credit)}` : ""}</figcaption></figure></div>`;
    }
    return "";
  };
  // a quote or stat sits right after the paragraph it comes from; the rest close their section
  const place = (html, k) => {
    let out = html;
    extras.filter((x) => x.in === k && (x.type === "quote" || x.type === "stat")).forEach((x) => {
      const key = (x.anchor || x.text || "").slice(0, 40);
      const at = key ? out.indexOf(key) : -1;
      if (x.type === "stat" && at >= 0) { const s = out.lastIndexOf("<p", at); out = out.slice(0, s) + render(x) + out.slice(s); return; }
      const end = at < 0 ? -1 : out.indexOf("</p>", at);
      out = end < 0 ? out + render(x) : out.slice(0, end + 4) + render(x) + out.slice(end + 4);
    });
    return out + extras.filter((x) => x.in === k && !["quote", "stat"].includes(x.type)).map(render).join("");
  };
  const standLines = (post.summary || "").split(/(?<=,)\s+|\s+(?=and what)/).map((l) => `<span class="line">${esc(l)}</span>`).join(" ");
  const kind = secs.length ? "Reading notes" : "Essay";
  const next = sorted[i + 1] || sorted[i - 1];

  host.innerHTML = `
  <section class="open" aria-label="Opening">
    <div class="open-stage">
      <canvas aria-hidden="true"></canvas>
      <div class="open-title"><p class="open-kind">${kind}</p><h1>${esc(post.title)}</h1><p class="open-meta">Satwik Mahapatra · ${fmt(post.date)} · ${mins} min read</p></div>
      <p class="open-cap">A developing T cell meets a thymic cell.<br>One of them is about to be tested.</p><div class="open-veil" aria-hidden="true"></div>
      <div class="open-hint" aria-hidden="true">Scroll<i></i></div>
    </div>
  </section>
  ${post.summary ? `<section class="stand" data-rise><p>${standLines}</p></section>` : ""}
  <main id="main" class="read">
    ${secs.length ? `<nav class="toc" aria-label="Contents"><p>Contents</p><ol>${secs.map((s) => `<li><a href="#${s.id}" data-sec="${s.id}">${esc(nav(s))}</a></li>`).join("")}</ol><button class="pdf" type="button" data-print>Save as PDF</button></nav>` : ""}
    ${place(intro, 0)}
    ${secs.map((s) => `
    <div class="chap wide" id="${s.id}"><div class="chap-word" aria-hidden="true">${esc(word(s))}</div><h2><span class="n">${s.n}</span><span class="t">${s.t}</span></h2></div>
    ${place(s.html, s.n)}`).join("")}
  </main>
  ${next ? `<section class="next" aria-label="Next note">
    <svg class="orbits" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${Array.from({ length: 9 }, (_, k) => `<ellipse cx="500" cy="350" rx="${140 + k * 52}" ry="${60 + k * 30}" transform="rotate(${k * 21} 500 350)"/>`).join("")}</svg>
    <div class="next-in"><small>${sorted[i + 1] ? "Next note" : "Earlier note"}</small><a class="t" href="post.html?id=${encodeURIComponent(next.id)}">${esc(next.title)}</a><a class="all" href="writing.html">All writing</a></div>
  </section>` : ""}
  <footer class="foot"><span>© ${new Date().getFullYear()} Satwik Mahapatra · Biology at IISc Bengaluru</span>${secs.length ? "" : '<button class="pdf" type="button" data-print style="all:unset;cursor:pointer;text-decoration:underline">Save as PDF</button>'}<nav><a href="mailto:satwik3105@gmail.com">Email</a><a href="https://github.com/satwik3105-art">GitHub</a><a href="https://www.linkedin.com/in/satwik-mahapatra-748424413/">LinkedIn</a></nav></footer>`;

  /* ---------- top bar ---------- */
  const bar = document.createElement("header");
  bar.className = "bar";
  bar.innerHTML = `<a class="name" href="index.html">Satwik Mahapatra</a><nav aria-label="Site"><a href="writing.html" aria-current="page">Writing</a><a href="projects.html">Projects</a><a href="campus.html">Campus</a><a href="cv.html">CV</a></nav>
    <button class="switch${night ? " on" : ""}" type="button" role="switch" aria-checked="${night}" aria-label="Night mode"><span class="halo c"></span><span class="halo b"></span><span class="halo a"></span><span class="tstars"><b></b><b></b><b></b><b></b><b></b></span><span class="orb"><span class="crater c1"></span><span class="crater c2"></span><span class="crater c3"></span></span><span class="clouds back"><i></i><i></i><i></i></span><span class="clouds front"><i></i><i></i><i></i><i></i></span></button>`;
  document.body.prepend(bar);
  document.body.insertAdjacentHTML("afterbegin", '<a class="skip" href="#main">Skip to the text</a>');
  const sw = bar.querySelector(".switch");
  const apply = (n) => { root.classList.add("theme-switching"); root.classList.toggle("night", n); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching"))); };
  sw.addEventListener("click", () => {
    night = !night; sw.classList.toggle("on", night); sw.setAttribute("aria-checked", String(night));
    try { localStorage.setItem("theme", night ? "night" : "day"); } catch (e) {}
    const r = sw.getBoundingClientRect(); root.style.setProperty("--vx", r.left + r.width / 2 + "px"); root.style.setProperty("--vy", r.top + r.height / 2 + "px");
    if (!document.startViewTransition || reduce) return apply(night);
    setTimeout(() => { root.classList.add("vt-run"); document.startViewTransition(() => apply(night)).finished.finally(() => root.classList.remove("vt-run")); }, 700);
  });

  /* ---------- the stippled opening scene ---------- */
  const open = host.querySelector(".open"), cv = open.querySelector("canvas"), ctx = cv.getContext("2d");
  const cap = open.querySelector(".open-cap"), title = open.querySelector(".open-title"), veil = open.querySelector(".open-veil"), hint = open.querySelector(".open-hint");
  let dots = [], W = 0, H = 0, dpr = 1, focus = { x: 0, y: 0 }, scene = null;
  const mouse = { x: -9999, y: -9999, px: 0, py: 0, on: false };
  function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function build() {
    dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    // draw the scene in grey levels, then turn brightness into dot density
    const off = document.createElement("canvas"), S = 0.5;
    off.width = Math.ceil(W * S); off.height = Math.ceil(H * S);
    const o = off.getContext("2d"), r = rng(11);
    o.scale(S, S); o.lineCap = "round";
    const cell = (x, y, R, fill, line) => {
      o.beginPath();
      for (let a = 0; a <= 24; a++) { const t = (a / 24) * Math.PI * 2, rr = R * (1 + 0.08 * Math.sin(t * 3 + x)); o.lineTo(x + Math.cos(t) * rr, y + Math.sin(t) * rr * 0.86); }
      o.closePath(); o.fillStyle = `rgba(255,255,255,${fill})`; o.fill(); o.strokeStyle = `rgba(255,255,255,${line})`; o.lineWidth = 7; o.stroke();
      o.beginPath(); o.ellipse(x + R * 0.1, y - R * 0.05, R * 0.38, R * 0.3, 0.4, 0, Math.PI * 2); o.fillStyle = `rgba(255,255,255,${fill * 3.2})`; o.fill();
    };
    // tissue: a loose field of thymic cells, fainter towards the edges
    const R0 = Math.max(54, Math.min(W, H) / 11);
    for (let y = -R0; y < H + R0; y += R0 * 1.55) for (let x = -R0; x < W + R0; x += R0 * 1.75) {
      const jx = x + (r() - 0.5) * R0 * 0.8 + ((y / (R0 * 1.55)) % 2) * R0 * 0.8, jy = y + (r() - 0.5) * R0 * 0.6;
      const d = Math.hypot(jx - W / 2, jy - H * 0.55) / Math.hypot(W / 2, H / 2);
      cell(jx, jy, R0 * (0.7 + r() * 0.25), 0.07 * (1 - d * 0.6), 0.5 * (1 - d * 0.75));
    }
    // the meeting: a T cell (left) touching a thymic epithelial cell that shows MHC (right)
    const cx = W * 0.5, cy = H * 0.74, T = Math.max(R0 * 1.15, Math.min(W * 0.11, 140));
    focus = { x: cx, y: cy }; scene = { tx: cx - T * 1.35, ty: cy, ex: cx + T * 1.55, ey: cy + T * 0.1, T };
    o.globalCompositeOperation = "destination-out"; o.beginPath(); o.ellipse(cx, cy, T * 3.4, T * 1.9, 0, 0, Math.PI * 2); o.fill(); o.globalCompositeOperation = "source-over";
    cell(cx - T * 1.35, cy, T, 0.2, 1);                       // T cell
    cell(cx + T * 1.55, cy + T * 0.1, T * 1.3, 0.14, 1);         // epithelial cell
    o.strokeStyle = "rgba(255,255,255,1)"; o.lineWidth = 8;
    for (let k = -2; k <= 2; k++) {                                // receptors on the T cell
      const a = k * 0.32, bx = cx - T * 1.35 + Math.cos(a) * T, by = cy + Math.sin(a) * T * 0.86;
      const ex = bx + Math.cos(a) * T * 0.28, ey = by + Math.sin(a) * T * 0.28;
      o.beginPath(); o.moveTo(bx, by); o.lineTo(ex, ey); o.moveTo(ex, ey); o.lineTo(ex + Math.cos(a - 0.6) * T * 0.14, ey + Math.sin(a - 0.6) * T * 0.14); o.moveTo(ex, ey); o.lineTo(ex + Math.cos(a + 0.6) * T * 0.14, ey + Math.sin(a + 0.6) * T * 0.14); o.stroke();
    }
    for (let k = -2; k <= 2; k++) {                                // MHC cups on the epithelial cell
      const a = Math.PI + k * 0.3, bx = cx + T * 1.55 + Math.cos(a) * T * 1.3, by = cy + T * 0.1 + Math.sin(a) * T * 1.12;
      o.beginPath(); o.arc(bx - T * 0.08, by, T * 0.09, -Math.PI / 2, Math.PI / 2, true); o.stroke();
    }
    const img = o.getImageData(0, 0, off.width, off.height).data;
    dots = [];
    const rr = rng(5), step = 1;
    for (let y = 0; y < off.height; y += step) for (let x = 0; x < off.width; x += step) {
      const a = img[(y * off.width + x) * 4 + 3] / 255;
      if (a > 0.02 && rr() < Math.min(1, a * 0.75)) {
        const X = (x + rr() * step) / S, Y = (y + rr() * step) / S;
        const g = Math.hypot((X - scene.tx) / 1.45, (Y - scene.ty) / 1.3) < scene.T ? "t" : Math.hypot((X - scene.ex) / 1.5, (Y - scene.ey) / 1.35) < scene.T ? "e" : "";
        dots.push({ x: X, y: Y, s: 0.6 + rr() * 0.9, p: rr() * 6.28, z: rr(), g, ox: 0, oy: 0, vx: 0, vy: 0 });
      }
    }
    for (let k = 0; k < (W * H) / 2600; k++) dots.push({ x: rr() * W, y: rr() * H, s: 0.5 + rr() * 0.6, p: rr() * 6.28, z: rr(), dust: 1, g: "", ox: 0, oy: 0, vx: 0, vy: 0 });
  }
  let prog = 0, raf = 0, visible = true;
  function draw(t = 0) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#0B0B0A"; ctx.fillRect(0, 0, W, H);
    const zoom = 1 + prog * 0.55, fx = focus.x, fy = focus.y, tt = t / 1000, still = reduce;
    // the T cell edges towards the thymic cell, touches, and pulls back: the test, over and over
    const ph = still ? 0.5 : (Math.sin(tt * 0.55) * 0.5 + 0.5) ** 2;
    const tShift = scene ? (ph * 0.2 - 0.05) * scene.T : 0;
    const contact = Math.max(0, (ph - 0.82) / 0.18);
    const breath = still ? 1 : 1 + 0.018 * Math.sin(tt * 0.8);
    // the whole scene leans a little towards the pointer
    mouse.px += ((mouse.on ? (mouse.x - W / 2) / W : 0) - mouse.px) * 0.05;
    mouse.py += ((mouse.on ? (mouse.y - H / 2) / H : 0) - mouse.py) * 0.05;
    const R = Math.max(90, Math.min(W, H) * 0.14), R2 = R * R;
    const cxp = scene ? (scene.tx + scene.T + scene.ex - scene.T * 1.3) / 2 : 0;
    ctx.fillStyle = "#F2F1EC";
    for (const d of dots) {
      let hx = d.x, hy = d.y;
      if (d.g === "t") hx += tShift;
      else if (d.g === "e") { hx = scene.ex + (hx - scene.ex) * breath; hy = scene.ey + (hy - scene.ey) * breath; }
      else if (!still) { hx += Math.sin(tt * 0.5 + d.y * 0.012) * 2.2 * (d.dust ? 2 : 1); hy += Math.cos(tt * 0.4 + d.x * 0.01) * 1.6; }
      const par = 1 + d.z * prog * 0.35;
      let x = fx + (hx - fx) * zoom * par - mouse.px * 24 * (0.4 + d.z);
      let y = fy - H * 0.3 * prog + (hy - fy) * zoom * par - mouse.py * 18 * (0.4 + d.z);
      // pointer: dots scatter away and spring back
      let lit = 0;
      if (!still) {
        const mx = x + d.ox - mouse.x, my = y + d.oy - mouse.y, m2 = mx * mx + my * my;
        if (m2 < R2 && mouse.on) { const m = Math.sqrt(m2) || 1, f = (1 - m / R) ** 2 * 3.5; d.vx += (mx / m) * f; d.vy += (my / m) * f; lit = 1 - m / R; }
        d.vx += -d.ox * 0.08; d.vy += -d.oy * 0.08; d.vx *= 0.84; d.vy *= 0.84; d.ox += d.vx; d.oy += d.vy;
        x += d.ox; y += d.oy;
      }
      if (x < -4 || y < -4 || x > W + 4 || y > H + 4) continue;
      let al = (d.dust ? 0.35 : 0.9) * (still ? 1 : 0.75 + 0.25 * Math.sin(tt * 1.3 + d.p * 3));
      if (contact && scene && Math.abs(d.x - cxp) < scene.T * 0.5 && Math.abs(d.y - scene.ty) < scene.T * 0.9) al = Math.min(1, al + contact * 0.6);
      al = Math.min(1, al + lit * 0.5);
      ctx.globalAlpha = al;
      const sz = d.s * (1 + prog * 0.5) * (1 + lit * 0.9);
      ctx.fillRect(x, y, sz, sz);
    }
    ctx.globalAlpha = 1;
    if (!reduce && visible) raf = requestAnimationFrame(draw);
  }
  const stage = open.querySelector(".open-stage");
  stage.addEventListener("pointermove", (e) => { const b = cv.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; mouse.on = true; });
  stage.addEventListener("pointerleave", () => { mouse.on = false; mouse.x = mouse.y = -9999; });
  stage.addEventListener("pointerdown", (e) => { // a tap or click sends a ripple through the tissue
    const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    for (const d of dots) { const dx = d.x - x, dy = d.y - y, m = Math.hypot(dx, dy) || 1; if (m < 320) { const f = (1 - m / 320) * 14; d.vx += (dx / m) * f; d.vy += (dy / m) * f; } }
  });
  function onScroll() {
    const r = open.getBoundingClientRect(), span = open.offsetHeight - innerHeight;
    prog = reduce ? 0 : Math.min(1, Math.max(0, -r.top / Math.max(1, span)));
    title.style.opacity = String(Math.max(0, 1 - prog * 2.2));
    title.style.transform = `translateY(${-prog * 60}px)`;
    hint.style.opacity = String(Math.max(0, 0.7 - prog * 4));
    cap.style.opacity = String(Math.max(0, Math.min((prog - 0.3) / 0.12, (0.72 - prog) / 0.12, 1)));
    const v = Math.max(0, (prog - 0.78) / 0.22); veil.style.opacity = String(v);
    bar.classList.toggle("on-paper", v > 0.5 || r.bottom < 70);
    if (reduce) draw(0);
  }
  build(); draw(0); onScroll();
  new ResizeObserver(() => { build(); if (reduce) draw(0); }).observe(cv);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(raf); if (visible && !reduce) raf = requestAnimationFrame(draw); }).observe(open);
  addEventListener("scroll", onScroll, { passive: true });

  /* ---------- reading: contents tracking, chapter words drift, reveals ---------- */
  const ids = secs.map((s) => s.id);
  let frame = 0, last = -1;
  const chaps = [...host.querySelectorAll(".chap")];
  const tick = () => {
    frame = 0;
    let idx = -1;
    ids.forEach((id, k) => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < innerHeight * 0.35) idx = k; });
    if (idx !== last) { last = idx; host.querySelectorAll("[data-sec]").forEach((a, k) => { a.classList.toggle("is-on", k === idx); k === idx ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); }); }
    if (!reduce) chaps.forEach((c) => { const r = c.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) c.querySelector(".chap-word").style.setProperty("--dx", `${(r.top / innerHeight - 0.5) * -160}px`); });
  };
  addEventListener("scroll", () => { if (!frame) frame = requestAnimationFrame(tick); }, { passive: true });
  tick();
  host.querySelectorAll(".toc a").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); document.getElementById(a.hash.slice(1))?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); history.replaceState(null, "", a.hash); }));
  host.querySelectorAll("[data-print]").forEach((b) => b.addEventListener("click", () => print()));
  const rise = [...document.querySelectorAll("[data-rise]")];
  if (reduce || new URLSearchParams(location.search).has("still")) rise.forEach((e) => e.classList.add("in"));
  else { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -10% 0px" }); rise.forEach((e) => io.observe(e)); }

  /* ---------- figure viewer ---------- */
  const box = document.createElement("div");
  box.className = "box"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Figure");
  box.innerHTML = `<button class="box-x" type="button" aria-label="Close">×</button><div class="box-in"></div>`;
  document.body.append(box);
  let back = null;
  const close = () => { box.classList.remove("is-open"); document.body.style.overflow = ""; back && back.focus(); };
  box.addEventListener("click", (e) => { if (e.target === box || e.target.closest(".box-x")) close(); });
  addEventListener("keydown", (e) => e.key === "Escape" && box.classList.contains("is-open") && close());
  host.addEventListener("click", (e) => { const b = e.target.closest(".art"); if (!b) return; back = b; box.querySelector(".box-in").innerHTML = b.innerHTML; box.classList.add("is-open"); document.body.style.overflow = "hidden"; box.querySelector(".box-x").focus(); });
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
})();
