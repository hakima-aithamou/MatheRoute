'use strict';
/* =====================================================================
   STUDENT / TEACHER ACCOUNT — shared with the other class sites
   Same accounts, same Supabase database and server function as the other class sites. The session is kept on the device (localStorage "ec-session",
   the same as on the other sites): the student stays signed in until the "Me déconnecter" button.
   On a shared computer, each student must therefore sign out before leaving their seat.
   ===================================================================== */
(function () {
const URL_SB = 'https://ynjwhkslgzbazhhalddh.supabase.co';
const KEY = 'sb_publishable_l_kGe9HX6OZ2uT9UOJ8-Nw_OvufmJJJ';
const NET_MSG = 'Impossible de joindre le serveur. Attends quelques secondes et réessaie. Si ça continue, préviens ton enseignante.';
const script = document.currentScript;
const BASE = script ? script.src.slice(0, script.src.lastIndexOf('compte.js')) : './';

const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k) || sessionStorage.getItem(k) || 'null'); } catch { return null; } },
  set(k, v) {
    for (const zone of ['localStorage', 'sessionStorage']) {
      try { const m = window[zone]; v == null ? m.removeItem(k) : m.setItem(k, JSON.stringify(v)); } catch {}
    }
  }
};
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function send(path, body, token) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
  try {
    return await fetch(URL_SB + path, {
      method: 'POST', cache: 'no-store', signal: ctl.signal, body: JSON.stringify(body),
      headers: { apikey: KEY, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }
    });
  } finally { clearTimeout(timer); }
}
/* School network: some filters block "POST" requests to the server.
   In that case, the same request is sent as "GET" (data in the x-ec header) to the server function,
   and the device remembers it for the next times. */
const modeGet = { get() { try { return localStorage.getItem('ec-get') === '1'; } catch { return false; } }, set() { try { localStorage.setItem('ec-get', '1'); } catch {} } };
function versFonction(path, body) {
  if (path.startsWith('/functions/v1/')) return body;
  if (path.indexOf('grant_type=refresh_token') >= 0) return { action: 'refresh', refresh_token: body.refresh_token };
  if (path.indexOf('grant_type=password') >= 0) return { action: 'password_login', email: body.email, password: body.password };
  return null;
}
function enBase64(o) { const b = new TextEncoder().encode(JSON.stringify(o)); let s = ''; b.forEach(c => { s += String.fromCharCode(c); }); return btoa(s); }
async function sendGet(body, token) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
  try { return await fetch(URL_SB + '/functions/v1/edu-centre', { method: 'GET', cache: 'no-store', signal: ctl.signal, headers: { apikey: KEY, 'x-ec': enBase64(body), ...(token ? { Authorization: 'Bearer ' + token } : {}) } }); }
  finally { clearTimeout(timer); }
}
async function request(path, body, token, tries = 3) {
  let r, last; const g = versFonction(path, body);
  if (g && modeGet.get()) { try { r = await sendGet(g, token); } catch (e) { last = e; } }
  for (let i = 0; i < tries && !r; i++) {
    try { r = await send(path, body, token); } catch (e) { last = e; if (i < tries - 1) await sleep(700 * (i + 1)); }
  }
  if (!r && g) { try { r = await sendGet(g, token); modeGet.set(); } catch (e) { last = e; } }
  if (!r) { console.warn('Échec réseau', path, last); throw Error(NET_MSG); }
  let d; try { d = await r.json(); } catch { throw Error('Réponse inattendue du serveur. Réessaie.'); }
  if (!r.ok) { const e = Error(d.error_description || d.msg || d.error || 'Connexion impossible. Réessaie.'); e.status = r.status; throw e; }
  return d;
}

/* Maths results go to their own small server function ("ec-resultats-maths"), which knows all the
   Mathéroute, MathHorizon and everyday-maths activities. POST first, then GET with the x-ec header
   when the school network blocks POST. */
async function envoyerResultat(r) {
  let s = store.get('ec-session');
  if (!s) throw Error('Connecte-toi pour continuer.');
  if (s.expires_at * 1000 < Date.now() + 60000) { /* refresh an old session first, like EC.api */
    try { s = await request('/auth/v1/token?grant_type=refresh_token', { refresh_token: s.refresh_token }); store.set('ec-session', s); }
    catch (e) { if (e.message === NET_MSG) throw e; EC.oublier(); throw Error('Ta session a expiré. Reconnecte-toi.'); }
  }
  const token = s.access_token;
  const path = '/functions/v1/ec-resultats-maths';
  let rep = null;
  if (!modeGet.get()) { try { rep = await send(path, r, token); } catch (e) {} }
  if (!rep) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
    try { rep = await fetch(URL_SB + path, { method: 'GET', cache: 'no-store', signal: ctl.signal, headers: { apikey: KEY, 'x-ec': enBase64(r), ...(token ? { Authorization: 'Bearer ' + token } : {}) } }); }
    catch (e) { throw Error(NET_MSG); } finally { clearTimeout(timer); }
  }
  let d = {}; try { d = await rep.json(); } catch {}
  if (rep.status === 401) EC.oublier();
  if (!rep.ok) { const e = Error(d.error || 'Le résultat n’a pas été enregistré.'); e.status = rep.status; throw e; }
  return d;
}

/* Results waiting on this device: when the server cannot be reached (school network, lost connection),
   the result is kept here and sent again automatically (next page, next result, connection back).
   Each saved item keeps the student's id, so it is only sent with that student's session. */
const ATTENTE = 'ec-attente';
const lireAttente = () => { const a = store.get(ATTENTE); return Array.isArray(a) ? a : []; };
const ecrireAttente = a => store.set(ATTENTE, a.length ? a : null);
const uidSession = () => { const s = store.get('ec-session'); return s && s.user ? s.user.id : null; };
/* Network problem or server problem: worth trying again later. A refused result (invalid) is not. */
const aReessayer = e => e.message === NET_MSG || !e.status || e.status >= 500 || e.status === 401;
function mettreEnAttente(r) {
  const uid = uidSession(); if (!uid) return;
  const a = lireAttente();
  a.push({ activity: r.activity, level: r.level, score: r.score, total: r.total, seconds: r.seconds, uid, cle: Date.now() + '-' + Math.random().toString(36).slice(2, 7), completed_at: new Date().toISOString() });
  ecrireAttente(a.slice(-300));
}
let envoiAttente = null;
function viderAttente() {
  if (envoiAttente) return envoiAttente;
  envoiAttente = (async () => {
    const uid = uidSession(), p = store.get('ec-profil');
    if (!uid || (p && p.role === 'teacher')) return;
    for (const r of lireAttente().filter(x => x.uid === uid)) {
      try { await envoyerResultat({ activity: r.activity, level: r.level, score: r.score, total: r.total, seconds: r.seconds }); }
      catch (e) { if (aReessayer(e)) break; }
      ecrireAttente(lireAttente().filter(x => x.cle !== r.cle));
    }
  })().catch(() => {}).finally(() => { envoiAttente = null; });
  return envoiAttente;
}
/* Waiting results of the signed-in student, in the same shape as the server results. */
const resultatsEnAttente = () => { const uid = uidSession(); return uid ? lireAttente().filter(x => x.uid === uid).map(x => ({ activity: x.activity, level: x.level, score: x.score, total: x.total, seconds: x.seconds, completed_at: x.completed_at, enAttente: true })) : []; };
const EC = {
  base: BASE,
  session() { return store.get('ec-session'); },
  profil() { return store.get('ec-profil'); },
  connecte() { return !!store.get('ec-session'); },
  async api(body) {
    let s = store.get('ec-session');
    if (!s) throw Error('Connecte-toi pour continuer.');
    if (s.expires_at * 1000 < Date.now() + 60000) {
      try { s = await request('/auth/v1/token?grant_type=refresh_token', { refresh_token: s.refresh_token }); store.set('ec-session', s); }
      catch (e) { if (e.message === NET_MSG) throw e; EC.oublier(); throw Error('Ta session a expiré. Reconnecte-toi.'); }
    }
    try { return await request('/functions/v1/edu-centre', body, s.access_token); }
    catch (e) { if (e.status === 401) EC.oublier(); throw e; }
  },
  async connexionEleve({ first, last, password }) {
    const d = await request('/functions/v1/edu-centre', { action: 'student_login', first, last, password });
    store.set('ec-session', d.session);
    return EC.chargerProfil();
  },
  async inscriptionEleve(f) {
    if (!f.password || f.password.length < 8) throw Error('Choisis un mot de passe de 8 caractères minimum.');
    await request('/functions/v1/edu-centre', { action: 'student_signup', first: f.first, last: f.last, password: f.password }, null, 1);
    return EC.connexionEleve(f);
  },
  async connexionEnseignante({ email, password }) {
    const s = await request('/auth/v1/token?grant_type=password', { email, password }, null, 2);
    store.set('ec-session', s);
    return EC.chargerProfil();
  },
  /* The signed-in user changes their own password (Supabase Auth, PUT /auth/v1/user). */
  async changerMotDePasse(password) {
    if (!password || password.length < 8) throw Error('Le mot de passe doit avoir 8 caractères ou plus.');
    let s = store.get('ec-session');
    if (!s) throw Error('Connecte-toi pour continuer.');
    if (s.expires_at * 1000 < Date.now() + 60000) {
      try { s = await request('/auth/v1/token?grant_type=refresh_token', { refresh_token: s.refresh_token }); store.set('ec-session', s); }
      catch (e) { if (e.message === NET_MSG) throw e; EC.oublier(); throw Error('Ta session a expiré. Reconnecte-toi.'); }
    }
    let r;
    for (let i = 0; i < 2 && !r; i++) {
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
      try { r = await fetch(URL_SB + '/auth/v1/user', { method: 'PUT', cache: 'no-store', signal: ctl.signal, body: JSON.stringify({ password }), headers: { apikey: KEY, 'Content-Type': 'application/json', Authorization: 'Bearer ' + s.access_token } }); }
      catch (e) { if (i === 0) await sleep(700); }
      finally { clearTimeout(timer); }
    }
    if (!r) throw Error(NET_MSG);
    let d = {}; try { d = await r.json(); } catch {}
    if (r.ok) return true;
    if (d.error_code === 'same_password') throw Error('Ce mot de passe est déjà le tien. Choisis-en un autre.');
    if (d.error_code === 'weak_password') throw Error('Ce mot de passe est trop simple. Choisis-en un plus long ou plus varié.');
    if (r.status === 401) { EC.oublier(); throw Error('Ta session a expiré. Reconnecte-toi.'); }
    throw Error(d.msg || d.error_description || 'Le mot de passe n’a pas été changé. Réessaie.');
  },
  async chargerProfil() {
    const d = await EC.api({ action: 'math_dashboard' });
    const p = d.role === 'teacher' ? { role: 'teacher', nom: 'Enseignante' } : { role: 'student', nom: d.student.first_name, classes: (d.classes || []).map(c => c.name) };
    const s = store.get('ec-session'); p.uid = s && s.user ? s.user.id : null;
    store.set('ec-profil', p);
    EC.majBadges();
    return d;
  },
  oublier() { store.set('ec-session', null); store.set('ec-profil', null); EC.majBadges(); },
  async deconnexion() {
    const s = store.get('ec-session');
    try { if (s) await request('/auth/v1/logout', {}, s.access_token, 1); } catch {}
    EC.oublier();
  },
  /* Saves a completed level. Returns {ok:true} or {ok:false, raison}. */
  async enregistrerNiveau(r) {
    const p = store.get('ec-profil');
    if (!store.get('ec-session')) return { ok: false, raison: 'invite' };
    if (p && p.role === 'teacher') return { ok: false, raison: 'enseignante' };
    try { await envoyerResultat(r); viderAttente(); return { ok: true }; }
    catch (e) {
      if (aReessayer(e) && EC.connecte()) { mettreEnAttente(r); return { ok: false, raison: 'attente', message: 'Le serveur ne répond pas pour le moment. Ton résultat est gardé sur cet ordinateur et sera envoyé automatiquement.' }; }
      return { ok: false, raison: 'erreur', message: e.message };
    }
  },
  /* Waiting results (not yet on the server) of the signed-in student. */
  enAttente() { return resultatsEnAttente(); },
  envoyerAttente() { return viderAttente(); },
  /* Results of the signed-in student (to show ✓ on the levels). */
  async mesResultats() {
    const p = store.get('ec-profil');
    if (!store.get('ec-session') || (p && p.role !== 'student')) return null;
    await viderAttente();
    const attente = resultatsEnAttente();
    try { const d = await EC.api({ action: 'math_dashboard' }); return d.role === 'student' ? (d.results || []).concat(resultatsEnAttente()) : null; }
    catch { return attente.length ? attente : null; }
  },
  lienConnexion(role) { return BASE + 'connexion.html?role=' + (role === 'teacher' ? 'teacher' : 'eleve') + '&retour=' + encodeURIComponent(location.href); },
  /* Small "Se connecter" / "👤 First name" button in the menus. */
  majBadges() {
    /* Profile missing, or from another account (sign-in changed on another site): reload it. */
    const sess = store.get('ec-session'), pr = store.get('ec-profil');
    if (sess && pr && sess.user && pr.uid !== sess.user.id) store.set('ec-profil', null);
    if (store.get('ec-session') && !store.get('ec-profil') && !EC._profilEnCours) {
      EC._profilEnCours = true; // signed in from another site: get the first name
      EC.chargerProfil().catch(() => {}).finally(() => { EC._profilEnCours = false; });
    }
    /* Two links in the menus: data-compte="eleve" and data-compte="prof".
       Signed out: "Connexion élève" and "Connexion enseignante".
       Signed in: the first becomes "👤 First name" (or "Suivi des élèves"), the second "Se déconnecter". */
    const p = store.get('ec-profil'), on = !!(store.get('ec-session') && p);
    document.querySelectorAll('[data-compte]').forEach(a => {
      const prof = a.dataset.compte === 'prof';
      a.classList.add('lien-compte'); a.classList.toggle('lien-compte-prof', prof);
      a.onclick = null;
      if (on && !prof) {
        a.textContent = p.role === 'teacher' ? '👤 Suivi des élèves' : '👤 ' + p.nom;
        a.href = BASE + 'mon-espace.html';
      } else if (on && prof) {
        a.textContent = 'Se déconnecter'; a.href = BASE + 'index.html';
        a.onclick = e => { e.preventDefault(); EC.deconnexion().then(() => { location.href = BASE + 'index.html'; }); };
      } else {
        a.textContent = prof ? '🍎 Connexion enseignante' : '🎒 Connexion élève';
        a.href = EC.lienConnexion(prof ? 'teacher' : 'eleve');
      }
    });
  }
};
window.EC = EC;
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', EC.majBadges); else EC.majBadges();
/* Waiting results: try again when a page opens and when the connection comes back. */
window.addEventListener('load', () => { setTimeout(viderAttente, 1500); });
window.addEventListener('online', () => { viderAttente(); });
})();
/* Language menu (Français / English): loaded on every page, next to compte.js. */
(function () {
  var en = false; try { en = localStorage.getItem('ec-langue') === 'en'; } catch (e) {}
  if (en) { document.documentElement.style.visibility = 'hidden'; setTimeout(function () { document.documentElement.style.visibility = ''; }, 2500); }
  var moi = document.currentScript && document.currentScript.src;
  var s = document.createElement('script');
  s.src = moi ? moi.replace(/compte\.js(\?.*)?$/, 'langue.js') : 'langue.js';
  (document.head || document.documentElement).appendChild(s);
})();
