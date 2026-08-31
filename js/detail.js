// Renders a single project/blog post's own page, driven by ?id= in the URL.
// Because content is data-driven, a page automatically exists for every entry
// you add through the admin editor -- no new HTML file needed per post.
function initDetailPage({ dataKey, listPage, listLabel, relatedKey, relatedPage, relatedLabel }){
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  const root = document.getElementById('detail-root');

  Promise.all([
    DataStore.load(dataKey),
    relatedKey ? DataStore.load(relatedKey).catch(()=>[]) : Promise.resolve([])
  ]).then(([items, relatedItems])=>{
    const sorted = items.slice().sort((a,b)=> new Date(b.date) - new Date(a.date));
    const index = sorted.findIndex(x=> x.id === id);
    const item = sorted[index];
    if (!item){
      root.innerHTML = `<p>Couldn't find that entry. <a href="${listPage}">Back to ${listLabel}</a></p>`;
      return;
    }
    const prev = sorted[index - 1]; // newer
    const next = sorted[index + 1]; // older
    const thisPage = location.pathname.split('/').pop();

    document.title = item.title;
    const fmt = new Date(item.date).toLocaleDateString(undefined, { year:'numeric', month:'long', day:'numeric' });
    const rt = readingTime(item);

    const { html: bodyHtml, toc } = buildTocAndBody(item.body || item.summary);

    const related = relatedKey ? relatedItems.filter(r=>
      (r.tags||[]).some(t=> (item.tags||[]).map(x=>x.toLowerCase()).includes(t.toLowerCase()))
    ).slice(0, 3) : [];

    // A series (e.g. "Seminar Notes") groups entries that continue one
    // thread, oldest-first, independent of the site-wide chronological pager
    // below -- that one answers "what did I write next", this answers
    // "what's the rest of this thought".
    let seriesHtml = '';
    if (item.series){
      const inSeries = items.filter(x=> x.series === item.series).sort((a,b)=> new Date(a.date) - new Date(b.date));
      const partIndex = inSeries.findIndex(x=> x.id === item.id);
      if (inSeries.length > 1){
        const seriesPrev = inSeries[partIndex - 1];
        const seriesNext = inSeries[partIndex + 1];
        seriesHtml = `
          <div class="series-nav reveal in">
            <div class="series-nav-label">${escapeHtmlDetail(item.series)} &middot; Part ${partIndex + 1} of ${inSeries.length}</div>
            <div class="series-nav-links">
              ${seriesPrev ? `<a href="${thisPage}?id=${encodeURIComponent(seriesPrev.id)}">&larr; Part ${partIndex}</a>` : '<span></span>'}
              ${seriesNext ? `<a href="${thisPage}?id=${encodeURIComponent(seriesNext.id)}">Part ${partIndex + 2} &rarr;</a>` : '<span></span>'}
            </div>
          </div>`;
      }
    }

    const referencesHtml = (item.references && item.references.length) ? `
      <details class="references-block reveal in">
        <summary>References (${item.references.length})</summary>
        <ol>
          ${item.references.map(r=> `<li>${escapeHtmlDetail(r.authors)} (${escapeHtmlDetail(r.year)}). ${r.url ? `<a href="${r.url}" target="_blank" rel="noopener">${escapeHtmlDetail(r.title)}</a>` : escapeHtmlDetail(r.title)}. <em>${escapeHtmlDetail(r.source)}</em>.</li>`).join('')}
        </ol>
      </details>` : '';

    root.classList.toggle('has-toc', toc.length > 0);
    root.innerHTML = `
      <div class="detail-layout">
        ${toc.length ? `<nav class="detail-toc-rail reveal in" aria-label="Table of contents">
          <div class="toc-label">Contents</div>
          <div class="toc-track">
            <div class="toc-progress"></div>
            ${toc.map(h=> h.level === 3
              ? `<a class="toc-node toc-sub" href="#${h.id}" data-toc-target="${h.id}"><span class="toc-text">${h.text}</span></a>`
              : `<a class="toc-node" href="#${h.id}" data-toc-target="${h.id}"><span class="toc-dot"></span><span class="toc-text">${h.text}</span></a>`
            ).join('')}
          </div>
        </nav>` : ''}
        <div class="detail-main">
          <div class="detail-topline reveal in">
            <a class="back-link" href="${listPage}">&larr; Back to ${listLabel}</a>
            <button class="copy-link-btn" id="copy-link-btn" title="Copy link to this page">&#128279; Copy link</button>
          </div>
          <h1 class="reveal in" data-editable data-field="title">${item.title}</h1>
          <p class="detail-meta reveal in">${fmt} &middot; ${rt.label}</p>
          <div class="detail-media reveal in" style="view-transition-name:${cssIdent(dataKey, item.id)}">${item.image ? `<img src="${item.image}" alt="">` : `<div class="card-illustration">${getIllustration(item.tags)}</div>`}</div>
          ${seriesHtml}
          <div class="detail-body reveal in" data-editable data-field="body">${bodyHtml}</div>
          ${referencesHtml}
          ${related.length ? `
            <div class="related-block reveal in">
              <strong>${relatedLabel || 'Related'} &rarr;</strong>
              <ul>${related.map(r=> `<li><a href="${relatedPage}?id=${encodeURIComponent(r.id)}">${r.title}</a></li>`).join('')}</ul>
            </div>` : ''}
          ${(prev || next) ? `<div class="detail-pager reveal in">
            ${prev ? `<a class="detail-pager-link" href="${thisPage}?id=${encodeURIComponent(prev.id)}"><span>&larr; Newer</span><strong>${prev.title}</strong></a>` : ''}
            ${next ? `<a class="detail-pager-link align-right" href="${thisPage}?id=${encodeURIComponent(next.id)}"><span>Older &rarr;</span><strong>${next.title}</strong></a>` : ''}
          </div>` : ''}
        </div>
      </div>
    `;
    if (window.PS_scanReveals) window.PS_scanReveals();
    if (window.prepareIllustrationDraw) prepareIllustrationDraw(root);
    initTocScrollspy(root);
    Editable.apply();
    Editable.registerSave(async ()=>{
      const fields = Editable.readEditableFields(root);
      const updated = items.map(x=> x.id === item.id ? { ...x, ...fields } : x);
      await DataStore.save(dataKey, updated);
    });
    document.body.dataset.dataset = dataKey;

    document.getElementById('copy-link-btn').addEventListener('click', async ()=>{
      try{
        await navigator.clipboard.writeText(location.href);
      }catch(e){
        const ta = document.createElement('textarea');
        ta.value = location.href;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      toast('Link copied to clipboard.');
    });
  });
}

// Pulls h2/h3 headings out of a body's HTML, gives them stable ids, and
// returns both the (possibly modified) HTML and a table-of-contents list.
// Most entries have no headings, in which case this is a no-op.
function buildTocAndBody(bodyHtml){
  const wrap = document.createElement('div');
  wrap.innerHTML = bodyHtml || '';
  const headings = wrap.querySelectorAll('h2, h3');
  const toc = [];
  headings.forEach((h, i)=>{
    const id = `section-${i + 1}`;
    h.id = id;
    toc.push({ id, text: h.textContent, level: h.tagName === 'H2' ? 2 : 3 });
  });
  return { html: wrap.innerHTML, toc };
}

// Drives the self-drawing "reading path" table of contents: fills the
// vertical line as you scroll through the post, and highlights whichever
// heading's section you're currently in (mirrors the CV timeline's progress
// bar so the two line-art motifs read as the same visual language).
function initTocScrollspy(root){
  const track = root.querySelector('.toc-track');
  if (!track) return;
  const progress = track.querySelector('.toc-progress');
  const nodes = Array.from(track.querySelectorAll('.toc-node'));
  const headings = nodes.map(n=> document.getElementById(n.dataset.tocTarget)).filter(Boolean);
  if (!headings.length) return;

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    let ticking = false;
    const update = ()=>{
      const first = headings[0].getBoundingClientRect().top + window.scrollY;
      const last = headings[headings.length - 1].getBoundingClientRect().top + window.scrollY;
      const span = Math.max(last - first, 1);
      const scrolled = window.scrollY + window.innerHeight * 0.3 - first;
      const pct = Math.min(Math.max(scrolled / span, 0), 1) * 100;
      progress.style.height = pct + '%';
      ticking = false;
    };
    update();
    window.addEventListener('scroll', ()=>{ if (!ticking){ requestAnimationFrame(update); ticking = true; } }, { passive: true });
    window.addEventListener('resize', update);
  }

  if ('IntersectionObserver' in window){
    const io = new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if (!entry.isIntersecting) return;
        const node = nodes.find(n=> n.dataset.tocTarget === entry.target.id);
        if (!node) return;
        nodes.forEach(n=> n.classList.remove('active'));
        node.classList.add('active');
      });
    }, { rootMargin: '-15% 0px -70% 0px', threshold: 0 });
    headings.forEach(h=> io.observe(h));
  }
}

function escapeHtmlDetail(s){
  return String(s||'').replace(/[&<>"]/g, c=> ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
}

// Used as a view-transition-name so the browser can morph a card's thumbnail
// straight into this page's hero image during cross-document navigation.
// Must be a valid CSS custom-ident: letters/digits/hyphens only.
function cssIdent(dataKey, id){
  return `vt-${dataKey}-${String(id).replace(/[^a-zA-Z0-9-]/g, '')}`;
}
