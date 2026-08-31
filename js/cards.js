// Shared logic for the Projects and Blog list pages: render, search, tag
// filter, add/edit/delete in admin mode, and linking each heading to its own
// detail page (project.html?id= / post.html?id=).
function initCardListPage({ dataKey, detailPage, gridId, searchId, addLabel, icon, viewToggleId, bannerId, bannerLabel }){
  let items = [];
  let query = '';
  let view = localStorage.getItem(`ps_view_${dataKey}`) || 'card';

  renderSkeleton();

  DataStore.load(dataKey).then(data=>{
    items = data;
    render();
    renderBanner();
  });

  function setView(v){
    view = v;
    localStorage.setItem(`ps_view_${dataKey}`, v);
    const toggle = document.getElementById(viewToggleId);
    if (toggle){
      toggle.querySelectorAll('button').forEach(b=> b.classList.toggle('active', b.dataset.view === v));
    }
    render();
  }

  const viewToggle = document.getElementById(viewToggleId);
  if (viewToggle){
    viewToggle.querySelectorAll('button').forEach(b=>{
      b.classList.toggle('active', b.dataset.view === view);
      b.addEventListener('click', ()=> setView(b.dataset.view));
    });
  }

  // Tags stay attached to each entry (editable, and searched via the box above)
  // but aren't shown as visible category badges on the cards themselves.
  function matches(item){
    const q = query.trim().toLowerCase();
    return !q || (item.title + ' ' + item.summary + ' ' + (item.tags||[]).join(' ')).toLowerCase().includes(q);
  }

  function fmtDate(d){
    try{ return new Date(d).toLocaleDateString(undefined, { year:'numeric', month:'short', day:'numeric' }); }
    catch(e){ return d; }
  }

  function renderSkeleton(){
    const grid = document.getElementById(gridId);
    if (!grid) return;
    grid.className = 'card-grid' + (view === 'list' ? ' view-list' : '');
    grid.innerHTML = '';
    for (let i=0;i<(view === 'list' ? 4 : 6);i++){
      const sk = document.createElement('div');
      sk.className = 'card skeleton-card';
      sk.innerHTML = `
        <div class="card-media skeleton-shimmer"></div>
        <div class="card-body">
          <span class="skeleton-line skeleton-shimmer" style="width:35%;height:.7em"></span>
          <span class="skeleton-line skeleton-shimmer" style="width:80%;height:1.2em"></span>
          <span class="skeleton-line skeleton-shimmer" style="width:95%;height:.8em"></span>
          <span class="skeleton-line skeleton-shimmer" style="width:70%;height:.8em"></span>
        </div>`;
      grid.appendChild(sk);
    }
  }

  function renderBanner(){
    if (!bannerId) return;
    const el = document.getElementById(bannerId);
    if (!el) return;
    const latest = items.slice().sort((a,b)=> new Date(b.date) - new Date(a.date))[0];
    if (!latest){ el.innerHTML = ''; return; }
    const rt = readingTime(latest);
    el.innerHTML = `
      <a class="latest-banner reveal in" href="${detailPage}?id=${encodeURIComponent(latest.id)}">
        <div class="latest-banner-media">
          ${latest.image ? `<img src="${latest.image}" alt="">` : `<div class="card-illustration">${getIllustration(latest.tags)}</div>`}
        </div>
        <div class="latest-banner-body">
          <span class="latest-banner-eyebrow">${bannerLabel || 'Latest'}</span>
          <h3>${escapeHtml(latest.title)}</h3>
          <p>${escapeHtml(latest.summary)}</p>
          <span class="latest-banner-meta">${fmtDate(latest.date)} &middot; ${rt.label}</span>
        </div>
      </a>`;
  }

  function render(){
    const grid = document.getElementById(gridId);
    grid.className = 'card-grid' + (view === 'list' ? ' view-list' : '');
    grid.innerHTML = '';
    const filtered = items.filter(matches).sort((a,b)=> new Date(b.date) - new Date(a.date));

    if (!filtered.length){
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = items.length ? 'Nothing matches your search yet.' : 'Nothing here yet.';
      grid.appendChild(empty);
    }

    filtered.forEach((item, i)=>{
      const rt = readingTime(item);
      const card = document.createElement('article');
      card.className = 'card reveal';
      card.style.setProperty('--i', i);
      card.innerHTML = `
        <div class="card-media" style="view-transition-name:${cssIdent(dataKey, item.id)}">
          ${item.image ? `<img src="${item.image}" alt="${escapeHtml(item.title)}">` : `<div class="card-illustration">${getIllustration(item.tags)}</div>`}
        </div>
        <div class="card-body">
          <span class="card-date">${fmtDate(item.date)} &middot; ${rt.label}</span>
          <h3 class="card-title">${escapeHtml(item.title)}</h3>
          <p class="card-summary">${escapeHtml(item.summary)}</p>
          ${Auth.isAdmin() ? `<div class="card-edit-actions">
            <button class="btn btn-ghost btn-sm" data-action="edit">Edit</button>
            <button class="btn btn-ghost btn-sm" data-action="delete">Delete</button>
          </div>` : ''}
        </div>`;
      card.querySelector('.card-title').addEventListener('click', ()=>{
        window.location.href = `${detailPage}?id=${encodeURIComponent(item.id)}`;
      });
      if (Auth.isAdmin()){
        card.querySelector('[data-action="edit"]').addEventListener('click', (e)=>{ e.stopPropagation(); openEditor(item); });
        card.querySelector('[data-action="delete"]').addEventListener('click', async (e)=>{
          e.stopPropagation();
          if (confirm(`Delete "${item.title}"?`)){
            items = items.filter(x=> x.id !== item.id);
            await DataStore.save(dataKey, items);
            render();
            renderBanner();
          }
        });
      }
      grid.appendChild(card);
    });

    if (Auth.isAdmin()){
      const addCard = document.createElement('div');
      addCard.className = 'edit-add-card reveal';
      addCard.textContent = `+ ${addLabel}`;
      addCard.addEventListener('click', ()=> openEditor(null));
      grid.appendChild(addCard);
    }

    if (window.PS_scanReveals) window.PS_scanReveals();
    if (window.prepareIllustrationDraw) prepareIllustrationDraw(grid);
  }

  function escapeHtml(s){
    return String(s||'').replace(/[&<>"]/g, c=> ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  }

  // Matches the name detail.js sets on the destination hero image, so a
  // supporting browser morphs this thumbnail straight into it on click
  // instead of a hard cut (see the site-wide @view-transition rule in css).
  function cssIdent(key, id){
    return `vt-${key}-${String(id).replace(/[^a-zA-Z0-9-]/g, '')}`;
  }

  function openEditor(existing){
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop open';
    backdrop.innerHTML = `
      <div class="modal" style="width:min(560px,92vw);max-height:88vh;overflow:auto;position:relative">
        <button class="btn btn-ghost btn-sm modal-close" id="ce-close">&times;</button>
        <h3>${existing ? 'Edit' : 'New'} entry</h3>
        <div class="field"><label>Title</label><input id="ce-title" value="${existing ? existing.title.replace(/"/g,'&quot;') : ''}"></div>
        <div class="field"><label>Date</label><input type="date" id="ce-date" value="${existing ? existing.date : new Date().toISOString().slice(0,10)}"></div>
        <div class="field"><label>Tags (comma separated)</label><input id="ce-tags" value="${existing ? (existing.tags||[]).join(', ') : ''}"></div>
        <div class="field"><label>Series (optional — entries sharing a series name get their own "Part X of Y" nav)</label><input id="ce-series" placeholder="e.g. Seminar Notes" value="${existing ? (existing.series||'') : ''}"></div>
        <div class="field"><label>Summary</label><textarea id="ce-summary" rows="2">${existing ? existing.summary : ''}</textarea></div>
        <div class="field"><label>Full content (HTML allowed)</label><textarea id="ce-body" rows="6">${existing ? (existing.body||'') : ''}</textarea></div>
        <div class="field"><label>Image</label><input type="file" id="ce-image" accept="image/*"><input type="hidden" id="ce-image-data" value="${existing ? (existing.image||'') : ''}"></div>
        <div class="modal-actions">
          <button class="btn btn-ghost" id="ce-cancel">Cancel</button>
          <button class="btn btn-primary" id="ce-save">Save entry</button>
        </div>
      </div>`;
    document.body.appendChild(backdrop);
    const close = ()=> backdrop.remove();
    backdrop.querySelector('#ce-close').addEventListener('click', close);
    backdrop.querySelector('#ce-cancel').addEventListener('click', close);
    backdrop.addEventListener('click', (e)=>{ if (e.target === backdrop) close(); });

    backdrop.querySelector('#ce-image').addEventListener('change', (e)=>{
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ()=> backdrop.querySelector('#ce-image-data').value = reader.result;
      reader.readAsDataURL(file);
    });

    backdrop.querySelector('#ce-save').addEventListener('click', async ()=>{
      const title = backdrop.querySelector('#ce-title').value.trim();
      if (!title){ alert('Title is required.'); return; }
      const entry = {
        ...existing,
        id: existing ? existing.id : DataStore.uid(dataKey.slice(0,4)),
        title,
        date: backdrop.querySelector('#ce-date').value || new Date().toISOString().slice(0,10),
        tags: backdrop.querySelector('#ce-tags').value.split(',').map(t=>t.trim()).filter(Boolean),
        series: backdrop.querySelector('#ce-series').value.trim() || null,
        summary: backdrop.querySelector('#ce-summary').value.trim(),
        body: backdrop.querySelector('#ce-body').value,
        image: backdrop.querySelector('#ce-image-data').value
      };
      if (existing){
        items = items.map(x=> x.id === existing.id ? entry : x);
      } else {
        items.unshift(entry);
      }
      await DataStore.save(dataKey, items);
      close();
      render();
      renderBanner();
    });
  }

  const searchInput = document.getElementById(searchId);
  if (searchInput){
    // A link like blog.html?q=Oncology (e.g. from the About page's interest
    // cards) pre-fills the search box so it reuses the normal search/matches
    // flow instead of needing a separate tag-filter UI.
    const presetQuery = new URLSearchParams(location.search).get('q');
    if (presetQuery){
      searchInput.value = presetQuery;
      query = presetQuery;
    }
    searchInput.addEventListener('input', (e)=>{ query = e.target.value; render(); });
  }

  document.body.dataset.dataset = dataKey;
}
