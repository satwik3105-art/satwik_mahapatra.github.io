const CV_CATEGORY_ICONS = {
  education: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 4 L22 9 L12 14 L2 9 Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M6 11 V17 C6 18.5 8.5 20 12 20 C15.5 20 18 18.5 18 17 V11" stroke="currentColor" stroke-width="1.5"/><path d="M22 9 V15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  research: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 3 H14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M11 3 V8 L5.5 17.5 C4.7 19 5.7 21 7.5 21 H16.5 C18.3 21 19.3 19 18.5 17.5 L13 8 V3" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 15 H16" stroke="currentColor" stroke-width="1.3"/></svg>`,
  achievement: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="9" r="6" stroke="currentColor" stroke-width="1.5"/><path d="M9 14.5 L7.5 21 L12 18.5 L16.5 21 L15 14.5" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
  other: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.5"/></svg>`
};

DataStore.load('cv').then(cv=>{
  const track = document.getElementById('timeline-track');
  render(cv);
  initSelfDrawingLine();

  function render(data){
    track.innerHTML = '';
    data.timeline.forEach((item, i)=>{
      const row = document.createElement('div');
      row.className = 'timeline-item reveal';
      row.style.setProperty('--i', i);
      const icon = CV_CATEGORY_ICONS[item.category] || CV_CATEGORY_ICONS.other;
      row.innerHTML = `
        <div class="timeline-icon" title="${item.category || 'other'}">${icon}</div>
        <button class="timeline-toggle" aria-label="Expand entry">
          <div class="year">${item.year}</div>
          <h3 data-editable data-field="timeline.${i}.title">${item.title}</h3>
          <div class="org" data-editable data-field="timeline.${i}.org">${item.org || ''}</div>
          <span class="timeline-chevron">&#9662;</span>
        </button>
        <div class="timeline-detail">
          <p data-editable data-field="timeline.${i}.description">${item.description}</p>
          ${Auth.isAdmin() ? `<button class="btn btn-ghost btn-sm" data-del="${i}">Remove</button>` : ''}
        </div>`;
      track.appendChild(row);
    });

    track.querySelectorAll('.timeline-toggle').forEach(btn=>{
      btn.addEventListener('click', (e)=>{
        if (e.target.closest('[data-editable]')) return;
        btn.closest('.timeline-item').classList.toggle('expanded');
      });
    });
    // First entry starts expanded so the page isn't just a wall of collapsed rows.
    if (track.firstElementChild) track.firstElementChild.classList.add('expanded');

    if (Auth.isAdmin()){
      const addBtn = document.createElement('button');
      addBtn.className = 'btn btn-primary btn-sm';
      addBtn.style.marginTop = '1rem';
      addBtn.textContent = '+ Add timeline entry';
      addBtn.addEventListener('click', ()=>{
        data.timeline.unshift({ year: new Date().getFullYear().toString(), category: 'other', title: 'New achievement', org: '', description: 'Describe it here.' });
        render(data);
        DataStore.save('cv', data);
      });
      track.appendChild(addBtn);

      track.querySelectorAll('[data-del]').forEach(btn=>{
        btn.addEventListener('click', (e)=>{
          e.stopPropagation();
          data.timeline.splice(Number(btn.dataset.del), 1);
          render(data);
          DataStore.save('cv', data);
        });
      });
    }

    const pdfLink = document.getElementById('cv-pdf-link');
    const pdfInput = document.getElementById('cv-pdf-upload');
    const pdfPreviewBtn = document.getElementById('cv-pdf-preview-btn');
    if (pdfLink) pdfLink.href = data.pdfUrl || '#';
    if (pdfPreviewBtn) pdfPreviewBtn.addEventListener('click', ()=> openPdfPreview(data.pdfUrl));
    if (pdfInput){
      pdfInput.addEventListener('change', (e)=>{
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async ()=>{
          data.pdfUrl = reader.result;
          await DataStore.save('cv', data);
          pdfLink.href = data.pdfUrl;
          toast('CV PDF updated.');
        };
        reader.readAsDataURL(file);
      });
    }

    if (window.PS_scanReveals) window.PS_scanReveals();
    Editable.apply();
    Editable.registerSave(async ()=>{
      const fields = Editable.readEditableFields(track);
      Object.entries(fields).forEach(([path, value])=>{
        const parts = path.split('.');
        let cur = data;
        for (let i=0;i<parts.length-1;i++) cur = cur[parts[i]];
        cur[parts[parts.length-1]] = value;
      });
      await DataStore.save('cv', data);
    });
    document.body.dataset.dataset = 'cv';
  }

  function openPdfPreview(url){
    if (!url){ alert('No CV uploaded yet.'); return; }
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop open';
    backdrop.innerHTML = `
      <div class="modal pdf-preview-modal">
        <button class="btn btn-ghost btn-sm modal-close" id="pdf-preview-close">&times;</button>
        <h3>CV preview</h3>
        <iframe src="${url}" title="CV preview"></iframe>
        <div class="modal-actions">
          <a class="btn btn-primary" href="${url}" download>Download PDF</a>
        </div>
      </div>`;
    document.body.appendChild(backdrop);
    const close = ()=> backdrop.remove();
    backdrop.querySelector('#pdf-preview-close').addEventListener('click', close);
    backdrop.addEventListener('click', (e)=>{ if (e.target === backdrop) close(); });
  }

  function initSelfDrawingLine(){
    const timeline = document.querySelector('.timeline');
    const progress = document.createElement('div');
    progress.className = 'timeline-progress';
    if (timeline) timeline.prepend(progress);
    if (!timeline || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let ticking = false;
    function update(){
      const rect = timeline.getBoundingClientRect();
      const viewportMid = window.innerHeight * 0.75;
      const total = rect.height;
      const seen = Math.min(Math.max(viewportMid - rect.top, 0), total);
      progress.style.height = `${(seen / total) * 100}%`;
      ticking = false;
    }
    update();
    window.addEventListener('scroll', ()=>{
      if (!ticking){ requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    window.addEventListener('resize', update);
  }
});
