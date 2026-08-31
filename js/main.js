// Shared chrome: nav, page transitions, scroll reveal, admin login modal + toolbar.
(function(){
  document.addEventListener('DOMContentLoaded', init);

  function init(){
    wireNav();
    wireThemeToggle();
    observeReveals();
    injectAdminUI();
    highlightActiveNav();
    injectScrollProgress();
    injectBackToTop();
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  function injectScrollProgress(){
    const bar = document.createElement('div');
    bar.id = 'scroll-progress';
    document.body.appendChild(bar);
    let ticking = false;
    function update(){
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const pct = max > 0 ? (doc.scrollTop / max) * 100 : 0;
      bar.style.width = pct + '%';
      ticking = false;
    }
    update();
    window.addEventListener('scroll', ()=>{
      if (!ticking){ requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    window.addEventListener('resize', update);
  }

  function injectBackToTop(){
    const btn = document.createElement('button');
    btn.id = 'back-to-top';
    btn.title = 'Back to top';
    btn.setAttribute('aria-label', 'Back to top');
    btn.innerHTML = '&#8593;';
    document.body.appendChild(btn);
    btn.addEventListener('click', ()=> window.scrollTo({ top: 0, behavior: 'smooth' }));
    let ticking = false;
    function update(){
      btn.classList.toggle('show', window.scrollY > 500);
      ticking = false;
    }
    window.addEventListener('scroll', ()=>{
      if (!ticking){ requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
  }

  function wireThemeToggle(){
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    btn.addEventListener('click', (e)=> flipTheme(e.clientX, e.clientY));
  }

  function flipTheme(x, y){
    const applyTheme = ()=>{
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDark){
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('ps_theme', 'light');
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('ps_theme', 'dark');
      }
    };

    // Same-document View Transitions API: expand a circle from the button
    // (or screen center, e.g. if triggered without a click point) to reveal
    // the new theme, instead of an instant flip. Unsupported browsers (or
    // prefers-reduced-motion) just apply the theme change directly.
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduceMotion){
      applyTheme();
      return;
    }

    const cx = x != null ? x : window.innerWidth / 2;
    const cy = y != null ? y : window.innerHeight / 2;
    const endRadius = Math.hypot(
      Math.max(cx, window.innerWidth - cx),
      Math.max(cy, window.innerHeight - cy)
    );

    const transition = document.startViewTransition(applyTheme);
    transition.ready.then(()=>{
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${cx}px ${cy}px)`, `circle(${endRadius}px at ${cx}px ${cy}px)`] },
        { duration: 550, easing: 'cubic-bezier(.3,.7,.2,1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(()=>{});
  }

  function wireNav(){
    const toggle = document.querySelector('.nav-toggle');
    const links = document.querySelector('.nav-links');
    if (!toggle || !links) return;
    toggle.addEventListener('click', ()=> links.classList.toggle('open'));
    links.querySelectorAll('a').forEach(a=> a.addEventListener('click', ()=> links.classList.remove('open')));
  }

  function highlightActiveNav(){
    const path = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(a=>{
      const href = a.getAttribute('href');
      if (href === path || (path === '' && href === 'index.html')) a.classList.add('active');
    });
  }

  function observeReveals(){
    const io = new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if (entry.isIntersecting){ entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12 });
    // Watch existing + future reveal elements.
    const scan = ()=> document.querySelectorAll('.reveal:not(.in)').forEach(el=> io.observe(el));
    scan();
    window.PS_scanReveals = scan; // call after dynamically rendering cards
  }

  function injectAdminUI(){
    const fab = document.createElement('button');
    fab.className = 'admin-fab';
    fab.id = 'admin-fab';
    fab.title = 'Owner login';
    fab.innerHTML = '&#9998;';
    document.body.appendChild(fab);

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.id = 'login-backdrop';
    backdrop.innerHTML = `
      <div class="modal" style="position:relative">
        <button class="btn btn-ghost btn-sm modal-close" id="login-close">&times;</button>
        <h3>Owner Login</h3>
        <p style="margin:0;font-size:.88rem">Edit mode is restricted to the site owner.</p>
        <div class="field">
          <label for="admin-pass">Password</label>
          <input type="password" id="admin-pass" placeholder="Enter password" />
        </div>
        <div class="form-status err" id="login-status"></div>
        <div class="modal-actions">
          <button class="btn btn-ghost" id="login-cancel">Cancel</button>
          <button class="btn btn-primary" id="login-submit">Log in</button>
        </div>
      </div>`;
    document.body.appendChild(backdrop);

    const toolbar = document.createElement('div');
    toolbar.className = 'edit-toolbar';
    toolbar.id = 'edit-toolbar';
    toolbar.innerHTML = `
      <span class="admin-badge">EDIT MODE</span>
      <button id="tb-save">Save changes</button>
      <button id="tb-password">Change password</button>
      <button id="tb-export">Export data</button>
      <button id="tb-logout">Log out</button>`;
    document.body.appendChild(toolbar);

    function openModal(){ backdrop.classList.add('open'); document.getElementById('admin-pass').focus(); }
    function closeModal(){ backdrop.classList.remove('open'); document.getElementById('login-status').textContent=''; }

    fab.addEventListener('click', ()=>{
      if (Auth.isAdmin()){ toolbar.classList.toggle('show'); } else { openModal(); }
    });
    document.getElementById('login-close').addEventListener('click', closeModal);
    document.getElementById('login-cancel').addEventListener('click', closeModal);
    backdrop.addEventListener('click', (e)=>{ if (e.target === backdrop) closeModal(); });

    async function submitLogin(){
      const pass = document.getElementById('admin-pass').value;
      const status = document.getElementById('login-status');
      status.textContent = 'Checking...';
      status.className = 'form-status';
      const result = await Auth.login(pass);
      if (result.ok){
        closeModal();
        location.reload();
      } else {
        status.textContent = result.message;
        status.className = 'form-status err';
      }
    }
    document.getElementById('login-submit').addEventListener('click', submitLogin);
    document.getElementById('admin-pass').addEventListener('keydown', (e)=>{ if (e.key === 'Enter') submitLogin(); });

    document.getElementById('tb-logout').addEventListener('click', ()=> Auth.logout());
    document.getElementById('tb-export').addEventListener('click', ()=>{
      const page = document.body.dataset.dataset;
      if (page) DataStore.exportFile(page); else alert('Nothing to export on this page.');
    });
    document.getElementById('tb-save').addEventListener('click', ()=> Editable.triggerSave());
    document.getElementById('tb-password').addEventListener('click', async ()=>{
      const np = prompt('Enter a new owner password (min 6 characters):');
      if (np && np.length >= 6){ await Auth.changePassword(np); alert('Password updated.'); }
      else if (np !== null){ alert('Password too short.'); }
    });

    if (Auth.isAdmin()){
      fab.innerHTML = '&#9881;';
      toolbar.classList.add('show');
    }
  }
})();

function toast(msg){
  let t = document.getElementById('ps-toast');
  if (!t){
    t = document.createElement('div');
    t.id = 'ps-toast';
    t.style.cssText = 'position:fixed;bottom:1.4rem;left:50%;transform:translateX(-50%);background:#1a1a1c;color:#fff;padding:.7em 1.3em;border-radius:999px;font-size:.85rem;z-index:10000;opacity:0;transition:opacity .3s ease;box-shadow:0 10px 30px rgba(0,0,0,.25)';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.opacity = '1';
  clearTimeout(t._timer);
  t._timer = setTimeout(()=> t.style.opacity = '0', 1800);
}
