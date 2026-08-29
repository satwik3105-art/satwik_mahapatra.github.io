// Campus Life list page: renders one card per outing (place/day), matching
// the same card component used on Projects and Blog. Each card links to its
// own detail page (outing.html?id=...) which has the write-up and a
// slideshow of every photo from that outing.
let outings = [];

DataStore.load('campus').then(data=>{
  outings = data;
  render();
});

function fmtDate(d){
  try{ return new Date(d).toLocaleDateString(undefined, { year:'numeric', month:'short', day:'numeric' }); }
  catch(e){ return d; }
}

function render(){
  const grid = document.getElementById('campus-grid');
  grid.className = 'card-grid';
  grid.innerHTML = '';

  if (!outings.length){
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = 'Nothing here yet.';
    grid.appendChild(empty);
  }

  outings.slice().sort((a,b)=> new Date(b.date) - new Date(a.date)).forEach((outing, i)=>{
    const photoCount = (outing.photos || []).length;
    const card = document.createElement('article');
    card.className = 'card reveal';
    card.style.setProperty('--i', i);
    card.innerHTML = `
      <div class="card-media">
        ${outing.cover ? `<img src="${outing.cover}" alt="${escapeHtml(outing.title)}">` : `<div class="card-illustration">${typeof getIllustration === 'function' ? getIllustration(outing.tags) : ''}</div>`}
        ${photoCount ? `<span class="card-photo-count">&#128247; ${photoCount}</span>` : ''}
      </div>
      <div class="card-body">
        <span class="card-date">${fmtDate(outing.date)}</span>
        <h3 class="card-title">${escapeHtml(outing.title)}</h3>
        <p class="card-summary">${escapeHtml(outing.summary)}</p>
        ${Auth.isAdmin() ? `<div class="card-edit-actions">
          <button class="btn btn-ghost btn-sm" data-action="edit">Edit</button>
          <button class="btn btn-ghost btn-sm" data-action="delete">Delete</button>
        </div>` : ''}
      </div>`;
    card.querySelector('.card-title').addEventListener('click', ()=>{
      window.location.href = `outing.html?id=${encodeURIComponent(outing.id)}`;
    });
    if (Auth.isAdmin()){
      card.querySelector('[data-action="edit"]').addEventListener('click', (e)=>{ e.stopPropagation(); openEditor(outing); });
      card.querySelector('[data-action="delete"]').addEventListener('click', async (e)=>{
        e.stopPropagation();
        if (confirm(`Delete "${outing.title}" and all ${photoCount} of its photos from the site?`)){
          outings = outings.filter(x=> x.id !== outing.id);
          await DataStore.save('campus', outings);
          render();
        }
      });
    }
    grid.appendChild(card);
  });

  if (Auth.isAdmin()){
    const addCard = document.createElement('div');
    addCard.className = 'edit-add-card reveal';
    addCard.textContent = '+ Add outing';
    addCard.addEventListener('click', ()=> openEditor(null));
    grid.appendChild(addCard);
  }

  if (window.PS_scanReveals) window.PS_scanReveals();
  document.body.dataset.dataset = 'campus';
}

function escapeHtml(s){
  return String(s||'').replace(/[&<>"]/g, c=> ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
}

function openEditor(existing){
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop open';
  backdrop.innerHTML = `
    <div class="modal" style="width:min(560px,92vw);max-height:88vh;overflow:auto;position:relative">
      <button class="btn btn-ghost btn-sm modal-close" id="ce-close">&times;</button>
      <h3>${existing ? 'Edit' : 'New'} outing</h3>
      <div class="field"><label>Title (e.g. a place name)</label><input id="ce-title" value="${existing ? existing.title.replace(/"/g,'&quot;') : ''}"></div>
      <div class="field"><label>Date</label><input type="date" id="ce-date" value="${existing ? existing.date : new Date().toISOString().slice(0,10)}"></div>
      <div class="field"><label>Card summary (1-2 sentences)</label><textarea id="ce-summary" rows="2">${existing ? existing.summary : ''}</textarea></div>
      <div class="field"><label>Write-up (HTML allowed, shown on the outing's own page)</label><textarea id="ce-body" rows="6">${existing ? (existing.body||'') : ''}</textarea></div>
      <div class="field"><label>Cover photo</label><input type="file" id="ce-cover" accept="image/*"><input type="hidden" id="ce-cover-data" value="${existing ? (existing.cover||'') : ''}"></div>
      <p style="font-size:.82rem;color:var(--ink-soft)">Add the rest of the photos for this outing from its own page after saving.</p>
      <div class="modal-actions">
        <button class="btn btn-ghost" id="ce-cancel">Cancel</button>
        <button class="btn btn-primary" id="ce-save">Save outing</button>
      </div>
    </div>`;
  document.body.appendChild(backdrop);
  const close = ()=> backdrop.remove();
  backdrop.querySelector('#ce-close').addEventListener('click', close);
  backdrop.querySelector('#ce-cancel').addEventListener('click', close);
  backdrop.addEventListener('click', (e)=>{ if (e.target === backdrop) close(); });

  backdrop.querySelector('#ce-cover').addEventListener('change', (e)=>{
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ()=> backdrop.querySelector('#ce-cover-data').value = reader.result;
    reader.readAsDataURL(file);
  });

  backdrop.querySelector('#ce-save').addEventListener('click', async ()=>{
    const title = backdrop.querySelector('#ce-title').value.trim();
    if (!title){ alert('Title is required.'); return; }
    const cover = backdrop.querySelector('#ce-cover-data').value;
    const outing = {
      id: existing ? existing.id : DataStore.uid('outing'),
      title,
      date: backdrop.querySelector('#ce-date').value || new Date().toISOString().slice(0,10),
      tags: existing ? (existing.tags || ['Campus Life']) : ['Campus Life'],
      summary: backdrop.querySelector('#ce-summary').value.trim(),
      body: backdrop.querySelector('#ce-body').value,
      cover: cover || (existing && existing.cover) || (existing && existing.photos && existing.photos[0] && existing.photos[0].src) || '',
      photos: existing ? (existing.photos || []) : []
    };
    if (existing){
      outings = outings.map(x=> x.id === existing.id ? outing : x);
    } else {
      outings.unshift(outing);
    }
    await DataStore.save('campus', outings);
    close();
    render();
  });
}
