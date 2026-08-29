// Renders a single Campus Life outing: the write-up plus a slideshow of
// every photo taken that day. Data-driven the same way project/post detail
// pages are -- a page exists automatically for every outing added via the
// admin editor, no new HTML file needed.
let outing = null;
let allOutings = [];
let slideIndex = 0;
let slideTimer = null;

const params = new URLSearchParams(location.search);
const outingId = params.get('id');
const root = document.getElementById('outing-root');

DataStore.load('campus').then(data=>{
  allOutings = data;
  outing = data.find(o=> o.id === outingId);
  if (!outing){
    root.innerHTML = `<p>Couldn't find that outing. <a href="campus.html">Back to Campus Life</a></p>`;
    return;
  }
  render();
});

function fmtDate(d){
  try{ return new Date(d).toLocaleDateString(undefined, { year:'numeric', month:'long', day:'numeric' }); }
  catch(e){ return d; }
}

function render(){
  document.title = `${outing.title} — ${window.PS_CONFIG.SITE_NAME}`;
  const photos = outing.photos || [];
  const rt = typeof readingTime === 'function' ? readingTime(outing) : { label: '' };

  root.innerHTML = `
    <div class="detail-topline reveal in">
      <a class="back-link" href="campus.html">&larr; Back to Campus Life</a>
      <button class="copy-link-btn" id="copy-link-btn" title="Copy link to this page">&#128279; Copy link</button>
    </div>
    <h1 class="reveal in" data-editable data-field="title">${outing.title}</h1>
    <p class="detail-meta reveal in">${fmtDate(outing.date)} &middot; ${photos.length} photo${photos.length===1?'':'s'}${rt.label ? ' &middot; ' + rt.label : ''}</p>
    <div class="detail-body reveal in" data-editable data-field="body">${outing.body || outing.summary || ''}</div>

    <div class="slideshow reveal in" id="slideshow">
      <div class="slideshow-stage">
        <img class="slideshow-img" id="slideshow-img" alt="">
        <button class="slideshow-nav slideshow-prev" id="slideshow-prev" aria-label="Previous photo">&#8249;</button>
        <button class="slideshow-nav slideshow-next" id="slideshow-next" aria-label="Next photo">&#8250;</button>
        <button class="slideshow-play" id="slideshow-play" aria-label="Play slideshow">&#9654; Play</button>
        <span class="slideshow-counter" id="slideshow-counter"></span>
        ${Auth.isAdmin() ? `<button class="slideshow-delete" id="slideshow-delete" title="Remove this photo">Remove photo</button>` : ''}
      </div>
      <p class="slideshow-caption" id="slideshow-caption"></p>
      <div class="slideshow-filmstrip" id="slideshow-filmstrip"></div>
      ${Auth.isAdmin() ? `<label class="btn btn-ghost btn-sm slideshow-add" style="margin-top:1rem">
        + Add photos
        <input type="file" id="slideshow-add-input" accept="image/*" multiple style="display:none">
      </label>` : ''}
    </div>
  `;

  if (window.PS_scanReveals) window.PS_scanReveals();
  Editable.apply();
  Editable.registerSave(async ()=>{
    const fields = Editable.readEditableFields(root);
    Object.assign(outing, fields);
    allOutings = allOutings.map(o=> o.id === outing.id ? outing : o);
    await DataStore.save('campus', allOutings);
  });
  document.body.dataset.dataset = 'campus';

  document.getElementById('copy-link-btn').addEventListener('click', copyLink);

  if (photos.length){
    buildFilmstrip();
    slideIndex = 0;
    updateSlide();
    document.getElementById('slideshow-prev').addEventListener('click', ()=>{ stopSlideshow(); step(-1); });
    document.getElementById('slideshow-next').addEventListener('click', ()=>{ stopSlideshow(); step(1); });
    document.getElementById('slideshow-play').addEventListener('click', toggleSlideshow);
    document.addEventListener('keydown', onKeydown);
    if (Auth.isAdmin()){
      document.getElementById('slideshow-delete').addEventListener('click', deleteCurrentPhoto);
    }
  } else {
    document.getElementById('slideshow').innerHTML = `<p class="empty-state">No photos added yet.</p>` +
      (Auth.isAdmin() ? `<label class="btn btn-ghost btn-sm slideshow-add">+ Add photos<input type="file" id="slideshow-add-input" accept="image/*" multiple style="display:none"></label>` : '');
  }

  if (Auth.isAdmin()){
    const addInput = document.getElementById('slideshow-add-input');
    if (addInput) addInput.addEventListener('change', onAddPhotos);
  }
}

function onKeydown(e){
  if (!document.getElementById('slideshow')) return;
  if (e.key === 'ArrowLeft'){ stopSlideshow(); step(-1); }
  if (e.key === 'ArrowRight'){ stopSlideshow(); step(1); }
}

function buildFilmstrip(){
  const strip = document.getElementById('slideshow-filmstrip');
  strip.innerHTML = '';
  (outing.photos || []).forEach((p, i)=>{
    const thumb = document.createElement('button');
    thumb.className = 'filmstrip-thumb';
    thumb.innerHTML = `<img src="${p.src}" alt="">`;
    thumb.addEventListener('click', ()=>{ stopSlideshow(); slideIndex = i; updateSlide(); });
    strip.appendChild(thumb);
  });
}

function step(dir){
  const photos = outing.photos || [];
  slideIndex = (slideIndex + dir + photos.length) % photos.length;
  updateSlide();
}

function updateSlide(){
  const photos = outing.photos || [];
  const p = photos[slideIndex];
  if (!p) return;
  document.getElementById('slideshow-img').src = p.src;
  document.getElementById('slideshow-caption').textContent = p.caption || '';
  document.getElementById('slideshow-counter').textContent = `${slideIndex + 1} / ${photos.length}`;
  document.querySelectorAll('.filmstrip-thumb').forEach((t,i)=>{
    t.classList.toggle('active', i === slideIndex);
    if (i === slideIndex) t.scrollIntoView({ block:'nearest', inline:'center' });
  });
}

function toggleSlideshow(){
  if (slideTimer) stopSlideshow(); else startSlideshow();
}
function startSlideshow(){
  slideTimer = setInterval(()=> step(1), 3000);
  const btn = document.getElementById('slideshow-play');
  if (btn){ btn.innerHTML = '&#10074;&#10074; Pause'; btn.classList.add('playing'); }
}
function stopSlideshow(){
  if (slideTimer){ clearInterval(slideTimer); slideTimer = null; }
  const btn = document.getElementById('slideshow-play');
  if (btn){ btn.innerHTML = '&#9654; Play'; btn.classList.remove('playing'); }
}

async function copyLink(){
  try{ await navigator.clipboard.writeText(location.href); }
  catch(e){
    const ta = document.createElement('textarea');
    ta.value = location.href;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  toast('Link copied to clipboard.');
}

function onAddPhotos(e){
  const files = Array.from(e.target.files || []);
  if (!files.length) return;
  let remaining = files.length;
  files.forEach(file=>{
    const reader = new FileReader();
    reader.onload = async ()=>{
      outing.photos = outing.photos || [];
      outing.photos.push({ src: reader.result, caption: '' });
      if (!outing.cover) outing.cover = reader.result;
      remaining--;
      if (remaining === 0){
        allOutings = allOutings.map(o=> o.id === outing.id ? outing : o);
        await DataStore.save('campus', allOutings);
        render();
        toast(`Added ${files.length} photo${files.length===1?'':'s'}.`);
      }
    };
    reader.readAsDataURL(file);
  });
}

async function deleteCurrentPhoto(){
  const photos = outing.photos || [];
  if (!photos.length) return;
  if (!confirm('Remove this photo from the outing?')) return;
  photos.splice(slideIndex, 1);
  outing.photos = photos;
  allOutings = allOutings.map(o=> o.id === outing.id ? outing : o);
  await DataStore.save('campus', allOutings);
  slideIndex = Math.max(0, slideIndex - 1);
  render();
}
