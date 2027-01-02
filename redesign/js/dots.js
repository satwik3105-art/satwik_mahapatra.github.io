/* Live dot scenes drawn as white points on black, in the manner of the Ascencia report.
   Each scene builds a "world" of point clouds and moves them every frame; the engine
   handles the camera (scroll zoom), the lean towards the pointer, the push-away and
   spring-back under the cursor, a ripple on tap, and twinkle.
   S.dots(canvas, sceneName, { stage, focus: true }) -> { setProg(p) } */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const pt = (o) => Object.assign({ s: 1, a: 0.7, ox: 0, oy: 0, vx: 0, vy: 0 }, o);
  // a cell as a cloud: outline ring, faint cytoplasm, dense nucleus, in polar coordinates so it can deform
  function cellPts(r, R, opt = {}) {
    const pts = [], nuc = opt.nucleus ?? 0.42, dens = opt.density ?? 1;
    const nO = Math.round(R * 2.4 * dens), nF = Math.round(R * R * 0.045 * dens), nN = Math.round(R * R * 0.09 * dens);
    for (let k = 0; k < nO; k++) pts.push(pt({ t: r() * 6.283, q: 1 - r() * 0.08, s: 0.7 + r() * 0.8, a: 0.55 + r() * 0.4, ring: 1 }));
    for (let k = 0; k < nF; k++) pts.push(pt({ t: r() * 6.283, q: Math.sqrt(r()) * 0.92, s: 0.5 + r() * 0.6, a: 0.18 + r() * 0.2 }));
    const nx = (r() - 0.5) * 0.2, ny = (r() - 0.5) * 0.2;
    for (let k = 0; k < nN; k++) pts.push(pt({ t: r() * 6.283, q: Math.sqrt(r()) * nuc, nx, ny, s: 0.6 + r() * 0.7, a: 0.5 + r() * 0.45 }));
    return pts;
  }
  const drawCell = (plot, c, cx, cy, R, shape, glow = 0, z = 0.5) => {
    for (const p of c.pts) {
      const rad = R * p.q * (p.ring ? shape(p.t) : 1);
      plot(p, cx + Math.cos(p.t) * rad + (p.nx !== undefined ? p.nx * R : 0), cy + Math.sin(p.t) * rad + (p.ny !== undefined ? p.ny * R : 0), z, glow);
    }
  };
  const dust = (r, W, H, per = 3200) => { const d = []; for (let k = 0; k < (W * H) / per; k++) d.push(pt({ x: r() * W, y: r() * H, s: 0.5 + r() * 0.5, a: 0.16 + r() * 0.2, p: r() * 6.28, z: r() })); return d; };
  const plotDust = (plot, w, tt, still) => { for (const d of w.dust) plot(d, d.x + (still ? 0 : Math.sin(tt * 0.3 + d.p) * 6), d.y + (still ? 0 : Math.cos(tt * 0.25 + d.p) * 4), d.z); };

  const scenes = {
    /* Tumour microenvironment. Scale: u ≈ 4 µm. T cell ~9 µm across, red cell ~7.5 µm,
       tumour cell ~20 µm, macrophage 30–50 µm, fibroblast ~60 µm long.
       - an irregular tumour nest with a necrotic, hypoxic core far from the vessel
       - a tortuous capillary of uneven width; red cells pass in near single file, deformed
       - leukocytes roll slowly along the vessel wall, arrest and transmigrate into the stroma
       - T cells crawl along collagen (contact guidance); most stall at the margin (immune exclusion),
         a few infiltrate, hold contact with a tumour cell, and that cell undergoes apoptosis
       - collagen bundles straight and aligned perpendicular to the invasive front; spindle fibroblasts lie along them
       - macrophages gather near the vessel and the tumour margin, extending pseudopods
       - tumour cells at the well-fed rim occasionally divide */
    tme: {
      build(W, H) {
        const r = rng(29), narrow = W < 700, u = Math.min(W, H) / (narrow ? 70 : 92);
        const tc = { x: W * (narrow ? 0.58 : 0.66), y: H * (narrow ? 0.7 : 0.66) }, Rt = u * (narrow ? 22 : 24);
        const hx = [r() * 6.28, r() * 6.28, r() * 6.28];
        const edge = (th) => Rt * (1 + 0.16 * Math.sin(2 * th + hx[0]) + 0.1 * Math.sin(3 * th + hx[1]) + 0.06 * Math.sin(5 * th + hx[2]));
        const inside = (x, y, pad = 0) => { const dx = x - tc.x, dy = (y - tc.y) / 0.85, th = Math.atan2(dy, dx); return Math.hypot(dx, dy) < edge(th) - pad; };
        // the vessel: enters from the left, winds through the stroma and grazes the tumour rim
        const vp = (t) => ({ x: -0.05 * W + t * (tc.x - Rt * 0.2 + 0.05 * W), y: H * 0.22 + t * (tc.y - Rt * 0.95 - H * 0.22) + Math.sin(t * 7.5) * u * 6 + Math.sin(t * 2.3) * u * 5 });
        const vw = (t) => u * (1.45 + 0.35 * Math.sin(t * 9 + 1) + (t > 0.8 ? (t - 0.8) * 3 : 0));   // uneven, dilating near the tumour
        const necroC = { x: tc.x + Rt * 0.25, y: tc.y + Rt * 0.2 };  // farthest from the vessel
        const tumour = [], rc = u * 2.4;
        for (let tries = 0; tries < 5000 && tumour.length < (narrow ? 80 : 130); tries++) {
          const x = tc.x + (r() * 2 - 1) * Rt * 1.3, y = tc.y + (r() * 2 - 1) * Rt * 1.2;
          if (!inside(x, y, rc * 0.5)) continue;
          if (tumour.some((c) => Math.hypot(c.x - x, c.y - y) < rc * 1.72)) continue;
          const nd = Math.hypot(x - necroC.x, y - necroC.y) / Rt;
          tumour.push({ x, y, R: rc * (0.85 + r() * 0.3), ph: r() * 6.28, h: [r() * 0.12, r() * 0.08, r() * 6.28, r() * 6.28], necro: nd < 0.32, hyp: Math.max(0, 1 - nd / 0.55), state: "live", t: 0, pts: cellPts(r, rc, { nucleus: 0.48, density: 1 }) });
        }
        // collagen: straight bundles, aligned perpendicular to the front near the tumour, looser further out
        const fibres = [];
        for (let k = 0; k < (narrow ? 26 : 44); k++) {
          const th = r() * 6.28, d0 = edge(th) * (1.02 + r() * 0.12), tang = k % 5 < 2;   // most bundles run out from the front (invasive edge); some wrap along it
          const len = u * (tang ? 12 + r() * 10 : 8 + r() * 14), ang = tang ? th + Math.PI / 2 + (r() - 0.5) * 0.25 : th + (r() - 0.5) * 0.35;
          const x0 = tc.x + Math.cos(th) * d0 - (tang ? Math.cos(ang) * len / 2 : 0), y0 = tc.y + Math.sin(th) * d0 * 0.85 - (tang ? Math.sin(ang) * len / 2 : 0), pts = [];
          for (let j = 0, N = Math.round(len * 0.9); j < N; j++) { const f = r(); pts.push(pt({ f, d: (r() - 0.5) * u * 0.5, s: 0.5 + r() * 0.5, a: 0.22 + r() * 0.25 })); }
          fibres.push({ x0, y0, ang, len, ph: r() * 6.28, pts });
        }
        for (let k = 0; k < (narrow ? 8 : 14); k++) { const x0 = r() * W, y0 = r() * H, ang = r() * 6.28, len = u * (20 + r() * 25), pts = []; if (inside(x0, y0, -u * 4)) continue; for (let j = 0, N = Math.round(len * 0.7); j < N; j++) pts.push(pt({ f: r(), d: (r() - 0.5) * u * 0.5, s: 0.5 + r() * 0.4, a: 0.15 + r() * 0.18 })); fibres.push({ x0, y0, ang, len, ph: r() * 6.28, pts }); }
        // cancer-associated fibroblasts: spindles lying along bundles
        const cafs = fibres.slice(0, narrow ? 7 : 12).map((f) => { const pts = []; const L = u * 7, wd = u * 0.9; for (let j = 0; j < 70; j++) { const a = r() * 6.283, q = Math.sqrt(r()); pts.push(pt({ lx: Math.cos(a) * q * L * (j < 45 ? 1 : 0.35), ly: Math.sin(a) * q * wd * (j < 45 ? 1 : 0.7), s: 0.5 + r() * 0.6, a: j < 45 ? 0.35 + r() * 0.25 : 0.6 + r() * 0.3 })); } return { f, at: 0.3 + r() * 0.5, ph: r() * 6.28, pts }; });
        // vessel wall: endothelium with flat elongated nuclei
        const wall = [];
        for (let k = 0, N = Math.round(W * 1.6); k < N; k++) wall.push(pt({ t: r(), side: r() < 0.5 ? -1 : 1, j: (r() - 0.5) * 0.18, s: 0.6 + r() * 0.6, a: 0.45 + r() * 0.35 }));
        for (let k = 0; k < 26; k++) { const t = r(), side = r() < 0.5 ? -1 : 1; for (let j = 0; j < 14; j++) wall.push(pt({ t: t + (r() - 0.5) * 0.012, side, j: 0.12 + (r() - 0.5) * 0.12, s: 0.7 + r() * 0.5, a: 0.75 })); }
        const rbcs = [];
        for (let k = 0; k < (narrow ? 16 : 26); k++) { const pts = []; for (let j = 0; j < 40; j++) pts.push(pt({ t: r() * 6.283, q: j < 30 ? 0.85 + r() * 0.15 : r() * 0.35, s: 0.6 + r() * 0.5, a: j < 30 ? 0.7 : 0.2 })); rbcs.push({ t: k / (narrow ? 16 : 26) + r() * 0.02, lane: (r() - 0.5) * 0.5, v: 0.05 + r() * 0.01, pts }); }
        // leukocytes: rolling in the vessel, or already crawling in the stroma
        const tcells = [];
        const addT = (inVessel) => {
          const c = { R: u * 1.15, wob: r() * 6.28, hold: 0, cool: 0, pts: cellPts(r, u * 1.15, { nucleus: 0.72, density: 1.6 }), vx: 0, vy: 0, mode: inVessel ? "roll" : "crawl", t: r() * 0.7, side: r() < 0.5 ? -1 : 1, arrestAt: 0.2 + r() * 0.6, stall: r() < 0.7, target: null };
          if (!inVessel) { const th = r() * 6.28, d = edge(th) + u * (4 + r() * 14); c.x = tc.x + Math.cos(th) * d; c.y = tc.y + Math.sin(th) * d * 0.85; }
          tcells.push(c);
        };
        for (let k = 0; k < (narrow ? 4 : 6); k++) addT(true);
        for (let k = 0; k < (narrow ? 8 : 14); k++) addT(false);
        const macs = [];
        for (let k = 0; k < (narrow ? 3 : 5); k++) { const near = k % 2 ? vp(0.3 + r() * 0.5) : (() => { const th = r() * 6.28, d = edge(th) + u * 4; return { x: tc.x + Math.cos(th) * d, y: tc.y + Math.sin(th) * d * 0.85 }; })(); macs.push({ x: near.x + (r() - 0.5) * u * 8, y: near.y + u * 5 + (r() - 0.5) * u * 6, R: u * (3.2 + r() * 1.2), ph: r() * 6.28, dir: r() * 6.28, pts: cellPts(r, u * 3.6, { nucleus: 0.34, density: 1.2 }) }); }
        return { focus: tc, u, tc, Rt, edge, inside, vp, vw, tumour, fibres, cafs, wall, rbcs, tcells, macs, dust: dust(r, W, H, 4200), clock: 0 };
      },
      frame(w, plot, dt, tt, still, W, H) {
        const u = w.u;
        if (!still) w.clock += dt;
        plotDust(plot, w, tt, still);
        // collagen and fibroblasts
        for (const f of w.fibres) { const c = Math.cos(f.ang), s = Math.sin(f.ang); for (const p of f.pts) { const L = f.len * p.f, wv = Math.sin(p.f * 9 + f.ph + (still ? 0 : tt * 0.3)) * u * 0.25; plot(p, f.x0 + c * L - s * (p.d + wv), f.y0 + s * L + c * (p.d + wv), 0.3); } }
        for (const k of w.cafs) { const f = k.f, L = f.len * k.at + (still ? 0 : Math.sin(tt * 0.15 + k.ph) * u * 1.5), c = Math.cos(f.ang), s = Math.sin(f.ang), x = f.x0 + c * L, y = f.y0 + s * L; for (const p of k.pts) plot(p, x + c * p.lx - s * p.ly, y + s * p.lx + c * p.ly, 0.35); }
        // the vessel and what flows in it
        const frameAt = (t) => { const a = w.vp(t), b = w.vp(Math.min(1, t + 0.002)), L = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: a.x, y: a.y, nx: -(b.y - a.y) / L, ny: (b.x - a.x) / L, tx: (b.x - a.x) / L, ty: (b.y - a.y) / L }; };
        for (const p of w.wall) { if (p.t < 0 || p.t > 1) continue; const f = frameAt(p.t), wd = w.vw(p.t) * (1 + p.j); plot(p, f.x + f.nx * wd * p.side, f.y + f.ny * wd * p.side, 0.2); }
        for (const b of w.rbcs) {
          if (!still) { b.t += b.v * dt * (1.3 - w.vw(b.t) / u * 0.25); if (b.t > 1.02) b.t -= 1.04; }
          if (b.t < 0 || b.t > 1) continue;
          const f = frameAt(b.t), wd = w.vw(b.t), R = u * 0.95, narrowV = wd < u * 1.5;
          const cx = f.x + f.nx * b.lane * (wd - R), cy = f.y + f.ny * b.lane * (wd - R);
          for (const p of b.pts) {   // biconcave disc; in narrow segments it folds into a parachute shape
            let lx = Math.cos(p.t) * R * p.q, ly = Math.sin(p.t) * R * p.q * 0.55;
            if (narrowV) { ly *= 1.5; lx = lx * 0.75 - Math.abs(ly) * 0.5; }
            plot(p, cx + f.tx * lx + f.nx * ly, cy + f.ty * lx + f.ny * ly, 0.2);
          }
        }
        // tumour nest
        for (const c of w.tumour) {
          if (c.necro) {   // necrotic core: no membrane, scattered nuclear debris, barely lit
            for (const p of c.pts) if (!p.ring && p.nx !== undefined && p.q < 0.4) plot(p, c.x + Math.cos(p.t * 3) * c.R * p.q * 1.6, c.y + Math.sin(p.t * 3) * c.R * p.q * 1.6, 0.5, -0.35);
            continue;
          }
          if (!still && c.state === "live" && !c.hyp && Math.random() < dt * 0.012) { c.state = "mitosis"; c.t = 0; }
          if (c.state !== "live") c.t += still ? 0 : dt;
          if (c.state === "mitosis") {   // elongate, nucleus splits into two, cleavage, round up again
            const k = Math.min(1, c.t / 4), el = Math.sin(k * Math.PI) * 0.45, split = Math.min(1, Math.max(0, (k - 0.3) / 0.4));
            for (const p of c.pts) {
              let x, y;
              if (p.nx !== undefined) { const side = p.t < Math.PI ? 1 : -1; const rr = c.R * p.q * (1 - split * 0.35); x = c.x + Math.cos(p.t) * rr * 0.6 + side * split * c.R * 0.55; y = c.y + Math.sin(p.t) * rr * 0.6; }
              else { const pinch = 1 - split * 0.5 * Math.abs(Math.sin(p.t)) ** 6 * 0; const rad = c.R * p.q * (p.ring ? 1 - 0.35 * split * Math.exp(-((Math.cos(p.t)) ** 2) * 12) : 1); x = c.x + Math.cos(p.t) * rad * (1 + el); y = c.y + Math.sin(p.t) * rad * (1 - el * 0.5) * pinch; }
              plot(p, x, y, 0.5, 0.1);
            }
            if (c.t > 4) { c.state = "live"; }
            continue;
          }
          if (c.state === "apoptosis") {   // shrink, bleb, fragment into apoptotic bodies, fade
            const k = Math.min(1, c.t / 5);
            for (const p of c.pts) { const frag = Math.floor(p.t * 1.3), fx = Math.cos(frag * 1.9) * c.R * 0.6 * k, fy = Math.sin(frag * 1.9) * c.R * 0.6 * k, rad = c.R * p.q * (1 - 0.45 * k); plot(p, c.x + fx + Math.cos(p.t) * rad * 0.7, c.y + fy + Math.sin(p.t) * rad * 0.7, 0.5, -0.5 * k); }
            if (c.t > 9) { c.state = "live"; c.t = 0; }   // the gap is refilled by a neighbour's division
            continue;
          }
          const br = still ? 1 : 1 + 0.02 * Math.sin(tt * 0.6 + c.ph);
          drawCell(plot, c, c.x, c.y, c.R * br, (th) => 1 + c.h[0] * Math.sin(3 * th + c.h[2]) + c.h[1] * Math.sin(4 * th + c.h[3]), -0.3 * c.hyp);
        }
        // macrophages: slow amoeboid crawl, pseudopods extend and retract
        for (const m of w.macs) {
          if (!still) { m.dir += (Math.sin(tt * 0.2 + m.ph) * 0.3) * dt; m.x += Math.cos(m.dir) * u * 0.6 * dt; m.y += Math.sin(m.dir) * u * 0.6 * dt; }
          const ph = m.ph + (still ? 0 : tt * 0.5);
          drawCell(plot, m, m.x, m.y, m.R, (th) => 1 + 0.35 * Math.max(0, Math.cos(th - m.dir)) ** 3 * (0.6 + 0.4 * Math.sin(ph)) + 0.12 * Math.sin(3 * th + ph) + 0.08 * Math.sin(5 * th - ph));
        }
        // leukocytes
        for (const c of w.tcells) {
          if (!still) {
            if (c.mode === "roll") {   // rolling slowly along the wall, then arrest and diapedesis
              c.t += 0.012 * dt;
              const f = frameAt(Math.min(1, c.t)), wd = w.vw(c.t);
              c.x = f.x + f.nx * (wd - c.R * 0.9) * c.side; c.y = f.y + f.ny * (wd - c.R * 0.9) * c.side;
              if (c.t > c.arrestAt) { c.mode = "cross"; c.k = 0; c.nx = f.nx * c.side; c.ny = f.ny * c.side; }
            } else if (c.mode === "cross") {
              c.k += dt / 4; c.x += c.nx * u * 0.9 * dt; c.y += c.ny * u * 0.9 * dt;
              if (c.k > 1) c.mode = "crawl";
            } else {
              // crawl: drift towards the tumour, steered along the nearest collagen direction
              const dx = w.tc.x - c.x, dy = w.tc.y - c.y, d = Math.hypot(dx, dy) || 1;
              const margin = !w.inside(c.x, c.y, -u * 2.5), deep = w.inside(c.x, c.y, u * 2);
              c.wob += dt;
              let ax = (dx / d), ay = (dy / d);
              if (c.stall && margin === false && !deep) { ax = -ay * 0.9; ay = (dx / d) * 0.9; }   // excluded: patrols the margin
              if (c.hold > 0) { c.hold -= dt; c.vx *= 0.85; c.vy *= 0.85; if (c.hold <= 0 && c.target) { c.target.state = "apoptosis"; c.target.t = 0; c.target = null; c.cool = 6; } }
              else {
                c.cool -= dt;
                c.vx += (ax * u * 2.2 + Math.cos(c.wob * 1.7) * u * 1.2) * dt; c.vy += (ay * u * 2.2 + Math.sin(c.wob * 1.3) * u * 1.2) * dt;
                const sp = Math.hypot(c.vx, c.vy), max = u * 1.6; if (sp > max) { c.vx *= max / sp; c.vy *= max / sp; }
                if (!c.stall && deep && c.cool <= 0) { const tgt = w.tumour.find((q) => q.state === "live" && !q.necro && Math.hypot(q.x - c.x, q.y - c.y) < q.R + c.R * 1.2); if (tgt) { c.target = tgt; c.hold = 6 + Math.random() * 4; } }
                if (deep && Math.hypot(c.x - w.tc.x, c.y - w.tc.y) < w.Rt * 0.4) { c.vx -= (dx / d) * u * 3 * dt; c.vy -= (dy / d) * u * 3 * dt; }
              }
              c.x += c.vx * dt; c.y += c.vy * dt;
              if (c.x < -60 || c.x > W + 60 || c.y < -60 || c.y > H + 60) { c.mode = "roll"; c.t = 0; c.arrestAt = 0.2 + Math.random() * 0.6; c.vx = c.vy = 0; }
            }
          }
          const ang = Math.atan2(c.vy, c.vx), el = c.mode === "crawl" ? Math.min(0.35, Math.hypot(c.vx, c.vy) / (u * 3)) : c.mode === "cross" ? 0.4 : 0;
          const glow = c.hold > 0 ? 0.2 + 0.15 * Math.sin(tt * 4) : 0;
          drawCell(plot, c, c.x, c.y, c.R, (th) => 1 + el * Math.cos(2 * (th - ang)) + (c.mode === "crawl" ? 0.15 * Math.max(0, Math.cos(th - ang)) ** 4 : 0), glow);
        }
      },
    },

    /* neurons: branching dendrites and axons, with impulses travelling along them */
    neurons: {
      build(W, H) {
        const r = rng(41), m = Math.min(W, H), n = W < 700 ? 5 : 9, cells = [];
        for (let k = 0; k < n; k++) {
          const x = W * (0.08 + 0.84 * ((k + 0.5) / n)) + (r() - 0.5) * W * 0.06, y = H * (0.2 + r() * 0.65), R = m * (0.016 + r() * 0.01);
          const branches = [];
          const grow = (x0, y0, ang, len, depth, isAxon) => {
            const pts = [], segs = Math.round(len / 3);
            let x1 = x0, y1 = y0, a = ang;
            const path = [];
            for (let s = 0; s <= segs; s++) { path.push({ x: x1, y: y1 }); a += (r() - 0.5) * 0.18; x1 += Math.cos(a) * 3; y1 += Math.sin(a) * 3; }
            path.forEach((q, s) => { const f = s / segs; for (let j = 0; j < (isAxon ? 1 : 1); j++) pts.push(pt({ x: q.x + (r() - 0.5) * 1.6, y: q.y + (r() - 0.5) * 1.6, f, s: 0.6 + r() * 0.6 * (1 - f * 0.5), a: (isAxon ? 0.55 : 0.5) * (1 - f * 0.55) + 0.15 })); });
            const b = { path, pts, isAxon, len, pulse: r() * 3, speed: isAxon ? 0.5 : 0.9 };
            branches.push(b);
            if (depth > 0) { const cnt = isAxon ? 1 : 2; for (let c = 0; c < cnt; c++) { const at = path[Math.round(path.length * (0.5 + r() * 0.45)) - 1]; grow(at.x, at.y, a + (r() - 0.5) * 1.4, len * (0.45 + r() * 0.2), depth - 1, isAxon); } }
          };
          const nd = 4 + Math.floor(r() * 3);
          for (let d = 0; d < nd; d++) grow(x, y, -Math.PI / 2 + (r() - 0.5) * 2.6 + (d % 2 ? 0.4 : -0.4), m * (0.12 + r() * 0.1), 2, false);
          grow(x, y, Math.PI / 2 + (r() - 0.5) * 0.8, m * (0.35 + r() * 0.25), 2, true);
          cells.push({ x, y, R, branches, fire: r() * 5, period: 3 + r() * 4, pts: cellPts(r, R, { nucleus: 0.55, density: 1.6 }), ph: r() * 6.28 });
        }
        return { focus: { x: W / 2, y: H / 2 }, cells, dust: dust(r, W, H, 2600) };
      },
      frame(w, plot, dt, tt, still) {
        plotDust(plot, w, tt, still);
        for (const c of w.cells) {
          if (!still) { c.fire -= dt; if (c.fire <= 0) { c.fire = c.period * (0.7 + Math.random() * 0.6); c.t0 = tt; } }
          const since = c.t0 === undefined ? 99 : tt - c.t0;
          for (const b of c.branches) {
            // an impulse: a bright band that runs along the axon away from the soma, or along dendrites towards it
            // dendrites: synaptic input spreads towards the soma and fades on the way (passive, decremental);
            // then the axon fires from its initial segment and the spike runs out without fading
            const head = b.isAxon ? (since - 0.9) * 0.7 : 1 - since * 1.2;
            const amp = b.isAxon ? 0.65 : 0.5 * Math.max(0, 0.3 + 0.7 * head);
            for (const p of b.pts) {
              const sway = still ? 0 : Math.sin(tt * 0.6 + p.f * 4 + c.ph) * 1.5 * p.f;
              const g = !still && since < 3.5 && head >= 0 && head <= 1.05 && Math.abs(p.f - head) < 0.07 ? amp * (1 - Math.abs(p.f - head) / 0.07) : 0;
              plot(p, p.x + sway, p.y, 0.5, g);
            }
          }
          const sf = since - 0.8, glow = !still && sf > 0 && sf < 0.35 ? 0.45 * (1 - sf / 0.35) : 0;
          drawCell(plot, c, c.x, c.y, c.R * (1 + glow * 0.2), (th) => 1 + 0.08 * Math.sin(3 * th + c.ph), glow);
        }
      },
    },

    /* diatoms. Centric valves: concentric areolae and radial striae; they sink slowly and turn.
       Pennate valves: elongate, a central raphe along the long axis, striae running across it;
       raphid pennates glide along their long axis, stopping and reversing. */
    diatoms: {
      build(W, H) {
        const r = rng(7), m = Math.min(W, H), items = [];
        for (let k = 0; k < (W < 700 ? 9 : 16); k++) {
          const centric = r() < 0.45, pts = [];
          if (centric) {
            const R = m * (0.045 + r() * 0.05), ribs = 56 + Math.floor(r() * 24);
            for (let j = 0; j < R * 5; j++) pts.push(pt({ lx: 0, ly: 0, t: r() * 6.283, q: 1, s: 0.7 + r() * 0.6, a: 0.75 }));
            for (let b = 0; b < ribs; b++) { const t = (b / ribs) * 6.283; for (let j = 0; j < 9; j++) pts.push(pt({ t, q: 0.28 + j * 0.08, s: 0.6 + r() * 0.5, a: 0.4 + r() * 0.3 })); }
            for (let j = 0; j < R * 1.5; j++) pts.push(pt({ t: r() * 6.283, q: r() * 0.2, s: 0.5 + r() * 0.5, a: 0.3 }));
            pts.forEach((p) => { p.lx = Math.cos(p.t) * R * p.q; p.ly = Math.sin(p.t) * R * p.q; });
            items.push({ centric, x: r() * W, y: r() * H, rot: r() * 6.28, vr: (r() - 0.5) * 0.08, vx: (r() - 0.5) * 3, vy: 3 + r() * 4, z: r(), R, pts });
          } else {
            const L = m * (0.08 + r() * 0.07), Wd = L * (0.16 + r() * 0.08), n = Math.round(L / 3.2);
            for (let j = 0; j < L * 3; j++) { const t = r() * 6.283; pts.push(pt({ lx: Math.cos(t) * L, ly: Math.sin(t) * Wd * (1 - 0.15 * Math.cos(t) ** 8), s: 0.7 + r() * 0.5, a: 0.75 })); }
            for (let j = 0; j < L * 1.6; j++) { const x = (r() * 2 - 1) * L * 0.9; if (Math.abs(x) < L * 0.05) continue; pts.push(pt({ lx: x, ly: (r() - 0.5) * 1.4, s: 0.6 + r() * 0.4, a: 0.6 })); }   // raphe
            for (let b = -n; b <= n; b++) { const x = (b / n) * L * 0.9, half = Wd * Math.sqrt(Math.max(0, 1 - (x / L) ** 2)) * 0.92; for (let j = 0; j < 6; j++) { const y = (0.18 + (j / 6) * 0.8) * half; pts.push(pt({ lx: x, ly: y, s: 0.5 + r() * 0.4, a: 0.45 })); pts.push(pt({ lx: x, ly: -y, s: 0.5 + r() * 0.4, a: 0.45 })); } }
            for (let j = 0; j < 20; j++) pts.push(pt({ lx: (r() - 0.5) * L * 0.1, ly: (r() - 0.5) * Wd * 0.5, s: 0.7, a: 0.6 }));   // central nodule
            items.push({ centric, x: r() * W, y: r() * H, rot: r() * 6.28, z: r(), L, glide: 0, dir: r() < 0.5 ? 1 : -1, run: 2 + r() * 4, pts });
          }
        }
        return { focus: { x: W / 2, y: H / 2 }, items, dust: dust(r, W, H, 2400) };
      },
      frame(w, plot, dt, tt, still, W, H) {
        plotDust(plot, w, tt, still);
        for (const d of w.items) {
          if (!still) {
            if (d.centric) { d.rot += d.vr * dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.y > H + d.R * 2) { d.y = -d.R * 2; d.x = Math.random() * W; } }
            else { d.run -= dt; const sp = d.run > 0 ? d.L * 0.12 : 0; if (d.run < -1) { d.run = 2 + Math.random() * 4; d.dir *= -1; } d.x += Math.cos(d.rot) * sp * d.dir * dt; d.y += Math.sin(d.rot) * sp * d.dir * dt; d.rot += (Math.random() - 0.5) * 0.02 * dt; if (d.x < -200) d.x = W + 150; if (d.x > W + 200) d.x = -150; if (d.y < -200) d.y = H + 150; if (d.y > H + 200) d.y = -150; }
          }
          const c = Math.cos(d.rot), s = Math.sin(d.rot);
          for (const p of d.pts) plot(p, d.x + p.lx * c - p.ly * s, d.y + p.lx * s + p.ly * c, d.z);
        }
      },
    },

    /* a bacterial colony: rod cells grow longer and divide in two (binary fission);
       growth happens mostly at the rim, where nutrients reach, so the edge advances outward */
    colony: {
      build(W, H) {
        const r = rng(19), m = Math.min(W, H), u = m / 90;
        const mk = (x, y, ang, gen) => { const pts = []; for (let j = 0; j < 14; j++) pts.push(pt({ f: j / 13 - 0.5, side: (r() - 0.5) * 0.7, s: 0.7 + r() * 0.5, a: 0.55 + r() * 0.3 })); return { x, y, ang, len: u * 2, grow: r(), gen, pts }; };
        const founders = W < 700 ? 1 : 2, cells = [];
        for (let f = 0; f < founders; f++) cells.push(mk(W * (founders === 1 ? 0.5 : 0.38 + f * 0.26), H * 0.58, r() * 6.28, 0));
        const w = { focus: { x: W / 2, y: H * 0.58 }, u, cells, mk, dust: dust(r, W, H, 3000), T: 0, cap: W < 700 ? 450 : 900 };
        for (let k = 0; k < 420; k++) this.frame(w, () => {}, 0.1, k * 0.1, false);   // start from a colony that has already grown for a while
        return w;
      },
      frame(w, plot, dt, tt, still) {
        plotDust(plot, w, tt, still);
        const u = w.u;
        if (!still) {
          w.T += dt;
                    const cx = w.focus.x, cy = w.focus.y;
          const add = [];
          for (const c of w.cells) {
            const d = Math.hypot(c.x - cx, c.y - cy), rim = Math.max(...[1]) && d;   // distance from centre
            const maxD = w.cells.reduce((m, q) => Math.max(m, Math.hypot(q.x - cx, q.y - cy)), 1);
            const fed = Math.max(0.08, (d / maxD) ** 2);   // cells near the edge grow fastest
            c.len += u * 1.2 * fed * dt * (w.cells.length < w.cap ? 1 : 0);
            if (c.len > u * 4) {   // divide: two daughters end to end, pushed slightly apart
              const hx = Math.cos(c.ang) * u, hy = Math.sin(c.ang) * u;
              c.len = u * 2; c.x -= hx; c.y -= hy;
              add.push(w.mk(c.x + hx * 2.1, c.y + hy * 2.1, c.ang + (Math.random() - 0.5) * 0.5, c.gen + 1));
            }
          }
          w.cells.push(...add);
          // crowding pushes cells outward so the colony spreads
          for (let k = 0; k < w.cells.length; k++) { const a = w.cells[k]; for (let j = k + 1; j < w.cells.length; j += 3) { const b = w.cells[j], dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy; if (d2 < (u * 2.2) ** 2 && d2 > 0.01) { const d = Math.sqrt(d2), f = (u * 2.2 - d) * 0.5; a.x -= (dx / d) * f; a.y -= (dy / d) * f; b.x += (dx / d) * f; b.y += (dy / d) * f; } } }
        }
        for (const c of w.cells) { const co = Math.cos(c.ang), si = Math.sin(c.ang); for (const p of c.pts) plot(p, c.x + co * c.len * p.f - si * p.side * u * 0.9, c.y + si * c.len * p.f + co * p.side * u * 0.9, 0.4); }
      },
    },

    /* one cell dividing, over and over: prophase (chromosomes condense), metaphase (they line up
       on the plate, spindle from two poles), anaphase (sister chromatids pulled apart),
       telophase and cytokinesis (furrow pinches, two nuclei reform), then the daughters relax */
    mitosis: {
      build(W, H) {
        const r = rng(13), m = Math.min(W, H), R = m * (W < 700 ? 0.24 : 0.21), cx = W / 2, cy = H * 0.4;
        const mem = [], cyto = [], chrom = [], spindle = [], nmem = [];
        for (let k = 0; k < R * 6; k++) mem.push(pt({ t: r() * 6.283, s: 0.8 + r() * 0.8, a: 0.7 + r() * 0.3 }));
        for (let k = 0; k < R * R * 0.05; k++) cyto.push(pt({ t: r() * 6.283, q: Math.sqrt(r()) * 0.95, s: 0.5 + r() * 0.6, a: 0.18 + r() * 0.2 }));
        for (let k = 0; k < R * 3; k++) nmem.push(pt({ t: r() * 6.283, s: 0.7 + r() * 0.5, a: 0.6 }));
        const nC = 8;
        for (let c = 0; c < nC; c++) { const ox = (r() - 0.5) * R * 0.5, oy = (r() - 0.5) * R * 0.5, y0 = ((c + 0.5) / nC - 0.5) * R * 0.85, ang = r() * 6.28; for (let j = 0; j < 90; j++) chrom.push(pt({ c, ox, oy, y0, ang, arm: (j % 2 ? 1 : -1), f: r() - 0.5, s: 0.9 + r() * 0.7, a: 0.9 })); }
        for (let k = 0; k < 16; k++) for (let j = 0; j < 30; j++) spindle.push(pt({ k, f: j / 29, side: k < 8 ? -1 : 1, lane: ((k % 8) / 7 - 0.5) * R * 0.85, s: 0.5 + r() * 0.3, a: 0.3 }));
        return { focus: { x: cx, y: cy }, cx, cy, R, mem, cyto, chrom, spindle, nmem, dust: dust(r, W, H, 3600), T: 0 };
      },
      frame(w, plot, dt, tt, still) {
        plotDust(plot, w, tt, still);
        if (!still) w.T += dt;
        const T = still ? 7.5 : w.T % 16, R = w.R, cx = w.cx, cy = w.cy;
        const ease = (a, b) => Math.min(1, Math.max(0, (T - a) / (b - a)));
        const condense = ease(1, 4), align = ease(4, 6.5), pull = ease(7.5, 10), furrow = ease(9.5, 13), relax = ease(14, 16);
        const sep = pull * R * 0.55 + furrow * R * 0.25;
        const spindleOn = Math.min(condense, 1 - furrow);
        for (const p of w.mem) {   // membrane: round, elongates in anaphase, pinched by the cleavage furrow
          const el = 1 + pull * 0.35 + furrow * 0.25 - relax * 0.6, pinch = 1 - furrow * (1 - relax) * 0.92 * Math.exp(-(Math.cos(p.t) ** 2) * 10);
          plot(p, cx + Math.cos(p.t) * R * el, cy + Math.sin(p.t) * R * pinch * (1 - pull * 0.1), 0.5);
        }
        for (const p of w.cyto) plot(p, cx + Math.cos(p.t) * R * p.q * (1 + pull * 0.35), cy + Math.sin(p.t) * R * p.q * 0.9, 0.5);
        for (const p of w.nmem) {   // nuclear envelope breaks down in prophase and reforms around each daughter set
          const gone = Math.min(1, condense * 1.4), back = ease(11, 13.5);
          const a0 = p.a; p.a = 0.6 * Math.max(1 - gone, back);
          const half = p.t < Math.PI ? 1 : -1, r0 = R * 0.45 * (1 - back * 0.35);
          plot(p, cx + (back > 0 ? half * sep : 0) + Math.cos(p.t * (back > 0 ? 2 : 1)) * r0, cy + Math.sin(p.t * (back > 0 ? 2 : 1)) * r0, 0.5);
          p.a = a0;
        }
        for (const p of w.spindle) {   // microtubules from two poles to the chromosomes
          const a0 = p.a; p.a = 0.45 * spindleOn;
          const pole = cx + p.side * (R * 0.8 + pull * R * 0.3), x = pole + (cx + p.side * sep * 0.9 - pole) * p.f, y = cy + p.lane * p.f * (1 - pull * 0.3);
          plot(p, x, y, 0.5); p.a = a0;
        }
        for (const p of w.chrom) {   // chromatin → condensed X-shaped chromosomes → metaphase plate → pulled apart
          const spreadX = cx + p.ox * (1 - align), spreadY = cy + p.oy * (1 - align) + p.y0 * align;
          const len = R * (0.05 + condense * 0.09), tilt = p.ang * (1 - align) + Math.PI / 2 * align;
          const loose = (1 - condense) * R * 0.25;
          let x = spreadX + Math.cos(tilt + p.arm * 0.35) * len * p.f * 2 + Math.cos(p.f * 40 + p.c) * loose;
          let y = spreadY + Math.sin(tilt + p.arm * 0.35) * len * p.f * 2 + Math.sin(p.f * 37 + p.c) * loose;
          x += p.arm * sep; // sister chromatids go to opposite poles
          x = cx + (x - cx) * (1 - relax * 0) ; if (relax) { const r0 = ((p.c + p.f) % 1) * R * 0.3; x += (Math.cos(p.f * 50) * r0 - 0) * relax * 0.5; }
          plot(p, x, y, 0.5, 0.15 * condense * (1 - relax));
        }
        if (!still && w.T > 16) w.T -= 16;
      },
    },
  };
  function dots(canvas, name, opt = {}) {
    const ctx = canvas.getContext("2d"), scene = scenes[name], stage = opt.stage || canvas.parentElement;
    let bg = "#0B0B0A", ink = "#F2F1EC";
    const colours = () => { const cs = getComputedStyle(canvas); bg = cs.getPropertyValue("--stage-bg").trim() || bg; ink = cs.getPropertyValue("--stage-dot").trim() || ink; if (reduce) draw(0); };
    if (window.S && S.onTheme) S.onTheme(() => requestAnimationFrame(colours));
    let W = 0, H = 0, dpr = 1, world = null, prog = 0, raf = 0, visible = true, lastT = 0;
    const mouse = { x: -9999, y: -9999, px: 0, py: 0, on: false };
    const drawn = [];
    const build = () => { dpr = Math.min(2, devicePixelRatio || 1); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; world = scene.build(W, H); };
    function draw(t = 0) {
      const dt = Math.min(0.05, lastT ? (t - lastT) / 1000 : 0.016); lastT = t;
      const tt = t / 1000, still = reduce;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = ink;
      const zoom = 1 + prog * (opt.zoom ?? 0.7), fx = world.focus.x, fy = world.focus.y;
      mouse.px += ((mouse.on ? (mouse.x - W / 2) / W : 0) - mouse.px) * 0.05;
      mouse.py += ((mouse.on ? (mouse.y - H / 2) / H : 0) - mouse.py) * 0.05;
      const RR = Math.max(90, Math.min(W, H) * 0.14), RR2 = RR * RR;
      drawn.length = 0;
      const plot = (p, x, y, z = 0.5, glow = 0) => {
        let X = fx + (x - fx) * zoom * (1 + z * prog * 0.3) - mouse.px * 22 * (0.4 + z);
        let Y = fy - H * (opt.lift ?? 0.25) * prog + (y - fy) * zoom * (1 + z * prog * 0.3) - mouse.py * 16 * (0.4 + z);
        let lit = 0;
        if (!still) {
          if (mouse.on) { const mx = X + p.ox - mouse.x, my = Y + p.oy - mouse.y, m2 = mx * mx + my * my; if (m2 < RR2) { const mm = Math.sqrt(m2) || 1, f = (1 - mm / RR) ** 2 * 3.5; p.vx += (mx / mm) * f; p.vy += (my / mm) * f; lit = 1 - mm / RR; } }
          if (p.ox || p.oy || p.vx || p.vy) { p.vx += -p.ox * 0.08; p.vy += -p.oy * 0.08; p.vx *= 0.84; p.vy *= 0.84; p.ox += p.vx; p.oy += p.vy; if (Math.abs(p.ox) + Math.abs(p.oy) + Math.abs(p.vx) + Math.abs(p.vy) < 0.02) p.ox = p.oy = p.vx = p.vy = 0; }
          X += p.ox; Y += p.oy;
        }
        p.lx = X; p.ly = Y; drawn.push(p);
        if (X < -3 || Y < -3 || X > W + 3 || Y > H + 3) return;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.a + glow + lit * 0.5));
        const s = p.s * (1 + prog * 0.5) * (1 + lit * 0.9);
        ctx.fillRect(X, Y, s, s);
      };
      scene.frame(world, plot, dt, tt, still, W, H);
      ctx.globalAlpha = 1;
      if (!reduce && visible) raf = requestAnimationFrame(draw);
    }
    stage.addEventListener("pointermove", (e) => { const b = canvas.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; mouse.on = true; });
    stage.addEventListener("pointerleave", () => { mouse.on = false; mouse.x = mouse.y = -9999; });
    stage.addEventListener("pointerdown", (e) => {
      if (e.target.closest("a, button")) return;
      const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
      for (const p of drawn) { const dx = p.lx - x, dy = p.ly - y, m = Math.hypot(dx, dy) || 1; if (m < 320) { const f = (1 - m / 320) * 12; p.vx += (dx / m) * f; p.vy += (dy / m) * f; } }
    });
    build(); colours(); draw(0);
    new ResizeObserver(() => { build(); if (reduce) draw(0); }).observe(canvas);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(raf); if (visible && !reduce) raf = requestAnimationFrame(draw); }).observe(canvas);
    return { setProg(p) { prog = reduce ? 0 : p; if (reduce) draw(0); } };
  }

  /* an opening: dark stage with a live scene, the page title on it, a veil that turns to paper as you scroll on */
  function opening(host, { scene, kind = "", title = "", meta = "", tall = true, zoom, lift }) {
    const sec = document.createElement("section");
    sec.className = "open" + (tall ? "" : " short");
    sec.setAttribute("data-dark", "");
    sec.innerHTML = `<div class="open-stage"><canvas aria-hidden="true"></canvas>
      <div class="open-title">${kind ? `<p class="open-kind">${kind}</p>` : ""}<h1>${title}</h1>${meta ? `<p class="open-meta">${meta}</p>` : ""}</div>
      <div class="open-veil" aria-hidden="true"></div>${tall ? '<div class="open-hint" aria-hidden="true">Scroll<i></i></div>' : ""}</div>`;
    host.prepend(sec);
    const f = dots(sec.querySelector("canvas"), scene, { stage: sec.querySelector(".open-stage"), zoom, lift });
    const t = sec.querySelector(".open-title"), v = sec.querySelector(".open-veil"), h = sec.querySelector(".open-hint");
    const on = () => {
      const r = sec.getBoundingClientRect(), span = Math.max(1, sec.offsetHeight - innerHeight);
      const p = tall ? Math.min(1, Math.max(0, -r.top / span)) : Math.min(1, Math.max(0, -r.top / sec.offsetHeight));
      f.setProg(p);
      t.style.opacity = String(Math.max(0, 1 - p * (tall ? 2.2 : 1.6)));
      t.style.transform = `translateY(${-p * 60}px)`;
      if (h) h.style.opacity = String(Math.max(0, 0.7 - p * 4));
      const vv = tall ? Math.max(0, (p - 0.78) / 0.22) : 0; v.style.opacity = String(vv);
      sec.classList.toggle("veiled", vv > 0.5);
    };
    addEventListener("scroll", on, { passive: true }); on();
    return sec;
  }

  /* an end panel: a cell dividing, with links onward */
  function endPanel(host, html) {
    const sec = document.createElement("section");
    sec.className = "endpanel"; sec.setAttribute("data-dark", "");
    sec.innerHTML = `<canvas aria-hidden="true"></canvas><div class="endpanel-in">${html}</div>`;
    host.append(sec);
    dots(sec.querySelector("canvas"), "mitosis", { stage: sec, zoom: 0 });
    return sec;
  }

  window.S = Object.assign(window.S || {}, { dots, opening, endPanel });
})();
