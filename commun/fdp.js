/* fdp.bzh : ce que tous les jeux et toutes les pages ont en commun.
   Le menu, le son, le pseudo (le même partout), le réseau, le partage, le classement.
   <script src="../commun/fdp.js" data-racine="../" data-ici="moule"></script> */
(function () {
  'use strict';
  try{if(!localStorage.getItem('fdp_ouvert')){['gv_grp','gv_tk','gv_garde','gv_moi','gv_contact','gv_recup','gv_top','gv_defi','gv_pause','gf_best','mv_rec','td_rec','td_perdus'].forEach(function(k){localStorage.removeItem(k)});localStorage.setItem('fdp_ouvert','1')}}catch(e){}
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
  var nav, bt, mi, cp;
  function lien(p) { return R + p + (location.protocol === 'file:' ? 'index.html' : ''); }
  function menu(on, page) {
    if (!nav) return; nav.hidden = !on; cp.hidden = page !== 'compte'; mi.hidden = !cp.hidden; if (on && mi.hidden === false) ligne(); document.documentElement.classList.toggle('ouvert', on);
    bt.setAttribute('aria-expanded', on); bt.setAttribute('aria-label', on ? 'Fermer le menu' : 'Menu');
    if (F.surMenu) F.surMenu(on);
  }
  function poseMenu() {
    var ou = document.querySelector('.stage') || document.body;
    bt = document.createElement('button'); bt.className = 'mbtn'; bt.id = 'menuBtn'; bt.type = 'button';
    bt.setAttribute('aria-label', 'Menu'); bt.setAttribute('aria-expanded', 'false'); bt.setAttribute('aria-controls', 'menu');
    bt.innerHTML = '<svg viewBox="0 0 13 12" shape-rendering="crispEdges" aria-hidden="true"><g class="m0"><path fill="#26146e" d="M0 0h13v4H0zM0 4h13v4H0zM0 8h13v4H0z"/><path fill="#ffd05a" d="M1 1h11v1H1zM1 5h11v1H1zM1 9h11v1H1z"/><path fill="#ffb03a" d="M1 2h11v1H1zM1 6h11v1H1zM1 10h11v1H1z"/></g><path class="m1" fill="#ffd05a" stroke="#26146e" stroke-width=".9" paint-order="stroke" d="M2 1h2v1h1v1h1v1h1V3h1V2h1V1h2v2h-1v1H9v1H8v2h1v1h1v1h1v2H9v-1H8V9H7V8H6v1H5v1H4v1H2V9h1V8h1V7h1V5H4V4H3V3H2z"/></svg>';
    nav = document.createElement('nav'); nav.className = 'menu'; nav.id = 'menu'; nav.hidden = true; nav.setAttribute('aria-label', 'Menu de fdp.bzh');
    /* le logo de la Fête, en haut à gauche : on sait chez qui on est, et il ramène à l'accueil */
    var lg = document.createElement('a'); lg.className = 'fdpl'; lg.href = lien(''); lg.setAttribute('aria-label', 'Fête du Port, retour à l’accueil');
    lg.innerHTML = '<svg viewBox="-24 -20 1048 556" aria-hidden="true"><path fill="#fff" stroke="#26146e" stroke-width="40" stroke-linejoin="round" paint-order="stroke" fill-rule="evenodd" d="M221 497C218 497 216 497 215 497C215 496 215 442 215 440C216 440 219 440 230 440C247 441 246 440 246 448C246 454 246 455 237 454L231 454L231 457C231 461 231 461 236 461C242 461 243 462 242 470L242 475L236 475L231 475L231 479L231 483L237 483C246 483 246 483 246 491C247 498 246 498 221 497zM916 497C916 496 916 488 917 480C917 453 918 456 913 456C908 455 908 455 908 448C908 438 906 439 925 439C934 440 941 440 941 440C942 441 942 444 942 448L942 456L938 456L934 456L933 466C933 471 933 480 933 486C933 491 932 496 932 497C932 498 917 498 916 497zM187 496C186 496 186 492 187 475L187 454L183 453L179 453L179 447C178 438 177 438 195 439C213 439 211 439 211 447C211 454 211 454 204 454C203 454 203 460 203 474C203 499 203 497 194 497C191 497 188 497 187 496zM386 497C343 493 324 489 319 482C309 466 305 401 303 179C302 89 301 65 299 52C296 28 307 16 338 10C354 7 420 4 455 5C564 9 625 59 635 153C654 322 630 428 561 474C547 484 532 489 515 490C510 490 505 491 504 491C490 494 405 498 386 497zM887 496C886 495 885 492 883 489L881 483L881 489C881 492 881 495 880 495C879 497 867 496 865 494C864 493 865 441 866 439C869 437 895 438 899 441C906 446 905 464 898 468C894 471 894 470 898 482C902 495 903 495 900 496C897 498 888 497 887 496zM105 496C101 496 89 495 79 495C69 494 52 493 43 493C23 493 19 491 16 484C16 483 14 479 12 476C7 466 7 467 7 442C7 421 6 52 5 30C5 15 10 8 21 8C49 5 176 5 212 7C247 10 249 10 252 9C256 7 265 17 267 26C270 36 272 73 271 87C269 118 264 131 256 132C254 132 252 133 250 133C248 133 224 134 196 134C168 134 145 135 143 135C141 136 141 136 141 154L141 172L175 172C219 172 222 172 227 180C232 188 232 192 233 232C234 247 234 265 235 271C235 283 234 286 229 292C226 296 210 297 179 294C166 293 147 293 141 294L138 295L138 372C139 448 138 455 136 474C135 485 132 492 128 495C125 497 126 496 105 496zM149 496L143 495L143 467L143 439L157 439C175 439 174 439 174 446C174 453 173 453 165 453L158 453L158 456C158 459 158 459 163 459C170 459 171 460 170 468L169 473L164 473L158 474L158 477L158 481L165 481C173 481 174 482 174 489C174 497 173 497 149 496zM751 495C741 495 731 494 730 494C729 494 722 493 714 492C692 491 687 489 681 482C674 475 674 478 674 409C674 376 673 327 673 299C672 271 672 227 671 200C669 84 669 21 671 17C675 10 680 9 716 8C873 6 876 6 891 9C957 23 991 82 990 181C990 255 966 300 919 317C905 322 896 323 863 324C848 324 830 325 823 325L812 325L812 342C812 352 812 365 812 373C816 438 816 473 813 479C806 494 798 496 751 495zM832 495C821 492 817 479 819 456C821 441 825 438 839 438C856 438 861 443 861 465C861 484 858 491 851 494C847 495 836 496 832 495zM844 479C846 476 847 457 845 454C843 451 836 452 835 456C834 461 834 476 835 479C837 482 843 482 844 479zM888 459C891 456 888 451 884 451C881 451 881 451 881 456C881 461 881 461 884 461C885 461 887 460 888 459zM148 434C145 432 146 431 150 427C157 422 159 422 165 428C169 432 169 432 168 434C166 437 165 437 161 435C158 433 158 433 154 434C150 437 149 437 148 434zM463 367C478 364 492 354 499 343C505 332 508 298 508 231C508 165 507 155 494 141C483 128 458 118 437 118C433 118 433 111 434 177C435 204 436 252 437 284C437 315 438 345 438 349C439 353 439 359 440 361L440 367L445 368C452 369 457 369 463 367zM551 278C558 274 559 268 561 235C561 222 561 222 552 222C545 222 545 221 544 241C544 264 543 265 539 265C536 265 536 265 536 243C537 220 537 221 530 220C521 220 522 219 521 233C518 266 520 276 530 278C535 279 549 279 551 278zM844 211C856 210 857 209 860 205C871 183 869 136 857 117C852 109 850 109 812 107L800 107L800 110C799 115 799 177 800 187C801 200 802 206 804 209L805 212L819 212C827 211 838 211 844 211z"/></svg>'; ou.appendChild(lg);
    var h = '<div class="mi"><p class="mh">Jeux</p><div class="mj">';
    JEUX.forEach(function (j) { h += '<a href="' + lien(j[1]) + '"' + (j[0] === ICI ? ' aria-current="page"' : '') + '>' + j[2] + '<small>' + j[3] + '</small></a>'; });
    h += '</div><p class="mh">La Fête du Port</p><div class="mf">';
    PAGES.forEach(function (j) { h += '<a href="' + lien(j[1]) + '"' + (j[0] === ICI ? ' aria-current="page"' : '') + '>' + j[2] + '</a>'; });
    h += '<a href="https://instagram.com/lassoduport" target="_blank" rel="noopener">Instagram</a></div><p class="mh">Ton pseudo</p><button type="button" class="mp" id="cpB"></button></div>'
      + '<form class="cp" id="cp" hidden novalidate><p class="mh">Ton pseudo</p><input class="cpn" id="cpN" type="text" maxlength="12" placeholder="Ton pseudo" aria-label="Ton pseudo" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go">'
      + '<p id="cpT" aria-live="polite"></p><input id="cpM" type="email" maxlength="80" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" hidden><button type="submit" class="cpok" id="cpOk">OK</button>'
      + '<p class="cps" id="cpS" hidden>Ton mail sert seulement à ça, il n’est jamais affiché et on l’efface après la Fête.</p><button type="button" class="cpno" id="cpNo">Retour</button></form>';
    nav.innerHTML = h; mi = nav.firstChild; cp = nav.lastChild; ou.appendChild(nav); ou.appendChild(bt); poseCompte();
    bt.addEventListener('click', function () { menu(nav.hidden); });
    nav.addEventListener('click', function (e) { if (e.target.closest('.cp')) return; if (e.target.closest('#cpB')) { compte(); return; } var a = e.target.closest('a'); if (!a) { menu(false); return; } if (a.getAttribute('aria-current')) { e.preventDefault(); menu(false); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !nav.hidden) { menu(false); bt.focus(); } });
    window.addEventListener('pageshow', function (e) { if (!e.persisted) return; menu(false); if (store.get('gv_name')) dit(store.get('gv_name')); });
  }

  /* ---------- le pseudo : le même dans tous les jeux, avec la clé qui prouve qu'il est à toi ---------- */
  var CLE = store.get('gv_cle') || '';
  if (!/^[a-f0-9]{32}$/.test(CLE)) { try { var kb = new Uint8Array(16); crypto.getRandomValues(kb); CLE = [].map.call(kb, function (q) { return (q < 16 ? '0' : '') + q.toString(16); }).join(''); store.set('gv_cle', CLE); if (store.get('gv_cle') !== CLE) CLE = ''; } catch (e) { CLE = ''; } }
  function propre(v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9ÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ _.\-']/g, '').replace(/\s+/g, ' ').trim().slice(0, 12); }

  /* ---------- le groupe d'essai : l'adresse finit par #t-…, comme pour Goéland Vitesse ---------- */
  var GRP = 'pub';
  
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

  /* ---------- le compte : garder son pseudo avec son mail, le retrouver sur un autre téléphone. Une seule petite page, dans le menu, la même partout ----------
     Un champ, une phrase, un bouton. etape : nom (on tape), garde (il est à toi, laisse ton mail), moi (déjà pris, prouve que c'est toi), code (reçu par mail), fini. */
  var etape = 'nom', nomC = '', tour = 0;
  function dit(n) { document.dispatchEvent(new CustomEvent('fdp:pseudo', { detail: n })); }      // les jeux écoutent, et changent le nom affiché
  function prendNom(n) { if (store.get('gv_name') === n) return; store.set('gv_name', n); dit(n); }
  function ligne() { var n = store.get('gv_name') || ''; $('cpB').innerHTML = n ? esc(n) + (store.get('gv_garde') === n ? '' : ' <small>garde-le avec ton mail</small>') : 'Choisir un pseudo'; }
  function va(e, t, ok) {
    var M = $('cpM'), num = e === 'code', avec = e === 'garde' || e === 'moi' || num; etape = e; $('cpT').innerHTML = t || ''; $('cpT').hidden = !t; M.hidden = !avec; M.value = ''; M.classList.remove('err');
    M.type = num ? 'text' : 'email'; M.inputMode = num ? 'numeric' : 'email'; M.maxLength = num ? 7 : 80; M.placeholder = num ? '6 chiffres' : 'ton@mail.fr'; M.setAttribute('autocomplete', num ? 'one-time-code' : 'email'); M.setAttribute('aria-label', num ? 'Le code reçu par mail' : 'Ton mail');
    $('cpS').hidden = e !== 'garde'; $('cpOk').hidden = !ok; $('cpOk').textContent = ok || ''; $('cpOk').disabled = false;
  }
  function faux(i, t) { if (t) { $('cpT').innerHTML = t; $('cpT').hidden = false; } $('cpOk').disabled = false; i.classList.remove('err'); void i.offsetWidth; i.classList.add('err'); }
  function verifie(n) {                                                  // libre, à toi, ou à quelqu'un d'autre ?
    var k = ++tour; nomC = n; $('cpN').value = n; va('attend', '&nbsp;', '');
    api('gv', { action: 'nom', name: n }, function (d) {
      if (k !== tour) return; var B = '<b>' + esc(n) + '</b>';
      if (!d || !d.ok) { va('nom', 'Pas de réseau. Réessaie dans un moment.', 'OK'); return; }
      if (d.libre || d.moi) { prendNom(n); if (d.moi && d.mail) { store.set('gv_garde', n); va('fini', B + ' est à toi, sur tous tes téléphones.', ''); } else va('garde', 'Laisse ton mail pour pouvoir retrouver ' + B + ' sur un autre téléphone.', 'Garder'); return; }
      if (d.mail) va('moi', B + ' est déjà pris. Si c’est toi, tape ton mail et on t’envoie un code.', 'Envoyer'); else { va('pris', B + ' est déjà pris.', ''); }
    });
  }
  function compte() {
    var n = store.get('gv_name') || '', c = store.get('gv_recup'); menu(true, 'compte'); $('cpN').value = n;
    if (c && c.n && Date.now() - c.at < 9e5) { nomC = c.n; $('cpN').value = c.n; attendCode(); } else if (n) verifie(n); else { va('nom', '', 'OK'); $('cpN').focus(); }
  }
  function attendCode() { va('code', 'Si c’est le bon mail, tu vas recevoir un code à 6 chiffres.', 'Valider'); }
  function poseCompte() {
    $('cpN').addEventListener('input', function () { this.classList.remove('err'); tour++; store.set('gv_recup', null); if (etape !== 'nom') va('nom', '', 'OK'); }); $('cpM').addEventListener('input', function () { this.classList.remove('err'); });
    $('cpNo').addEventListener('click', function () { if (etape === 'code') { store.set('gv_recup', null); } menu(false); });
    cp.addEventListener('submit', function (e) {
      e.preventDefault(); var N = $('cpN'), M = $('cpM'), v = M.value.trim(), n = nomC, k = tour;
      if (etape === 'nom') { n = propre(N.value); if (!n) return faux(N); N.blur(); verifie(n); return; }
      if (etape === 'code') {
        v = v.replace(/\D/g, ''); if (v.length !== 6) return faux(M); $('cpOk').disabled = true;
        api('gv', { action: 'valide', name: n, code: v }, function (d) {
          if (k !== tour) return; if (!d || !d.ok) { M.value = ''; return faux(M, d ? 'Ce code ne marche pas. Vérifie ton mail, ou redemande un code.' : 'Pas de réseau. Réessaie dans un moment.'); }
          store.set('gv_recup', null); store.set('gv_garde', d.name); store.set('gv_moi', d.name); if (d.best && (!store.get('gf_best') || d.best < store.get('gf_best'))) store.set('gf_best', d.best); prendNom(d.name); $('cpN').value = d.name; va('fini', 'Content de te revoir, <b>' + esc(d.name) + '</b> !', '');
        }); return;
      }
      if (etape !== 'garde' && etape !== 'moi') return; if (!/^[^\s@]+@[\w.\-]+\.[a-z]{2,}$/i.test(v)) return faux(M); $('cpOk').disabled = true;
      if (etape === 'moi') { api('gv', { action: 'code', name: n, mail: v }, function (d) { if (k !== tour) return; if (!d || !d.ok) return faux(M, d ? (d.reason === 'rate' ? 'Trop d’essais, reviens dans une heure.' : 'Vérifie ton mail.') : 'Pas de réseau. Réessaie dans un moment.'); store.set('gv_recup', { n: n, at: Date.now() }); attendCode(); $('cpM').focus(); }); return; }
      api('compte', { action: 'reserve', name: n }, function (d) {       // jamais joué avec ce pseudo ? il devient à toi maintenant
        if (k !== tour) return; if (d && d.reason === 'pris') { verifie(n); return; } if (!d || !d.ok) return faux(M, 'Pas de réseau. Réessaie dans un moment.');
        api('gv', { action: 'mail', name: n, mail: v }, function (d) { if (k !== tour) return; if (!d || !d.ok) return faux(M, d ? 'Vérifie ton mail.' : 'Pas de réseau. Réessaie dans un moment.'); store.set('gv_garde', n); store.set('gv_contact', { n: n, c: v }); va('fini', '<b>' + esc(n) + '</b> est à toi, sur tous tes téléphones.', ''); });
      });
    });
  }
  document.addEventListener('change', function (e) { if (e.target.id === 'pseudo') { var n = propre(e.target.value); if (n) store.set('gv_name', n); } });   // tapé dans un jeu, même sans jouer : prérempli dans les autres

  /* ---------- le partage ---------- */
  function partage(d, dit) {
    function copie() { try { navigator.clipboard.writeText(d.text + '\n' + d.url).then(function () { dit('Lien copié'); }, function () { dit('Copie refusée'); }); } catch (e) { dit('Copie refusée'); } }
    try {
      if (navigator.share) {
        var p = { title: d.title, text: d.text, url: d.url }, f;
        if (d.image && typeof File === 'function') { f = new File([d.image], d.nom || 'fdp.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) p = { title: d.title, text: d.text + '\n' + d.url, files: [f] }; }   // avec une image, certaines messageries oublient le lien : il passe dans le texte
        navigator.share(p).catch(function (e) { if (!e || e.name !== 'AbortError') copie(); }); return;
      }
    } catch (e) { /* pas de partage */ }
    copie();
  }
  /* la carte du défi : l'image de fin de partie, le logo, le score. La même mise en page que Goéland Vitesse.
     o : cv (l'image du jeu), fx, fy (ce qu'il faut garder au milieu, en pixels de cv), logo, grand, sous, titre, voile (la couleur du bas), encre */
  function carte(o, cb) {
    try {
      var c = document.createElement('canvas'), w = 1080, h = 1350, x = c.getContext('2d'), sw = o.cv.width, sh = o.cv.height, sc = Math.max(w / sw, h / sh) * (o.zoom || 1), t, gr, L = o.logo;
      c.width = w; c.height = h; x.imageSmoothingEnabled = false;
      x.drawImage(o.cv, Math.min(0, Math.max(w - sw * sc, w / 2 - o.fx * sc)), Math.min(0, Math.max(h - sh * sc, h * 0.5 - o.fy * sc)), sw * sc, sh * sc);
      gr = x.createLinearGradient(0, h * 0.54, 0, h); gr.addColorStop(0, 'rgba(' + o.voile + ',0)'); gr.addColorStop(0.5, 'rgba(' + o.voile + ',.86)'); gr.addColorStop(1, 'rgba(' + o.voile + ',.96)'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      if (L && L.naturalWidth) x.drawImage(L, Math.round((w - L.naturalWidth * 4) / 2), 44, L.naturalWidth * 4, L.naturalHeight * 4);
      t = function (v, y, max, col, d) { var z = max; x.textAlign = 'center'; do { x.font = z + 'px "GV Texte", sans-serif'; z -= 4; } while (x.measureText(v).width > w - 90 && z > 30); x.fillStyle = o.encre; x.fillText(v, w / 2 + d, y + d); x.fillStyle = col; x.fillText(v, w / 2, y); };
      t(o.grand, h - 300, 250, '#ffd05a', 9); t(o.sous, h - 222, 62, '#fff', 4); if (o.titre) t(o.titre, h - 142, 78, '#4fe8e2', 4); t('Fête du Port, 7 août 2027 · fdp.bzh', h - 62, 54, '#ffd6e8', 3);
      c.toBlob(cb, 'image/png');
    } catch (e) { cb(null); }
  }

  /* ---------- le son : un seul réglage pour tous les jeux ---------- */
  function hp(muet) { return '<svg viewBox="0 0 11 9" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M0 3h2V2h1V1h1V0h1v9H4V8H3V7H2V6H0z"/>' + (muet ? '<path fill="#ff8fb6" d="M6 2h1v1h1v1h1V3h1V2h1v1h-1v1H9v1h1v1h1v1h-1V6H9V5H8v1H7v1H6V6h1V5h1V4H7V3H6z"/>' : '<path fill="currentColor" d="M6 3h1v3H6zM8 1h1v1h1v5H9v1H8V7h1V2H8z"/>') + '</svg>'; }
  function son(b, change) {
    var muet = !!store.get('gv_muet');
    function p() { b.innerHTML = hp(muet); b.setAttribute('aria-label', muet ? 'Remettre le son' : 'Couper le son'); b.hidden = false; }
    b.addEventListener('click', function () { muet = !muet; store.set('gv_muet', muet); p(); change(muet); }); p(); change(muet);
  }

  var F = window.FDP = { $: $, store: store, esc: esc, menu: menu, compte: compte, api: api, propre: propre, partage: partage, carte: carte, son: son, racine: R, grp: GRP, cle: CLE, surMenu: null, lien: lien,
    couronne: '<svg viewBox="0 0 11 9" shape-rendering="crispEdges" aria-hidden="true"><path fill="#26146e" d="M0 1h2v1h1v1h1V1h1V0h1v1h1v2h1V2h1V1h2v7h-1v1H1V8H0z"/><path fill="#ffd05a" d="M1 2h1v2h1v1h1V3h1V1h1v2h1v2h1V4h1V2h1v5H1z"/><path fill="#ff3e8c" d="M5 5h1v1H5z"/><path fill="#ffb03a" d="M1 7h9v1H1z"/></svg>' };
  if (document.querySelector('.stage') || document.readyState !== 'loading') poseMenu(); else document.addEventListener('DOMContentLoaded', poseMenu);
})();
