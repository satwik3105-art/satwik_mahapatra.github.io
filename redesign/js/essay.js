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
      <div class="open-veil" aria-hidden="true"></div>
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
  const title = open.querySelector(".open-title"), veil = open.querySelector(".open-veil"), hint = open.querySelector(".open-hint");
  /* ---------- live tumour microenvironment, drawn in dots (no labels) ----------
     tumour cell mass · blood vessel with flowing red cells · T cells that leave the
     vessel, crawl to the tumour, hold contact and move on · shape-shifting macrophages ·
     collagen fibres around the mass. Every body is a cloud of points that moves. */
  let W = 0, H = 0, dpr = 1, world = null, focus = { x: 0, y: 0 };
  const mouse = { x: -9999, y: -9999, px: 0, py: 0, on: false };
  function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  const P = (x, y, s, a) => ({ x, y, s, a, ox: 0, oy: 0, vx: 0, vy: 0 });
  // a cell as points: outline ring, faint cytoplasm, dense nucleus (polar coords so it can deform)
  function cellPts(r, R, opt = {}) {
    const pts = [], out = opt.outline ?? 1, nuc = opt.nucleus ?? 0.42, dens = opt.density ?? 1;
    const nO = Math.round(R * 2.4 * dens), nF = Math.round(R * R * 0.045 * dens), nN = Math.round(R * R * 0.09 * dens);
    for (let k = 0; k < nO; k++) { const t = r() * 6.283; pts.push({ t, q: 1 - r() * 0.08, s: 0.7 + r() * 0.8, a: 0.55 + r() * 0.4 * out }); }
    for (let k = 0; k < nF; k++) { const t = r() * 6.283; pts.push({ t, q: Math.sqrt(r()) * 0.92, s: 0.5 + r() * 0.6, a: 0.18 + r() * 0.2 }); }
    const nx = (r() - 0.5) * 0.2, ny = (r() - 0.5) * 0.2;
    for (let k = 0; k < nN; k++) { const t = r() * 6.283, q = Math.sqrt(r()) * nuc; pts.push({ t, q, nx, ny, s: 0.6 + r() * 0.7, a: 0.5 + r() * 0.45 }); }
    return pts.map((p) => ({ ...p, ox: 0, oy: 0, vx: 0, vy: 0 }));
  }
  function buildWorld() {
    const r = rng(23), m = Math.min(W, H);
    const tc = { x: W * (W < 700 ? 0.55 : 0.64), y: H * 0.68 }, Rt = m * (W < 700 ? 0.3 : 0.27);
    focus = { x: tc.x, y: tc.y };
    const tumour = [], n = W < 700 ? 16 : 24, rc = Rt * 0.24;
    for (let i = 0; i < n; i++) {
      const rad = Rt * 0.9 * Math.sqrt((i + 0.6) / n), ang = i * 2.39996 + 0.4;
      tumour.push({ x: tc.x + Math.cos(ang) * rad, y: tc.y + Math.sin(ang) * rad * 0.82, R: rc * (0.8 + r() * 0.35), ph: r() * 6.28, h: [r() * 0.14, r() * 0.1, r() * 6.28, r() * 6.28], pts: cellPts(r, rc, { nucleus: 0.5, density: 1.1 }) });
    }
    // the vessel: a curve from bottom left up towards the top
    const path = (u) => ({ x: -0.06 * W + u * 0.62 * W, y: 1.08 * H - u * 1.1 * H + Math.sin(u * 4.2) * m * 0.05 });
    const walls = [];
    for (let k = 0, N = Math.round(H * 2.2); k < N; k++) {
      const u = r(), a = path(u), b = path(Math.min(1, u + 0.002)), dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, side = r() < 0.5 ? -1 : 1, w = m * 0.045;
      walls.push({ u, side, w: w * (1 + (r() - 0.5) * 0.12), nx: -dy / L, ny: dx / L, s: 0.7 + r() * 0.8, a: 0.55 + r() * 0.4, ox: 0, oy: 0, vx: 0, vy: 0 });
    }
    const rbcs = [];
    for (let k = 0; k < (W < 700 ? 18 : 30); k++) {
      const pts = [];
      for (let j = 0; j < 46; j++) { const t = r() * 6.283, q = j < 34 ? 0.85 + r() * 0.15 : r() * 0.3; pts.push({ t, q, s: 0.6 + r() * 0.6, a: j < 34 ? 0.7 : 0.18, ox: 0, oy: 0, vx: 0, vy: 0 }); }
      rbcs.push({ u: r(), lane: (r() - 0.5) * 1.3, v: 0.03 + r() * 0.025, R: m * 0.012, tilt: r() * 6.28, pts });
    }
    const tcells = [];
    for (let k = 0; k < (W < 700 ? 9 : 15); k++) {
      const a = path(0.2 + r() * 0.6);
      tcells.push({ x: a.x + (r() - 0.5) * 60, y: a.y + (r() - 0.5) * 60, vx: 0, vy: 0, R: m * 0.017 * (0.9 + r() * 0.3), hold: 0, cool: r() * 4, wob: r() * 6.28, pts: cellPts(r, m * 0.017, { nucleus: 0.72, density: 1.4 }) });
    }
    const macs = [];
    for (let k = 0; k < (W < 700 ? 2 : 4); k++) {
      const ang = r() * 6.28;
      macs.push({ x: tc.x + Math.cos(ang) * Rt * 1.45, y: tc.y + Math.sin(ang) * Rt * 1.1, ang, sp: (r() < 0.5 ? -1 : 1) * (0.04 + r() * 0.03), R: m * 0.045, ph: r() * 6.28, pts: cellPts(r, m * 0.045, { nucleus: 0.38, density: 1.5 }) });
    }
    const fibres = [];
    for (let k = 0; k < 14; k++) {
      const base = Rt * (1.08 + r() * 0.5), a0 = r() * 6.28, span = 0.7 + r() * 1.1, pts = [];
      for (let j = 0, N = Math.round(base * span * 0.9); j < N; j++) { const f = r(); pts.push({ f, d: (r() - 0.5) * 3, s: 0.5 + r() * 0.6, a: 0.3 + r() * 0.35, ox: 0, oy: 0, vx: 0, vy: 0 }); }
      fibres.push({ base, a0, span, wav: 4 + r() * 6, ph: r() * 6.28, pts });
    }
    const dust = [];
    for (let k = 0; k < (W * H) / 3200; k++) dust.push({ x: r() * W, y: r() * H, s: 0.5 + r() * 0.5, a: 0.18 + r() * 0.2, p: r() * 6.28, z: r(), ox: 0, oy: 0, vx: 0, vy: 0 });
    world = { tc, Rt, tumour, path, walls, rbcs, tcells, macs, fibres, dust };
  }
  function build() {
    dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    buildWorld();
  }
  let prog = 0, raf = 0, visible = true, lastT = 0;
  function draw(t = 0) {
    const dt = Math.min(0.05, lastT ? (t - lastT) / 1000 : 0.016); lastT = t;
    const tt = t / 1000, still = reduce, w = world;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#0B0B0A"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#F2F1EC";
    const zoom = 1 + prog * 0.7, fx = focus.x, fy = focus.y;
    mouse.px += ((mouse.on ? (mouse.x - W / 2) / W : 0) - mouse.px) * 0.05;
    mouse.py += ((mouse.on ? (mouse.y - H / 2) / H : 0) - mouse.py) * 0.05;
    const RR = Math.max(90, Math.min(W, H) * 0.14), RR2 = RR * RR;
    // one place where a point becomes a pixel: camera, lean, pointer push, twinkle
    const plot = (p, x, y, z, glow = 0) => {
      let X = fx + (x - fx) * zoom * (1 + z * prog * 0.3) - mouse.px * 22 * (0.4 + z);
      let Y = fy - H * 0.25 * prog + (y - fy) * zoom * (1 + z * prog * 0.3) - mouse.py * 16 * (0.4 + z);
      let lit = 0;
      if (!still) {
        if (mouse.on) { const mx = X + p.ox - mouse.x, my = Y + p.oy - mouse.y, m2 = mx * mx + my * my; if (m2 < RR2) { const mm = Math.sqrt(m2) || 1, f = (1 - mm / RR) ** 2 * 3.5; p.vx += (mx / mm) * f; p.vy += (my / mm) * f; lit = 1 - mm / RR; } }
        if (p.ox || p.oy || p.vx || p.vy) { p.vx += -p.ox * 0.08; p.vy += -p.oy * 0.08; p.vx *= 0.84; p.vy *= 0.84; p.ox += p.vx; p.oy += p.vy; if (Math.abs(p.ox) + Math.abs(p.oy) + Math.abs(p.vx) < 0.02) p.ox = p.oy = p.vx = p.vy = 0; }
        X += p.ox; Y += p.oy;
      }
      if (X < -3 || Y < -3 || X > W + 3 || Y > H + 3) return;
      ctx.globalAlpha = Math.min(1, p.a + glow + lit * 0.5);
      const s = p.s * (1 + prog * 0.5) * (1 + lit * 0.9);
      ctx.fillRect(X, Y, s, s);
    };
    const cellAt = (c, cx, cy, R, shape) => { for (const p of c.pts) { const rad = R * p.q * (p.q > 0.95 || p.nx === undefined ? shape(p.t) : 1); const x = cx + Math.cos(p.t) * rad + (p.nx !== undefined ? p.nx * R : 0), y = cy + Math.sin(p.t) * rad + (p.ny !== undefined ? p.ny * R : 0); plot(p, x, y, 0.5, c.glow || 0); } };

    for (const d of w.dust) plot(d, d.x + (still ? 0 : Math.sin(tt * 0.3 + d.p) * 6), d.y + (still ? 0 : Math.cos(tt * 0.25 + d.p) * 4), d.z);
    // collagen around the mass
    for (const f of w.fibres) for (const p of f.pts) {
      const a = f.a0 + f.span * p.f, rad = f.base + Math.sin(p.f * f.wav * 6.28 + f.ph + (still ? 0 : tt * 0.4)) * 6 + p.d;
      plot(p, w.tc.x + Math.cos(a) * rad, w.tc.y + Math.sin(a) * rad * 0.82, 0.3);
    }
    // vessel walls and red cells flowing through
    for (const p of w.walls) { const a = w.path(p.u); plot(p, a.x + p.nx * p.w * p.side, a.y + p.ny * p.w * p.side, 0.2); }
    for (const b of w.rbcs) {
      if (!still) { b.u += b.v * dt; if (b.u > 1.02) b.u -= 1.04; b.tilt += dt * 0.8; }
      const a = w.path(b.u), c = w.path(Math.min(1, b.u + 0.002)), L = Math.hypot(c.x - a.x, c.y - a.y) || 1, nx = -(c.y - a.y) / L, ny = (c.x - a.x) / L, off = b.lane * Math.min(W, H) * 0.026;
      const cx = a.x + nx * off, cy = a.y + ny * off, sq = 0.55 + 0.45 * Math.abs(Math.cos(b.tilt));
      for (const p of b.pts) plot(p, cx + Math.cos(p.t) * b.R * p.q, cy + Math.sin(p.t) * b.R * p.q * sq, 0.2);
    }
    // tumour cells: packed, breathing, each its own irregular shape
    for (const c of w.tumour) {
      const br = still ? 1 : 1 + 0.03 * Math.sin(tt * 0.7 + c.ph);
      cellAt(c, c.x, c.y, c.R * br, (th) => 1 + c.h[0] * Math.sin(3 * th + c.h[2]) + c.h[1] * Math.sin(5 * th + c.h[3] + (still ? 0 : tt * 0.3)));
    }
    // macrophages: orbit the mass slowly, lobes reaching out and pulling back
    for (const mc of w.macs) {
      if (!still) { mc.ang += mc.sp * dt; }
      const x = w.tc.x + Math.cos(mc.ang) * w.Rt * 1.5, y = w.tc.y + Math.sin(mc.ang) * w.Rt * 1.2, ph = mc.ph + (still ? 0 : tt * 0.9);
      cellAt(mc, x, y, mc.R, (th) => 1 + 0.26 * Math.sin(3 * th + ph) + 0.12 * Math.sin(5 * th - ph * 1.3));
    }
    // T cells: crawl from the vessel to the tumour edge, hold contact, move on
    for (const c of w.tcells) {
      if (!still) {
        const dx = w.tc.x - c.x, dy = w.tc.y - c.y, d = Math.hypot(dx, dy) || 1, edge = w.Rt * 0.98 + c.R;
        if (c.hold > 0) { c.hold -= dt; c.vx *= 0.8; c.vy *= 0.8; if (c.hold <= 0) { c.cool = 2 + Math.random() * 3; c.vx = (-dx / d) * 30; c.vy = (-dy / d) * 30; } }
        else {
          c.cool -= dt; c.wob += dt * 2;
          const seek = c.cool > 0 ? -0.2 : 1;
          c.vx += ((dx / d) * 34 * seek + Math.cos(c.wob * 1.3) * 16) * dt; c.vy += ((dy / d) * 34 * seek + Math.sin(c.wob) * 16) * dt;
          const sp = Math.hypot(c.vx, c.vy), max = 52; if (sp > max) { c.vx *= max / sp; c.vy *= max / sp; }
          if (d < edge && c.cool <= 0) { c.hold = 2.5 + Math.random() * 3; }
        }
        c.x += c.vx * dt; c.y += c.vy * dt;
        if (c.x < -80 || c.x > W + 80 || c.y < -80 || c.y > H + 80) { const a = w.path(0.15 + Math.random() * 0.6); c.x = a.x; c.y = a.y; c.vx = c.vy = 0; c.cool = 0; }
      }
      c.glow = c.hold > 0 ? 0.25 + 0.2 * Math.sin(tt * 6) : 0;
      const ang = Math.atan2(c.vy, c.vx), el = Math.min(0.25, Math.hypot(c.vx, c.vy) / 90);
      cellAt(c, c.x, c.y, c.R, (th) => 1 + el * Math.cos(2 * (th - ang)));
    }
    ctx.globalAlpha = 1;
    if (!reduce && visible) raf = requestAnimationFrame(draw);
  }
  const stage = open.querySelector(".open-stage");
  stage.addEventListener("pointermove", (e) => { const b = cv.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; mouse.on = true; });
  stage.addEventListener("pointerleave", () => { mouse.on = false; mouse.x = mouse.y = -9999; });
  stage.addEventListener("pointerdown", (e) => {   // a tap sends a ripple through everything nearby
    const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, w = world;
    const kick = (p, px, py) => { const dx = px - x, dy = py - y, m = Math.hypot(dx, dy) || 1; if (m < 320) { const f = (1 - m / 320) * 12; p.vx += (dx / m) * f; p.vy += (dy / m) * f; } };
    w.dust.forEach((p) => kick(p, p.x, p.y));
    [...w.tumour, ...w.macs, ...w.tcells].forEach((c) => c.pts.forEach((p) => kick(p, c.x ?? w.tc.x, c.y ?? w.tc.y)));
  });
  function onScroll() {
    const r = open.getBoundingClientRect(), span = open.offsetHeight - innerHeight;
    prog = reduce ? 0 : Math.min(1, Math.max(0, -r.top / Math.max(1, span)));
    title.style.opacity = String(Math.max(0, 1 - prog * 2.2));
    title.style.transform = `translateY(${-prog * 60}px)`;
    hint.style.opacity = String(Math.max(0, 0.7 - prog * 4));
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
