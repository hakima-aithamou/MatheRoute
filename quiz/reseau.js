'use strict';
/* Server calls for the live quiz (same database as the student accounts). */
const QZ_URL = 'https://ynjwhkslgzbazhhalddh.supabase.co';
const QZ_KEY = 'sb_publishable_l_kGe9HX6OZ2uT9UOJ8-Nw_OvufmJJJ';
const QZ_READ = ['quiz_player_state', 'quiz_host_state']; // read-only: may also be sent as GET

async function qzCall(fn, args, tries = 3) {
  let last;
  for (let i = 0; i < tries; i++) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 10000);
    try {
      let r;
      // Some school filters block POST: read-only calls fall back to GET.
      if (i > 0 && QZ_READ.includes(fn)) {
        const qs = new URLSearchParams(Object.entries(args).map(([k, v]) => [k, String(v)]));
        r = await fetch(`${QZ_URL}/rest/v1/rpc/${fn}?${qs}`, { cache: 'no-store', signal: ctl.signal, headers: { apikey: QZ_KEY } });
      } else {
        r = await fetch(`${QZ_URL}/rest/v1/rpc/${fn}`, {
          method: 'POST', cache: 'no-store', signal: ctl.signal, body: JSON.stringify(args),
          headers: { apikey: QZ_KEY, 'Content-Type': 'application/json' }
        });
      }
      const d = await r.json().catch(() => null);
      if (!r.ok) { const e = new Error((d && d.message) || 'Erreur du serveur'); e.server = true; throw e; }
      return d;
    } catch (e) {
      last = e;
      if (e.server) throw e;
      await new Promise(res => setTimeout(res, 600 * (i + 1)));
    } finally { clearTimeout(timer); }
  }
  throw new Error('Impossible de joindre le serveur. Vérifie la connexion Internet.');
}

/* Reads a question aloud in French (for students who do not read yet). */
function qzSay(text) {
  try {
    if (!window.speechSynthesis || !text) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/−/g, ' moins ').replace(/×/g, ' fois ').replace(/\+/g, ' plus ').replace(/= \?/g, 'égale combien ?'));
    u.lang = 'fr-CA'; u.rate = 0.9;
    const v = speechSynthesis.getVoices().find(x => /^fr[-_]CA/i.test(x.lang)) || speechSynthesis.getVoices().find(x => /^fr/i.test(x.lang));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch (e) { /* no voice on this device */ }
}

/* The four answer shapes and colors, as on the classroom screen. */
const QZ_SHAPES = [
  { name: 'triangle', color: '#e21b3c', svg: '<svg viewBox="0 0 32 32"><path d="M16 4 L29 27 H3 Z" fill="#fff"/></svg>' },
  { name: 'losange', color: '#1368ce', svg: '<svg viewBox="0 0 32 32"><path d="M16 2 L30 16 L16 30 L2 16 Z" fill="#fff"/></svg>' },
  { name: 'cercle', color: '#d89e00', svg: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#fff"/></svg>' },
  { name: 'carré', color: '#26890c', svg: '<svg viewBox="0 0 32 32"><rect x="4" y="4" width="24" height="24" fill="#fff"/></svg>' }
];

function qzEsc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
