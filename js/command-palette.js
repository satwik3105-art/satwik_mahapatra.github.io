// Site-wide Cmd/Ctrl+K command palette: jump to any page, or search projects
// and blog posts by title, from anywhere on the site.
(function(){
  const STATIC_PAGES = [
    { title: 'About', href: 'index.html', hint: 'Page' },
    { title: 'Projects', href: 'projects.html', hint: 'Page' },
    { title: 'Blog', href: 'blog.html', hint: 'Page' },
    { title: 'CV & Achievements', href: 'cv.html', hint: 'Page' },
    { title: 'Campus Life', href: 'campus.html', hint: 'Page' },
    { title: 'Contact', href: 'contact.html', hint: 'Page' }
  ];

  let entries = null; // lazily built: static pages + projects + posts
  let backdrop, input, list;
  let activeIndex = 0;

  document.addEventListener('DOMContentLoaded', ()=>{
    injectUI();
    document.addEventListener('keydown', (e)=>{
      const isK = e.key === 'k' || e.key === 'K';
      if (isK && (e.metaKey || e.ctrlKey)){
        e.preventDefault();
        open();
      } else if (e.key === 'Escape' && backdrop.classList.contains('open')){
        close();
      }
    });
  });

  function injectUI(){
    const trigger = document.createElement('button');
    trigger.id = 'palette-trigger';
    trigger.title = 'Search (Ctrl/Cmd + K)';
    trigger.setAttribute('aria-label', 'Open search');
    trigger.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>';
    const navActions = document.querySelector('.nav-actions');
    if (navActions) navActions.prepend(trigger);
    trigger.addEventListener('click', open);

    backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.id = 'palette-backdrop';
    backdrop.innerHTML = `
      <div class="modal palette-modal">
        <div class="palette-input-row">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
          <input type="text" id="palette-input" placeholder="Jump to a page, project, or post...">
          <kbd>Esc</kbd>
        </div>
        <div class="palette-results" id="palette-results"></div>
      </div>`;
    document.body.appendChild(backdrop);
    input = document.getElementById('palette-input');
    list = document.getElementById('palette-results');

    backdrop.addEventListener('click', (e)=>{ if (e.target === backdrop) close(); });
    input.addEventListener('input', ()=> render(input.value));
    input.addEventListener('keydown', (e)=>{
      const items = list.querySelectorAll('.palette-item');
      if (e.key === 'ArrowDown'){ e.preventDefault(); move(1, items); }
      else if (e.key === 'ArrowUp'){ e.preventDefault(); move(-1, items); }
      else if (e.key === 'Enter'){ e.preventDefault(); const it = items[activeIndex]; if (it) it.click(); }
    });
  }

  function move(dir, items){
    if (!items.length) return;
    activeIndex = (activeIndex + dir + items.length) % items.length;
    items.forEach((el,i)=> el.classList.toggle('active', i === activeIndex));
    items[activeIndex].scrollIntoView({ block: 'nearest' });
  }

  async function ensureEntries(){
    if (entries) return entries;
    let projects = [], posts = [];
    try{ projects = await DataStore.load('projects'); }catch(e){}
    try{ posts = await DataStore.load('posts'); }catch(e){}
    entries = [
      ...STATIC_PAGES,
      ...projects.map(p=> ({ title: p.title, href: `project.html?id=${encodeURIComponent(p.id)}`, hint: 'Project' })),
      ...posts.map(p=> ({ title: p.title, href: `post.html?id=${encodeURIComponent(p.id)}`, hint: 'Blog post' }))
    ];
    return entries;
  }

  async function open(){
    backdrop.classList.add('open');
    input.value = '';
    input.focus();
    await ensureEntries();
    render('');
  }

  function close(){
    backdrop.classList.remove('open');
  }

  function render(query){
    const q = query.trim().toLowerCase();
    const source = entries || STATIC_PAGES;
    const filtered = q ? source.filter(e=> e.title.toLowerCase().includes(q)) : source;
    activeIndex = 0;
    list.innerHTML = '';
    if (!filtered.length){
      list.innerHTML = `<div class="empty-state" style="padding:1.5rem">No matches.</div>`;
      return;
    }
    filtered.slice(0, 30).forEach((entry, i)=>{
      const row = document.createElement('a');
      row.href = entry.href;
      row.className = 'palette-item' + (i === 0 ? ' active' : '');
      row.innerHTML = `<span>${escapeHtml(entry.title)}</span><span class="palette-hint">${entry.hint}</span>`;
      list.appendChild(row);
    });
  }

  function escapeHtml(s){
    return String(s||'').replace(/[&<>"]/g, c=> ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  }
})();
