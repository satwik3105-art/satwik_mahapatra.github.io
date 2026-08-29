const ICONS = {
  cell: '&#129440;', dna: '&#129516;', microscope: '&#128300;', book: '&#128218;'
};

Promise.all([DataStore.load('site'), DataStore.load('posts').catch(()=>[])]).then(([site, posts])=>{
  document.title = `${site.name} — Biology, IISc`;

  setHtml('hero-greeting', site.greeting, 'greeting');

  const introEl = document.getElementById('hero-intro-line');
  if (introEl){
    introEl.innerHTML = `I am <strong data-editable data-field="name">${site.name}</strong> (${site.pronouns}) <span data-editable data-field="emojiLine">${site.emojiLine}</span>`;
  }

  const bioWrap = document.getElementById('hero-bio-paragraphs');
  if (bioWrap){
    bioWrap.innerHTML = '';
    (site.bioParagraphs || []).forEach((para, i)=>{
      const p = document.createElement('p');
      p.className = 'reveal';
      p.style.transitionDelay = `${i * 150}ms`;
      p.setAttribute('data-editable', '');
      p.setAttribute('data-field', `bioParagraphs.${i}`);
      p.innerHTML = para;
      bioWrap.appendChild(p);
    });
  }

  setHtml('about-quote', site.quote, 'quote');

  const photoWrap = document.getElementById('hero-photo-inner');
  if (photoWrap){
    photoWrap.innerHTML = site.photo
      ? `<img src="${site.photo}" alt="${site.name}">`
      : `<div class="placeholder">${initials(site.name)}</div>`;
  }

  const grid = document.getElementById('interest-grid');
  if (grid){
    grid.innerHTML = '';
    site.interests.forEach((it, i)=>{
      const relatedTags = (it.relatedTags || []).map(t=>t.toLowerCase());
      const matchCount = relatedTags.length
        ? posts.filter(p=> (p.tags||[]).some(t=> relatedTags.includes(t.toLowerCase()))).length
        : 0;
      const linkHref = it.relatedTags && it.relatedTags[0] ? `blog.html?q=${encodeURIComponent(it.relatedTags[0])}` : null;

      const card = document.createElement('div');
      card.className = 'interest-card reveal';
      card.style.setProperty('--i', i);
      card.innerHTML = `
        <div class="icon">${ICONS[it.icon] || '&#10024;'}</div>
        <h3 data-editable data-field="interests.${i}.title">${it.title}</h3>
        <p data-editable data-field="interests.${i}.text">${it.text}</p>
        ${matchCount > 0 && linkHref ? `<a class="interest-related" href="${linkHref}">&rarr; ${matchCount} related post${matchCount === 1 ? '' : 's'}</a>` : ''}`;
      grid.appendChild(card);
    });
  }

  const socials = document.getElementById('hero-socials');
  if (socials){
    socials.innerHTML = `
      <a class="chip" href="mailto:${site.socials.email}">Email</a>
      <a class="chip" href="${site.socials.linkedin}" target="_blank" rel="noopener">LinkedIn</a>
      <a class="chip" href="${site.socials.github}" target="_blank" rel="noopener">GitHub</a>`;
  }

  if (window.PS_scanReveals) window.PS_scanReveals();
  Editable.apply();
  Editable.registerSave(async ()=>{
    const fields = Editable.readEditableFields(document);
    const updated = JSON.parse(JSON.stringify(site));
    Object.entries(fields).forEach(([path, value])=>{
      setDeep(updated, path, value);
    });
    await DataStore.save('site', updated);
  });
  document.body.dataset.dataset = 'site';

  function setHtml(id, val, field){
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = val;
    if (field) el.setAttribute('data-field', field);
  }
});

function initials(name){
  return (name||'').split(' ').filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
}

function setDeep(obj, path, value){
  const parts = path.split('.');
  let cur = obj;
  for (let i=0;i<parts.length-1;i++){
    cur = cur[parts[i]];
  }
  cur[parts[parts.length-1]] = value;
}
