/* Back navigation for every section of the site.
   - "Back to activities" links return to the theme the activity belongs to (index.html#theme), not the top of the home page.
   - The browser's back arrow inside an activity returns to the level list instead of leaving the activity.
   - Links marked data-precedent go back to the previous page of the site (or to their own href when there is none). */
(function () {
  'use strict';

  /* Activity → theme section of the home page */
  var THEMES = {
    nombre: ['fractions', 'dizaines', 'centaines', 'milliers', 'valeur', 'composer', 'egal', 'comparer', 'situer', 'sortes', 'proprietes'],
    operations: ['calculs', 'tables', 'completer', 'regrouper', 'decomposer', 'division', 'partage'],
    algebre: ['chemin', 'frises', 'suites', 'droites', 'droite'],
    donnees: ['enquete'],
    spatial: ['formes', 'solides', 'figures', 'geoplan', 'mesures', 'chantier', 'heure', 'autobus', 'trajets', 'tresor', 'fusee', 'dessins'],
    finances: ['finances', 'magasin'],
    problemes: ['problemes']
  };

  var script = document.currentScript;
  var racine = new URL('.', script ? script.src : location.href).href; // site root (folder of this file)
  var accueil = racine + 'index.html';
  var chemin = location.href.slice(racine.length).split(/[?#]/)[0];
  var params = new URLSearchParams(location.search);

  function themeCourant() {
    if (chemin.indexOf('evaluation/') === 0) return 'evaluations';
    if (chemin.indexOf('ma-paie/') === 0) return 'finances';
    var id = params.get('a') || params.get('j');
    if (!id) return '';
    for (var t in THEMES) if (THEMES[t].indexOf(id) >= 0) return t;
    return '';
  }
  var theme = themeCourant();
  var cible = accueil + (theme ? '#' + theme : '');

  function versAccueil(href) {
    try { var u = new URL(href, location.href); return u.href.split('#')[0] === accueil && !u.hash; } catch (e) { return false; }
  }

  function precedentDuSite() {
    try { return document.referrer && new URL(document.referrer).href.indexOf(racine) === 0 && document.referrer.split('#')[0] !== location.href.split('#')[0] && history.length > 1; } catch (e) { return false; }
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var el = e.target.closest && e.target.closest('a, button');
    if (!el) return;
    /* Previous page of the site */
    if (el.hasAttribute('data-precedent')) {
      if (precedentDuSite()) { e.preventDefault(); history.back(); }
      return;
    }
    if (!theme) return;
    /* Game page: the "back to games" button leaves the page by script */
    if (el.id === 'retourJeux') { e.preventDefault(); e.stopPropagation(); location.href = cible; return; }
    /* Any link to the home page goes back to the activity's theme */
    if (el.tagName === 'A' && versAccueil(el.getAttribute('href'))) { e.preventDefault(); location.href = cible; }
  }, true);

  /* Keep the links' address right too (open in a new tab, status bar) */
  function majLiens() {
    if (!theme) return;
    document.querySelectorAll('a[href]').forEach(function (a) { if (versAccueil(a.getAttribute('href'))) a.href = cible; });
  }

  /* Browser back arrow inside a level → level list */
  var NIVEAU = {
    'exercices/activite.html': { ecran: 'jeu', quitter: 'quitter', fin: ['bilan', 'bilanMenu'] },
    'ateliers/jeu.html': { ecran: 'jeu', quitter: 'quitter', fin: ['bilan', 'bilanMenu'] },
    'jeux/arcade.html': { ecran: 'partie', quitter: 'quitterPartie', fin: ['fin', 'finMenu'] }
  }[chemin];

  function brancherNiveaux() {
    if (!NIVEAU || !window.history || !history.pushState) return;
    var $ = function (id) { return document.getElementById(id); };
    var ecran = $(NIVEAU.ecran), fin = $(NIVEAU.fin[0]);
    if (!ecran) return;
    var ignorer = false, etait = false;
    var dedans = function () { return !ecran.hidden || (fin && !fin.hidden); };
    var marque = function () { return !!(history.state && history.state.mrNiveau); };

    /* The game page rewrites its address with replaceState: keep our marker on that entry */
    var remplacer = history.replaceState;
    history.replaceState = function (etat, titre, url) {
      if (marque() && (etat === null || etat === undefined)) etat = { mrNiveau: true };
      return remplacer.call(history, etat, titre, url);
    };

    function suivre() {
      var d = dedans();
      if (d === etait) return;
      etait = d;
      if (d && !marque()) history.pushState({ mrNiveau: true }, '', location.href);
      else if (!d && marque()) { ignorer = true; history.back(); }
    }
    new MutationObserver(suivre).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
    window.addEventListener('popstate', function () {
      if (ignorer) { ignorer = false; return; }
      if (!dedans() || marque()) return;
      var b = fin && !fin.hidden ? $(NIVEAU.fin[1]) : $(NIVEAU.quitter);
      if (b) b.click();
    });
    suivre();
  }

  function demarrer() { majLiens(); brancherNiveaux(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer); else demarrer();
  /* Engines may rebuild their links after loading */
  window.addEventListener('load', majLiens);
})();
