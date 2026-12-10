/* Online mode for the worksheets.
   - Every box, answer line and choice can be filled in on screen (answers are kept in this browser).
   - A 🔊 button reads each instruction, item and problem aloud, for students who cannot read yet.
   - "Vérifier mes réponses" marks each answer right or wrong without giving the expected answer.
   The printed sheet and the PDFs stay the same: the buttons are hidden when printing. */
(function () {
  'use strict';
  var main = document.querySelector('main.feuille');
  if (!main) return;
  var KEY = 'mr-feuille:' + location.pathname;
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { saved = {}; }
  function keep() { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* storage unavailable */ } }

  var css = document.createElement('style');
  css.textContent =
    '.saisie{all:unset;box-sizing:border-box;width:100%;min-width:10mm;height:100%;text-align:center;font:700 inherit/1 inherit;font-family:inherit;font-weight:700;color:#0b4f8a;caret-color:#0b4f8a}' +
    '.case .saisie{padding:0 3px;width:0;flex:1 1 auto;min-width:0}.ligne .saisie{text-align:left;padding:0 4px;font-size:16px}' +
    '.case.large{min-width:30mm}.case:focus-within,.ligne:focus-within{outline:3px solid #f2c94c;outline-offset:1px}' +
    'body.cor .saisie{display:none}' +
    '.case.bon,.ligne.bon{border-color:#2e9e5b!important;background:#e3f6ea}.case.faux,.ligne.faux{border-color:#e07a2f!important;background:#fdeee2}' +
    '.o{cursor:pointer}.o.choisi{border-color:#0b4f8a;color:#0b4f8a;background:#eaf3fb}.o.choisi.bon{border-color:#2e9e5b;color:#1d7444;background:#e3f6ea}.o.choisi.faux{border-color:#e07a2f;color:#a8501b;background:#fdeee2}' +
    'body.cor .o.choisi{background:none;color:inherit;border-color:transparent}body.cor .o.choisi.ok{border-color:#c0392b;color:#c0392b}' +
    '.hp{all:unset;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;background:#fff4cc;border:2px solid #e2b93b;font-size:16px;margin-right:6px;vertical-align:middle;flex:none}' +
    '.hp:hover,.hp:focus-visible{background:#f2c94c}.hp.parle{background:#f2c94c;box-shadow:0 0 0 3px #f2c94c88}' +
    '.prod,.argent img{cursor:pointer}' +
    '.verif-bas{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center;margin:14px 0 4px}' +
    '.verif-bas button,.outils .verif{font:700 16px Arial,sans-serif;border:0;border-radius:14px;padding:10px 16px;background:#2e9e5b;color:#fff;cursor:pointer}' +
    '.verif-bas .effacer{background:#fff;color:#0b7480;border:2px solid #0b7480}' +
    '.bilan{font-weight:800;font-size:17px;color:#0d5d6e}' +
    '@media print{.hp,.verif-bas,.bilan{display:none!important}.case.bon,.case.faux,.ligne.bon,.ligne.faux{background:none;border-color:#9cc7cc!important}.ligne.bon,.ligne.faux{border-color:#17323a!important}.o.choisi{background:none}}';
  document.head.appendChild(css);

  /* ---------- reading aloud ---------- */
  var voix = null;
  function choisirVoix() {
    if (!('speechSynthesis' in window)) return null;
    var vs = speechSynthesis.getVoices(), choix = null;
    try { choix = localStorage.getItem('mr-voix'); } catch (e) { choix = null; }
    return vs.find(function (v) { return v.voiceURI === choix; }) || vs.find(function (v) { return /^fr-CA/i.test(v.lang); }) || vs.find(function (v) { return /^fr/i.test(v.lang); }) || null;
  }
  if ('speechSynthesis' in window) { voix = choisirVoix(); speechSynthesis.addEventListener('voiceschanged', function () { voix = choisirVoix(); }); }
  var bouton = null;
  function dire(texte, b) {
    if (!('speechSynthesis' in window) || !texte) return;
    speechSynthesis.cancel();
    if (bouton) bouton.classList.remove('parle');
    var u = new SpeechSynthesisUtterance(texte);
    if (voix) u.voice = voix;
    u.lang = voix ? voix.lang : 'fr-CA';
    var debit = 0.85; try { debit = Number(localStorage.getItem('mr-debit')) || 0.85; } catch (e) { /* default rate */ }
    u.rate = debit;
    bouton = b || null;
    if (bouton) { bouton.classList.add('parle'); u.onend = u.onerror = function () { b.classList.remove('parle'); }; }
    speechSynthesis.speak(u);
  }
  var NOMS = { 1: 'une pièce de 1 dollar', 2: 'une pièce de 2 dollars', 5: 'un billet de 5 dollars', 10: 'un billet de 10 dollars', 20: 'un billet de 20 dollars', 50: 'un billet de 50 dollars', 100: 'un billet de 100 dollars' };
  function argentEnMots(div) {
    var n = {};
    div.querySelectorAll('img').forEach(function (im) { var v = parseInt(im.alt, 10); n[v] = (n[v] || 0) + 1; });
    return Object.keys(n).map(Number).sort(function (a, b) { return b - a; }).map(function (v) {
      var k = n[v], nom = v < 5 ? 'pièce' : 'billet';
      return k === 1 ? NOMS[v] : k + ' ' + nom + 's de ' + v + ' dollar' + (v > 1 ? 's' : '');
    }).join(', ');
  }
  function enMots(t) {
    return t.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, ' ')
      .replace(/(\d)\s*\$/g, '$1 dollars').replace(/\$/g, ' dollars ').replace(/\b1 dollars/g, '1 dollar').replace(/¢/g, ' cents')
      .replace(/\s?−\s?/g, ' moins ').replace(/\s?\+\s?/g, ' plus ').replace(/\s?×\s?/g, ' fois ').replace(/\s?÷\s?/g, ' divisé par ')
      .replace(/\s=\s/g, ' égale ').replace(/\s<\s/g, ' est plus petit que ').replace(/\s>\s/g, ' est plus grand que ')
      .replace(/→/g, ', ').replace(/…/g, ', ').replace(/\s*\d+e\b/g, function (m) { return m.replace('e', 'ième'); })
      .replace(/combien \?\s+dollars/g, 'combien de dollars ?').replace(/:\s*\.?\s*:/g, ':').replace(/\s+([,.])/g, '$1').replace(/([,.])[,.]+/g, '$1')
      .replace(/\s+/g, ' ').trim();
  }
  function texteDe(el) {
    var c = el.cloneNode(true);
    c.querySelectorAll('.hp,.r,.saisie,.lab,.achat').forEach(function (x) { x.remove(); });
    c.querySelectorAll('.ic[data-nom]').forEach(function (x) { x.replaceWith(document.createTextNode(' ' + x.dataset.nom + ', ')); });
    c.querySelectorAll('.case').forEach(function (x) { x.replaceWith(document.createTextNode(x.dataset.t === 'nb' ? ' combien ? ' : ' quoi ? ')); });
    c.querySelectorAll('.opts').forEach(function (x) {
      var o = [].map.call(x.querySelectorAll('.o'), function (y) { return y.textContent; });
      x.replaceWith(document.createTextNode('. Choisis : ' + o.join(' ou ') + '.'));
    });
    c.querySelectorAll('.argent').forEach(function (x) { x.replaceWith(document.createTextNode(' : ' + argentEnMots(x) + '. ')); });
    c.querySelectorAll('.ligne').forEach(function (x) { x.remove(); });
    c.querySelectorAll('br').forEach(function (x) { x.replaceWith(document.createTextNode('. ')); });
    return enMots(c.textContent);
  }
  function ligneDeTableau(tr) {
    // a table row is read with its column titles: "Achat : des pizzas, Combien ? 3, Prix : 12 dollars, Total : combien ?"
    var tete = tr.closest('table').querySelector('tr'), titres = [].map.call(tete.children, function (x) { return x.textContent.trim(); });
    var cases = [].slice.call(tr.children);
    if (cases.length !== titres.length) return cases.map(function (x) { return texteDe(x); }).join(', ');
    return cases.map(function (x, i) { var c = x.cloneNode(true); c.querySelectorAll('.ic').forEach(function (y) { y.remove(); }); return titres[i] + ' : ' + texteDe(c); }).join(', ');
  }
  function hautParleur(el, avant) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'hp'; b.textContent = '🔊'; b.setAttribute('aria-label', 'Écouter');
    b.addEventListener('click', function (e) { e.stopPropagation(); dire(el.tagName === 'TR' ? enMots(ligneDeTableau(el)) : texteDe(el), b); });
    if (avant) avant.insertBefore(b, avant.firstChild); else el.insertBefore(b, el.firstChild);
  }
  hautParleur(main.querySelector('h1'));
  var rappel = main.querySelector('.rappel'); if (rappel) hautParleur(rappel);
  main.querySelectorAll('h2').forEach(function (h) { var n = h.querySelector('.num'); var b; hautParleur(h); b = h.querySelector('.hp'); if (n) h.insertBefore(n, b); });
  main.querySelectorAll('.ex, .grille > .it, .pb, .carte-arg').forEach(function (el) { hautParleur(el, el.classList.contains('pb') ? el.querySelector('p') : null); });
  main.querySelectorAll('.tab tr').forEach(function (tr) { if (tr.querySelector('td, .case')) hautParleur(tr, tr.firstElementChild); });
  main.querySelectorAll('.prod').forEach(function (p) { p.addEventListener('click', function () { dire(enMots(p.querySelector('.nm').textContent + ', ' + p.querySelector('.prix').textContent)); }); });
  main.querySelectorAll('.argent img').forEach(function (im) { im.addEventListener('click', function (e) { e.stopPropagation(); dire(NOMS[parseInt(im.alt, 10)] || im.alt); }); });

  /* ---------- filling in ---------- */
  var n = 0;
  // the small regrouping boxes of column calculations can be filled in too (they are not marked)
  main.querySelectorAll('.case, .ligne, .op .cel.petit:not(.sans)').forEach(function (c) {
    if (c.closest('.ex, .exm')) return;
    var id = 'c' + (n++), inp = document.createElement('input');
    inp.type = 'text'; inp.size = 2; inp.className = 'saisie'; inp.autocomplete = 'off'; inp.spellcheck = false; inp.setAttribute('aria-label', c.classList.contains('petit') ? 'Regroupement' : 'Ta réponse');
    if (c.classList.contains('petit')) { inp.maxLength = 2; inp.inputMode = 'numeric'; }
    if (saved[id]) inp.value = saved[id];
    inp.addEventListener('input', function () { saved[id] = inp.value; keep(); c.classList.remove('bon', 'faux'); });
    c.insertBefore(inp, c.firstChild);
  });
  main.querySelectorAll('.opts').forEach(function (g, gi) {
    if (g.closest('.exm')) return;
    var id = 'o' + gi;
    g.querySelectorAll('.o').forEach(function (o, oi) {
      o.setAttribute('role', 'button'); o.tabIndex = 0;
      if (saved[id] === oi) o.classList.add('choisi');
      function choisir() { g.querySelectorAll('.o').forEach(function (x) { x.classList.remove('choisi', 'bon', 'faux'); }); o.classList.add('choisi'); saved[id] = oi; keep(); dire(enMots(o.textContent)); }
      o.addEventListener('click', choisir);
      o.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choisir(); } });
    });
  });

  /* ---------- checking ---------- */
  function norm(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[$¢.]/g, '').replace(/\s+/g, '').replace(/[−–-]/g, '-').replace(/[x*]/g, '×').replace(/[/:]/g, '÷'); }
  function nombres(s) { return (String(s).match(/\d+/g) || []).map(Number); }
  var VIDES = /^(au|aux|le|la|les|l|un|une|des|du|de|magasin|c'est|cest)$/;
  function motCle(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ').split(/[^a-z0-9]+/).filter(function (w) { return w && !VIDES.test(w); }).join(' '); }
  function juste(el, v) {
    var t = el.dataset.t, k = el.dataset.k || '';
    if (t === 'nb') return norm(v) === norm(k);
    if (t === 'mot') return motCle(v) === motCle(k) || motCle(v).split(' ').indexOf(motCle(k)) >= 0 && motCle(k).length > 1;
    if (t === 'somme') { var a = nombres(v); return a.length > 0 && a.reduce(function (x, y) { return x + y; }, 0) === Number(k); }
    if (t === 'min') { var p = k.split(':'), b = nombres(v); return b.reduce(function (x, y) { return x + y; }, 0) === Number(p[0]) && b.length <= Number(p[1]); }
    return null;
  }
  function verifier() {
    var bons = 0, total = 0, vides = 0;
    main.querySelectorAll('.case, .ligne').forEach(function (c) {
      var inp = c.querySelector('.saisie'); if (!inp) return;
      c.classList.remove('bon', 'faux');
      var t = c.dataset.t;
      if (!t || t === 'libre') return;
      total++;
      if (!inp.value.trim()) { vides++; return; }
      var ok;
      if (c.classList.contains('ligne')) ok = nombres(inp.value).indexOf(Number(c.dataset.k)) >= 0 || (t === 'mot' && juste(c, inp.value));
      else ok = juste(c, inp.value);
      if (ok) bons++;
      c.classList.add(ok ? 'bon' : 'faux');
    });
    main.querySelectorAll('.opts').forEach(function (g) {
      if (g.closest('.exm')) return;
      total++;
      var ch = g.querySelector('.o.choisi');
      if (!ch) { vides++; return; }
      var ok = ch.classList.contains('ok'); if (ok) bons++;
      ch.classList.remove('bon', 'faux'); ch.classList.add(ok ? 'bon' : 'faux');
    });
    var msg = bons === total ? 'Bravo ! Tout est juste : ' + bons + ' sur ' + total + '.' :
      bons + ' réponses justes sur ' + total + '.' + (vides ? ' Il reste ' + vides + ' réponse' + (vides > 1 ? 's' : '') + ' à faire.' : '') + ' Les cases orange sont à revoir.';
    document.querySelectorAll('.bilan').forEach(function (b) { b.textContent = msg; });
    dire(msg);
  }
  var pied = main.querySelector('.pied');
  var bas = document.createElement('div'); bas.className = 'verif-bas';
  bas.innerHTML = '<button type="button" class="verifier">✅ Vérifier mes réponses</button><button type="button" class="effacer">Effacer mes réponses</button><span class="bilan" role="status"></span>';
  main.insertBefore(bas, pied);
  bas.querySelector('.verifier').addEventListener('click', verifier);
  bas.querySelector('.effacer').addEventListener('click', function () {
    if (!confirm('Effacer toutes tes réponses de cette feuille ?')) return;
    saved = {}; keep();
    main.querySelectorAll('.saisie').forEach(function (i) { i.value = ''; });
    main.querySelectorAll('.bon,.faux,.choisi').forEach(function (x) { x.classList.remove('bon', 'faux', 'choisi'); });
    document.querySelectorAll('.bilan').forEach(function (b) { b.textContent = ''; });
  });
  var outils = document.querySelector('.outils');
  if (outils) { var v = document.createElement('button'); v.type = 'button'; v.className = 'verif'; v.textContent = '✅ Vérifier'; v.addEventListener('click', verifier); outils.appendChild(v); }
})();
