DataStore.load('contact').then(info=>{
  render(info);
  wirePreferEmail(info);

  function render(info){
    const box = document.getElementById('contact-info');
    box.innerHTML = `
      <div class="contact-primary">
        <a href="mailto:${info.email}" class="contact-row-primary"><span class="icon">&#9993;</span><div><strong data-editable data-field="email">${info.email}</strong><div style="font-size:.8rem;color:var(--ink-soft)">Email &middot; best way to reach me</div></div></a>
        <a href="${info.linkedin}" target="_blank" rel="noopener" class="contact-row-primary"><span class="icon">in</span><div><strong data-editable data-field="linkedin">${info.linkedin}</strong><div style="font-size:.8rem;color:var(--ink-soft)">LinkedIn</div></div></a>
        <a href="${info.github}" target="_blank" rel="noopener" class="contact-row-primary"><span class="icon">&#128187;</span><div><strong data-editable data-field="github">${info.github}</strong><div style="font-size:.8rem;color:var(--ink-soft)">GitHub</div></div></a>
        <div class="contact-row-primary"><span class="icon">&#128205;</span><div><strong data-editable data-field="location">${info.location}</strong><div style="font-size:.8rem;color:var(--ink-soft)">Location</div></div></div>
      </div>
      <p data-editable data-field="note">${info.note || ''}</p>
    `;
    Editable.apply();
    Editable.registerSave(async ()=>{
      const fields = Editable.readEditableFields(box);
      const updated = { ...info, ...fields };
      await DataStore.save('contact', updated);
      wirePreferEmail(updated);
    });
    document.body.dataset.dataset = 'contact';
  }

  function wirePreferEmail(info){
    const btn = document.getElementById('prefer-email-btn');
    if (!btn) return;
    btn.onclick = ()=>{
      const name = document.getElementById('name').value.trim();
      const message = document.getElementById('message').value.trim();
      const subject = encodeURIComponent(name ? `Portfolio contact from ${name}` : 'Portfolio contact');
      const body = encodeURIComponent(message || '');
      window.location.href = `mailto:${info.email}?subject=${subject}&body=${body}`;
    };
  }
});

// Character counter for the message box.
const messageEl = document.getElementById('message');
const counterEl = document.getElementById('char-counter');
if (messageEl && counterEl){
  const max = messageEl.getAttribute('maxlength');
  const update = ()=>{
    counterEl.textContent = `${messageEl.value.length} / ${max}`;
    counterEl.classList.toggle('near-limit', messageEl.value.length > max * 0.9);
  };
  messageEl.addEventListener('input', update);
  update();
}

document.getElementById('contact-form').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const form = e.target;
  const status = document.getElementById('form-status');
  const statusText = document.getElementById('form-status-text');
  const checkmark = document.getElementById('success-check');
  const payload = {
    name: form.name.value.trim(),
    email: form.email.value.trim(),
    message: form.message.value.trim(),
    submittedAt: new Date().toISOString()
  };

  function showStatus(text, ok){
    statusText.textContent = text;
    status.className = 'form-status' + (ok ? ' ok' : ' err');
    checkmark.classList.toggle('show', !!ok);
  }

  if (!payload.name || !payload.email || !payload.message){
    showStatus('Please fill in every field.', false);
    return;
  }

  const API = window.PS_CONFIG.API_BASE;
  if (API){
    try{
      const res = await fetch(`${API}/api/contact`, {
        method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('bad status');
      showStatus('Message sent — thank you! I\'ll get back to you soon.', true);
      form.reset();
      if (counterEl) counterEl.textContent = `0 / ${messageEl.getAttribute('maxlength')}`;
      return;
    }catch(err){
      // fall through to local fallback below
    }
  }

  // No backend configured (or unreachable): keep a local record and offer email.
  const log = JSON.parse(localStorage.getItem('ps_contact_log') || '[]');
  log.push(payload);
  localStorage.setItem('ps_contact_log', JSON.stringify(log));
  DataStore.load('contact').then(info=>{
    const subject = encodeURIComponent(`Portfolio contact from ${payload.name}`);
    const body = encodeURIComponent(payload.message + `\n\n— ${payload.name} (${payload.email})`);
    window.location.href = `mailto:${info.email}?subject=${subject}&body=${body}`;
  });
  showStatus('No backend is connected yet, so this opened your email client instead. (See server/README.md.)', true);
  form.reset();
  if (counterEl) counterEl.textContent = `0 / ${messageEl.getAttribute('maxlength')}`;
});
