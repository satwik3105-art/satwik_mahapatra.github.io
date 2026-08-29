// Data layer: loads JSON from /data by default, overlays any local admin edits
// (localStorage), and — when a backend is configured — syncs writes to it.
const DataStore = (function(){
  const cache = {};
  const API = () => window.PS_CONFIG && window.PS_CONFIG.API_BASE;
  const overrideKey = (name) => `ps_data_${name}`;

  async function load(name){
    if (cache[name]) return cache[name];

    // 1. Prefer live backend data if configured and reachable.
    if (API()){
      try{
        const res = await fetch(`${API()}/api/content/${name}`);
        if (res.ok){
          const json = await res.json();
          cache[name] = json;
          return json;
        }
      }catch(e){ /* backend unreachable, fall through */ }
    }

    // 2. Local admin override (edits made in this browser).
    const local = localStorage.getItem(overrideKey(name));
    if (local){
      try{ cache[name] = JSON.parse(local); return cache[name]; }catch(e){ /* ignore corrupt cache */ }
    }

    // 3. Bundled static JSON shipped with the site. When the page is opened as a
    // file:// document (double-clicked instead of served over http/https),
    // browsers block fetch() of local files, so fall back to the inline copy
    // in js/data-inline.js instead.
    try{
      const res = await fetch(`data/${name}.json`);
      const json = await res.json();
      cache[name] = json;
      return json;
    }catch(e){
      if (window.PS_INLINE_DATA && window.PS_INLINE_DATA[name]){
        cache[name] = window.PS_INLINE_DATA[name];
        return cache[name];
      }
      throw e;
    }
  }

  async function save(name, data){
    cache[name] = data;
    localStorage.setItem(overrideKey(name), JSON.stringify(data));

    if (API() && Auth.token()){
      try{
        await fetch(`${API()}/api/content/${name}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${Auth.token()}` },
          body: JSON.stringify(data)
        });
      }catch(e){ console.warn('Backend sync failed, edits kept locally only.', e); }
    }
    return data;
  }

  function exportFile(name){
    load(name).then(data=>{
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${name}.json`;
      a.click();
    });
  }

  function uid(prefix){ return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2,6)}`; }

  return { load, save, exportFile, uid };
})();
