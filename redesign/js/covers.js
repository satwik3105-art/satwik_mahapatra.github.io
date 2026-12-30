/* Post covers. Each long reading note opens on its own reference (see css/covers.css and COVERAGE.md),
   then scrolls into the Abyssal article that post.js renders. Runs after post.js has filled #main. */
(function () {
  const S = window.Site;
  const esc = S.esc;
  const ARROW = '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="9"><path d="M108 12 18 102M18 40v62h62"/></svg>';
  const cue = (label = "Read the notes") => `<a class="scroll-cue" href="#article"><i>↓</i>${label}</a>`;
  const credit = (t) => `<p class="credit">${t}</p>`;
  const short = (p) => p.title.split(":")[0];
  const firstWords = (html, n) => String(html).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().split(" ").slice(0, n).join(" ");

  const C = {
    // Pluripotency — RIBBON FINALS (231049)
    "post-8": (p) => `<section class="cover" data-fx="stage" data-bg="img/fx/stage-green.jpg" data-subject="img/fx/subject-statue.webp"
        data-back="img/fx/ribbon-gold-back.webp" data-front="img/fx/ribbon-gold-front.webp" data-words="Pluri|potency" data-alt="Marble statue, cut out">
        <p class="cap tl">${S.fmtDate(p.date)}<br>Reading notes</p><p class="cap br">Stem cell biology<br>${S.readMins(p.body)} min read</p>
        <a class="go" href="#article"><i>→</i>Read the notes</a></section>`,
    // Hallmarks of Cancer — DEMISE (190234)
    "post-9": (p) => `<section class="cover c-demise"><h1 data-in>HALLMARKS</h1>
        <svg class="orbits" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#ece6da" stroke-width="1" opacity=".75"><ellipse cx="500" cy="470" rx="330" ry="110" transform="rotate(-12 500 470)"/><ellipse cx="500" cy="420" rx="250" ry="300" transform="rotate(24 500 420)"/></g></svg>
        <img class="figure" data-in style="--d:200ms" src="img/covers/demise_figure.webp" alt="The Laocoön group, cut out in black and white">
        <p class="vert">Twenty years on · ${S.fmtDate(p.date)}</p>
        <p class="box l" data-in style="--d:400ms">Ten ways a cell stops listening</p>
        <p class="box r" data-in style="--d:550ms">${esc(p.summary || "")}</p>${cue()}${credit("Laocoön and His Sons, photograph, Rijksmuseum, CC0")}</section>`,
    // Synapse — WEIN / SANS collage (185640)
    "post-10": (p) => `<section class="cover c-wein"><div class="ticks"></div><p class="big1" data-in>SYN</p>
        <img class="portrait" data-in style="--d:150ms" src="img/covers/wein_cajal.webp" alt="Santiago Ramón y Cajal, halftone">
        <i class="blob" style="left:26%;top:24%;width:15vw;height:15vw"></i><i class="blob" style="left:36%;top:46%;width:9vw;height:9vw"></i>
        <p class="big2" data-in style="--d:300ms">APSE</p><span class="arrow">${ARROW.replace("M108 12 18 102M18 40v62h62", "M110 60H14M50 22 12 60l38 38")}</span>
        <div class="cols">${esc(firstWords(p.body, 150))}</div><div class="grid"></div>${cue()}${credit("Santiago Ramón y Cajal, c. 1906, public domain")}</section>`,
    // Self versus non-self — IT SMELLS LIKE GINGER (225112)
    "post-11": (p) => `<section class="cover c-ginger"><h1><span data-in>Self</span><span data-in style="--d:90ms">versus</span><span data-in style="--d:180ms">non-self</span></h1>
        <p class="sub">${esc(p.summary || "")}</p><img class="face" data-in style="--d:300ms" src="img/covers/ginger_face.jpg" alt="Portrait, warm duotone">${cue()}</section>`,
    // Lung on a chip — MOVE FREELY (232130)
    "post-12": (p) => `<section class="cover" data-fx="stage" data-bg="img/fx/stage-lilac.jpg" data-subject="img/fx/subject-skeleton.webp"
        data-back="img/fx/ribbon-chrome-back.webp" data-front="img/fx/ribbon-chrome-front.webp" data-words="Breathe|on a chip" data-alt="Vesalius skeleton, cut out">
        <p class="cap tl">Your lungs,<br>rebuilt<br>on glass</p><p class="cap tr">Organ-on-chip<br>${S.readMins(p.body)} min read</p>
        <a class="go" href="#article"><i>→</i>Read the notes</a></section>`,
    // Organoids — ReVision (191239)
    "post-13": (p) => `<section class="cover c-revision"><h1 data-in>Mini<span class="eight" aria-hidden="true"><i></i><i></i></span>Brains</h1>
        <p class="sub" data-in style="--d:200ms">Organoids, grown in a dish.</p>${cue()}${credit("Lotus, Wikimedia Commons Featured picture")}</section>`,
    // Tumour stem cells — FRAGMENT TOWER (230647)
    "post-14": (p) => `<section class="cover c-fragment"><h1 data-in>Tumour<br>stem cells</h1>
        <p class="tr a">Seed<br>Soil<br>Relapse</p><div class="obj" data-fx="fragments" data-src="img/fx/frag-tree.webp" data-cols="16" data-mode="scroll" data-start="1.7" data-end="-.5"></div>
        <p class="tr b">Form<br>Lineage<br>Memory</p><p class="tr c">Reading notes · ${S.fmtDate(p.date)}<br>Oncology · stem cell biology</p>${cue()}</section>`,
    // Epigenetics — SWISS PUNK (185554)
    "post-15": (p) => `<section class="cover c-swiss"><i class="rule" style="left:0;right:0;top:44%;height:2px"></i><i class="rule" style="left:3vw;top:0;bottom:0;width:2px"></i>
        <h1 data-in>Epi<span class="drop">g</span>enetics</h1><div class="arc" aria-label="a thousand identities">${arc("a thousand identities")}</div>
        <div class="squares" aria-hidden="true">${"<i></i><i class='x'></i><i class='x'></i><i class='x'></i><i></i><i></i><i class='x'></i><i class='x'></i><i></i><i></i><i></i><i class='x'></i><i class='x'></i><i></i><i></i><i></i>"}</div>
        <span class="arrow">${ARROW}</span>${cue()}</section>`,
    // Morphogens — SOUND & VISION (191248)
    "post-16": (p) => `<section class="cover c-sv"><div class="stack" aria-label="Morphogens"><span class="up"><b>Morphogens</b></span><span class="full"><b>Morphogens</b></span><span><b>Morphogens</b></span></div>
        <p class="sub" data-in>How a cell knows what to become.</p>${cue()}</section>`,
    // CRISPR — BIG graffiti poster (225105)
    "post-17": (p) => `<section class="cover c-graffiti"><div class="top"><h1 data-in>CRISPR</h1><img src="img/covers/graffiti_photo.png" alt="Scanning electron micrograph, halftone"></div>
        <div class="bot"><p class="piece" data-in style="--d:200ms">immunity</p><p class="sub">A bacterial immune system, not an invention.</p></div>${cue()}</section>`,
    // Single-cell sequencing — DATA IS GOD (191604)
    "post-18": (p) => `<section class="cover c-data"><div class="words" role="img" aria-label="Data is alive"><img data-in src="img/covers/dig_data.webp" alt=""><img class="is" data-in style="--d:150ms" src="img/covers/dig_is.webp" alt=""><img data-in style="--d:300ms" src="img/covers/dig_alive.webp" alt=""></div>
        <p class="side l">Single-cell sequencing</p><p class="side r">${S.fmtDate(p.date)}</p>${cue()}${credit("Letters filled with Santiago Ramón y Cajal's cortex drawings, public domain")}</section>`,
    // Clonal evolution — TENDER / PRESSURE (230918)
    "post-19": (p) => { const d = new Date(p.date + "T00:00:00"); return `<section class="cover c-tender"><p class="date">${d.getMonth() + 1}.${d.getDate()}</p>
        <p class="rep">Clone<br>Clone<br>Clone</p><div class="heads"><img src="img/covers/tender_body.png" alt="Laocoön group, black and white"></div>
        <div class="heads"><img src="img/covers/tender_head.png" alt=""></div><div class="side"><b>S<br>e<br>l<br>e<br>c<br>t</b></div>
        <div class="foot"><h1>Population</h1><p>A tumour is a population, not a mutation. Notes on clonal evolution.</p><span class="star">*</span></div></section>`; },
    // Senescence — MENDED IN GOLD (231932)
    "post-20": (p) => `<section class="cover c-mended"><h1 data-in>Damaged,<br><em>not dead</em></h1>
        <img class="stone" data-in style="--d:200ms" src="img/covers/mended_stone.png" alt="A stone with gold seams">
        <p class="sub">${esc(p.summary || "")}</p>${cue()}</section>`,
    // Microbiome — TROPICÁLIA (225147)
    "post-21": (p) => `<section class="cover c-trop"><div class="frame"><img class="plate" src="img/writing/p_nepenthes.webp" alt="Ernst Haeckel, Nepenthaceae, 1904"></div>
        <h1 data-in>Trillions</h1><p class="date">${S.fmtDate(p.date)}</p>${cue()}</section>`,
    // Systems biology — eco HUD (225935)
    "post-22": (p) => `<section class="cover c-hud"><div class="win"></div>
        <svg viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#f2f7f2" stroke-width="1.4" opacity=".85">
          <circle cx="250" cy="200" r="70"/><path d="M180 200a70 70 0 0 1 120-50" stroke-width="4"/><circle cx="760" cy="170" r="58"/><path d="M760 112a58 58 0 0 1 50 88" stroke-width="4"/>
          <circle cx="640" cy="430" r="84"/><path d="M556 430a84 84 0 0 1 150-52" stroke-width="4"/><path d="M320 200H560L640 346M818 170h80M250 270v120h306"/></g></svg>
        <p class="read" style="left:21%;top:24%">Nodes<small>genes and proteins</small></p><p class="read" style="left:72%;top:21%">Edges<small>who regulates whom</small></p>
        <p class="read" style="left:60%;top:63%">Loops<small>feedback, positive and negative</small></p>
        <h1 data-in>A gene network isn't a list of genes</h1>${cue()}${credit("Giant water lilies at Kew, Wikimedia Commons")}</section>`,
    // T cells — LATE SETS (231034)
    "post-23": (p) => `<section class="cover c-late"><img class="ht" src="img/covers/latesets.png" alt="Micrograph of cells, pink halftone"><h1 data-in>T cells</h1>
        <div class="panel"><b>Signal 1 · Signal 2 · Signal 3</b>Antigen on MHC<br>Co-stimulation<br>Cytokines tell it what to become</div>${cue()}</section>`,
  };
  function arc(t) {   // letters placed along a curve, like the falling "typography" in Swiss Punk
    const chars = [...t]; const n = chars.length;
    return chars.map((c, i) => { const k = i / (n - 1); const x = k * 100, y = 70 - Math.sin(k * Math.PI) * 60 + k * 20; const r = (k - 0.5) * 70; return `<span style="left:${x}%;top:${y}%;rotate:${r}deg">${c === " " ? "&nbsp;" : esc(c)}</span>`; }).join("");
  }

  async function run() {
    const id = S.param("id"); const make = C[id]; if (!make) return;
    const posts = await S.data("posts"); const p = posts.find((x) => x.id === id); if (!p) return;
    const main = document.getElementById("main");
    const ready = () => main.querySelector(".sci-head, article, header");
    const go = () => {
      const head = ready(); if (!head || main.querySelector(".cover")) return;
      head.id = head.id || "article";
      head.insertAdjacentHTML("beforebegin", make(p));
      const cov = main.querySelector(".cover");
      requestAnimationFrame(() => requestAnimationFrame(() => cov.classList.add("on")));
      // the FX loader booted before this cover existed: run (or load) the modules it needs now
      const use = (file, fn, sel) => { const els = cov.matches(sel) ? [cov] : [...cov.querySelectorAll(sel)]; if (!els.length) return;
        if (window.FX && FX[fn]) return els.forEach((e) => FX[fn](e));
        const s = document.createElement("script"); s.src = "js/fx/" + file; document.head.append(s); };
      use("ribbon.js", "stage", '[data-fx="stage"]'); use("fragments.js", "fragments", '[data-fx="fragments"]');
      document.dispatchEvent(new CustomEvent("covers:ready"));
    };
    if (ready()) go(); else new MutationObserver((m, o) => { if (ready()) { o.disconnect(); go(); } }).observe(main, { childList: true, subtree: true });
  }
  run();
})();
