// Owner-only admin gate.
//
// If a backend (server/) is deployed and PS_CONFIG.API_BASE is set, login is
// verified server-side and a JWT is issued — that is the only mode with real
// security, since anything shipped to a static GitHub Pages site is publicly
// readable. Without a backend we fall back to a local password hash stored in
// this browser's localStorage: it stops casual visitors from clicking "Edit",
// but it is NOT cryptographically secure against someone reading the JS bundle.
const Auth = (function(){
  const API = () => window.PS_CONFIG && window.PS_CONFIG.API_BASE;
  const TOKEN_KEY = 'ps_admin_token';
  const HASH_KEY = 'ps_admin_hash';
  const DEFAULT_PASSWORD = 'changeme123';

  async function sha256(text){
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,'0')).join('');
  }

  async function ensureDefaultHash(){
    if (!localStorage.getItem(HASH_KEY)){
      localStorage.setItem(HASH_KEY, await sha256(DEFAULT_PASSWORD));
    }
  }

  function isAdmin(){ return !!sessionStorage.getItem(TOKEN_KEY); }
  function token(){ return sessionStorage.getItem(TOKEN_KEY) || ''; }

  async function login(password){
    if (API()){
      try{
        const res = await fetch(`${API()}/api/auth/login`, {
          method: 'POST', headers: {'Content-Type':'application/json'},
          body: JSON.stringify({ password })
        });
        if (res.ok){
          const { token: t } = await res.json();
          sessionStorage.setItem(TOKEN_KEY, t);
          return { ok: true };
        }
        return { ok: false, message: 'Incorrect password.' };
      }catch(e){
        return { ok: false, message: 'Could not reach the backend. Check API_BASE in js/config.js.' };
      }
    }
    await ensureDefaultHash();
    const hash = await sha256(password);
    if (hash === localStorage.getItem(HASH_KEY)){
      sessionStorage.setItem(TOKEN_KEY, 'local-session');
      return { ok: true };
    }
    return { ok: false, message: 'Incorrect password.' };
  }

  async function changePassword(newPassword){
    if (API() && token()){
      await fetch(`${API()}/api/auth/change-password`, {
        method: 'POST', headers: {'Content-Type':'application/json', 'Authorization': `Bearer ${token()}`},
        body: JSON.stringify({ newPassword })
      });
    }
    localStorage.setItem(HASH_KEY, await sha256(newPassword));
  }

  function logout(){ sessionStorage.removeItem(TOKEN_KEY); location.reload(); }

  return { isAdmin, token, login, logout, changePassword, DEFAULT_PASSWORD };
})();
