/* fdp.bzh : ce que tous les jeux et toutes les pages ont en commun.
   Le menu, le son, le pseudo (le même partout), le réseau, le partage, le classement.
   <script src="../commun/fdp.js" data-racine="../" data-ici="moule"></script> */
(function () {
  'use strict';
  var moi = document.currentScript, R = moi.getAttribute('data-racine') || './', ICI = moi.getAttribute('data-ici') || '';
  function $(id) { return document.getElementById(id); }
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* mémoire refusée */ } }
  };
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- le menu : le même partout, en haut à droite ---------- */
  var JEUX = [['goeland', '', 'Goéland Vitesse', '2027'], ['moule', 'moule/', 'La Moule Volante', '2026'], ['turbo', 'turbo/', 'Turbo Disco', '2026']];
  var PAGES = [['programme', 'programme/', 'Programme'], ['infos', 'infos/', 'Infos'], ['asso', 'asso/', 'L’asso'], ['partenaires', 'partenaires/', 'Partenaires'], ['contact', 'contact/', 'Contact']];
  var nav, bt;
  function lien(p) { return R + p + (location.protocol === 'file:' ? 'index.html' : ''); }
  function menu(on) {
    if (!nav) return; nav.hidden = !on; document.documentElement.classList.toggle('ouvert', on);
    bt.setAttribute('aria-expanded', on); bt.setAttribute('aria-label', on ? 'Fermer le menu' : 'Menu');
    if (F.surMenu) F.surMenu(on);
  }
  function poseMenu() {
    var ou = document.querySelector('.stage') || document.body;
    bt = document.createElement('button'); bt.className = 'mbtn'; bt.id = 'menuBtn'; bt.type = 'button';
    bt.setAttribute('aria-label', 'Menu'); bt.setAttribute('aria-expanded', 'false'); bt.setAttribute('aria-controls', 'menu');
    bt.innerHTML = '<svg viewBox="0 0 13 12" shape-rendering="crispEdges" aria-hidden="true"><g class="m0"><path fill="#26146e" d="M0 0h13v4H0zM0 4h13v4H0zM0 8h13v4H0z"/><path fill="#ffd05a" d="M1 1h11v1H1zM1 5h11v1H1zM1 9h11v1H1z"/><path fill="#ffb03a" d="M1 2h11v1H1zM1 6h11v1H1zM1 10h11v1H1z"/></g><path class="m1" fill="#ffd05a" stroke="#26146e" stroke-width=".9" paint-order="stroke" d="M2 1h2v1h1v1h1v1h1V3h1V2h1V1h2v2h-1v1H9v1H8v2h1v1h1v1h1v2H9v-1H8V9H7V8H6v1H5v1H4v1H2V9h1V8h1V7h1V5H4V4H3V3H2z"/></svg>';
    nav = document.createElement('nav'); nav.className = 'menu'; nav.id = 'menu'; nav.hidden = true; nav.setAttribute('aria-label', 'Menu de fdp.bzh');
    var h = '<div class="mi"><p class="mh">Jeux</p><div class="mj">';
    JEUX.forEach(function (j) { h += '<a href="' + lien(j[1]) + '"' + (j[0] === ICI ? ' aria-current="page"' : '') + '>' + j[2] + '<small>' + j[3] + '</small></a>'; });
    h += '</div><p class="mh">La Fête du Port</p><div class="mf">';
    PAGES.forEach(function (j) { h += '<a href="' + lien(j[1]) + '"' + (j[0] === ICI ? ' aria-current="page"' : '') + '>' + j[2] + '</a>'; });
    h += '<a href="https://instagram.com/lassoduport" target="_blank" rel="noopener">Instagram</a></div></div>';
    nav.innerHTML = h; ou.appendChild(nav); ou.appendChild(bt);
    bt.addEventListener('click', function () { menu(nav.hidden); });
    nav.addEventListener('click', function (e) { var a = e.target.closest('a'); if (!a) { menu(false); return; } if (a.getAttribute('aria-current')) { e.preventDefault(); menu(false); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !nav.hidden) { menu(false); bt.focus(); } });
    window.addEventListener('pageshow', function (e) { if (e.persisted) menu(false); });
  }

  /* ---------- le pseudo : le même dans tous les jeux, avec la clé qui prouve qu'il est à toi ---------- */
  var CLE = store.get('gv_cle') || '';
  if (!/^[a-f0-9]{32}$/.test(CLE)) { try { var kb = new Uint8Array(16); crypto.getRandomValues(kb); CLE = [].map.call(kb, function (q) { return (q < 16 ? '0' : '') + q.toString(16); }).join(''); store.set('gv_cle', CLE); if (store.get('gv_cle') !== CLE) CLE = ''; } catch (e) { CLE = ''; } }
  function propre(v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9ÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ _.\-']/g, '').replace(/\s+/g, ' ').trim().slice(0, 12); }

  /* ---------- le groupe d'essai : l'adresse finit par #t-…, comme pour Goéland Vitesse ---------- */
  var GRP = 'pub', m = /^#t-([a-z0-9]{4,24})$/.exec(location.hash || '');
  if (/\/test\//.test(location.pathname) || location.protocol === 'file:') GRP = 'test';
  if (m) store.set('gv_tk', m[1]);

  /* ---------- le réseau ---------- */
  var BASE = 'https://nhsroymqvwrjflagzznz.supabase.co/functions/v1/';
  function api(nom, corps, cb, attente) {
    var fait = false, to = setTimeout(function () { if (!fait) { fait = true; cb(null); } }, attente || 8000);
    function fin(d) { if (!fait) { fait = true; clearTimeout(to); cb(d); } }
    try {
      fetch(BASE + nom, { method: 'POST', headers: { 'content-type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(Object.assign({ grp: GRP, cle: CLE }, corps)) })
        .then(function (r) { return r.json(); }).then(fin, function () { fin(null); });
    } catch (e) { fin(null); }
  }

  /* ---------- le partage ---------- */
  function partage(d, dit) {
    function copie() { try { navigator.clipboard.writeText(d.text + '\n' + d.url).then(function () { dit('Lien copié'); }, function () { dit('Copie refusée'); }); } catch (e) { dit('Copie refusée'); } }
    try { if (navigator.share) { navigator.share(d).catch(function (e) { if (!e || e.name !== 'AbortError') copie(); }); return; } } catch (e) { /* pas de partage */ }
    copie();
  }

  /* ---------- le son : un seul réglage pour tous les jeux ---------- */
  function hp(muet) { return '<svg viewBox="0 0 11 9" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M0 3h2V2h1V1h1V0h1v9H4V8H3V7H2V6H0z"/>' + (muet ? '<path fill="#ff8fb6" d="M6 2h1v1h1v1h1V3h1V2h1v1h-1v1H9v1h1v1h1v1h-1V6H9V5H8v1H7v1H6V6h1V5h1V4H7V3H6z"/>' : '<path fill="currentColor" d="M6 3h1v3H6zM8 1h1v1h1v5H9v1H8V7h1V2H8z"/>') + '</svg>'; }
  function son(b, change) {
    var muet = !!store.get('gv_muet');
    function p() { b.innerHTML = hp(muet); b.setAttribute('aria-label', muet ? 'Remettre le son' : 'Couper le son'); b.hidden = false; }
    b.addEventListener('click', function () { muet = !muet; store.set('gv_muet', muet); p(); change(muet); }); p(); change(muet);
  }

  var F = window.FDP = { $: $, store: store, esc: esc, menu: menu, api: api, propre: propre, partage: partage, son: son, racine: R, grp: GRP, cle: CLE, surMenu: null, lien: lien,
    couronne: '<svg viewBox="0 0 11 9" shape-rendering="crispEdges" aria-hidden="true"><path fill="#26146e" d="M0 1h2v1h1v1h1V1h1V0h1v1h1v2h1V2h1V1h2v7h-1v1H1V8H0z"/><path fill="#ffd05a" d="M1 2h1v2h1v1h1V3h1V1h1v2h1v2h1V4h1V2h1v5H1z"/><path fill="#ff3e8c" d="M5 5h1v1H5z"/><path fill="#ffb03a" d="M1 7h9v1H1z"/></svg>' };
  if (document.querySelector('.stage') || document.readyState !== 'loading') poseMenu(); else document.addEventListener('DOMContentLoaded', poseMenu);
})();
