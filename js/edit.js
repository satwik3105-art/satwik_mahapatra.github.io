// Generic inline-editing helper used by every page. When the owner is logged
// in, elements marked data-editable become contenteditable; "Save changes"
// reads their text back into the page's data object and persists it via DataStore.
const Editable = (function(){
  let saveHandler = null;

  function apply(){
    const admin = Auth.isAdmin();
    document.body.classList.toggle('admin-mode', admin);
    document.querySelectorAll('[data-editable]').forEach(el=>{
      el.setAttribute('contenteditable', admin ? 'true' : 'false');
    });
  }

  function registerSave(handler){ saveHandler = handler; }

  async function triggerSave(){
    if (!saveHandler) return;
    await saveHandler();
    toast('Saved. Changes are stored in this browser' + (window.PS_CONFIG.API_BASE ? ' and synced to the backend.' : ' (export data to publish it site-wide).'));
  }

  function readEditableFields(scope){
    const out = {};
    scope.querySelectorAll('[data-editable][data-field]').forEach(el=>{
      out[el.dataset.field] = el.innerHTML.trim();
    });
    return out;
  }

  document.addEventListener('DOMContentLoaded', apply);

  return { apply, registerSave, triggerSave, readEditableFields };
})();
