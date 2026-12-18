/* ============================================================
   LA PRÉSENTATION SUR LE MUR — banc du 16 déc. 2026.
   index.html?parcours=<clé> : une proposition, dans le vrai mur.
   &nu=1 : sans la pastille ; &auto=1 : les arrêts défilent seuls (fenêtres du banc).
   Le mur ne s'enregistre pas pendant la présentation (index.html, sauver()).
   ============================================================ */
(() => {
  const M = window.MUR;
  const P = new URLSearchParams(location.search);
  /* index.html?presentation : la version retenue (ouverture 04, parcours de la graine), sans pastille de banc */
  const PRES = P.has('presentation');
  const NU = P.has('nu') || PRES, AUTO = P.has('auto');
  /* ?presentation&table : tout le parcours posé sur une seule grande table ; on zoome et on se déplace soi-même (essai du 18 déc.) */
  const TABLE = PRES && P.has('table'), TZ = { z: 1 };
  /* l'ouverture (banc du 16 déc. 2026, d'après la couverture « Monthly Report » envoyée par Dinah) */
  const OUVERTURES = ['trame', 'cases', 'cadre', 'colonnes'];
  const NOMS_OUV = { trame: 'La trame', cases: 'Case par case', cadre: 'La case devient le cadre', colonnes: 'Les colonnes' };
  const OUV = PRES ? (P.get('ouverture') === 'deux' ? 'deux' : 'colonnes') : OUVERTURES.includes(P.get('ouverture')) ? P.get('ouverture') : null;
  let couverture = null;
  const $ = q => document.querySelector(q);

  /* ---------- les zones du mur (les mêmes pour toutes les propositions) ---------- */
  const Z = {
    logo: ['logo'],
    nom: ['logo', 'n0', 'n1'],
    equa: ['n2'],
    moov: ['n3'],
    commando: ['emxf1bw19febu', 'emxfan6f0fhk4', 'emxfa4yqv5su3', 'emxf1otiez1ec'],
    mots: ['emxf1cufbn1t9', 'emxf1d4d3dcpw', 'emxfaotwn1yj8', 'emxfaobfdrb69', 'emxfarg2yy3nj', 'emxf1dgjl2uho', 'emxf1dt3xyw2a', 'emxf1ecpuga80', 'emxf1enx6ga39', 'emxf1g977agxv', 'emxf1gkdzmvn4', 'emxf1gwdew455', 'emxf1h1vj2kkp', 'emxf1pkrcj4sm', 'emxf1rtf0yjba', 'emxf1ceew5b5b'],
    refs: ['emxkd7zrc77cf', 'emxkd81zu0589', 'emxkd848aaa7i'],
    promesse: ['emxfeuye4eubd', 'logo'],
    tout: [],
  };
  const images = () => M.B.items.filter(i => i.type === 'image').map(i => i.id);
  const cadre = (ids, extra = {}) => ({ ids, ...extra });
  const SUITE = ['logo', 'nom', 'equa', 'moov', 'commando', 'mots', 'refs', 'promesse'].map(k => cadre(Z[k]));

  /* ---------- les propositions ---------- */
  const PROPOSITIONS = {
    // ordre validé le 16 déc. 2026 : Benchmark, Positionnement, Valeurs de marque, Analyse du nom (et la promesse), Direction artistique, Arborescence, Moodboard
    graine: { nom: 'Le parcours, tel quel', etapes: () => [cadre(Z.logo, { nom: true }), cadre([], { type: 'ecran', e: 'carte' }), 
      cadre([], { type: 'ecran', e: 'logo' }), cadre([], { type: 'roulette' }), cadre([], { type: 'ecran', e: 'couleur' }), cadre([], { type: 'plan' }), cadre([], { type: 'ecran', e: 'calendrier' })] },
    vide: { nom: 'Le vide', etapes: () => [cadre([], { type: 'horizon' }), ...SUITE, cadre(Z.tout)] },
    reglage: { nom: 'Le réglage', etapes: () => [...SUITE.slice(0, 4), cadre(images(), { type: 'curseurs' }), cadre(Z.promesse), cadre(Z.tout)] },
    tri: { nom: 'Le tri', etapes: () => [...SUITE.slice(1), cadre(Z.tout), cadre([], { type: 'rangement' })] },
    duel: { nom: '1 ou 2', etapes: () => [...SUITE.slice(0, 2), ...PAIRES.map((p, i) => cadre([], { type: 'duel', n: i })), cadre([], { type: 'planche' }), cadre(Z.tout, { type: 'retenus' })] },
    place: { nom: 'La place vide', etapes: () => [...SUITE, cadre(Z.tout), cadre([], { type: 'place' })] },
  };
  const E = k => cadre([], { type: 'ecran', e: k });
  PROPOSITIONS.atelier = { nom: 'L\'atelier', etapes: () => [E('vision'), E('carte'), cadre(Z.commando), E('phrase'), E('valeurs'), E('curseurs'),
    ...['logo', 'nom', 'equa', 'moov', 'promesse'].map(k => cadre(Z[k])), E('signature'), cadre(Z.refs), cadre([], { type: 'roulette' }), cadre([], { type: 'plan' }), E('contenus'), E('decisions')] };
  const ORDRE = ['graine', 'vide', 'reglage', 'tri', 'duel', 'place'];
  const cle = P.get('presentation') === '2' ? 'atelier' : PROPOSITIONS[P.get('parcours')] ? P.get('parcours') : 'graine';
  const PROP = PROPOSITIONS[cle];

  /* ---------- la feuille de style ---------- */
  const css = document.createElement('style');
  css.textContent = `
    body.pres #ui, body.pres #aide-btn, body.pres #aide, body.pres #barre, body.pres #toast { display: none !important; }
    body.pres .item { transition: opacity .9s cubic-bezier(.4,0,.2,1), filter .9s, transform 1.4s cubic-bezier(.65,0,.35,1); transform-origin: 0 0; }
    body.pres .item.eteint { opacity: .08; }
    body.pres .item.passe { opacity: .32; }
    body.pres .item.cache { opacity: 0; }
    body.pres .item.ecarte { opacity: .12; filter: grayscale(1); }
    body.pres #fleches { transition: opacity .9s; }
    body.pres.focus #fleches { opacity: 0; }
    #p-voile { position: fixed; inset: 0; z-index: 90; }
    #p-compteur { position: fixed; left: 32px; bottom: 28px; z-index: 95; font: 400 12px/1 "Helvetica Neue", Helvetica, Arial, sans-serif; letter-spacing: .16em; color: #8a8a8a; font-variant-numeric: tabular-nums; }
    body.sans-compteur #p-compteur { display: none; }
    #p-consigne { position: fixed; left: 50%; bottom: 28px; transform: translateX(-50%); z-index: 95; font: 400 13px/1.4 "Helvetica Neue", Helvetica, Arial, sans-serif; color: #6e6e6e; opacity: 0; transition: opacity .6s; pointer-events: none; white-space: nowrap; }
    #p-consigne.vu { opacity: 1; }
    body:not(.sans-pastille) #p-consigne { bottom: 84px; }

    /* la pastille du banc */
    #p-pastille { position: fixed; left: 50%; bottom: 20px; transform: translateX(-50%); z-index: 2147483000; display: flex; align-items: center; gap: 2px; padding: 4px; border-radius: 999px; background: #1D1D1F; font: 600 12px/1 "Helvetica Neue", Helvetica, Arial, sans-serif; }
    #p-pastille a, #p-pastille button { all: unset; cursor: pointer; height: 36px; padding: 0 14px; display: inline-flex; align-items: center; border-radius: 999px; color: rgba(255,255,255,.7); white-space: nowrap; }
    #p-pastille a:hover, #p-pastille button:hover { color: #fff; background: rgba(255,255,255,.1); }
    #p-pastille span { padding: 0 8px; color: #fff; font-variant-numeric: tabular-nums; white-space: nowrap; }
    body.sans-pastille #p-pastille { display: none; }

    /* 01 — l'horizon */
    #p-horizon { position: fixed; inset: 0; z-index: 80; background: #F5F4F0; transition: opacity 1.2s cubic-bezier(.4,0,.2,1); pointer-events: none; }
    #p-horizon i { position: absolute; left: 0; right: 0; top: 62%; height: 1px; background: #111; transform-origin: 50% 50%; transform: scaleX(0); transition: transform 2.4s cubic-bezier(.65,0,.35,1) .3s; }
    #p-horizon b { position: absolute; left: 50%; top: 62%; transform: translate(-50%, calc(-100% - 20px)); font: 400 22px/1 "Helvetica Neue", Helvetica, Arial, sans-serif; letter-spacing: -.01em; color: #111; opacity: 0; transition: opacity 1.2s 1.6s; }
    #p-horizon.ouvert i { transform: scaleX(1); } #p-horizon.ouvert b { opacity: 1; }
    #p-horizon.parti { opacity: 0; }

    /* 02 — les curseurs */
    #p-curseurs { position: fixed; left: 50%; bottom: 84px; transform: translate(-50%, 12px); z-index: 96; width: min(880px, calc(100vw - 64px)); display: grid; grid-template-columns: 1fr 1fr; gap: 20px 56px; padding: 28px 32px; background: #fff; border-radius: 16px; box-shadow: 0 1px 2px rgba(0,0,0,.05), 0 18px 40px -22px rgba(0,0,0,.28); opacity: 0; pointer-events: none; transition: opacity .6s, transform .6s cubic-bezier(.4,0,.2,1); font: 400 13px/1 "Helvetica Neue", Helvetica, Arial, sans-serif; color: #1D1D1F; }
    body.sans-pastille #p-curseurs { bottom: 32px; }
    #p-curseurs.vu { opacity: 1; pointer-events: auto; transform: translate(-50%, 0); }
    #p-curseurs label { display: grid; grid-template-columns: 1fr auto; row-gap: 12px; }
    #p-curseurs label span:last-of-type { text-align: right; }
    #p-curseurs input:focus { outline: none; }
    #p-curseurs input { grid-column: 1 / -1; -webkit-appearance: none; appearance: none; width: 100%; height: 20px; background: transparent; margin: 0; cursor: pointer; }
    #p-curseurs input::-webkit-slider-runnable-track { height: 1px; background: #1D1D1F; }
    #p-curseurs input::-moz-range-track { height: 1px; background: #1D1D1F; }
    #p-curseurs input::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; margin-top: -8px; border-radius: 50%; background: #1D1D1F; }
    #p-curseurs input::-moz-range-thumb { width: 16px; height: 16px; border: 0; border-radius: 50%; background: #1D1D1F; }
    #p-code { position: fixed; right: 32px; bottom: 28px; z-index: 95; font: 400 12px/1 "Helvetica Neue", Helvetica, Arial, sans-serif; letter-spacing: .16em; color: #8a8a8a; font-variant-numeric: tabular-nums; opacity: 0; transition: opacity .6s; }
    #p-code.vu { opacity: 1; }

    /* 04 — les duels */
    #p-duel { position: fixed; inset: 0; z-index: 85; background: #F5F4F0; display: grid; grid-template-columns: 1fr 1fr; gap: 4vw; padding: 12vh 8vw 18vh; opacity: 0; pointer-events: none; transition: opacity .7s cubic-bezier(.4,0,.2,1); }
    #p-duel.vu { opacity: 1; pointer-events: auto; }
    #p-duel figure { margin: 0; display: grid; grid-template-rows: auto auto; align-content: center; row-gap: 24px; cursor: pointer; min-height: 0; transition: opacity .5s; }
    #p-duel figure.perd { opacity: .15; }
    #p-duel img { width: 100%; height: 56vh; object-fit: contain; }
    #p-duel figcaption { text-align: center; font: 400 13px/1 "Helvetica Neue", Helvetica, Arial, sans-serif; letter-spacing: .16em; color: #1D1D1F; font-variant-numeric: tabular-nums; }
    #p-planche { position: fixed; inset: 0; z-index: 85; background: #F5F4F0; display: flex; align-items: center; justify-content: center; gap: 16px; padding: 0 64px; opacity: 0; pointer-events: none; transition: opacity .7s; }
    #p-planche.vu { opacity: 1; }
    #p-planche img { flex: 1 1 0; min-width: 0; height: 36vh; object-fit: contain; opacity: 0; transform: translateY(12px); transition: opacity .7s, transform .7s cubic-bezier(.4,0,.2,1); }
    #p-planche.vu img { opacity: 1; transform: none; }

    /* 05 — la place vide */
    .p-place { position: absolute; pointer-events: none; opacity: 0; transition: opacity 1.2s; }
    body.place .p-place { opacity: 1; }
    .p-place i { position: absolute; width: 64px; height: 64px; border-color: #1D1D1F; border-style: solid; border-width: 0; }
    .p-place i:nth-child(1) { left: 0; top: 0; border-left-width: 6px; border-top-width: 6px; }
    .p-place i:nth-child(2) { right: 0; top: 0; border-right-width: 6px; border-top-width: 6px; }
    .p-place i:nth-child(3) { left: 0; bottom: 0; border-left-width: 6px; border-bottom-width: 6px; }
    .p-place i:nth-child(4) { right: 0; bottom: 0; border-right-width: 6px; border-bottom-width: 6px; }
    .p-place p { position: absolute; left: 0; top: calc(100% + 56px); margin: 0; font: 400 52px/1.35 "Helvetica Neue", Helvetica, Arial, sans-serif; color: #1D1D1F; white-space: nowrap; }
    .p-place p span { display: block; color: #8a8a8a; }
  `;
  document.head.appendChild(css);

  /* ---------- la scène ---------- */
  document.body.classList.add('pres');
  if (NU) document.body.classList.add('sans-pastille');
  M.vider();
  const add = (html, id) => { const d = document.createElement('div'); d.id = id; d.innerHTML = html; document.body.appendChild(d); return d; };
  const voile = add('', 'p-voile');
  const compteur = add('', 'p-compteur');
  const consigne = add('', 'p-consigne');

  let etapes = []; // rempli à la fin, quand toutes les scènes sont prêtes
  let etape = 0, anim = 0;
  const doux = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  function boite(ids) {
    const its = ids.length ? ids.map(M.trouver).filter(Boolean) : M.B.items;
    const bs = its.map(M.boiteMonde);
    const x0 = Math.min(...bs.map(b => b.x)), y0 = Math.min(...bs.map(b => b.y));
    return { x: x0, y: y0, w: Math.max(...bs.map(b => b.x + b.w)) - x0, h: Math.max(...bs.map(b => b.y + b.h)) - y0 };
  }
  function cible(b, serre) {
    const W = innerWidth, H = innerHeight, m = serre ? 0.16 : 0.07;
    const basse = (document.body.classList.contains('sans-pastille') ? 0 : 56) + (etapes[etape] && etapes[etape].type === 'curseurs' ? 220 : 0);
    const z = Math.min(W * (1 - 2 * m) / b.w, (H - basse) * (1 - 2 * m) / b.h, 1.2);
    return { z, x: (W - b.w * z) / 2 - b.x * z, y: (H - basse - b.h * z) / 2 - b.y * z };
  }
  function camera(b, serre, instant) {
    const a = { ...M.vue }, c = cible(b, serre);
    cancelAnimationFrame(anim);
    if (instant) { M.vue = c; return M.appliquerVue(); }
    const t0 = performance.now(), D = 1400, W2 = innerWidth / 2, H2 = innerHeight / 2;
    const pas = now => {
      const t = doux(Math.min(1, (now - t0) / D));
      const z = Math.exp(Math.log(a.z) + (Math.log(c.z) - Math.log(a.z)) * t); // zoom régulier à l'œil
      const ax = (W2 - a.x) / a.z, ay = (H2 - a.y) / a.z, bx = (W2 - c.x) / c.z, by = (H2 - c.y) / c.z;
      M.vue = { z, x: W2 - (ax + (bx - ax) * t) * z, y: H2 - (ay + (by - ay) * t) * z };
      M.appliquerVue();
      if (t < 1) anim = requestAnimationFrame(pas);
    };
    anim = requestAnimationFrame(pas);
  }
  const classe = (id, c, on) => { const el = M.els.get(id); if (el) el.classList.toggle(c, on); };
  const tous = () => [...M.els.keys()];

  /* ---------- 01 · l'horizon ---------- */
  let horizon = null;
  if (cle === 'vide') {
    horizon = add('<i></i><b>Equamoov</b>', 'p-horizon');
    requestAnimationFrame(() => requestAnimationFrame(() => horizon.classList.add('ouvert')));
  }

  /* ---------- 02 · les curseurs ---------- */
  const PAIRES_CURSEURS = [['Discret', 'Visible'], ['Héritage', 'Avant-garde'], ['Ami', 'Autorité'], ['Paris', 'Le monde']];
  let curseurs = null, code = null;
  // classement d'exemple : chaque image reçoit une place sur chaque axe (à refaire ensemble)
  const place = (id, k) => { let h = 2166136261; for (const c of id + k) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000; };
  function regler() {
    const v = [...curseurs.querySelectorAll('input')].map(i => i.value / 100);
    images().forEach(id => {
      const d = Math.max(...v.map((x, k) => Math.abs(x - place(id, k))));
      classe(id, 'eteint', d > 0.42);
    });
    code.textContent = 'EQ-' + v.map(x => Math.round(x * 9)).join('');
    try { localStorage.setItem('equamoov-reglage', JSON.stringify(v)); } catch {}
  }
  if (cle === 'reglage') {
    curseurs = add(PAIRES_CURSEURS.map(([a, b]) => `<label><span>${a}</span><span>${b}</span><input type="range" min="0" max="100" value="50"></label>`).join(''), 'p-curseurs');
    code = add('', 'p-code');
    curseurs.addEventListener('input', regler);
  }

  /* ---------- 03 · le tri ---------- */
  const ecartes = new Set();
  function ranger(on) {
    const gardes = M.B.items.filter(it => !ecartes.has(it.id));
    if (!on) { tous().forEach(id => { const el = M.els.get(id); el.style.transform = ''; el.classList.remove('cache'); }); return null; }
    // knolling : tout ce qui est gardé se range à angle droit, en rangs égaux
    const ordre = [...gardes.filter(i => i.type !== 'image'), ...gardes.filter(i => i.type === 'image')];
    const n = ordre.length, col = Math.ceil(Math.sqrt(n * 1.6)), C = 560, G = 120;
    const wb = boite([]), ox = wb.x + wb.w / 2 - (col * (C + G) - G) / 2, oy = wb.y + wb.h / 2 - (Math.ceil(n / col) * (C + G) - G) / 2;
    ordre.forEach((it, i) => {
      const b = M.boiteMonde(it), s = Math.min(C / b.w, C / b.h);
      const cx = ox + (i % col) * (C + G) + (C - b.w * s) / 2, cy = oy + Math.floor(i / col) * (C + G) + (C - b.h * s) / 2;
      M.els.get(it.id).style.transform = `translate(${cx - b.x}px, ${cy - b.y}px) scale(${s})`;
    });
    M.B.items.forEach(it => classe(it.id, 'cache', ecartes.has(it.id)));
    return { x: ox, y: oy, w: col * (C + G) - G, h: Math.ceil(n / col) * (C + G) - G };
  }

  /* ---------- 04 · les duels ---------- */
  const imgs = () => M.B.items.filter(i => i.type === 'image' && !Z.refs.includes(i.id));
  const PAIRES = [];
  { const l = imgs(); for (let i = 0; i + 1 < l.length && PAIRES.length < 6; i += 2) PAIRES.push([l[i], l[l.length - 1 - i]]); }
  const choix = [];
  let duel = null, planche = null;
  if (cle === 'duel') {
    duel = add('<figure data-c="0"><img alt=""><figcaption>1</figcaption></figure><figure data-c="1"><img alt=""><figcaption>2</figcaption></figure>', 'p-duel');
    planche = add('', 'p-planche');
    duel.addEventListener('click', e => { const f = e.target.closest('figure'); if (f) choisir(+f.dataset.c); });
  }
  function choisir(c) {
    const s = etapes[etape]; if (!s || s.type !== 'duel') return;
    choix[s.n] = PAIRES[s.n][c];
    duel.querySelectorAll('figure').forEach((f, i) => f.classList.toggle('perd', i !== c));
    setTimeout(() => aller(etape + 1), 650);
  }

  /* ---------- 05 · la place vide ---------- */
  let placeBoite = null;
  if (cle === 'place') {
    const wb = boite([]);
    const X = wb.x + wb.w + 1600, Y = wb.y + wb.h / 2 - 700;
    const cadres = [
      { w: 1000, h: 1000, t: ['Le logo d’Equamoov', 'Janvier 2027'] },
      { w: 1400, h: 1000, t: ['La palette et les écritures', 'Janvier 2027'] },
      { w: 1600, h: 1000, t: ['Le site, premier écran', 'Février 2027'] },
    ];
    let x = X;
    cadres.forEach(c => {
      const d = document.createElement('div'); d.className = 'p-place';
      Object.assign(d.style, { left: x + 'px', top: Y + 'px', width: c.w + 'px', height: c.h + 'px' });
      d.innerHTML = `<i></i><i></i><i></i><i></i><p>${c.t[0]}<span>${c.t[1]}</span></p>`;
      M.monde.appendChild(d); x += c.w + 360;
    });
    placeBoite = { x: X, y: Y, w: x - 360 - X, h: 1000 + 260 };
  }


  /* ============================================================
     L'OUVERTURE : la couverture, recréée au plus près de la référence
     (photo plein cadre, grille 6 × 4 en filets blancs, trois cases noires,
     cinq points aux croisements, grand titre fin sur deux lignes décalées),
     puis une transition vers le mur.
     ============================================================ */
  /* les réglages de la couverture en deux (&reglage) : gardés dans ce navigateur, la couverture validée n'en dépend pas */
  const REGLAGE = P.has('reglage') && OUV === 'deux';
  const CLE_RG = 'equamoov-couv-deux';
  /* la version validée le 17 déc. 2026 (figée depuis les réglages de Dinah) : 50 / 50, trois colonnes, deux cases claires,
     le mur étiré en hauteur. La taille du titre est en proportion de la moitié gauche (fsr). */
  const REG0 = { part: .5,
    xs: [400, 800], ys: [158, 331.56, 517.5], noires: ['0,0', '1,3'], photo: { z: 1, dx: .00926, dy: .02934 },
    mur: { k: 1.4944, dx: .01272, dy: .00496, ax: 1, ay: 1.3027 }, tailles: {},
    styles: { par: { txt: 'DMA Digital' }, titre: { fsr: 65.5 / 734 } }, filet: { ep: 1, op: .5, col: '#ffffff' }, point: { d: 6, col: '#ffffff' }, noir: '#f1eeee',
    points: null, coupes: ['v1,1', 'v2,1', 'v3,1', 'v5,3', 'v4,0', 'v1,2'] };
  const RGv = (() => { const r = JSON.parse(JSON.stringify(REG0)); try { const l = JSON.parse(localStorage.getItem(CLE_RG)) || {}; Object.assign(r, l); ['mur', 'photo', 'filet', 'point', 'styles'].forEach(k => r[k] = { ...REG0[k], ...(l[k] || {}) }); } catch {} return r; })();
  /* &partage=1 à 6 : les propositions de partage de l'écran (banc du 17 déc. 2026) */
  const PARTAGES = [
    { nom: 'Un tiers', v: 1 / 3 },
    { nom: 'Nombre d\'or', v: .382 },
    { nom: 'Moitié', v: .5 },
    { nom: 'Couverture carrée', carre: true },
    { nom: 'Nombre d\'or, inversé', v: .618 },
    { nom: 'Deux tiers', v: 2 / 3 },
  ];
  const N_PART = OUV === 'deux' && P.has('partage') ? Math.min(PARTAGES.length, Math.max(1, +P.get('partage') || 1)) : 0;
  const partage = () => { const x = PARTAGES[N_PART - 1]; return x.carre ? Math.min(.8, innerHeight / innerWidth) : x.v; };
  const garderRG = () => { try { localStorage.setItem(CLE_RG, JSON.stringify(RGv)); } catch {} };
  function creerCouverture(variante) {
    if (!document.getElementById('p-montserrat')) {
      const f = document.createElement('link'); f.rel = 'stylesheet'; f.id = 'p-montserrat';
      f.href = 'polices-locales/polices.css';
      document.head.appendChild(f);
    }
    /* La grille de la référence, mesurée sur l'image (1200 × 675) : colonnes de bord plus étroites
       (168 et 174) que les quatre du centre (215), rangées de 158 / 179 / 179 / 159. */
    /* « deux » : la couverture réduite à la moitié gauche, le mur entier vu d'angle à droite */
    const DEUX = variante === 'deux', RG = DEUX ? RGv : REG0;
    const IW = DEUX ? Math.round(innerWidth * (N_PART ? partage() : RG.part)) : innerWidth, IH = innerHeight, S = IW / 1200, SY = IH / 675;
    const XS = [0, ...RG.xs, 1200].map(v => Math.round(v * S));
    const YS = [0, ...RG.ys, 675].map(v => Math.round(v * SY));
    const NOIRES = RG.noires;
    const NC = XS.length - 1, NR = YS.length - 1; // 6 × 4 d'origine ; la couverture en deux peut en avoir moins (&reglage)
    const POINTS = (DEUX && RG.points ? RG.points : [[4, 2], [5, 2], [3, 3], [4, 3], [5, 3]]).filter(([c, r]) => c < NC && r < NR);
    /* Les filets s'interrompent là où il y a du texte, comme sur la référence :
       sous le titre (rangée 1, colonnes 0 à 3), sous la date (rangée 3, colonnes 4 et 5). */
    const COUPES = new Set(DEUX && RG.coupes ? RG.coupes : ['v1,1', 'v2,1', 'v3,1', 'v5,3', 'v4,0']);
    const W = () => XS[2] - XS[1], H = () => YS[2] - YS[1];
    /* couverture en deux : une échelle de lecture propre (11 / 13 / 14 px à 1440 de large), des filets plus fins, des points plus petits */
    const F = Math.min(1.4, Math.max(.85, IW / 550)), T = v => Math.round(v * F);
    const PT = DEUX ? RG.point.d : 8 * S, EP = DEUX ? RG.filet.ep : 1;

    const st = document.createElement('style');
    st.textContent = `
      #p-couv { position: fixed; inset: 0; ${DEUX ? `right: auto; width: ${IW}px;` : ''} z-index: 89; overflow: hidden; font-family: Montserrat, "Helvetica Neue", sans-serif; color: #fff; pointer-events: none; -webkit-font-smoothing: antialiased; }
      #p-couv .c { position: absolute; background-repeat: no-repeat; will-change: transform, opacity; }
      #p-couv .c.noir { background: ${DEUX ? RG.noir : TABLE ? '#fff' : '#151515'}; }
      #p-couv .f { position: absolute; ${DEUX ? `background: ${RG.filet.col}; opacity: ${RG.filet.op};` : 'background: rgba(255,255,255,.72);'} }
      #p-couv .f.v { margin-left: ${-Math.floor(EP / 2)}px; } #p-couv .f.h { margin-top: ${-Math.floor(EP / 2)}px; }
      #p-couv .pt { position: absolute; width: ${PT}px; height: ${PT}px; margin: ${-PT / 2}px 0 0 ${-PT / 2}px; border-radius: 50%; background: ${DEUX ? RG.point.col : '#fff'}; }
      #p-couv .t { position: absolute; transition: opacity .6s cubic-bezier(.4,0,.2,1); pointer-events: auto; }
      #p-couv .titre { font-weight: 300; line-height: 1; white-space: nowrap; letter-spacing: -.005em; }
      #p-couv .marque { left: ${DEUX ? 24 : 17 * S}px; top: ${303 * SY}px; font-size: ${DEUX ? T(11) : 13 * S}px; letter-spacing: ${DEUX ? '.16em' : '.03em'}; ${DEUX ? 'font-weight: 400;' : ''} white-space: nowrap; }
      #p-couv .haut { left: ${XS[Math.min(3, NC - 1)] + 20 * S}px; top: ${52 * SY}px; font-size: ${DEUX ? T(14) : 22 * S}px; line-height: ${DEUX ? T(20) + 'px' : .99}; font-weight: ${DEUX ? 300 : 400}; white-space: nowrap; }
      #p-couv .par { left: ${XS[1] + 17 * S}px; top: ${448 * SY}px; font-size: ${DEUX ? T(14) : 17 * S}px; line-height: ${DEUX ? T(20) + 'px' : 1.6}; font-weight: ${DEUX ? 300 : 400}; white-space: nowrap; }
      #p-couv .date { left: ${912 * S}px; top: ${586 * SY}px; font-size: ${DEUX ? T(13) : 16 * S}px; font-style: italic; font-weight: 300; white-space: nowrap; }
      body.couv #p-compteur { opacity: 0; }
      body.deux .ecr { visibility: hidden; }
      body.pres.deux .item.eteint { opacity: 1; }
    `;
    document.head.appendChild(st);

    const photo = (M.trouver('emxfa4yqv5su3') || M.B.items.find(i => i.type === 'image')).src;
    // la photo d'attente (la vague du mur) : on n'en garde que la moitié basse, sans le texte incrusté, en plein cadre
    const ph = M.trouver('emxfa4yqv5su3'), RATIO = ph ? 1 / ph.ratio : 16 / 9, HAUT = .5, PART = .5;
    const cadrage = (() => { let h = IH / PART, w = h * RATIO; if (w < IW) { w = IW; h = w / RATIO; } const z = RG.photo.z, y0 = -HAUT * h; return { w: w * z, h: h * z, x: (IW - w * z) / 2 + RG.photo.dx * IW, y: IH / 2 - (IH / 2 - y0) * z + RG.photo.dy * IH }; })();
    const d = document.createElement('div'); d.id = 'p-couv';
    let html = '';
    const boiteCase = (c, r) => `left:${XS[c]}px; top:${YS[r]}px; width:${XS[c + 1] - XS[c]}px; height:${YS[r + 1] - YS[r]}px;`;
    for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) {
      const noir = NOIRES.includes(c + ',' + r);
      html += `<div class="c${noir ? ' noir' : ''}" data-c="${c}" data-r="${r}" style="${boiteCase(c, r)}${noir ? '' : ` background-image:url('${photo}'); background-size:${cadrage.w}px ${cadrage.h}px; background-position:${cadrage.x - XS[c]}px ${cadrage.y - YS[r]}px;`}"></div>`;
    }
    // les filets, segment par segment (un par case), pour pouvoir les couper sous le texte
    for (let i = 1; i < NC; i++) for (let r = 0; r < NR; r++) if (!COUPES.has(`v${i},${r}`))
      html += `<div class="f v" data-c="${i}" style="left:${XS[i]}px; top:${YS[r]}px; width:${EP}px; height:${YS[r + 1] - YS[r]}px"></div>`;
    for (let j = 1; j < NR; j++) for (let c = 0; c < NC; c++) if (!COUPES.has(`h${j},${c}`))
      html += `<div class="f h" data-c="${c}" style="left:${XS[c]}px; top:${YS[j]}px; width:${XS[c + 1] - XS[c]}px; height:${EP}px"></div>`;
    POINTS.forEach(([c, r]) => html += `<div class="pt" data-c="${c}" data-r="${r}" style="left:${XS[c]}px; top:${YS[r]}px"></div>`);
    // les textes : des propositions, à réécrire (voir le banc)
    html += `<div class="t titre">Brainstorming</div>
      <div class="t marque">EQUAMOOV</div>
      <div class="t haut">Stratégie<br>Vision<br>Marketing<br>Positionnement digital</div>
      <div class="t par">Présenté par :<br>DMA Digital</div>
      <div class="t date">Paris, décembre 2026</div>`;
    d.innerHTML = html;
    document.body.appendChild(d);
    document.body.classList.add('couv');
    const $$ = q => [...d.querySelectorAll(q)];
    const ease = 'cubic-bezier(.65,0,.35,1)';
    const C = { ouverte: true };

    /* Le titre part du même retrait que « Monthly » (88 / 1200) et finit exactement sur le filet
       de la colonne 4 ; il est centré dans la rangée 1, du haut des capitales au bas du jambage,
       pour qu'aucun filet ne le traverse. */
    const titre = d.querySelector('.titre');
    const poserTitre = () => {
      // mesure dans la page, police chargée : largeur de l'encre à 100 px, puis mise à l'échelle
      Object.assign(titre.style, { fontSize: '100px', left: '0px', top: '0px' });
      const r = document.createRange(); r.selectNodeContents(titre);
      const l100 = r.getBoundingClientRect().width;
      const g = 88 * S, droite = XS[Math.min(4, NC - 1)] - 1;
      const taille = 100 * (droite - g) / l100, k = taille / 100;
      titre.style.fontSize = taille + 'px';
      const sonde = document.createElement('i'); sonde.style.cssText = 'display:inline-block;width:0;height:0';
      titre.appendChild(sonde);
      const base0 = sonde.getBoundingClientRect().top - titre.getBoundingClientRect().top;
      titre.removeChild(sonde);
      // centré dans la rangée 1, du haut des capitales (0,70 em) au bas du jambage (0,24 em)
      const cap = 0.70 * taille, jambage = 0.24 * taille;
      const base = YS[1] + (YS[2] - YS[1] - (cap + jambage)) / 2 + cap;
      Object.assign(titre.style, { left: g + 'px', top: (base - base0) + 'px' });
      appliquer();
    };
    /* Replacer les textes à la main : on les fait glisser, la place est gardée dans ce navigateur
       (en proportion de l'écran), un double-clic remet le texte à sa place d'origine. */
    const CLE = DEUX ? 'equamoov-couv-deux-places' : 'equamoov-couv-places';
    const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; } };
    const nom = t => [...t.classList].find(k => k !== 't');
    // la mise en place validée (décembre 2026), en proportion de l'écran
    const FIGEES = DEUX ? { titre: [0.01635, 0.27619], date: [0.7797, 0.8770], par: [0.0109, 0.72381], haut: [0.73569, 0.08095] } // couverture en deux, figée le 17 déc. 2026
      : { titre: [0.0647, 0.2826], date: [0.7797, 0.8770] };
    /* les réglages de texte du mode édition (&reglage) : contenu, police, taille, graisse, interlettrage, interligne, couleur */
    const ST = DEUX ? RG.styles : {};
    const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    function appliquer() {
      const p = { ...FIGEES, ...lire() };
      $$('.t').forEach(t => { const s = ST[nom(t)];
        if (s) {
          if (s.txt != null && t.dataset.txt !== s.txt) { t.innerHTML = esc(s.txt).replace(/\n/g, '<br>'); t.dataset.txt = s.txt; }
          const o = t.style;
          o.fontFamily = s.ff || ''; o.fontWeight = s.fw || ''; o.letterSpacing = s.ls != null ? s.ls + 'em' : '';
          o.lineHeight = s.lh ? s.lh + 'px' : ''; o.fontStyle = s.it == null ? '' : s.it ? 'italic' : 'normal';
          o.color = s.col || ''; o.opacity = s.op != null ? s.op : ''; o.display = s.cache ? 'none' : '';
          if (s.fs) o.fontSize = s.fs + 'px'; else if (s.fsr) o.fontSize = s.fsr * IW + 'px';
        }
      });
      $$('.t').forEach(t => { const v = p[nom(t)]; if (v) { t.style.left = v[0] * IW + 'px'; t.style.top = v[1] * IH + 'px'; } t.style.transformOrigin = '0 0'; t.style.scale = RG.tailles[nom(t)] || '';
        // couverture en deux : aucun texte ne déborde de sa moitié (marge de 24 px)
        if (DEUX && t !== titre) t.style.left = Math.min(t.offsetLeft, IW - 24 - t.offsetWidth * (RG.tailles[nom(t)] || 1)) + 'px'; });
    }
    const texteSous = e => {
      const avant = document.elementsFromPoint(e.clientX, e.clientY);
      return avant.map(x => x.closest && x.closest('#p-couv .t')).find(Boolean) || null;
    };
    C.survol = e => texteSous(e) ? 'move' : '';
    C.saisir = e => {
      const t = texteSous(e); if (!t) return false;
      C.glisse = true;
      const x0 = e.clientX, y0 = e.clientY, l0 = t.offsetLeft, h0 = t.offsetTop;
      const bouge = m => {
        t.style.left = Math.round((l0 + m.clientX - x0) / 4) * 4 + 'px';
        t.style.top = Math.round((h0 + m.clientY - y0) / 4) * 4 + 'px';
      };
      const lache = () => {
        removeEventListener('pointermove', bouge); removeEventListener('pointerup', lache);
        if (t.offsetLeft === l0 && t.offsetTop === h0) return;
        const p = lire(); p[nom(t)] = [t.offsetLeft / IW, t.offsetTop / IH]; localStorage.setItem(CLE, JSON.stringify(p));
      };
      addEventListener('pointermove', bouge); addEventListener('pointerup', lache);
      return true;
    };
    C.remiseTexte = e => {
      const t = texteSous(e); if (!t) return false;
      const p = lire(); delete p[nom(t)]; localStorage.setItem(CLE, JSON.stringify(p));
      t.style.left = t.style.top = '';
      if (t === titre) poserTitre(); else appliquer();
      return true;
    };
    appliquer();
    if (document.fonts) { document.fonts.load('300 100px Montserrat').then(poserTitre, poserTitre); document.fonts.addEventListener('loadingdone', poserTitre); } else poserTitre();
    // (la police peut arriver après la première mesure : on remesure le titre quand elle est là)

    /* le mur entier, cadré dans la moitié droite, puis incliné en perspective */
    /* le mur entier, de face, tel quel, cadré dans la moitié droite (glisser le déplace, pincer le zoome) */
    const vueAngle = () => {
      const b = boite([]), L = innerWidth - IW, m = .07, ax = RG.mur.ax || 1, ay = RG.mur.ay || 1;
      const z = Math.min(L * (1 - 2 * m) / b.w, IH * (1 - 2 * m) / b.h) * RG.mur.k;
      const cx = IW + L / 2 + RG.mur.dx * innerWidth, cy = IH / 2 + RG.mur.dy * IH;
      cancelAnimationFrame(anim);
      M.vue = { z, x: cx - (b.x + b.w / 2) * z * ax, y: cy - (b.y + b.h / 2) * z * ay };
      M.appliquerVue();
      // le mur déformé (étiré en largeur ou en hauteur) : seulement sur la couverture
      if (ax !== 1 || ay !== 1) document.getElementById('monde').style.transform = `translate(${M.vue.x}px, ${M.vue.y}px) scale(${z * ax}, ${z * ay})`;
      document.body.classList.add('deux');
    };
    if (DEUX) vueAngle();
    Object.assign(C, { IW, S, SY, XS, YS, vueAngle, texteSous, nom, titre, d, POINTS, COUPES, EP, PT, appliquer });
    C.DEUX = DEUX;

    C.remettre = () => {
      $$('*').forEach(e => { e.style.transition = 'none'; e.style.opacity = ''; e.style.transform = ''; });
      const m = d.querySelector('.c.noir[data-c="4"][data-r="2"]');
      if (m) m.style.cssText = boiteCase(4, 2);
      $$('.pt').forEach(p => { p.style.left = XS[p.dataset.c] + 'px'; p.style.top = YS[p.dataset.r] + 'px'; });
      d.style.display = ''; C.ouverte = true; document.body.classList.add('couv');
      if (M.els.get('logo')) M.els.get('logo').style.opacity = '';
      if (DEUX) vueAngle();
      requestAnimationFrame(() => $$('*').forEach(e => e.style.transition = ''));
    };
    C.detruire = () => { if (document.fonts) document.fonts.removeEventListener('loadingdone', poserTitre); d.remove(); st.remove(); document.body.classList.remove('couv', 'deux'); };
    const fin = (ms) => setTimeout(() => { d.style.display = 'none'; document.body.classList.remove('couv'); }, ms);
    const textes = (ms = 500) => $$('.t').forEach(t => { t.style.transition = `opacity ${ms}ms`; t.style.opacity = 0; });

    C.jouer = () => {
      if (!C.ouverte) return; C.ouverte = false;
      if (variante === 'trame') {
        // la trame se resserre jusqu'à devenir la grille du mur
        textes();
        $$('.c').forEach(c => { c.style.transition = `opacity 1.4s ${ease} .3s`; c.style.opacity = 0; });
        $$('.pt').forEach(p => { p.style.transition = 'opacity .5s'; p.style.opacity = 0; });
        const pas = 20 * M.vue.z;
        $$('.f').forEach(l => {
          l.style.transition = `transform 1.8s ${ease} .2s, opacity 1.2s ${ease} .9s`;
          if (l.classList.contains('v')) { const x = parseFloat(getComputedStyle(l).left); l.style.transform = `translateX(${(innerWidth / 2 - x) * (1 - pas / W())}px)`; }
          else { const y = parseFloat(getComputedStyle(l).top); l.style.transform = `translateY(${(innerHeight / 2 - y) * (1 - pas / H())}px)`; }
          l.style.opacity = 0;
        });
        return fin(2200);
      }
      if (variante === 'cases') {
        // les cases tombent une à une, en partant de la case marquée
        textes(400);
        $$('.c').forEach(c => {
          const k = Math.abs(c.dataset.c - 4) + Math.abs(c.dataset.r - 2);
          c.style.transition = `opacity .45s ${ease} ${.25 + k * .09}s, transform .45s ${ease} ${.25 + k * .09}s`;
          c.style.opacity = 0; c.style.transform = 'scale(.94)';
        });
        $$('.f, .pt').forEach(e => { e.style.transition = 'opacity .6s 1s'; e.style.opacity = 0; });
        return fin(1900);
      }
      if (variante === 'cadre') {
        // la case marquée par les quatre points devient le cadre du logo
        const logo = M.els.get('logo'), r = logo.getBoundingClientRect();
        const bord = parseFloat(getComputedStyle(logo).borderTopWidth) * M.vue.z || 1;
        logo.style.transition = 'none'; logo.style.opacity = 0;
        textes(400);
        $$('.c:not([data-c="4"][data-r="2"]), .f').forEach(e => { e.style.transition = `opacity 1s ${ease} .2s`; e.style.opacity = 0; });
        $$('.pt').forEach(p => { if (p.dataset.c === '3') { p.style.transition = 'opacity .4s'; p.style.opacity = 0; } });
        const m = d.querySelector('.c.noir[data-c="4"][data-r="2"]');
        m.style.boxSizing = 'border-box'; m.style.border = `${bord}px solid #161616`;
        m.style.transition = `left 1.5s ${ease} .5s, top 1.5s ${ease} .5s, width 1.5s ${ease} .5s, height 1.5s ${ease} .5s, background-color .45s ${ease} .1s`;
        requestAnimationFrame(() => Object.assign(m.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', backgroundColor: 'transparent' }));
        // les quatre points suivent les coins, puis s'effacent
        const coins = { '4,2': [r.left, r.top], '5,2': [r.right, r.top], '4,3': [r.left, r.bottom], '5,3': [r.right, r.bottom] };
        $$('.pt').forEach(p => { const k = coins[p.dataset.c + ',' + p.dataset.r]; if (!k) return;
          p.style.transition = `left 1.5s ${ease} .5s, top 1.5s ${ease} .5s, opacity .5s 2s`; p.style.left = k[0] + 'px'; p.style.top = k[1] + 'px'; p.style.opacity = 0; });
        setTimeout(() => { logo.style.transition = 'opacity .5s'; logo.style.opacity = ''; m.style.transition = 'opacity .5s'; m.style.opacity = 0; }, 2050);
        return fin(2700);
      }
      if (DEUX) {
        // le mur prend tout l'écran pendant que la couverture part en colonnes
        document.body.classList.remove('deux');
        setTimeout(() => aller(etape), 200);
      }
      if (variante === 'colonnes' || DEUX) {
        // Equa, Moov : une colonne sur deux monte, l'autre descend
        textes(350);
        $$('.pt').forEach(e => { e.style.transition = 'opacity .3s'; e.style.opacity = 0; });
        $$('.c, .f').forEach(c => {
          const k = +c.dataset.c, sens = k % 2 ? 1 : -1;
          c.style.transition = `transform 1.3s ${ease} ${.2 + k * .07}s`;
          c.style.transform = `translateY(${sens * 100}vh)`;
        });
        return fin(2100);
      }
    };
    return C;
  }

  /* ---------- l'atelier : version 2 de la présentation (index.html?presentation=2) ----------
     Les ajustements tirés de la recherche (Brand Sprint de GV, ateliers de marque) : chaque partie se termine par un
     choix du client. Écrans clairs dans la grammaire de la planche « Architecture » (planche de 1440 × 900 mise à
     l'échelle). Tout ce qui est noté ou choisi pendant l'appel est gardé dans ce navigateur (equamoov-atelier) et
     repris sur l'écran « Décisions ». Les textes du studio sont des propositions, à débattre. */
  const ecrans = {};
  let AT = {};
  const CLE_AT = cle === 'atelier' ? 'equamoov-atelier' : 'equamoov-v1';
  const garderAT = () => { try { localStorage.setItem(CLE_AT, JSON.stringify(AT)); } catch {} };
  if (cle === 'atelier' || cle === 'graine') { // la version 1 n'en montre que la carte
    try { AT = JSON.parse(localStorage.getItem(CLE_AT)) || {}; } catch { AT = {}; }
    const fl = document.createElement('link'); fl.rel = 'stylesheet';
    fl.href = 'polices-locales/polices.css';
    document.head.appendChild(fl);
    const AW = 1440, AH = 900;
    const st = document.createElement('style');
    st.textContent = `
      .ecr { position: fixed; inset: 0; z-index: 88; background: linear-gradient(#FFFFFF 55%, #F3F3F4); color: #1D1D1F; font-family: "Inter Tight", "Helvetica Neue", sans-serif; -webkit-font-smoothing: antialiased; opacity: 0; pointer-events: none; transition: opacity .7s cubic-bezier(.4,0,.2,1); overflow: hidden; }
      .ecr.vu { opacity: 1; pointer-events: auto; }
      body.ecran:not(.couv) #p-voile { pointer-events: none; }
      body.ecran #p-compteur { opacity: 0; }
      .ecr .planche { position: absolute; left: 50%; top: 50%; width: ${AW}px; height: ${AH}px; transform-origin: 0 0; }
      .ecr .eti { position: absolute; top: 46px; font-size: 10px; font-weight: 600; letter-spacing: .32em; text-transform: uppercase; }
      .ecr .eti.g { left: 52px; color: #6E6E73; } .ecr .eti.d { right: 52px; color: #BDBDC2; }
      .ecr .q { position: absolute; font-weight: 300; font-size: 72px; line-height: 1.04; letter-spacing: -.025em; }
      .ecr .qui { font-size: 10px; font-weight: 600; letter-spacing: .24em; text-transform: uppercase; color: #6E6E73; padding-bottom: 14px; border-bottom: 1px solid #1D1D1F; }
      .ecr [contenteditable] { outline: none; cursor: text; }
      .ecr [data-vide]:empty::before { content: attr(data-vide); color: #C7C7CC; }
      .ecr .lignes { min-height: 200px; font-size: 18px; font-weight: 300; line-height: 40px; background: repeating-linear-gradient(transparent 0 39px, #E6E6E8 39px 40px); }
      .ecr .bt { all: unset; box-sizing: border-box; display: inline-block; margin-right: 8px; padding: 13px 22px; border: 1px solid #D2D2D7; font-size: 15px; font-weight: 400; cursor: pointer; transition: background .25s, color .25s, border-color .25s; }
      .ecr .bt:hover { border-color: #1D1D1F; }
      .ecr .bt.on { background: #1D1D1F; border-color: #1D1D1F; color: #fff; }
      /* la carte */
      .ecr .axe { position: absolute; background: #D2D2D7; }
      .ecr .pole { position: absolute; font-size: 10px; font-weight: 600; letter-spacing: .24em; text-transform: uppercase; color: #6E6E73; white-space: nowrap; }
      #p-e-carte .pole { cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
      .ecr .pt { position: absolute; display: flex; align-items: center; gap: 10px; transform: translate(-5px, -50%); cursor: grab; white-space: nowrap; touch-action: none; user-select: none; -webkit-user-select: none; }
      .ecr .pt i { width: 10px; height: 10px; border-radius: 50%; background: #AEAEB2; flex: none; }
      .ecr .pt span { font-size: 13px; color: #48484A; }
      .ecr .pt[data-url] span { cursor: pointer; } .ecr .pt[data-url] span:hover { text-decoration: underline; text-underline-offset: 3px; }
      .ecr .pt.moi { transform: translate(-7px, -50%); } .ecr .pt.moi i { width: 14px; height: 14px; background: #1D1D1F; } .ecr .pt.moi span { font-size: 16px; font-weight: 600; color: #1D1D1F; }
      /* le logo en profondeur */
      #p-e-logo .actuel { position: absolute; left: 120px; top: 444px; height: 88px; display: flex; gap: 12px; }
      #p-e-logo .actuel img { height: 100%; width: auto; display: block; }
      #p-e-logo .note { position: absolute; top: 604px; width: 270px; font-size: 18px; font-weight: 300; line-height: 1.45; letter-spacing: -.005em; }
      #p-e-logo .phrase { top: 134px !important; font-size: 30px; }
      #p-e-logo .note .qui { margin-bottom: 18px; }
      /* la couleur */
      #p-e-couleur .grand { position: absolute; top: 150px; width: 580px; height: 330px; }
      #p-e-couleur .leg { position: absolute; top: 504px; font-size: 15px; font-weight: 400; color: #1D1D1F; }
      #p-e-couleur .leg span { display: block; margin-top: 6px; font-size: 13px; color: #6E6E73; letter-spacing: .04em; }
      #p-e-couleur .spectre { position: absolute; left: 120px; top: 640px; width: 1200px; display: flex; gap: 2px; }
      #p-e-couleur .spectre div { flex: 1; height: 64px; }
      #p-e-couleur .noms { position: absolute; left: 120px; top: 720px; width: 1200px; display: flex; gap: 2px; font-size: 12px; color: #6E6E73; letter-spacing: .02em; }
      #p-e-couleur .noms div { flex: 1; line-height: 1.5; }
      /* la phrase */
      .ecr .phrase { position: absolute; font-size: 36px; font-weight: 300; line-height: 1.55; letter-spacing: -.015em; }
      .ecr .phrase [contenteditable] { border-bottom: 1px solid #1D1D1F; padding-bottom: 1px; }
      .ecr .liste .ch { padding: 14px 14px; border-bottom: 1px solid #E6E6E8; font-size: 17px; cursor: pointer; transition: background .25s, color .25s; user-select: none; -webkit-user-select: none; }
      .ecr .liste .ch.on { background: #1D1D1F; color: #fff; }
      .ecr .liste.plein .ch:not(.on) { color: #C7C7CC; }
      /* les valeurs */
      .ecr .mots { position: absolute; display: flex; flex-wrap: wrap; gap: 14px 22px; align-content: flex-start; }
      .ecr .mots .ch { padding: 6px 14px; border: 1px solid transparent; font-size: 40px; font-weight: 300; letter-spacing: -.02em; cursor: pointer; transition: color .3s, border-color .3s; user-select: none; -webkit-user-select: none; }
      .ecr .mots .ch.on { border-color: #1D1D1F; }
      .ecr .mots.choisi .ch:not(.on) { color: #C7C7CC; }
      /* les curseurs */
      .ecr .cur { position: absolute; left: 0; right: 0; height: 60px; }
      .ecr .cur .a, .ecr .cur .b { position: absolute; top: 50%; transform: translateY(-50%); font-size: 30px; font-weight: 300; letter-spacing: -.015em; }
      .ecr .cur .a { right: ${AW - 440}px; } .ecr .cur .b { left: 1000px; }
      .ecr .cur .rail { position: absolute; left: 480px; width: 480px; top: 50%; height: 1px; background: #C7C7CC; cursor: pointer; }
      .ecr .cur .rail::before { content: ''; position: absolute; left: 50%; top: -6px; width: 1px; height: 13px; background: #C7C7CC; }
      .ecr .cur .rail::after { content: ''; position: absolute; inset: -20px 0; }
      .ecr .cur .bille { position: absolute; top: 50%; width: 16px; height: 16px; margin: -8px 0 0 -8px; border-radius: 50%; background: #1D1D1F; cursor: grab; touch-action: none; }
      /* les décisions */
      .ecr .dec { position: absolute; width: 560px; display: flex; flex-direction: column; }
      .ecr .dec .r { padding: 13px 0 12px; border-top: 1px solid #E6E6E8; }
      .ecr .dec .r b { display: block; font-size: 9px; font-weight: 600; letter-spacing: .24em; text-transform: uppercase; color: #8E8E93; margin-bottom: 6px; }
      .ecr .dec .r span { font-size: 16px; line-height: 1.35; font-weight: 400; }
      .ecr .dec .r span.non { color: #C7C7CC; }
      .ecr .frise { position: absolute; left: 120px; width: 1200px; }
      .ecr .frise .ligne { position: absolute; left: 0; right: 0; top: 40px; height: 1px; background: #1D1D1F; }
      .ecr .frise .sem { position: absolute; top: 0; width: 200px; font-size: 13px; }
      .ecr .frise .sem b { display: block; font-size: 9px; font-weight: 600; letter-spacing: .24em; text-transform: uppercase; color: #8E8E93; margin-bottom: 6px; }
      .ecr .frise .jal { position: absolute; top: 40px; font-size: 12px; color: #48484A; white-space: nowrap; }
      .ecr .frise .jal::before { content: ''; position: absolute; left: -4px; top: -4px; width: 8px; height: 8px; border-radius: 50%; background: #1D1D1F; }
      .ecr .frise .jal span { position: absolute; top: 16px; left: -4px; }
      .ecr .frise.grande .sem { font-size: 22px; font-weight: 300; letter-spacing: -.01em; }
      .ecr .frise.grande .sem b { font-size: 10px; margin-bottom: 10px; }
      .ecr .frise.grande .ligne, .ecr .frise.grande .jal { top: 72px; }
      .ecr .frise.grande .jal { font-size: 14px; }
      .ecr .frise.grande .jal::before { left: -5px; top: -5px; width: 10px; height: 10px; }
      .ecr .frise.grande .jal span { top: 24px; }
    `;
    document.head.appendChild(st);
    const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const ecran = (k, g, d, html) => {
      const D = add(`<div class="planche">${g ? `<div class="eti g">${g}</div>` : ''}${d ? `<div class="eti d">${d}</div>` : ''}${html}</div>`, 'p-e-' + k);
      D.className = 'ecr'; ecrans[k] = D; return D;
    };
    const echelle = () => TABLE ? TZ.z : Math.min(innerWidth / AW, innerHeight / AH);
    const caler = () => TABLE ? null : document.querySelectorAll('.ecr .planche').forEach(p => p.style.transform = `scale(${echelle()}) translate(-50%, -50%)`);
    const dansPlanche = (pl, e) => { const r = pl.getBoundingClientRect(), k = echelle(); return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; };
    // un texte noté pendant l'appel
    const ecrit = (cleT, vide, cls = '', style = '') => `<div class="${cls}" contenteditable="true" data-cle="${cleT}" data-vide="${esc(vide)}" style="${style}">${esc(AT[cleT] || '')}</div>`;
    const ecritSpan = (cleT, propose) => `<span contenteditable="true" data-cle="${cleT}">${esc(AT[cleT] != null ? AT[cleT] : propose)}</span>`;
    // un choix : unique (max 1) ou plusieurs (max n)
    const choix = (D, sel, cleC, max) => {
      const els = [...D.querySelectorAll(sel)], cont = els[0] && els[0].parentElement;
      const peindre = () => { const v = [].concat(AT[cleC] || []); els.forEach(e => e.classList.toggle('on', v.includes(e.dataset.v))); if (cont) { cont.classList.toggle('plein', max > 1 && v.length >= max); cont.classList.toggle('choisi', v.length > 0); } };
      els.forEach(e => e.addEventListener('click', () => {
        let v = [].concat(AT[cleC] || []);
        if (v.includes(e.dataset.v)) v = v.filter(x => x !== e.dataset.v);
        else if (max === 1) v = [e.dataset.v];
        else if (v.length < max) v.push(e.dataset.v);
        AT[cleC] = max === 1 ? (v[0] || null) : v; garderAT(); peindre();
      }));
      peindre();
    };

    // 1 · la vision
    ecran('vision', 'Vision', '', `
      <div class="q" style="left:120px; top:190px">Equamoov,<br>dans vingt ans ?</div>
      <div style="position:absolute; left:120px; top:470px; width:560px"><div class="qui">Linda Ayar</div>${ecrit('vision1', 'Ses mots, notés pendant l\'appel', 'lignes')}</div>
      <div style="position:absolute; left:760px; top:470px; width:560px"><div class="qui">Maxence</div>${ecrit('vision2', 'Ses mots, notés pendant l\'appel', 'lignes')}</div>`);

    // 2 · la carte de la concurrence (notre lecture, chaque point se déplace ; Equamoov est à placer par Linda)
    const ACTEURS = [['Pictet', -.62, -.62, 'https://www.pictet.com'], ['Rothschild & Co', -.8, -.28, 'https://www.rothschildandco.com'], ['Lombard Odier', .2, -.42, 'https://www.lombardodier.com'], ['White & Case', -.55, .2, 'https://www.whitecase.com'],
      ['Stripe', -.18, .3, 'https://stripe.com'], ['Quintessentially', .5, .62, 'https://www.quintessentially.com'], ['Monzo', .72, .3, 'https://monzo.com/'], ['Kopetzki', .62, -.62, 'https://kopetzki.law/'], ['Maxwell', -.55, .45, 'https://himaxwell.com/'], ['St Paul\'s Cathedral', -.86, .12, 'https://www.stpauls.co.uk/'], ['Utah City', -.45, -.12, 'https://utahcity.com/'], ['Bosa Properties', -.3, -.42, 'https://bosaproperties.com/'], ['TwelveLabs', .26, .3, 'https://www.twelvelabs.io/'], ['Sky', -.14, .62, 'https://clay.global/work/sky']];
    const CX = 720, CY = 470, DX = 340, DY = 300;
    AT.carte = AT.carte || {};
    const posA = (n, u, v) => AT.carte[n] || [CX + u * DX, CY + v * DY];
    const Dc = ecran('carte', '', '', `
      <div class="axe" style="left:${CX - DX}px; width:${2 * DX}px; top:${CY}px; height:1px"></div>
      <div class="axe" style="top:${CY - DY}px; height:${2 * DY}px; left:${CX}px; width:1px"></div>
      ${[['Classique', CX - DX, CY - 26, ''], ['Moderne', CX + DX, CY - 26, 'transform:translateX(-100%);'], ['Discret', CX + 14, CY - DY, ''], ['Expressif', CX + 14, CY + DY - 10, '']]
        .map(([n, x, y, tr]) => { const [px, py] = AT.carte['pole ' + n] || [x, y]; return `<div class="pole" data-n="pole ${n}" style="left:${px}px; top:${py}px; ${tr}">${n}</div>`; }).join('')}
      ${ACTEURS.map(([n, u, v, url]) => { const [x, y] = posA(n, u, v); return `<div class="pt" data-n="${esc(n)}" ${url ? `data-url="${url}"` : ''} style="left:${x}px; top:${y}px"><i></i><span>${esc(n)}</span></div>`; }).join('')}
      ${(() => { const [x, y] = AT.carte.Equamoov || [1210, CY]; return `<div class="pt moi" data-n="Equamoov" style="left:${x}px; top:${y}px"><i></i><span>Equamoov</span></div>`; })()}`);
    { const pl = Dc.querySelector('.planche'); let pt = null, dx = 0, dy = 0;
      let x0 = 0, y0 = 0, surNom = false;
      Dc.addEventListener('pointerdown', e => { pt = e.target.closest('.pt, .pole'); if (!pt) return; x0 = e.clientX; y0 = e.clientY; surNom = !!e.target.closest('.pt span'); const [x, y] = dansPlanche(pl, e); dx = x - parseFloat(pt.style.left); dy = y - parseFloat(pt.style.top); pt.setPointerCapture(e.pointerId); pt.style.cursor = 'grabbing'; });
      Dc.addEventListener('pointermove', e => { if (!pt) return; const [x, y] = dansPlanche(pl, e); pt.style.left = Math.max(60, Math.min(AW - 200, x - dx)) + 'px'; pt.style.top = Math.max(110, Math.min(AH - 60, y - dy)) + 'px'; });
      Dc.addEventListener('pointerup', e => { if (!pt) return;
        if (surNom && pt.dataset.url && Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) < 4) { window.open(pt.dataset.url, '_blank', 'noopener'); pt.style.cursor = ''; pt = null; return; }
        AT.carte[pt.dataset.n] = [parseFloat(pt.style.left), parseFloat(pt.style.top)]; garderAT(); pt.style.cursor = ''; pt = null; }); }

    // 3 · la phrase de positionnement et les trois clientèles
    const CLIENTELES = ['Fondateurs et dirigeants', 'Investisseurs privés', 'Familles fortunées', 'Artistes et sportifs', 'Patrimoines significatifs', 'Transitions de vie'];
    const Dp = ecran('phrase', 'Positionnement', 'Une proposition, à réécrire ensemble', `
      <div class="phrase" style="left:120px; top:200px; width:760px">Pour ${ecritSpan('p1', 'les familles et les dirigeants internationaux')}, Equamoov est ${ecritSpan('p2', 'le cabinet familial')} qui ${ecritSpan('p3', 'réunit patrimoine, immobilier et art de vivre autour d\'un seul interlocuteur')}, contrairement ${ecritSpan('p4', 'aux banques privées')}.</div>
      <div style="position:absolute; left:980px; top:214px; width:340px"><div class="qui">Trois clientèles</div><div class="liste">${CLIENTELES.map(c => `<div class="ch" data-v="${esc(c)}">${esc(c)}</div>`).join('')}</div></div>`);
    choix(Dp, '.liste .ch', 'clienteles', 3);

    // 4 · les valeurs : les six de Linda, puis les mots du mur ; on en garde trois
    const Dv = ecran('valeurs', 'Valeurs de marque', 'Trois, pas plus', `<div class="mots" style="left:120px; top:170px; width:1200px"></div>`);
    Dv.montrer = () => {
      const box = Dv.querySelector('.mots'); if (box.children.length) return;
      const siens = ['Humanité', 'Intégrité', 'Exigence', 'Confidentialité', 'Engagement', 'Loyauté'];
      const mur = Z.mots.map(id => (M.trouver(id) || {}).texte).filter(Boolean).map(t => t.replace(/<[^>]+>/g, '').trim());
      const tous = [...new Set([...siens, ...mur])];
      box.innerHTML = tous.map(m => `<div class="ch" data-v="${esc(m)}">${esc(m)}</div>`).join('');
      choix(Dv, '.mots .ch', 'valeurs', 3);
    };

    // 5 · la personnalité : quatre curseurs
    const PAIRESC = [['Discret', 'Visible'], ['Héritage', 'Avant-garde'], ['Ami', 'Autorité'], ['Paris', 'Le monde']];
    AT.curseurs = AT.curseurs || PAIRESC.map(() => .5);
    const Dk = ecran('curseurs', 'Personnalité', 'Equamoov, plutôt l\'un ou l\'autre ?', PAIRESC.map(([a, b], i) => `
      <div class="cur" data-i="${i}" style="top:${230 + i * 130}px"><div class="a">${a}</div><div class="rail"><div class="bille" style="left:${AT.curseurs[i] * 100}%"></div></div><div class="b">${b}</div></div>`).join(''));
    { let rail = null;
      const regler = e => { const r = rail.getBoundingClientRect(), v = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); rail.firstElementChild.style.left = v * 100 + '%'; AT.curseurs[+rail.parentElement.dataset.i] = v; };
      Dk.addEventListener('pointerdown', e => { const c = e.target.closest('.cur'); if (!c) return; rail = c.querySelector('.rail'); rail.setPointerCapture(e.pointerId); regler(e); });
      Dk.addEventListener('pointermove', e => { if (rail) regler(e); });
      Dk.addEventListener('pointerup', () => { if (rail) { garderAT(); rail = null; } }); }

    // 6 · la signature
    const Ds = ecran('signature', 'Signature', '', `
      <div class="q" style="left:120px; top:200px">One trusted partner.<br>A world of possibilities.</div>
      <div style="position:absolute; left:120px; top:470px"><button class="bt" data-v="On la garde">On la garde</button><button class="bt" data-v="On la retravaille">On la retravaille</button></div>
      ${ecrit('signature2', 'Une autre formulation', '', 'position:absolute; left:120px; top:580px; width:900px; font-size:30px; font-weight:300; line-height:1.4; padding-bottom:10px; border-bottom:1px solid #D2D2D7')}`);
    choix(Ds, '.bt', 'signature', 1);

    // 7 · les contenus du site
    const QUESTIONS = [
      ['langues', 'Les langues du site', ['Anglais seul', 'Anglais et français', 'Anglais, français et arabe']],
      ['blog', 'Le blog, qui l\'écrit', ['Linda', 'Le studio, en option', 'Plus tard']],
      ['photos', 'Les photos', ['Elle en a', 'Un shooting', 'Une banque d\'images']],
    ];
    const Dq = ecran('contenus', 'Contenus', '6 pages · 16 sections', QUESTIONS.map(([k, q, opts], i) => `
      <div data-q="${k}" style="position:absolute; left:120px; top:${190 + i * 190}px; width:1200px">
        <div style="font-size:40px; font-weight:300; letter-spacing:-.02em">${q}</div>
        <div style="margin-top:26px">${opts.map(o => `<button class="bt" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>`).join(''));
    QUESTIONS.forEach(([k]) => choix(Dq, `[data-q="${k}"] .bt`, k, 1));

    // la frise des six semaines (écran Décisions, et écran Calendrier de la version 1)
    const FRISE = (cls, style) => `
      <div class="frise ${cls}" style="${style}">
        ${[['Semaine 1', 'Atelier et stratégie'], ['Semaines 2 et 3', 'Identité visuelle'], ['', ''], ['Semaine 4', 'Maquettes du site'], ['Semaines 5 et 6', 'Développement'], ['', '']].map(([a, b], i) => a ? `<div class="sem" style="left:${i * 200}px"><b>${a}</b>${b}</div>` : '').join('')}
        <div class="ligne"></div>
        <div class="jal" style="left:0"><span>Signature</span></div>
        <div class="jal" style="left:800px"><span>Identité et maquettes validées</span></div>
        <div class="jal" style="left:1200px"><span style="left:auto; right:-4px">Mise en ligne</span></div>
      </div>`;
    ecran('calendrier', 'Calendrier', '6 semaines', FRISE('grande', 'top:380px'));

    // le logo en profondeur : le logo actuel, ce que Dinah en a dit sur l'écran du nom (repris tel qu'il l'a écrit), et ce qu'impose le cahier des charges
    const Dl = ecran('logo', '', '', `
      <div class="actuel"><img alt="" src="references/logo-actuel-symbole.png"><img alt="" src="references/logo-actuel.png"></div>
      <div class="note" style="left:120px" data-cle="n9"></div>
      <div class="note" style="left:430px" data-cle="n12"></div>
      <div class="note" style="left:740px" data-cle="n13"></div>
      <div class="note" style="left:1050px"><div class="qui">Cahier des charges</div>Exclusivement en violet électrique #8800F0, sans dégradé. Liberté créative.</div>`);
    // le positionnement et le logo sur la même page : la phrase et les clientèles viennent se poser au-dessus du logo
    { const ph = Dp.querySelector('.phrase'), cl = ph.nextElementSibling; cl.style.top = '146px'; Dl.querySelector('.planche').prepend(ph, cl); }
    Dl.montrer = () => {   // les textes suivent ce qui est écrit sur l'écran du nom
      let tx = {}; try { tx = JSON.parse(localStorage.getItem('equamoov-nom-textes') || '{}'); } catch {}
      Dl.querySelectorAll('.note[data-cle]').forEach(n => { const k = n.dataset.cle; n.textContent = ((tx[k] != null ? tx[k].replace(/<br>/g, '\n') : NOTES_NOM[+k.slice(1)]) || '').trim(); });
    };

    // la couleur : les palettes retenues par Dinah (essais/palettes-selection.html), affichées telles quelles dans le parcours
    { const Dq = ecran('couleur', '', '', '');
      Dq.innerHTML = '<iframe title="Palettes" src="essais/palettes-selection.html?integre=1&vue=toutes" style="position:absolute; inset:0; width:100%; height:100%; border:0; background:#F4F4F4"></iframe>';
      Dq.montrer = () => { try { const w = Dq.firstChild.contentWindow; if (w.retour) w.retour(); } catch {} window.focus(); }; }

    // 8 · les décisions et la suite
    const Dd = ecran('decisions', 'Décisions', 'Paris, décembre 2026', `
      <div class="dec" style="left:120px; top:110px"></div><div class="dec" style="left:760px; top:110px"></div>
      ${FRISE('', 'top:690px')}`);
    Dd.montrer = () => {
      const txt = k => { const v = AT[k]; return Array.isArray(v) ? v.join(', ') : (v || '').trim(); };
      const carte = (() => { const p = AT.carte && AT.carte.Equamoov; if (!p || p[0] > CX + DX + 20) return '';
        const u = (p[0] - CX) / DX, v = (p[1] - CY) / DY;
        return [u < -.15 ? 'plutôt classique' : u > .15 ? 'plutôt moderne' : 'entre classique et moderne', v < -.15 ? 'plutôt discret' : v > .15 ? 'plutôt expressif' : 'entre discret et expressif'].join(', '); })();
      const phrase = Dp.querySelector('.phrase').textContent.replace(/\s+/g, ' ').trim();
      const perso = (AT.curseurs || []).some(v => Math.abs(v - .5) > .1) ? AT.curseurs.map((v, i) => v < .4 ? PAIRESC[i][0] : v > .6 ? PAIRESC[i][1] : null).filter(Boolean).join(', ') : '';
      const amb = AT.ambiance || {};
      const lignes = [
        ['Vision', [AT.vision1, AT.vision2].filter(Boolean).join(' · ').slice(0, 140)], ['Sur la carte', carte], ['Positionnement', phrase], ['Clientèles', txt('clienteles')], ['Valeurs', txt('valeurs')], ['Personnalité', perso],
        ['Signature', [txt('signature'), (AT.signature2 || '').trim()].filter(Boolean).join(' : ')], ['Ambiance retenue', amb.retenue || ''], ['Ambiance écartée', amb.ecartee || ''], ['Langues', txt('langues')], ['Blog', txt('blog')], ['Photos', txt('photos')],
      ];
      const rang = l => l.map(([t, v]) => `<div class="r"><b>${t}</b><span class="${v ? '' : 'non'}">${esc(v || 'À trancher')}</span></div>`).join('');
      const [c1, c2] = Dd.querySelectorAll('.dec'); c1.innerHTML = rang(lignes.slice(0, 6)); c2.innerHTML = rang(lignes.slice(6));
    };

    // les textes notés se gardent à chaque frappe
    document.addEventListener('input', e => { const el = e.target.closest && e.target.closest('.ecr [data-cle]'); if (!el) return; AT[el.dataset.cle] = el.textContent; garderAT(); });
    document.addEventListener('keydown', e => {
      if (!(e.target.closest && e.target.closest('.ecr [contenteditable]'))) return;
      if (e.key === 'Escape' || (e.key === 'Enter' && !e.target.classList.contains('lignes'))) { e.preventDefault(); e.target.blur(); }
    });
    caler(); addEventListener('resize', caler);
  }

  /* ---------- la roulette des ambiances (d'après le reel « Varaé, wellness rooted naturally ») ----------
     Un tambour de mots à gauche, une flèche fixe qui désigne le mot retenu, le nom à droite sur la même ligne ;
     chaque mot change l'ambiance de tout l'écran. Molette ou ↑ ↓ pour tourner, clic sur un mot pour l'amener,
     R pour lancer la roulette, → pour continuer la présentation.
     Les mots et les petites lignes sont des propositions du studio, à réécrire ; les photos viennent du mur. */
  // les 18 courants d'ambiance validés (banc essais/courants-selection.html), six images chacun
  const COURANTS_AMB = [{"mot": "Gros plan humain", "imgs": ["essais/courants/ref-peau.jpg", "essais/courants/loc/7c9f91cb1094.jpg", "essais/courants/loc/241fe7346549.jpg", "essais/courants/loc/5949555e61e0.jpg", "essais/courants/loc/05a26eda455d.jpg", "essais/courants/loc/f8637b6473d7.jpg"]}, {"mot": "Grand angle, grandeur", "imgs": ["essais/courants/loc/abed6d209fc7.jpg", "essais/courants/loc/0828ba5a7d6c.jpg", "essais/courants/loc/f4ec085a2371.jpg", "essais/courants/loc/e60a38c80a15.jpg", "essais/courants/loc/fc853562c468.jpg", "essais/courants/loc/5bed6b2df361.jpg"]}, {"mot": "Argentique à grain", "imgs": ["essais/courants/loc/1a4b2c542043.jpg", "essais/courants/loc/5f1571ddd912.jpg", "essais/courants/loc/8ed6ddf399e3.jpg", "essais/courants/loc/714efa3cab46.jpg", "essais/courants/loc/c70317ffe6ce.jpg", "essais/courants/loc/eabf01ff49ff.jpg"]}, {"mot": "Flou de mouvement", "imgs": ["essais/courants/ref-flou.webp", "essais/courants/loc/8a5fa35de855.jpg", "essais/courants/loc/083cad41ad7a.jpg", "essais/courants/loc/7bb111ec815e.jpg", "essais/courants/loc/2691e889d93b.jpg", "essais/courants/loc/013ac77851a7.jpg"]}, {"mot": "Aura", "imgs": ["essais/courants/loc/c0bcf136b94f.jpg", "essais/courants/loc/6d066a9cee38.jpg", "essais/courants/loc/7a4b04b21099.jpg", "essais/courants/loc/8f4522d12289.jpg", "essais/courants/loc/a3e351769edb.jpg", "essais/courants/loc/bbedec1c09cc.jpg"]}, {"mot": "Dégradé à grain", "imgs": ["essais/courants/loc/96cd783ecfac.jpg", "essais/courants/loc/98f43757ba57.jpg", "essais/courants/loc/d912c3f2f32b.jpg", "essais/courants/loc/3d894dcf84c5.jpg", "essais/courants/loc/7f7d2fe83794.jpg", "essais/courants/loc/6a670e16949c.jpg"]}, {"mot": "Verre", "imgs": ["essais/courants/loc/bf17196a78f0.jpg", "essais/courants/loc/eefbb0a73ba9.jpg", "essais/courants/loc/eafc7b64da42.jpg", "essais/courants/loc/e68c0fac7770.jpg", "essais/courants/loc/ec382edf8970.jpg", "essais/courants/loc/1322b6fc1692.jpg"]}, {"mot": "Blocs", "imgs": ["essais/courants/ref-blocs.jpg", "essais/courants/loc/387e404c47b2.jpg", "essais/courants/loc/c12173c6512c.jpg", "essais/courants/loc/996f68fb6758.jpg", "essais/courants/loc/99f50b6c7fd3.jpg", "essais/courants/loc/109cd0c11b12.jpg"]}, {"mot": "Pixel", "imgs": ["essais/courants/ref-pixel.jpg", "essais/courants/loc/655a75a4517a.jpg", "essais/courants/loc/093ce1289ea4.jpg", "essais/courants/loc/bf6c5513e67a.jpg", "essais/courants/loc/573721eebb6a.jpg", "essais/courants/loc/18a7f383d292.jpg"]}, {"mot": "Grille de points", "imgs": ["essais/courants/loc/f98543c57804.jpg", "essais/courants/loc/d926dbb33570.jpg", "essais/courants/loc/d6465fab63f3.jpg", "essais/courants/loc/49ccf95fc81a.jpg", "essais/courants/loc/012cc534311b.jpg", "essais/courants/loc/1587cde1454d.jpg"]}, {"mot": "Architectural", "imgs": ["essais/courants/ref-architectural.webp", "essais/courants/loc/fc4ebd9e4a2f.jpg", "essais/courants/loc/ace107c51b31.jpg", "essais/courants/loc/6b02ae203b93.jpg", "essais/courants/loc/cef22ecc9a5b.jpg", "essais/courants/loc/0e3c314b70da.jpg"]}, {"mot": "Donnée dessinée", "imgs": ["essais/courants/loc/936806efb271.jpg", "essais/courants/loc/a42ce1cef06a.jpg", "essais/courants/loc/7cae0b403137.jpg", "essais/courants/loc/3d43d85a05e9.jpg", "essais/courants/loc/b456ffe6cb9a.jpg", "essais/courants/loc/5b6a9a243d40.jpg"]}, {"mot": "Illustration peinte", "imgs": ["essais/courants/loc/cea64e6db728.jpg", "essais/courants/loc/679520a38a6d.jpg", "essais/courants/loc/8e2faa877515.jpg", "essais/courants/loc/c9381b5d5c3e.jpg", "essais/courants/loc/02cfdda56b39.jpg", "essais/courants/loc/775d8923823a.jpg"]}, {"mot": "Néo-héritage", "imgs": ["essais/courants/loc/a88f6a7f1ffa.jpg", "essais/courants/loc/5a6eec773816.jpg", "essais/courants/loc/29ea7442de3e.jpg", "essais/courants/loc/67e635b509af.jpg", "essais/courants/loc/9b958d37d9af.jpg", "essais/courants/loc/10bd4c1c15f3.jpg"]}, {"mot": "Luxe discret", "imgs": ["essais/courants/loc/542e09505705.jpg", "essais/courants/loc/8a4db2cc497a.jpg", "essais/courants/loc/62c43f8c4f96.jpg", "essais/courants/loc/6938d744e4aa.jpg", "essais/courants/loc/5b21f56f1c4f.jpg", "essais/courants/loc/0bf9b566033a.jpg"]}, {"mot": "Trait fiduciaire", "imgs": ["essais/courants/loc/4253a60f33fc.jpg", "essais/courants/loc/c544569b9513.jpg", "essais/courants/loc/cb9fafbc21ff.jpg", "essais/courants/loc/2744fc490715.jpg", "essais/courants/loc/62232c9dbfd4.jpg", "essais/courants/loc/af30cf3f60ed.jpg"]}, {"mot": "Architecture faite signe", "imgs": ["essais/courants/ref-architectural.webp", "essais/courants/loc/ace107c51b31.jpg", "essais/courants/loc/7f0d72c1e901.jpg", "essais/courants/loc/1de070960e45.jpg", "essais/courants/loc/6b02ae203b93.jpg", "essais/courants/loc/1dc207b5fa7a.jpg"]}, {"mot": "Rétro-numérique", "imgs": ["essais/courants/ref-pixel.jpg", "essais/courants/ref-blocs.jpg", "essais/courants/loc/655a75a4517a.jpg", "essais/courants/loc/dc3dfcf46cb0.jpg", "essais/courants/loc/d5a7c98aa07e.jpg", "essais/courants/loc/e16bec0d9dda.jpg"]}];
  const PLANCHES = cle === 'graine'; // le parcours : la roulette fait défiler les courants, chaque mot montre sa planche d'images
  const AMBIANCES = PLANCHES ? COURANTS_AMB.map(a => ({ ...a, clair: true, ligne: '' })) : [
    { mot: 'Brume', img: 'emxfaipu8hyii', pos: '50% 50%', zoom: 2.4, orig: '56% 50%', clair: true, ligne: 'Discret, feutré,<br>à l\'abri des regards' },
    { mot: 'Horizon', img: 'emxf1lcupx199', pos: '50% 50%', ligne: 'Le temps long,<br>la vue dégagée' },
    { mot: 'Profondeur', img: 'emxfa4yqv5su3', pos: '50% 100%', zoom: 2, orig: '50% 100%', ligne: 'Calme en surface,<br>solide en dessous' },
    { mot: 'Lumière', img: 'emxf1opda0zhn', pos: '50% 50%', ligne: 'Chaleur, audace,<br>une marque qui se voit' },
    { mot: 'Mémoire', img: 'emxf1lhlry7x8', pos: '50% 50%', ligne: 'L\'héritage, la matière,<br>ce qui se transmet' },
    { mot: 'Équilibre', img: 'i6', pos: '50% 45%', clair: true, ligne: 'Le juste milieu,<br>la main sûre' },
  ];
  let roulette = null, fresque = null;
  if (cle === 'graine' || cle === 'atelier') {
    const f = document.createElement('link'); f.rel = 'stylesheet';
    f.href = 'polices-locales/polices.css';
    document.head.appendChild(f);
    /* Mise en page : marges de 6vw à gauche et à droite, 7,2vh en haut et en bas ; une seule ligne d'horizon au milieu,
       où se trouvent la flèche, le mot retenu et le nom. Les petites lignes s'alignent sur le bord droit du nom. */
    const st = document.createElement('style');
    st.textContent = `
      #p-roul { --g: 6vw; --t: 5.6vh; position: fixed; inset: 0; z-index: 91; overflow: hidden; background: #0E0F10; color: #fff; font-family: "Inter Tight", "Helvetica Neue", sans-serif; -webkit-font-smoothing: antialiased; opacity: 0; pointer-events: none; transition: opacity .8s cubic-bezier(.4,0,.2,1), color 1.1s cubic-bezier(.4,0,.2,1); cursor: default; }
      #p-roul.vu { opacity: 1; pointer-events: auto; }
      #p-roul.clair { color: #16171A; }
      #p-roul .fond { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transform: scale(calc(var(--z, 1) * 1.06)); transform-origin: var(--o, 50% 50%); transition: opacity 1.2s cubic-bezier(.4,0,.2,1), transform 9s cubic-bezier(.2,0,.1,1); }
      #p-roul .fond.la { opacity: 1; transform: scale(var(--z, 1)); }
      #p-roul .tambour { position: absolute; left: 0; top: 50%; width: 60vw; height: 0; }
      #p-roul .m { position: absolute; left: calc(var(--g) + var(--t) * 1.7); top: 0; height: 1em; margin-top: -.5em; font-weight: 300; font-size: var(--t); line-height: 1; letter-spacing: -.012em; white-space: nowrap; transform-origin: 0 50%; cursor: pointer; will-change: transform, opacity, filter; backface-visibility: hidden; }
      #p-roul .fl { position: absolute; left: var(--g); top: 50%; width: calc(var(--t) * .86); height: calc(var(--t) * .5); margin-top: calc(var(--t) * -.25 + var(--t) * .04); overflow: visible; }
      #p-roul .fl path { fill: none; stroke: currentColor; stroke-width: 1.1; vector-effect: non-scaling-stroke; stroke-linecap: square; }
      #p-roul .nom { position: absolute; right: var(--g); top: 50%; height: 1em; margin-top: -.5em; font-weight: 400; font-size: var(--t); line-height: 1; letter-spacing: -.02em; }
      #p-roul .haut, #p-roul .bas { position: absolute; right: var(--g); text-align: right; font-weight: 400; font-size: 1.28vh; line-height: 1.32; letter-spacing: .06em; text-transform: uppercase; }
      #p-roul .haut { top: 7.2vh; }
      #p-roul .bas { bottom: 7.2vh; transition: opacity .5s cubic-bezier(.4,0,.2,1); }
      body.roulette #p-compteur, body.roulette #p-pastille { opacity: 0; pointer-events: none; }
    `;
    document.head.appendChild(st);
    if (PLANCHES) {
      // la planche d'un courant, comme dans le banc : six images qui se chevauchent, posées à droite du tambour
      const pl = document.createElement('style');
      pl.textContent = `#p-roul.planches { background: #F4F4F4; }
        #p-roul.planches .nom, #p-roul.planches .haut { display: none; }
        #p-roul .fond.pl { transform: none; transition: opacity .9s cubic-bezier(.4,0,.2,1); }
        #p-roul .fond.pl img { position: absolute; display: block; object-fit: cover; background: #E4E4E4; }
        ${[[5, 13, 33, 44, 1], [31, 6, 21, 40, 3], [55, 10, 31, 38, 2], [27, 50, 22, 40, 4], [44, 42, 27, 46, 5], [68, 46, 26, 42, 3]].map(([x, y, w, h, z], n) =>
          `#p-roul .fond.pl img:nth-child(${n + 1}) { left: ${45 + x * .54}%; top: ${9 + y * .84}%; width: ${w * .54}%; height: ${h * .84}%; z-index: ${z}; }`).join('\n')}`;
      document.head.appendChild(pl);
    }
    const R = add(`${AMBIANCES.map((a, i) => PLANCHES
        ? `<div class="fond pl" data-i="${i}">${a.imgs.map(u => `<img alt="" referrerpolicy="no-referrer" data-src="${u}">`).join('')}</div>`
        : `<img class="fond" data-i="${i}" alt="" referrerpolicy="no-referrer" style="object-position:${a.pos}; --z:${a.zoom || 1}; --o:${a.orig || '50% 50%'}">`).join('')}
      <div class="tambour"></div>
      <svg class="fl" viewBox="0 0 43 25" aria-hidden="true"><path d="M0 12.5h41.5M29.5 .5l12 12-12 12"/></svg>
      <div class="nom">Equamoov</div>
      <div class="haut">Equamoov,<br>une ambiance à choisir</div>
      <div class="bas"></div>`, 'p-roul');
    if (PLANCHES) R.classList.add('planches');
    const fonds = [...R.querySelectorAll('.fond')];
    if (cle === 'atelier') {
      // on sort de la roulette avec une ambiance retenue et une ambiance écartée
      const cs = document.createElement('style');
      cs.textContent = `#p-roul .amb { position: absolute; left: var(--g); bottom: 7.2vh; display: flex; align-items: center; gap: 2.4vw; font-size: 1.28vh; letter-spacing: .06em; text-transform: uppercase; }
        #p-roul .amb button { all: unset; cursor: pointer; padding-bottom: .3em; border-bottom: 1px solid currentColor; }
        #p-roul .amb span { opacity: .72; }`;
      document.head.appendChild(cs);
      const amb = document.createElement('div'); amb.className = 'amb';
      amb.innerHTML = '<button data-a="retenue">Retenir</button><button data-a="ecartee">Écarter</button><span></span>';
      R.appendChild(amb);
      const dire = () => { const a = AT.ambiance || {}; amb.querySelector('span').textContent = [a.retenue && 'Retenue : ' + a.retenue, a.ecartee && 'Écartée : ' + a.ecartee].filter(Boolean).join(' · '); };
      amb.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return; AT.ambiance = AT.ambiance || {}; AT.ambiance[b.dataset.a] = AMBIANCES[courant].mot; garderAT(); dire(); });
      dire();
    }
    const tambour = R.querySelector('.tambour'), bas = R.querySelector('.bas');
    const N = AMBIANCES.length, VUS = 5, PAS = 15; // mots visibles de part et d'autre, degrés entre deux mots
    const mots = [];
    for (let k = -VUS - 1; k <= VUS + 1; k++) { const m = document.createElement('div'); m.className = 'm'; tambour.appendChild(m); mots.push(m); }
    const mod = (a, n) => ((a % n) + n) % n;
    let p = 0, cible = 0, courant = -1, tw = null;

    const dessiner = () => {
      // un grand arc qui occupe toute la hauteur : au bord haut et bas, les mots ont reculé d'environ 5 % de la largeur
      const base = Math.floor(p), H = innerHeight, Rc = .9 * H, mx = innerWidth * .05 / (.133 * H);
      mots.forEach((m, j) => {
        const k = base + j - VUS - 1, d = k - p, a = Math.abs(d);
        const vis = a < VUS + .5;
        m.style.visibility = vis ? '' : 'hidden';
        if (!vis) return;
        const mot = AMBIANCES[mod(k, N)].mot;
        if (m.textContent !== mot) m.textContent = mot;
        m.dataset.k = k;
        const th = d * PAS * Math.PI / 180, c = Math.cos(th);
        const y = .5 * H * Math.sin(th), x = -(Rc - Math.sqrt(Rc * Rc - y * y)) * mx;
        const pente = Math.atan(y / Math.sqrt(Rc * Rc - y * y)) * 180 / Math.PI;
        m.style.transform = `translate(${x}px, ${y}px) rotate(${pente * .3}deg) scale(${1 - (1 - c) * .2}, ${(1 - (1 - c) * .2) * Math.pow(c, .35)})`;
        m.style.opacity = Math.max(0, a < 1 ? 1 - a * .38 : .62 - (a - 1) * .13 - Math.max(0, a - 4.5) * .6);
        m.style.filter = a < .15 ? 'none' : `blur(${(Math.min(a, 5) - .15) * .8}px)`;
      });
      const i = mod(Math.round(p), N);
      if (i !== courant) {
        courant = i;
        fonds.forEach((f, j) => f.classList.toggle('la', j === i));
        R.classList.toggle('clair', !!AMBIANCES[i].clair);
        bas.style.opacity = 0;
        clearTimeout(bas.t); bas.t = setTimeout(() => { bas.innerHTML = AMBIANCES[courant].ligne; bas.style.opacity = 1; }, 300);
      }
    };
    const tourner = (vers, ms, courbe) => {
      cancelAnimationFrame(tw); cible = vers;
      const de = p, t0 = performance.now();
      const pas = t => {
        const u = Math.min(1, (t - t0) / ms);
        p = de + (vers - de) * courbe(u); dessiner();
        if (u < 1) tw = requestAnimationFrame(pas);
      };
      tw = requestAnimationFrame(pas);
    };
    const sortie = u => 1 - Math.pow(1 - u, 3);
    const lancee = u => 1 - Math.pow(1 - u, 4);
    const allerA = k => tourner(k, 720, sortie);

    let cumul = 0, dernier = 0;
    R.addEventListener('wheel', e => {
      e.preventDefault();
      const t = performance.now();
      if (t - dernier > 260) cumul = 0;
      dernier = t; cumul += e.deltaY;
      if (Math.abs(cumul) >= 40) { allerA(cible + Math.sign(cumul)); cumul = 0; dernier = t + 120; }
    }, { passive: false });
    R.addEventListener('click', e => {
      const m = e.target.closest('.m');
      if (m) return allerA(+m.dataset.k);
      if (cle !== 'atelier') aller(etape + 1);
    });
    // essai du 18 déc. : ?ambiances=fresque — tous les courants et toutes leurs images sur une seule grande table.
    // La vue d'ensemble d'abord ; ↓ ↑ glissent d'un courant à l'autre, 0 revient à la table entière ; glisser pour se déplacer, molette pour zoomer.
    if (PLANCHES && (P.get('ambiances') === 'fresque' || TABLE)) {
      // la table s'adapte au format de l'écran ; les groupes sont légèrement décalés, comme des tirages posés à la main
      const CW = 1500, CH = 1000, COLS = TABLE ? 5 : Math.max(2, Math.round(Math.sqrt(AMBIANCES.length * (innerWidth / innerHeight) * CH / CW))), rows = Math.ceil(AMBIANCES.length / COLS), WW = CW * COLS, WH = CH * rows;
      const ALEA = i => { if (TABLE) return .5; const s = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); };
      const POS = [[5, 13, 33, 44, 1], [31, 6, 21, 40, 3], [55, 10, 31, 38, 2], [27, 50, 22, 40, 4], [44, 42, 27, 46, 5], [68, 46, 26, 42, 3]];
      const st2 = document.createElement('style');
      st2.textContent = `#p-fresque { position: fixed; inset: 0; z-index: 92; background: #F4F4F4; overflow: hidden; opacity: 0; pointer-events: none; transition: opacity .8s cubic-bezier(.4,0,.2,1); cursor: grab; }
        #p-fresque.vu { opacity: 1; pointer-events: auto; } #p-fresque.tire { cursor: grabbing; }
        #p-fresque .monde { position: absolute; left: 0; top: 0; width: ${WW}px; height: ${WH}px; transform-origin: 0 0; }
        #p-fresque .monde.glisse { transition: transform 1.4s cubic-bezier(.65,0,.35,1); }
        #p-fresque .ct { position: absolute; width: ${CW}px; height: ${CH}px; }
        #p-fresque .ct img { position: absolute; display: block; object-fit: cover; background: #E4E4E4; -webkit-user-drag: none; user-select: none; }
        #p-fresque .ct .lb { position: absolute; left: 5%; top: 3%; font: 400 22px/1.5 ui-monospace, "SF Mono", Menlo, monospace; letter-spacing: .08em; text-transform: uppercase; color: #111; }`;
      document.head.appendChild(st2);
      const F = document.createElement('div'); F.id = 'p-fresque';
      F.innerHTML = `<div class="monde">${AMBIANCES.map((a, i) => `<div class="ct" style="left:${(i % COLS) * CW + (ALEA(i) - .5) * 160}px; top:${Math.floor(i / COLS) * CH + (ALEA(i + 50) - .5) * 120}px">
          <div class="lb">${String(i + 1).padStart(2, '0')}<br>${a.mot}</div>
          ${a.imgs.map((u, n) => { const [x, y, w, h, z] = POS[n]; return `<img alt="" referrerpolicy="no-referrer" data-src="${u}" style="left:${x}%; top:${y + 4}%; width:${w}%; height:${h}%; z-index:${z}">`; }).join('')}</div>`).join('')}</div>`;
      document.body.appendChild(F);
      const monde = F.querySelector('.monde');
      let cam = { x: 0, y: 0, s: 1 }, ici = -1;
      const poser = (c, doux) => { cam = c; monde.classList.toggle('glisse', !!doux); monde.style.transform = `translate(${c.x}px, ${c.y}px) scale(${c.s})`; };
      const tout = doux => { const s = Math.min(innerWidth / WW, innerHeight / WH) * .94; ici = -1; poser({ s, x: (innerWidth - WW * s) / 2, y: (innerHeight - WH * s) / 2 }, doux); };
      const vers = (i, doux = true) => { const N2 = AMBIANCES.length; ici = ((i % N2) + N2) % N2; const s = Math.min(innerWidth / CW, innerHeight / CH) * .96;
        const cx = (ici % COLS) * CW + CW / 2, cy = Math.floor(ici / COLS) * CH + CH / 2; poser({ s, x: innerWidth / 2 - cx * s, y: innerHeight / 2 - cy * s }, doux); };
      let tir = null;
      F.addEventListener('pointerdown', e => { tir = { x: e.clientX, y: e.clientY, c: { ...cam }, bouge: false }; F.classList.add('tire'); F.setPointerCapture(e.pointerId); });
      F.addEventListener('pointermove', e => { if (!tir) return; const dx = e.clientX - tir.x, dy = e.clientY - tir.y; if (Math.abs(dx) + Math.abs(dy) > 3) tir.bouge = true; poser({ s: tir.c.s, x: tir.c.x + dx, y: tir.c.y + dy }); });
      F.addEventListener('pointerup', () => { tir = null; F.classList.remove('tire'); });
      F.addEventListener('wheel', e => { e.preventDefault(); const k = Math.exp(-e.deltaY * .0015), s = Math.max(.05, Math.min(3, cam.s * k)), r = s / cam.s;
        poser({ s, x: e.clientX - (e.clientX - cam.x) * r, y: e.clientY - (e.clientY - cam.y) * r }); }, { passive: false });
      fresque = { F, monde, WW, WH, tout, vers, ici: () => ici, charge: false };
      addEventListener('resize', () => { if (F.classList.contains('vu')) (ici < 0 ? tout() : vers(ici, false)); });
    }
    roulette = {
      el: R,
      montrer(oui) {
        if (fresque) {
          if (oui && !fresque.charge) { fresque.charge = true; fresque.F.querySelectorAll('img[data-src]').forEach(im => { im.src = im.dataset.src; im.removeAttribute('data-src'); }); }
          if (oui) requestAnimationFrame(() => fresque.tout(false));
          fresque.F.classList.toggle('vu', oui); document.body.classList.toggle('roulette', oui);
          return;
        }
        const deja = R.classList.contains('vu');
        R.classList.toggle('vu', oui); document.body.classList.toggle('roulette', oui);
        if (oui && !deja) {
          if (PLANCHES) R.querySelectorAll('.pl img[data-src]').forEach(im => { im.src = im.dataset.src; im.removeAttribute('data-src'); });
          else fonds.forEach((f, i) => { if (!f.src) f.src = (M.trouver(AMBIANCES[i].img) || {}).src || ''; });
          // à l'arrivée, le tambour tourne et ralentit jusqu'au premier mot
          p = cible - 2 * N; dessiner(); tourner(cible, 2600, lancee);
        }
      },
      touche(k) {
        if (fresque) {
          if (k === 'ArrowDown') { fresque.vers(fresque.ici() + 1); return true; }
          if (k === 'ArrowUp') { fresque.vers(fresque.ici() < 0 ? AMBIANCES.length - 1 : fresque.ici() - 1); return true; }
          if (k === '0' || k === 'Escape') { fresque.tout(true); return true; }
          return false;
        }
        if (k === 'ArrowUp') { allerA(cible - 1); return true; }
        if (k === 'ArrowDown') { allerA(cible + 1); return true; }
        if (k.toLowerCase() === 'r') { tourner(cible + 2 * N + Math.floor(Math.random() * N), 3200, lancee); return true; }
        return false;
      },
    };
    addEventListener('resize', () => dessiner());
  }

  /* ---------- l'architecture du site (d'après la planche « Architecture » envoyée par Dinah) ----------
     Un plan d'arborescence sur fond clair : la page d'accueil en carte sombre au sommet, les pages filles en cartes
     blanches reliées par des filets aux angles arrondis. Les six pages sont celles du cahier des charges V22.
     Dessiné sur une planche de 1440 × 900, mise à l'échelle de l'écran. */
  const ARBO = {
    // troisième niveau : les sections de chaque page, tirées du cahier V22 (ce ne sont pas des pages) ; sous le blog, le modèle d'article
    racine: { nom: 'Home', sous: 'EN · FR · AR', sections: [] },
    pages: [
      { nom: 'Family Office & Services', sous: '', sections: ['Patrimoine et transmission', 'Assurances et placements', 'Administratif et mobilité', 'Transitions de vie', 'Coordination des experts'] },
      { nom: 'Prime Real Estate', sous: '', sections: ['Recherche et estimation', 'Biens de prestige', 'Opportunités off-market', 'Négociation et financement'] },
      { nom: 'Lifestyle Management', sous: '', sections: ['Voyages et événements', 'Yachting, aviation, automobiles', 'Actifs d\'exception'] },
      { nom: 'About Us / Contact', sous: '', sections: ['Notre histoire', 'Nos engagements', 'Nos valeurs', 'Prendre rendez-vous'] },
      { nom: 'Blog / News', sous: '', modele: { nom: 'Article', sous: '' } },
    ],
  };
  let plan = null;
  if (cle === 'graine' || cle === 'atelier') {
    const f = document.createElement('link'); f.rel = 'stylesheet';
    f.href = 'polices-locales/polices.css';
    document.head.appendChild(f);
    const AW = 1440, AH = 900;
    const CW = 196, CH = 132, RW = 214, RH = 148, PASX = 228;   // cartes filles, carte d'accueil, pas entre les filles
    const SH = 34, SP = 44, ST = 28; // carte de section : hauteur, pas, écart sous la page
    const n = ARBO.pages.length, prof = Math.max(...ARBO.pages.map(p => p.sections ? p.sections.length * SP : ST + CH));
    const haut = RH + 58 + 58 + CH + ST + prof, y0 = Math.round((AH - haut) / 2) + 16;
    const yRacine = y0, yBarre = y0 + RH + 58, yFilles = yBarre + 58;
    const cx = i => AW / 2 + (i - (n - 1) / 2) * PASX;
    const st = document.createElement('style');
    st.textContent = `
      #p-plan { position: fixed; inset: 0; z-index: 91; background: linear-gradient(#FFFFFF 55%, #F3F3F4); color: #1D1D1F; font-family: "Inter Tight", "Helvetica Neue", sans-serif; -webkit-font-smoothing: antialiased; opacity: 0; pointer-events: none; transition: opacity .8s cubic-bezier(.4,0,.2,1); overflow: hidden; }
      #p-plan.vu { opacity: 1; pointer-events: auto; }
      #p-plan .planche { position: absolute; left: 50%; top: 50%; width: ${AW}px; height: ${AH}px; transform-origin: 0 0; }
      #p-plan .eti { position: absolute; top: 46px; font-size: 10px; font-weight: 600; letter-spacing: .32em; text-transform: uppercase; }
      #p-plan .eti.g { left: 52px; color: #6E6E73; } #p-plan .eti.d { right: 52px; color: #BDBDC2; }
      #p-plan svg.fils { position: absolute; inset: 0; overflow: visible; }
      #p-plan svg.fils path { fill: none; stroke: #DCDCDE; stroke-width: 1; }
      #p-plan .carte { position: absolute; box-sizing: border-box; border-radius: 0; background: #fff; border: 1px solid #E6E6E8; }
      #p-plan .carte .fen { position: absolute; left: 12px; right: 12px; top: 12px; height: 72px; border-radius: 6px; background: #F6F6F7; border: 1px solid #EEEEF0; overflow: hidden; }
      #p-plan .fen i { position: absolute; display: block; border-radius: 2px; background: #E6E6E8; }
      #p-plan .fen .pts { left: 7px; top: 5px; width: 3px; height: 3px; border-radius: 50%; background: #CFCFD2; box-shadow: 5px 0 #CFCFD2, 10px 0 #CFCFD2; }
      #p-plan .fen .url { left: 38%; top: 5px; width: 30%; height: 3px; border-radius: 2px; background: #E0E0E3; }
      #p-plan .fen .barre { left: 0; right: 0; top: 12px; height: 1px; border-radius: 0; background: #ECECEE; }
      #p-plan .fen .bloc { left: 8px; right: 8px; top: 22px; height: 16px; border-radius: 3px; background: #E8E8EA; }
      #p-plan .fen .l1 { left: 8px; top: 46px; width: 64%; height: 2px; }
      #p-plan .fen .l2 { left: 8px; top: 52px; width: 42%; height: 2px; }
      #p-plan .carte .nom { position: absolute; left: 14px; right: 10px; top: ${12 + 72 + 14}px; font-size: 14px; font-weight: 600; line-height: 1.15; letter-spacing: -.005em; white-space: nowrap; }
      #p-plan .carte .sous { position: absolute; left: 14px; right: 10px; top: ${12 + 72 + 14 + 21}px; font-size: 8px; font-weight: 600; letter-spacing: .16em; text-transform: uppercase; color: #A1A1A6; white-space: nowrap; }
      #p-plan .carte.racine { background: #1F1F21; border-color: #1F1F21; }
      #p-plan .racine .fen { background: #2B2B2E; border-color: #333336; height: 84px; }
      #p-plan .racine .fen i { background: #3A3A3D; } #p-plan .racine .fen .pts { background: #55555A; box-shadow: 5px 0 #55555A, 10px 0 #55555A; }
      #p-plan .racine .fen .barre { background: #353538; } #p-plan .racine .fen .bloc { height: 20px; background: #46464A; } #p-plan .racine .fen .l1 { top: 54px; } #p-plan .racine .fen .l2 { top: 61px; }
      #p-plan .racine .nom { top: ${12 + 84 + 14}px; color: #fff; font-size: 15px; }
      #p-plan .racine .sous { top: ${12 + 84 + 14 + 22}px; color: #8E8E93; }
      /* l'entrée : la carte d'accueil, puis les filets, puis les pages une à une */
      #p-plan .carte { opacity: 0; transform: translateY(8px); transition: opacity .6s cubic-bezier(.4,0,.2,1), transform .8s cubic-bezier(.2,0,0,1); }
      #p-plan.vu .carte { opacity: 1; transform: none; }
      #p-plan .sec { position: absolute; box-sizing: border-box; height: ${SH}px; padding: 0 12px; border-radius: 0; background: #fff; border: 1px solid #E6E6E8; font-size: 11.5px; font-weight: 400; line-height: ${SH - 2}px; color: #3A3A3C; white-space: nowrap; opacity: 0; transition: opacity .6s cubic-bezier(.4,0,.2,1); }
      #p-plan.vu .sec { opacity: 1; }
      #p-plan svg.fils path { stroke-dasharray: 2400; stroke-dashoffset: 2400; transition: stroke-dashoffset 1.1s cubic-bezier(.65,0,.35,1) .35s; }
      #p-plan.vu svg.fils path { stroke-dashoffset: 0; }
      body.plan #p-compteur, body.plan #p-pastille { opacity: 0; pointer-events: none; }
    `;
    document.head.appendChild(st);
    const fen = '<div class="fen"><i class="pts"></i><i class="url"></i><i class="barre"></i><i class="bloc"></i><i class="l1"></i><i class="l2"></i></div>';
    // les filets : un tronc sous l'accueil, une barre horizontale aux extrémités arrondies, une descente par page
    const r = 28, xa = cx(0), xb = cx(n - 1), tronc = yRacine + RH;
    let d = `M${AW / 2} ${tronc}V${yBarre}`;
    d += `M${xa} ${yFilles}V${yBarre + r}Q${xa} ${yBarre} ${xa + r} ${yBarre}H${xb - r}Q${xb} ${yBarre} ${xb} ${yBarre + r}V${yFilles}`;
    for (let i = 1; i < n - 1; i++) d += `M${cx(i)} ${yBarre}V${yFilles}`;
    // les sections : un filet qui descend le long du bord gauche de la page, un coude arrondi vers chaque section
    const rc = 8, ySec = yFilles + CH + ST;
    let secs = '';
    const branche = (tx, depart, liste, gauche, w, k0) => {
      const centres = liste.map((_, j) => depart + j * SP + SH / 2);
      d += `M${tx} ${depart - ST}V${centres[centres.length - 1] - rc}`;
      centres.forEach((c, j) => {
        d += `M${tx} ${c - rc}Q${tx} ${c} ${tx + rc} ${c}H${gauche}`;
        secs += `<div class="sec" style="left:${gauche}px; top:${c - SH / 2}px; width:${w}px; transition-delay:${k0 + j * .05}s">${liste[j]}</div>`;
      });
    };
    ARBO.pages.forEach((p, i) => {
      const g = cx(i) - CW / 2;
      if (p.sections) branche(g + 12, ySec, p.sections, g + 24, CW - 24, 1 + i * .08);
    });
    // les sections de l'accueil, à droite de sa carte
    if (ARBO.racine.sections.length) { const xr = AW / 2 + RW / 2, l = ARBO.racine.sections, pas = 30, c0 = yRacine + (RH - (l.length - 1) * pas) / 2, tx = xr + 24, g = xr + 36;
      d += `M${xr} ${c0}H${g}M${tx} ${c0}V${c0 + (l.length - 1) * pas - rc}`;
      l.forEach((t, j) => { const c = c0 + j * pas; if (j) d += `M${tx} ${c - rc}Q${tx} ${c} ${tx + rc} ${c}H${g}`;
        secs += `<div class="sec" style="left:${g}px; top:${c - 13}px; height:26px; line-height:24px; width:184px; transition-delay:${.5 + j * .05}s">${t}</div>`; }); }
    // le modèle d'article sous le blog, en carte entière comme sur la référence
    const iB = ARBO.pages.findIndex(p => p.modele), yArt = ySec + 16;
    if (iB >= 0) d += `M${cx(iB)} ${yFilles + CH}V${yArt}`;
    const carte = (c, x, y, w, h, k, cls = '') => `<div class="carte ${cls}" style="left:${x - w / 2}px; top:${y}px; width:${w}px; height:${h}px; transition-delay:${k}s">${fen}<div class="nom">${c.nom}</div><div class="sous">${c.sous}</div></div>`;
    const D = add(`<div class="planche">
        <div class="eti g">Architecture</div><div class="eti d">${n + 1} pages · ${ARBO.racine.sections.length + ARBO.pages.reduce((a, p) => a + (p.sections ? p.sections.length : 0), 0)} sections</div>
        <svg class="fils" viewBox="0 0 ${AW} ${AH}" width="${AW}" height="${AH}"><path d="${d}"/></svg>
        ${carte(ARBO.racine, AW / 2, yRacine, RW, RH, 0, 'racine')}
        ${ARBO.pages.map((p, i) => carte(p, cx(i), yFilles, CW, CH, .7 + i * .08)).join('')}
        ${iB >= 0 ? carte(ARBO.pages[iB].modele, cx(iB), yArt, CW, CH, 1.2) : ''}
        ${secs}
      </div>`, 'p-plan');
    const planche = D.querySelector('.planche');
    const caler = () => { const k = Math.min(innerWidth / AW, innerHeight / AH); planche.style.transform = `scale(${k}) translate(-50%, -50%)`; };
    caler(); addEventListener('resize', caler);
    plan = { montrer(oui) { D.classList.toggle('vu', oui); document.body.classList.toggle('plan', oui); } };
  }

  /* ---------- aller à une étape ---------- */
  /* ---------- le nom et sa constellation ----------
     À l'étape du mot Equamoov, tout est déjà là autour du nom, mais en retrait : Équilibre à gauche,
     Mouvement à droite, le « oo » au-dessus, notre lecture dessous. Chaque → fait passer une idée au
     premier plan (et le nom réagit : la coupe Equa | moov, puis les deux « o ») ; la précédente retourne
     en retrait. ← revient d'un temps. Les textes viennent du mur ; la phrase est relue à chaque chargement. */
  // les textes que Dinah a annotés : en noir quand on parle du nom, en gris quand on arrive sur le logo actuel (et l'inverse pour les autres)
  const PREMIER_PLAN_NOM = ['n3', 'eq', 'mv', 'oo', 'n6', 'amxs2mdc8', 'amxs3unqt', 'amxs2qm3s', 'amxs2rw7i', 'amxs2mhe3', 'amxs2sfx8', 'amxs3ujfa',
    'amxs3slim', 'amxs2wj8f', 'amxs2pj44', 'amxs2w71k', 'amxs2w15z', 'amxs2wwi7', 'amxs2xwyp', 'amxs3ormn', 'amxs2z3wk'];
  const PHRASE_NOM = 'emxrjvh2m9067';
  // tout ce qu'on a dit sur le nom, posé en retrait tout autour (en haut, à droite, en bas, à gauche), à trier
  const NOTES_NOM = [
    "D'où vient le nom ? La question à poser à Linda avant de donner notre lecture.",
    "Qu'entend un client qui le lit pour la première fois ? En anglais, « moov » se lit « move ». Et pour un client du Golfe ?",
    "Est-ce que c'est vous ? La première décision de la séance.",
    "Equa inspire l'équilibre, la stabilité, la confiance. Moov évoque le mouvement, l'évolution. Il y a une tension intéressante entre ces deux univers, et c'est cette tension qui peut donner de la personnalité à la marque.",
    "Le mouvement, c'est aussi la vie des clients, une vente d'entreprise, un divorce, une succession, un départ à l'étranger. Equamoov leur ramène l'équilibre.",
    "L'équilibre ne doit pas être 50 / 50. Equa domine la première impression, Moov vit dans le détail.",
    "Le nom bouge déjà beaucoup avec le « oo », le logo peut donc apporter le calme.",
    "Elle écrit EQUAMOOV en capitales dans tout son cahier, nous l'écrivons Equamoov. À trancher pour le logo.",
    "Le logo actuel parle surtout de mouvement et de vitesse, on ne retrouve pas Equa.",
    "On peut garder l'idée de mouvement du logo actuel, et son bleu-vert, en plus calme.",
    "Son cahier demande un logo exclusivement en violet électrique #8800F0, sans dégradé. Il demande aussi « une élégance contemporaine, sans ostentation ».",
    "« Équilibre et mouvement » est le brief de la moitié des logos financiers. La singularité viendra de ce qui est propre à Equamoov.",
    "Des dessins géométriques qui expriment une certaine sérénité, avec des égalités de volumes, de surfaces, très calculés, tout en y ajoutant du mouvement par les formes ou par l'espace négatif.",
    "Le nom très minimaliste, avec une police élégante, fine pour le mouvement, longue pour l'espace.",
    "La vague bouge sans cesse et garde un rythme régulier. Risques : le cliché des banques et des assureurs, et la volatilité.",
  ];
  // écartées par le fondateur le 17 déc. : elles ne s'affichent plus, mais gardent leur place pour que les autres ne bougent pas
  const NOTES_ECARTEES = [0, 1, 2, 5, 7, 10, 11, 14];
  const nom = { t: 0, N: 0, el: null, marges: null };
  function preparerNom() {
    if (nom.el !== null) return;
    nom.el = false;
    const el = M.els.get('logo'), sp = el && el.querySelector('.contenu'), tx = sp ? sp.textContent : '';
    if (tx.toLowerCase() !== 'equamoov') return;
    sp.style.textTransform = 'uppercase';   // le nom en capitales, comme Linda l'écrit
    sp.innerHTML = `<span class="rn-a"><span class="rn-l">${tx.slice(0, 4)}</span></span><span class="rn-b"><span class="rn-l">${tx[4]}</span>${tx.slice(5, 7)}<span class="rn-l">${tx[7]}</span></span>`;
    const cs = getComputedStyle(el), fs = parseFloat(getComputedStyle(sp).fontSize), ep = parseFloat(cs.borderTopWidth) || 2;
    const pl = parseFloat(cs.paddingLeft), A = sp.querySelector('.rn-a'), B = sp.querySelector('.rn-b');
    const x = pl + A.offsetWidth - fs * .01, W = el.clientWidth;
    const ph = M.trouver(PHRASE_NOM), lecture = (ph && ph.texte || 'Gérer le patrimoine tout en faisant bouger').replace(/ (tout en )/, '<br>$1');
    const ecart = fs * .5;
    el.insertAdjacentHTML('beforeend', `<i class="rn-filet" style="left:${x - ep / 2}px; width:${ep}px"></i>
      <span class="rn-i rn-eq" style="right:calc(100% + ${ecart}px)">Équilibre</span>
      <span class="rn-i rn-mv" style="left:calc(100% + ${ecart}px)">Mouvement</span>
      <span class="rn-i rn-oo" style="bottom:calc(100% + ${ecart * .8}px)">« oo » au lieu de « move »<br>plus rond, plus humain, moins corporate</span>
      <span class="rn-i rn-lc" style="top:calc(100% + ${ecart * .8}px)">${lecture}</span>`.replace(/>\s+</g, '><').trim());
    // chaque moitié vient se centrer dans sa case
    el.style.setProperty('--rn-a', (x / 2 - (pl + A.offsetWidth / 2)) + 'px'); el.style.setProperty('--rn-b', ((x + W) / 2 - (pl + A.offsetWidth + B.offsetWidth / 2)) + 'px');
    el.querySelectorAll('.rn-i').forEach(i => { i.style.fontFamily = sp.style.fontFamily; i.style.color = getComputedStyle(sp).color; });
    el.querySelector('.rn-filet').style.background = cs.borderTopColor;
    // temps 4 : le logo actuel, tel quel, prend la place du nom et de son cadre
    el.insertAdjacentHTML('beforeend', `<span class="rn-logo" style="height:calc(100% + ${2 * (parseFloat(cs.borderTopWidth) || 0)}px)"><img alt="" src="references/logo-actuel-symbole.png"><img alt="" src="references/logo-actuel.png"></span>`);
    const E = 'cubic-bezier(.65,0,.35,1)', st = document.createElement('style');
    st.textContent = `
      .rn-a, .rn-b { display: inline-block; transition: transform .8s ${E}; }
      .rn-l { transition: opacity .6s ${E}; }
      .rn-filet { position: absolute; top: 0; bottom: 0; transform: scaleY(0); transform-origin: top; transition: transform .8s ${E}; }
      .rn-i { position: absolute; white-space: pre; line-height: 1.22; letter-spacing: 0; font-weight: 400; opacity: .2; scale: .9;
              transition: opacity .7s ${E}, scale .9s ${E}; }
      .rn-eq, .rn-mv { top: 50%; translate: 0 -50%; font-size: 52px; }
      .rn-eq { text-align: right; transform-origin: right center; } .rn-mv { transform-origin: left center; }
      .rn-oo, .rn-lc { left: 50%; translate: -50% 0; text-align: center; }
      .rn-oo { font-size: 36px; transform-origin: center bottom; } .rn-lc { font-size: 52px; transform-origin: center top; }
      .rn-n { white-space: pre-line; font-size: 30px; line-height: 1.3; transform-origin: center; opacity: .34; }
      .rn-vide { visibility: hidden; }
      .rn-ajout { min-height: 1.3em; }
      .rn-fige, .rn-fige * { transition: none !important; }
      .rn-i.rn-edite { opacity: 1; scale: 1; outline: none; cursor: text; pointer-events: auto; user-select: text; -webkit-user-select: text; }
      [data-rn="1"] .rn-a { transform: translateX(var(--rn-a)); } [data-rn="1"] .rn-b { transform: translateX(var(--rn-b)); }
      [data-rn="1"] .rn-filet { transform: none; }
      .rn-logo { position: absolute; left: 50%; top: 50%; translate: -50% -50%; max-width: none; opacity: 0; pointer-events: none; transition: opacity .8s ${E}; display: flex; gap: 12px; white-space: nowrap; }
      .rn-logo img { height: 100%; width: auto; display: block; }
      .item.texte[data-rn] { transition: border-color .8s ${E}, background-color .8s ${E}; }
      .item.texte[data-rn] .contenu { transition: opacity .8s ${E}; }
      [data-rn="3"] .rn-logo { opacity: 1; }
      [data-rn="3"] .contenu { opacity: 0; }
      .item.texte[data-rn="3"] { border-color: transparent !important; background-color: transparent !important; }
      body.rn [data-rn="0"] .rn-p, body.rn [data-rn="1"] .rn-p, body.rn [data-rn="2"] .rn-p, body.rn [data-rn="3"] .rn-i:not(.rn-p) { opacity: 1; scale: 1; }
      [data-rn="2"] .rn-l { opacity: .14; }
      body.pres.rn .item.eteint { opacity: 0; pointer-events: none; }`;
    document.head.appendChild(st);
    // la place que prend la constellation autour du cadre, pour que la caméra la montre entière
    const marges = () => {
      const r = el.getBoundingClientRect(), kx = r.width / el.offsetWidth, ky = r.height / el.offsetHeight;
      // le cadre suit seulement les textes visibles (les notes écartées gardent leur place mais ne comptent plus)
      const bs = [...el.querySelectorAll('.rn-i:not(.rn-vide)')].filter(i => i.textContent.trim()).map(i => i.getBoundingClientRect());
      return { g: (r.left - Math.min(...bs.map(b => b.left))) / kx, d: (Math.max(...bs.map(b => b.right)) - r.right) / kx,
               h: (r.top - Math.min(...bs.map(b => b.top))) / ky, b: (Math.max(...bs.map(b => b.bottom)) - r.bottom) / ky };
    };
    // les notes : 4 en haut, 4 à droite, 4 en bas, 3 à gauche, autour de ce qui est déjà là
    const m0 = marges(), Wb = el.offsetWidth, Hb = el.offsetHeight, NW = fs * 4.2, G = fs * .55;
    const gauche = -m0.g - G - NW, droite = Wb + m0.d + G, haut = -m0.h - G, bas = Hb + m0.b + G;
    el.insertAdjacentHTML('beforeend', NOTES_NOM.map((n, k) => `<span class="rn-i rn-n${NOTES_ECARTEES.includes(k) ? ' rn-vide' : ''}" style="width:${NW}px">${n}</span>`).join(''));
    const ns = [...el.querySelectorAll('.rn-n')];
    ns.forEach(i => { i.style.fontFamily = sp.style.fontFamily; i.style.color = getComputedStyle(sp).color; });
    const rang = (liste, x0, x1, y, dessus) => liste.forEach((n, k) => { n.style.left = (x0 + (x1 - x0 - NW) * (liste.length > 1 ? k / (liste.length - 1) : .5)) + 'px'; n.style.top = (dessus ? y - n.offsetHeight : y) + 'px'; });
    const colonne = (liste, x, y0, y1) => { const tot = liste.reduce((s, n) => s + n.offsetHeight, 0), pas = (y1 - y0 - tot) / (liste.length + 1); let y = y0 + pas; liste.forEach(n => { n.style.left = x + 'px'; n.style.top = y + 'px'; y += n.offsetHeight + pas; }); };
    rang(ns.slice(0, 4), gauche, droite + NW, haut, true);
    colonne(ns.slice(4, 8), droite, haut, bas);
    rang(ns.slice(8, 12), gauche, droite + NW, bas, false);
    colonne(ns.slice(12), gauche, haut, bas);
    [...el.querySelectorAll('.rn-i')].forEach((n, k) => n.dataset.cle = ['eq', 'mv', 'oo', 'lc'][k] || 'n' + (k - 4));
    el.querySelectorAll('.rn-i').forEach(n => n.dataset.origine = JSON.stringify({ left: n.style.left, top: n.style.top, right: n.style.right, bottom: n.style.bottom }));
    nom.creer = (cle, x, y) => {
      el.insertAdjacentHTML('beforeend', `<span class="rn-i rn-n rn-ajout" data-cle="${cle}" style="width:${NW}px"></span>`);
      const n = el.lastElementChild; n.style.fontFamily = sp.style.fontFamily; n.style.color = getComputedStyle(sp).color;
      poserNom(n, x, y); n.dataset.origine = JSON.stringify({ left: n.style.left, top: n.style.top, right: 'auto', bottom: 'auto' });
      return n;
    };
    { const tx = lireTextesNom(); lireAjoutsNom().forEach(a => { if ((tx[a.cle] || '').replace(/<br>/g, '').trim()) nom.creer(a.cle, a.x, a.y); }); }   // un texte ajouté resté vide n'est pas recréé
    const retapes = lireTextesNom();
    el.querySelectorAll('.rn-i').forEach(n => { if (retapes[n.dataset.cle] != null) n.innerHTML = retapes[n.dataset.cle]; });
    el.querySelectorAll('.rn-i').forEach(n => n.classList.toggle('rn-p', PREMIER_PLAN_NOM.includes(n.dataset.cle)));
    const places = lirePlacesNom();
    el.querySelectorAll('.rn-i').forEach(n => { const p = places[n.dataset.cle]; if (p) poserNom(n, p.x, p.y); });
    nom.marges = marges(); nom.mesurer = marges;
    nom.el = el; nom.N = 3; el.dataset.rn = nom.t;   // le temps courant dès la création (à l'arrivée depuis la couverture, aucun temps n'était posé)
    // le mur redessine parfois le nom (fenêtre redimensionnée…) : ça efface le découpage Equa / moov et les capitales,
    // le trait restait seul au milieu. On reconstruit alors l'écran au même temps, sans animation.
    if (nom.veille) nom.veille.disconnect();
    nom.veille = new MutationObserver(() => {
      if (sp.querySelector('.rn-a') && sp.style.textTransform === 'uppercase') return;
      nom.veille.disconnect();
      const ouvert = el.querySelector('.rn-edite'); if (ouvert) ouvert.blur();   // un texte en cours d'écriture est d'abord enregistré
      el.querySelectorAll('.rn-filet, .rn-i, .rn-logo').forEach(x => { if (x.isConnected) x.remove(); });
      el.classList.add('rn-fige'); nom.el = null; preparerNom();
      if (nom.el) nom.el.dataset.rn = nom.t;
      requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('rn-fige')));
    });
    nom.veille.observe(sp, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['style'] });
  }
  // replacer les textes à la main : on les attrape et on les glisse ; double-clic pour les retaper (Échap ou clic ailleurs pour finir) ;
  // double-clic dans le vide pour en ajouter un (vidé, il disparaît) ; Option + double-clic remet un texte à sa place d'origine
  const CLE_NOM = 'equamoov-nom-places';
  const CLE_TEXTES_NOM = 'equamoov-nom-textes';
  // figé le 18 déc. d'après la capture de Dinah : ses textes, ses mots ajoutés et leurs places (ce que le navigateur a en mémoire passe devant)
  const FIGE_TEXTES = {"mv": "Croissance", "oo": "« oo » au lieu de « move »<br>plus rond, plus humain", "lc": "One trusted partner\nA world of possibilities", "n3": "Equa inspire l'équilibre, la stabilité, la confiance. Il y a une tension intéressante entre ces deux univers, et c'est cette tension qui peut donner de la personnalité à la marque.", "n4": "", "n8": "", "n6": "Le nom bouge déjà beaucoup avec le « oo », effet d'élan", "n9": "On peut garder l'idée de mouvement du logo actuel, en plus calme, plus nuancé", "n13": "Le nom très minimaliste, avec une police élégante, fine en largeur, longue en grandeur.", "amxs3unqt": "Sécurité", "amxs2mdc8": "Confiance", "amxs2qm3s": "Calcul", "amxs2rw7i": "Égalité", "amxs2mhe3": "Stabilité", "amxs2sfx8": "Intégrité", "amxs3ujfa": "Justesse", "amxs3slim": "Invoque sérénité et contrôle, dans un environnement où les décisions financières nécessitent une relation de confiance", "amxs30b8s": "Personnalité de logo", "amxs3a3sf": "Nike - Visa", "amxs2z3wk": "Moov évoque le mouvement, l'évolution", "amxs2wj8f": "Émancipation", "amxs2pj44": "Mouvement", "amxs2w15z": "Transition", "amxs2w71k": "Renouveau", "amxs2wwi7": "Innovation", "amxs2xwyp": "Évolution", "amxs3ormn": "Introduit une dimension dynamique, tournée vers l'avenir et l'accompagnement du changement"};
  const FIGE_AJOUTS = [{"cle": "amxs3unqt", "x": -103, "y": -69}, {"cle": "amxs2mdc8", "x": -366, "y": -6}, {"cle": "amxs2qm3s", "x": -490, "y": 77}, {"cle": "amxs2rw7i", "x": -511, "y": 188}, {"cle": "amxs2mhe3", "x": -366, "y": 222}, {"cle": "amxs2sfx8", "x": -335, "y": 308}, {"cle": "amxs3ujfa", "x": -56, "y": 278}, {"cle": "amxs3slim", "x": -610, "y": 402}, {"cle": "amxs30b8s", "x": 321, "y": -223}, {"cle": "amxs3a3sf", "x": 399, "y": 544}, {"cle": "amxs2z3wk", "x": 1401, "y": -283}, {"cle": "amxs2wj8f", "x": 989, "y": -147}, {"cle": "amxs2pj44", "x": 1144, "y": 0}, {"cle": "amxs2w15z", "x": 1309, "y": 132}, {"cle": "amxs2w71k", "x": 1015, "y": 250}, {"cle": "amxs2wwi7", "x": 1169, "y": 346}, {"cle": "amxs2xwyp", "x": 1040, "y": 443}, {"cle": "amxs3ormn", "x": 1186, "y": 557}];
  const FIGE_PLACES = {"n3": {"x": -540, "y": -246}, "n6": {"x": 1375, "y": 241}, "n9": {"x": 235, "y": -400}, "n12": {"x": -242, "y": 588}, "n13": {"x": 368, "y": 718}, "eq": {"x": -277, "y": 116}, "mv": {"x": 1065, "y": 123}, "oo": {"x": 1643, "y": -59}, "lc": {"x": 449, "y": 308}};
  const lireTextesNom = () => { try { return { ...FIGE_TEXTES, ...JSON.parse(localStorage.getItem(CLE_TEXTES_NOM) || '{}') }; } catch { return { ...FIGE_TEXTES }; } };
  const CLE_AJOUTS_NOM = 'equamoov-nom-ajouts';
  const lireAjoutsNom = () => { let l = []; try { l = JSON.parse(localStorage.getItem(CLE_AJOUTS_NOM) || '[]'); } catch {} return [...l, ...FIGE_AJOUTS.filter(a => !l.some(b => b.cle === a.cle))]; };
  const lirePlacesNom = () => { try { return { ...FIGE_PLACES, ...JSON.parse(localStorage.getItem(CLE_NOM) || '{}') }; } catch { return { ...FIGE_PLACES }; } };
  const poserNom = (n, x, y) => Object.assign(n.style, { left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto' });
  let nomGlisse = false;
  const texteNomSous = e => {
    if (!nom.el || !etapes[etape] || !etapes[etape].nom || (couverture && couverture.ouverte)) return null;
    voile.style.pointerEvents = 'none';
    // les éléments éteints du mur sont invisibles mais peuvent passer devant : on cherche le texte dans toute la pile
    const pile = document.elementsFromPoint(e.clientX, e.clientY);
    voile.style.pointerEvents = '';
    for (const s of pile) { const n = s.closest('.rn-i'); if (n && !n.classList.contains('rn-vide')) return n; }
    return null;
  };
  voile.addEventListener('pointermove', e => { if (!e.buttons) voile.style.cursor = texteNomSous(e) ? 'grab' : ''; });
  voile.addEventListener('pointerdown', e => {
    const n = texteNomSous(e); if (!n) return;
    const x0 = n.offsetLeft, y0 = n.offsetTop, sx = e.clientX, sy = e.clientY, z = M.vue.z;
    poserNom(n, x0, y0); voile.style.cursor = 'grabbing'; voile.setPointerCapture(e.pointerId);
    const bouge = m => { if (Math.abs(m.clientX - sx) + Math.abs(m.clientY - sy) > 3) nomGlisse = true; poserNom(n, x0 + (m.clientX - sx) / z, y0 + (m.clientY - sy) / z); };
    const lache = () => {
      voile.removeEventListener('pointermove', bouge); voile.removeEventListener('pointerup', lache); voile.style.cursor = 'grab';
      if (!nomGlisse) return;
      const pl = lirePlacesNom(); pl[n.dataset.cle] = { x: n.offsetLeft, y: n.offsetTop }; localStorage.setItem(CLE_NOM, JSON.stringify(pl));
      nom.marges = nom.mesurer();
    };
    voile.addEventListener('pointermove', bouge); voile.addEventListener('pointerup', lache);
  });
  // sur l'écran du nom, la souris sert à manipuler les textes : un clic ne fait pas avancer (les flèches, si)
  const surEcranNom = () => !!(nom.el && etapes[etape] && etapes[etape].nom && !(couverture && couverture.ouverte));
  voile.addEventListener('click', e => { if (nomGlisse || surEcranNom()) { nomGlisse = false; e.stopImmediatePropagation(); } }, true);
  // pendant qu'on écrit, copier / coller / couper restent dans le texte : le mur ne doit pas en faire un nouvel élément
  ['paste', 'copy', 'cut'].forEach(ev => window.addEventListener(ev, e => { if (e.target && e.target.isContentEditable) e.stopImmediatePropagation(); }, true));
  function retaperNom(n) {
    n.contentEditable = 'plaintext-only'; n.spellcheck = false; n.classList.add('rn-edite');
    voile.style.pointerEvents = 'none';   // le temps d'écrire, la souris atteint le texte (placer le curseur, sélectionner)
    n.focus();
    const r = document.createRange(); r.selectNodeContents(n); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    const echap = k => { if (k.key === 'Escape') n.blur(); };
    n.addEventListener('keydown', echap);
    n.addEventListener('blur', () => {
      n.removeEventListener('keydown', echap); n.contentEditable = 'false'; n.classList.remove('rn-edite'); voile.style.pointerEvents = '';
      const tx = lireTextesNom(), cle = n.dataset.cle;
      if (n.classList.contains('rn-ajout') && !n.textContent.trim()) {
        delete tx[cle]; n.remove();
        localStorage.setItem(CLE_AJOUTS_NOM, JSON.stringify(lireAjoutsNom().filter(a => a.cle !== cle)));
        const pl = lirePlacesNom(); delete pl[cle]; localStorage.setItem(CLE_NOM, JSON.stringify(pl));
      } else tx[cle] = n.innerHTML;
      localStorage.setItem(CLE_TEXTES_NOM, JSON.stringify(tx));
      nom.marges = nom.mesurer();
    }, { once: true });
  }
  voile.addEventListener('dblclick', e => {
    const n = texteNomSous(e);
    if (!n) {
      if (!surEcranNom()) return;
      const r = nom.el.getBoundingClientRect(), z = M.vue.z, cle = 'a' + Date.now().toString(36);
      const x = (e.clientX - r.left) / z - nom.el.clientLeft, y = (e.clientY - r.top) / z - nom.el.clientTop - 20;
      localStorage.setItem(CLE_AJOUTS_NOM, JSON.stringify([...lireAjoutsNom(), { cle, x, y }]));
      return retaperNom(nom.creer(cle, x, y));
    }
    if (!e.altKey) return retaperNom(n);
    const pl = lirePlacesNom(); delete pl[n.dataset.cle]; localStorage.setItem(CLE_NOM, JSON.stringify(pl));
    Object.assign(n.style, JSON.parse(n.dataset.origine)); nom.marges = nom.mesurer();
  });
  // le nom reste au centre de l'écran : on prend la plus grande marge de chaque côté, pour que tout tienne autour
  const cadreNom = b => { const m = nom.marges; if (!m) return b; const G = Math.max(m.g, m.d), H = Math.max(m.h, m.b); return { x: b.x - G, y: b.y - H, w: b.w + 2 * G, h: b.h + 2 * H }; };
  function tempsNom(t) {
    preparerNom();
    if (!nom.el) return;
    nom.t = t; nom.el.dataset.rn = t;
  }
  // avance ou recule d'un temps ; rend faux quand la révélation est finie (on change alors d'étape)
  function pasNom(d) {
    if (!etapes[etape].nom || !nom.el) return false;
    const t = nom.t + d; if (t < 0 || t > nom.N) return false;
    tempsNom(t); return true;
  }

  function aller(i, instant) {
    const n = etapes.length, venu = etape;
    if (cle === 'atelier') i = Math.max(0, Math.min(n - 1, i)); // l'atelier ne boucle pas
    etape = ((i % n) + n) % n;
    const s = etapes[etape], ids = s.ids;
    // un écran (la carte…) vient se poser par-dessus le mur : le mur reste figé tel quel dessous, sinon il se rallume pendant le fondu
    const fige = s.type === 'ecran';
    if (s.nom) { preparerNom(); if (venu !== etape) tempsNom(i < venu ? nom.N : 0); } else if (nom.t && !fige) tempsNom(0);
    if (!fige) document.body.classList.toggle('rn', !!s.nom && !!nom.el);
    const vus = new Set(etapes.slice(0, etape).flatMap(e => e.ids));
    compteur.textContent = String(etape + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
    if (cle === 'atelier') compteur.innerHTML = `<button data-d="-1" ${etape === 0 ? 'disabled' : ''}>←</button><span>${compteur.textContent}</span><button data-d="1" ${etape === n - 1 ? 'disabled' : ''}>→</button>`;
    document.body.classList.toggle('focus', ids.length > 0 || !!s.type && s.type !== 'retenus');
    document.body.classList.toggle('place', s.type === 'place');
    consigne.classList.remove('vu');

    // la lumière sur les éléments
    if (!fige) tous().forEach(id => {
      const ici = ids.includes(id);
      if (cle === 'vide') {
        classe(id, 'cache', ids.length > 0 && !ici && !vus.has(id) || s.type === 'horizon');
        classe(id, 'passe', ids.length > 0 && !ici && vus.has(id));
        classe(id, 'eteint', false);
      } else if (cle === 'duel' && s.type === 'retenus') {
        classe(id, 'eteint', !choix.some(c => c && c.id === id));
      } else {
        classe(id, 'eteint', ids.length > 0 && !ici);
      }
      if (cle === 'tri') classe(id, 'ecarte', ecartes.has(id) && s.type !== 'rangement');
    });

    // les scènes particulières
    if (horizon) horizon.classList.toggle('parti', s.type !== 'horizon');
    if (horizon && s.type === 'horizon') horizon.classList.add('ouvert');
    if (curseurs) { curseurs.classList.toggle('vu', s.type === 'curseurs'); code.classList.toggle('vu', s.type === 'curseurs'); if (s.type === 'curseurs') { if (AUTO) curseurs.querySelectorAll('input').forEach(r => r.value = 15 + Math.random() * 70); regler(); } }
    if (duel) {
      duel.classList.toggle('vu', s.type === 'duel');
      if (s.type === 'duel') {
        const [a, b] = PAIRES[s.n];
        const im = duel.querySelectorAll('img'); im[0].src = a.src; im[1].src = b.src;
        duel.querySelectorAll('figure').forEach(f => f.classList.remove('perd'));
        consigne.textContent = 'Plutôt 1 ou 2 ?'; consigne.classList.add('vu');
        if (AUTO) setTimeout(() => choisir(Math.random() < .5 ? 0 : 1), 1800);
      }
      planche.classList.toggle('vu', s.type === 'planche');
      if (s.type === 'planche') planche.innerHTML = choix.filter(Boolean).map(c => `<img src="${c.src}" alt="">`).join('') || '';
    }
    if (cle === 'tri') {
      if (s.type !== 'rangement' && etape === 0 && !ecartes.size) { consigne.textContent = 'Un clic sur ce qui ne vous ressemble pas.'; consigne.classList.add('vu'); }
      const r = ranger(s.type === 'rangement');
      if (r) return camera(r, false, instant);
    }
    if (s.type === 'place') return camera(placeBoite, true, instant);
    if (roulette) roulette.montrer(s.type === 'roulette');
    if (plan) plan.montrer(s.type === 'plan');
    if (document.activeElement && document.activeElement.isContentEditable) document.activeElement.blur();
    Object.entries(ecrans).forEach(([k, D]) => { const ici = s.type === 'ecran' && s.e === k; D.classList.toggle('vu', ici); if (ici && D.montrer) D.montrer(); });
    document.body.classList.toggle('ecran', s.type === 'ecran');
    if (s.type === 'horizon' || s.type === 'duel' || s.type === 'planche' || s.type === 'roulette' || s.type === 'plan' || s.type === 'ecran') return;
    camera(s.nom ? cadreNom(boite(ids)) : boite(ids), ids.length > 0 && !s.nom, instant);
  }

  /* ---------- les commandes ---------- */
  voile.addEventListener('pointerdown', e => { if (couverture && couverture.ouverte) { if (REGLAGE) editer(e); else couverture.saisir(e); } });
  voile.addEventListener('pointermove', e => { if (couverture && couverture.ouverte && !e.buttons) voile.style.cursor = REGLAGE ? curseurRG(e) : couverture.survol(e); });
  voile.addEventListener('dblclick', e => {
    if (!(couverture && couverture.ouverte)) return;
    if (!REGLAGE) return couverture.remiseTexte(e);
    const z = sousPointeur(e);
    if (z.type === 'texte') { choisirSel(z); const a = pan.querySelector('textarea'); if (a) { a.focus(); a.select(); } }
    else if (z.type === 'case' || z.type === 'point') { ouvrir(); z.type === 'case' ? basculerNoire(z.c, z.r) : basculerPoint(z.c, z.r); fermer(); refaire(); }
  });
  voile.addEventListener('click', e => {
    if (couverture && couverture.ouverte) { if (couverture.glisse || REGLAGE) { couverture.glisse = false; return; } return couverture.jouer(); }
    if (cle === 'tri' && etapes[etape].type !== 'rangement') {
      // un clic sur un élément l'écarte (ou le reprend) ; ailleurs, on avance
      voile.style.pointerEvents = 'none';
      const sous = document.elementFromPoint(e.clientX, e.clientY);
      voile.style.pointerEvents = '';
      const el = sous && sous.closest('.item');
      if (el && !el.classList.contains('eteint')) {
        const id = el.dataset.id; ecartes.has(id) ? ecartes.delete(id) : ecartes.add(id);
        el.classList.toggle('ecarte', ecartes.has(id)); consigne.classList.remove('vu'); return;
      }
    }
    if (etapes[etape].type === 'duel' || cle === 'atelier') return; // dans l'atelier, la souris manipule, le clavier avance
    if (pasNom(1)) return;
    aller(etape + 1);
  });
  voile.addEventListener('wheel', e => e.preventDefault(), { passive: false });

  /* ---------- le mode édition de la couverture en deux (&reglage) ----------
     Comme dans un logiciel : un clic sélectionne (texte, filet, croisement, case, mur, séparation), le panneau de droite
     règle tout au chiffre près, glisser déplace, les flèches décalent (Maj : 10 px), Suppr masque, double-clic écrit
     (ou noircit une case, ou pose un point), ⌘Z annule, ⌘⇧Z rétablit. Tout est gardé dans ce navigateur. */
  const borne = (v, a, b) => Math.min(b, Math.max(a, v));
  const CLE_PL = 'equamoov-couv-deux-places';
  const lirePL = () => { try { return JSON.parse(localStorage.getItem(CLE_PL)) || {}; } catch { return {}; } };
  const ecrirePL = p => localStorage.setItem(CLE_PL, JSON.stringify(p));
  let sel = null, pan = null, selBox = null, FS = [];
  let rq = 0;
  const refaire = () => { if (!rq) rq = requestAnimationFrame(() => { rq = 0; couverture.detruire(); couverture = creerCouverture(OUV); if (REGLAGE) { majSel(); majPanneau(); } }); };
  // l'historique : un instantané avant chaque changement
  const hist = [], futur = [];
  const instantane = () => JSON.stringify({ rg: RGv, pl: lirePL() });
  let avant = null;
  const ouvrir = () => { if (avant == null) avant = instantane(); };
  const fermer = () => { if (avant != null && avant !== instantane()) { hist.push(avant); if (hist.length > 200) hist.shift(); futur.length = 0; } avant = null; garderRG(); };
  const restaurer = j => { const o = JSON.parse(j); Object.keys(RGv).forEach(k => delete RGv[k]); Object.assign(RGv, o.rg); ecrirePL(o.pl); garderRG(); refaire(); };
  const annuler = () => { if (!hist.length) return; futur.push(instantane()); restaurer(hist.pop()); };
  const retablir = () => { if (!futur.length) return; hist.push(instantane()); restaurer(futur.pop()); };
  const colX = (k, px) => borne(px / couverture.S, (k ? RGv.xs[k - 1] : 0) + 24, (k < RGv.xs.length - 1 ? RGv.xs[k + 1] : 1200) - 24);
  const rangY = (k, px) => borne(px / couverture.SY, (k ? RGv.ys[k - 1] : 0) + 24, (k < RGv.ys.length - 1 ? RGv.ys[k + 1] : 675) - 24);
  // changer le nombre de colonnes ou de rangées : les filets sont répartis à parts égales, à recaler ensuite à la main
  const grille = (axe, n) => {
    n = borne(Math.round(n), 1, 12);
    const L = axe === 'x' ? 1200 : 675, cle = axe === 'x' ? 'xs' : 'ys';
    if (RGv[cle].length === n - 1) return;
    RGv[cle] = Array.from({ length: n - 1 }, (_, i) => Math.round(L * (i + 1) / n));
    const nc = RGv.xs.length + 1, nr = RGv.ys.length + 1;
    RGv.noires = RGv.noires.filter(k => { const [c, r] = k.split(',').map(Number); return c < nc && r < nr; });
  };
  const texteEl = n => couverture.d.querySelector('.t.' + n);
  // le style propre d'un texte (l'ancien agrandissement au pincement y est replié en taille réelle)
  function styleDe(n) {
    const s = RGv.styles[n] || (RGv.styles[n] = {}), k = RGv.tailles[n];
    if (k && k !== 1) { const cs = getComputedStyle(texteEl(n)); s.fs = parseFloat(cs.fontSize) * k; if (cs.lineHeight !== 'normal') s.lh = parseFloat(cs.lineHeight) * k; }
    delete RGv.tailles[n]; return s;
  }
  const basculerCoupe = k => { const s = new Set(RGv.coupes || [...couverture.COUPES]); s.has(k) ? s.delete(k) : s.add(k); RGv.coupes = [...s]; };
  const basculerPoint = (c, r) => { const L = (RGv.points || couverture.POINTS).map(p => [...p]), i = L.findIndex(p => p[0] === c && p[1] === r); i < 0 ? L.push([c, r]) : L.splice(i, 1); RGv.points = L; };
  const basculerNoire = (c, r) => { const k = c + ',' + r, i = RGv.noires.indexOf(k); i < 0 ? RGv.noires.push(k) : RGv.noires.splice(i, 1); };
  // ce qu'il y a sous le pointeur
  function sousPointeur(e) {
    const C = couverture, x = e.clientX, y = e.clientY;
    const t = C.texteSous(e); if (t) return { type: 'texte', n: C.nom(t) };
    if (Math.abs(x - C.IW) < 6) return { type: 'partage' };
    if (x < C.IW) {
      const dans = (T, v) => T.findIndex((a, k) => k < T.length - 1 && v >= a && v < T[k + 1]);
      const c = C.XS.findIndex((v, k) => k > 0 && k < C.XS.length - 1 && Math.abs(v - x) < 6), r = C.YS.findIndex((v, k) => k > 0 && k < C.YS.length - 1 && Math.abs(v - y) < 6);
      if (c > 0 && r > 0) return { type: 'point', c, r };
      if (c > 0) return { type: 'filet', o: 'v', i: c, r: dans(C.YS, y) };
      if (r > 0) return { type: 'filet', o: 'h', i: r, c: dans(C.XS, x) };
      return { type: 'case', c: dans(C.XS, x), r: dans(C.YS, y) };
    }
    return { type: 'mur' };
  }
  function curseurRG(e) { const z = sousPointeur(e); return z.type === 'filet' ? (z.o === 'v' ? 'col-resize' : 'row-resize') : { texte: 'move', partage: 'ew-resize', point: 'move', case: 'grab', mur: 'grab' }[z.type]; }
  function editer(e) {
    if (pan && pan.contains(document.activeElement)) document.activeElement.blur();
    const z = sousPointeur(e); choisirSel(z);
    const x0 = e.clientX, y0 = e.clientY, R0 = JSON.parse(JSON.stringify(RGv)), W = innerWidth, H = innerHeight;
    const t = z.type === 'texte' ? texteEl(z.n) : null, t0 = t && [t.offsetLeft, t.offsetTop];
    const q = v => Math.round(v / 4) * 4;
    let bouge = false;
    ouvrir();
    const suit = m => {
      const dx = m.clientX - x0, dy = m.clientY - y0;
      if (!bouge && Math.abs(dx) + Math.abs(dy) < 4) return;
      bouge = true;
      const C = couverture;
      if (z.type === 'texte') { const p = lirePL(); p[z.n] = [q(t0[0] + dx) / C.IW, q(t0[1] + dy) / H]; ecrirePL(p); C.appliquer(); majSel(); majPanneau(); }
      else if (z.type === 'partage') { RGv.part = borne(q(m.clientX) / W, .25, .8); refaire(); }
      else if (z.type === 'filet' || z.type === 'point') {
        if (z.type === 'point' || z.o === 'v') { const k = (z.type === 'point' ? z.c : z.i) - 1; RGv.xs[k] = colX(k, q(m.clientX)); }
        if (z.type === 'point' || z.o === 'h') { const k = (z.type === 'point' ? z.r : z.i) - 1; RGv.ys[k] = rangY(k, q(m.clientY)); }
        refaire();
      }
      else if (z.type === 'case') { RGv.photo.dx = R0.photo.dx + dx / C.IW; RGv.photo.dy = R0.photo.dy + dy / H; refaire(); }
      else if (z.type === 'mur') { RGv.mur.dx = R0.mur.dx + dx / W; RGv.mur.dy = R0.mur.dy + dy / H; C.vueAngle(); majSel(); majPanneau(); }
    };
    const lache = () => { removeEventListener('pointermove', suit); removeEventListener('pointerup', lache); fermer(); };
    addEventListener('pointermove', suit); addEventListener('pointerup', lache);
  }
  function decaler(dx, dy) {
    const C = couverture, s = sel, H = innerHeight;
    if (s.type === 'texte') { const t = texteEl(s.n), p = lirePL(); p[s.n] = [(t.offsetLeft + dx) / C.IW, (t.offsetTop + dy) / H]; ecrirePL(p); }
    else if (s.type === 'filet') { if (s.o === 'v') RGv.xs[s.i - 1] = colX(s.i - 1, C.XS[s.i] + dx); else RGv.ys[s.i - 1] = rangY(s.i - 1, C.YS[s.i] + dy); }
    else if (s.type === 'point') { if (dx) RGv.xs[s.c - 1] = colX(s.c - 1, C.XS[s.c] + dx); if (dy) RGv.ys[s.r - 1] = rangY(s.r - 1, C.YS[s.r] + dy); }
    else if (s.type === 'case') { RGv.photo.dx += dx / C.IW; RGv.photo.dy += dy / H; }
    else if (s.type === 'mur') { RGv.mur.dx += dx / innerWidth; RGv.mur.dy += dy / H; }
    else if (s.type === 'partage') RGv.part = borne(RGv.part + dx / innerWidth, .25, .8);
  }
  function supprimer() {
    const s = sel, C = couverture;
    if (s.type === 'texte') { styleDe(s.n).cache = true; choisirSel(null); }
    else if (s.type === 'filet') { const k = s.o === 'v' ? `v${s.i},${s.r}` : `h${s.i},${s.c}`; if (!C.COUPES.has(k)) basculerCoupe(k); }
    else if (s.type === 'point') { if (C.POINTS.some(p => p[0] === s.c && p[1] === s.r)) basculerPoint(s.c, s.r); }
  }
  function choisirSel(s) { sel = s; majSel(); majPanneau(); }
  function rectSel() {
    const C = couverture, s = sel; if (!s || !C) return null;
    if (s.type === 'texte') { const t = texteEl(s.n); if (!t || t.style.display === 'none') return null; const r = t.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }
    if (s.type === 'partage') return [C.IW - 1, 0, 2, innerHeight];
    if (s.type === 'point') return [C.XS[s.c] - 8, C.YS[s.r] - 8, 16, 16];
    if (s.type === 'filet') return s.o === 'v' ? [C.XS[s.i] - 2, C.YS[s.r], 4, C.YS[s.r + 1] - C.YS[s.r]] : [C.XS[s.c], C.YS[s.i] - 2, C.XS[s.c + 1] - C.XS[s.c], 4];
    if (s.type === 'case') return [C.XS[s.c], C.YS[s.r], C.XS[s.c + 1] - C.XS[s.c], C.YS[s.r + 1] - C.YS[s.r]];
    if (s.type === 'mur') { const b = boite([]), v = M.vue, ax = RGv.mur.ax || 1, ay = RGv.mur.ay || 1; return [v.x + b.x * v.z * ax, v.y + b.y * v.z * ay, b.w * v.z * ax, b.h * v.z * ay]; }
  }
  function majSel() {
    if (!selBox) return;
    const r = rectSel(); if (!r) { selBox.style.display = 'none'; return; }
    Object.assign(selBox.style, { display: 'block', left: r[0] + 'px', top: r[1] + 'px', width: r[2] + 'px', height: r[3] + 'px' });
    selBox.className = sel.type;
  }
  /* le panneau de droite : les propriétés de ce qui est sélectionné (rien : celles de toute la couverture) */
  const r1 = v => Math.round(v * 10) / 10;
  const hex = c => { const m = String(c).match(/\d+(\.\d+)?/g); return m ? '#' + m.slice(0, 3).map(v => Math.round(+v).toString(16).padStart(2, '0')).join('') : '#ffffff'; };
  const echap = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const POLICES = { 'Montserrat': '', 'Inter Tight': '"Inter Tight", "Helvetica Neue", sans-serif' };
  const GRAISSES = [['200', 'Extra-light'], ['300', 'Light'], ['400', 'Regular'], ['500', 'Medium'], ['600', 'Semi-bold'], ['700', 'Bold']];
  const NOMS_T = { titre: 'Titre', marque: 'Marque', haut: 'Liste', par: 'Signature', date: 'Date' };
  const nomSel = s => !s ? 'Couverture' : s.type === 'texte' ? NOMS_T[s.n] || s.n : s.type === 'filet' ? (s.o === 'v' ? 'Filet vertical ' : 'Filet horizontal ') + s.i
    : s.type === 'point' ? 'Croisement ' + s.c + ' · ' + s.r : s.type === 'case' ? 'Case ' + (s.c + 1) + ' · ' + (s.r + 1) : s.type === 'mur' ? 'Mur' : 'Séparation';
  const num = (l, v, set, o = {}) => ({ k: 'num', l, v: r1(v), set, ...o });
  function champs() {
    const C = couverture, H = innerHeight, g = [];
    const filets = () => [num('Épaisseur des filets', RGv.filet.ep, v => RGv.filet.ep = borne(Math.round(v), 1, 12), { u: 'px' }),
      num('Opacité des filets', RGv.filet.op * 100, v => RGv.filet.op = borne(v, 0, 100) / 100, { u: '%' }),
      { k: 'col', l: 'Couleur des filets', v: RGv.filet.col, set: v => RGv.filet.col = v }];
    const points = () => [num('Taille des points', RGv.point.d, v => RGv.point.d = borne(v, 2, 40), { u: 'px' }), { k: 'col', l: 'Couleur des points', v: RGv.point.col, set: v => RGv.point.col = v }];
    const photo = () => [num('Zoom de la photo', RGv.photo.z * 100, v => RGv.photo.z = borne(v, 100, 800) / 100, { u: '%' }),
      num('Photo, X', RGv.photo.dx * C.IW, v => RGv.photo.dx = v / couverture.IW, { u: 'px' }), num('Photo, Y', RGv.photo.dy * H, v => RGv.photo.dy = v / innerHeight, { u: 'px' })];
    const noir = () => [{ k: 'col', l: 'Couleur du noir', v: RGv.noir, set: v => RGv.noir = v }];
    if (!sel) {
      const caches = Object.keys(RGv.styles).filter(n => RGv.styles[n].cache);
      g.push([num('Partage', RGv.part * 100, v => RGv.part = borne(v, 25, 80) / 100, { u: '%' }),
          num('Colonnes', RGv.xs.length + 1, v => grille('x', v)), num('Rangées', RGv.ys.length + 1, v => grille('y', v))], filets(), points(), noir(), photo(),
        [...(caches.length ? [{ k: 'btn', l: 'Afficher les textes masqués', act: () => caches.forEach(n => delete RGv.styles[n].cache) }] : []),
          { k: 'btn', l: 'Copier les réglages', act: copier }, { k: 'btn', l: 'Tout remettre', act: toutRemettre }]);
      return g;
    }
    if (sel.type === 'texte') {
      const n = sel.n, t = texteEl(n); if (!t) return g;
      const cs = getComputedStyle(t), k = RGv.tailles[n] || 1, own = RGv.styles[n] || {}, fs = parseFloat(cs.fontSize) * k;
      const txt = own.txt != null ? own.txt : t.innerHTML.replace(/<br[^>]*>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
      const lh = cs.lineHeight === 'normal' ? fs * 1.2 : parseFloat(cs.lineHeight) * k;
      const ls = cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing) / parseFloat(cs.fontSize) * 100;
      const place = (x, y) => { const p = lirePL(); p[n] = [x / couverture.IW, y / innerHeight]; ecrirePL(p); };
      const police = Object.keys(POLICES).find(p => POLICES[p] && own.ff === POLICES[p]) || 'Montserrat';
      g.push([{ k: 'area', l: 'Texte', v: txt, set: v => styleDe(n).txt = v }],
        [num('X', t.offsetLeft, v => place(v, texteEl(n).offsetTop), { u: 'px' }), num('Y', t.offsetTop, v => place(texteEl(n).offsetLeft, v), { u: 'px' })],
        [{ k: 'sel', l: 'Police', v: police, o: Object.keys(POLICES), set: v => styleDe(n).ff = POLICES[v] },
          num('Taille', fs, v => styleDe(n).fs = borne(v, 4, 400), { u: 'px', pas: .5 }),
          { k: 'sel', l: 'Graisse', v: String(cs.fontWeight), o: GRAISSES, set: v => styleDe(n).fw = v },
          { k: 'sel', l: 'Style', v: cs.fontStyle === 'italic' ? 'Italique' : 'Normal', o: ['Normal', 'Italique'], set: v => styleDe(n).it = v === 'Italique' },
          num('Interlettrage', ls, v => styleDe(n).ls = v / 100, { u: '%', pas: .5 }),
          num('Interligne', lh, v => styleDe(n).lh = borne(v, 4, 600), { u: 'px' })],
        [{ k: 'col', l: 'Couleur', v: hex(cs.color), set: v => styleDe(n).col = v }, num('Opacité', (own.op != null ? own.op : 1) * 100, v => styleDe(n).op = borne(v, 0, 100) / 100, { u: '%' })],
        [{ k: 'btn', l: 'Masquer', act: () => { styleDe(n).cache = true; sel = null; } },
          { k: 'btn', l: 'Remettre ce texte', act: () => { delete RGv.styles[n]; delete RGv.tailles[n]; const p = lirePL(); delete p[n]; ecrirePL(p); } }]);
      return g;
    }
    if (sel.type === 'filet') {
      const v = sel.o === 'v', i = sel.i, cle = v ? `v${i},${sel.r}` : `h${i},${sel.c}`, coupe = C.COUPES.has(cle);
      g.push([num(v ? 'X' : 'Y', v ? C.XS[i] : C.YS[i], p => v ? RGv.xs[i - 1] = colX(i - 1, p) : RGv.ys[i - 1] = rangY(i - 1, p), { u: 'px' })],
        [{ k: 'btn', l: coupe ? 'Afficher ce segment' : 'Masquer ce segment', act: () => basculerCoupe(cle) }],
        filets(), [{ k: 'btn', l: 'Segments d\'origine', act: () => RGv.coupes = null }]);
      return g;
    }
    if (sel.type === 'point') {
      const c = sel.c, r = sel.r, a = C.POINTS.some(p => p[0] === c && p[1] === r);
      g.push([num('X', C.XS[c], p => RGv.xs[c - 1] = colX(c - 1, p), { u: 'px' }), num('Y', C.YS[r], p => RGv.ys[r - 1] = rangY(r - 1, p), { u: 'px' })],
        [{ k: 'btn', l: a ? 'Retirer le point' : 'Mettre un point', act: () => basculerPoint(c, r) }],
        points(), [{ k: 'btn', l: 'Points d\'origine', act: () => RGv.points = null }]);
      return g;
    }
    if (sel.type === 'case') {
      const k = sel.c + ',' + sel.r, noire = RGv.noires.includes(k);
      g.push([{ k: 'sel', l: 'Remplissage', v: noire ? 'Noir' : 'Photo', o: ['Photo', 'Noir'], set: v => { if ((v === 'Noir') !== RGv.noires.includes(k)) basculerNoire(sel.c, sel.r); } }], noir(), photo());
      return g;
    }
    if (sel.type === 'mur') {
      g.push([num('Zoom', RGv.mur.k * 100, v => RGv.mur.k = borne(v, 15, 2000) / 100, { u: '%' }), num('X', RGv.mur.dx * innerWidth, v => RGv.mur.dx = v / innerWidth, { u: 'px' }), num('Y', RGv.mur.dy * H, v => RGv.mur.dy = v / innerHeight, { u: 'px' })],
        [num('Largeur', (RGv.mur.ax || 1) * 100, v => RGv.mur.ax = borne(v, 10, 2000) / 100, { u: '%' }), num('Hauteur', (RGv.mur.ay || 1) * 100, v => RGv.mur.ay = borne(v, 10, 2000) / 100, { u: '%' })],
        [{ k: 'btn', l: 'Sans déformation', act: () => { RGv.mur.ax = RGv.mur.ay = 1; } }, { k: 'btn', l: 'Recentrer', act: () => RGv.mur = { k: 1, dx: 0, dy: 0, ax: 1, ay: 1 } }]);
      return g;
    }
    g.push([num('Couverture', RGv.part * 100, v => RGv.part = borne(v, 25, 80) / 100, { u: '%' })]);
    return g;
  }
  function copier() {
    navigator.clipboard.writeText(JSON.stringify({ reglages: RGv, textes: lirePL() }));
  }
  function toutRemettre() { Object.keys(RGv).forEach(k => delete RGv[k]); Object.assign(RGv, JSON.parse(JSON.stringify(REG0))); localStorage.removeItem(CLE_PL); sel = null; }
  const ligne = (x, i) => {
    if (x.k === 'btn') return `<button data-i="${i}">${x.l}</button>`;
    if (x.k === 'area') return `<label class="area"><span>${x.l}</span><textarea data-i="${i}" rows="3" spellcheck="false">${echap(x.v)}</textarea></label>`;
    const champ = x.k === 'sel' ? `<select data-i="${i}">${x.o.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${v}"${v == x.v ? ' selected' : ''}>${l}</option>`; }).join('')}</select>`
      : x.k === 'col' ? `<input type="color" data-i="${i}" value="${x.v}">`
      : `<input data-i="${i}" value="${x.v}" inputmode="decimal" spellcheck="false"><em>${x.u || ''}</em>`;
    return `<label><span${x.k === 'num' ? ' class="tire"' : ''}>${x.l}</span>${champ}</label>`;
  };
  function majPanneau(force) {
    if (!pan || !couverture) return;
    const f = champs(), sig = nomSel(sel) + '|' + f.flat().map(x => x.k + x.l).join('|');
    FS = f.flat();
    if (force || sig !== pan.dataset.sig) {
      pan.dataset.sig = sig; let i = 0;
      pan.innerHTML = `<div class="nom">${nomSel(sel)}</div>` + f.map(gr => `<div class="g">${gr.map(x => ligne(x, i++)).join('')}</div>`).join('')
        + `<p class="aide">Clic : sélectionner. Glisser : déplacer. Flèches : 1 px, Maj : 10 px. Suppr : masquer. Double-clic : écrire, noircir une case ou poser un point. Bords et coins du mur : le déformer, Maj : garder ses proportions. Glisser un libellé : régler la valeur. ⌘Z : annuler. Échap : masquer le panneau.</p>`;
      return;
    }
    pan.querySelectorAll('[data-i]').forEach(e => { if (e === document.activeElement || e.tagName === 'BUTTON') return; const x = FS[+e.dataset.i]; if (x) e.value = x.v; });
  }
  if (N_PART) {
    const sp = document.createElement('style');
    sp.textContent = `#p-partage { position: fixed; top: 24px; left: 50%; transform: translateX(-50%); z-index: 96; display: flex; align-items: center; gap: 4px; padding: 4px; background: #fff; color: #1D1D1F; font: 400 12px/16px "Inter Tight", "Helvetica Neue", sans-serif; white-space: nowrap; }
      #p-partage a, #p-partage button { font: inherit; color: inherit; text-decoration: none; background: none; border: 0; padding: 8px 12px; cursor: pointer; }
      #p-partage span { padding: 0 8px; font-variant-numeric: tabular-nums; }
      #p-partage em { font-style: normal; color: #6E6E73; margin-left: 8px; }
      body.sans-partage #p-partage, body:not(.couv) #p-partage { display: none; }`;
    document.head.appendChild(sp);
    const lien = n => { const q = new URLSearchParams(location.search); q.set('partage', n); return '?' + q.toString().replace(/=(&|$)/g, '$1'); };
    const av = (N_PART + PARTAGES.length - 2) % PARTAGES.length + 1, ap = N_PART % PARTAGES.length + 1;
    const g = Math.round(partage() * 100);
    const bp = document.createElement('div'); bp.id = 'p-partage';
    bp.innerHTML = `<a href="${lien(av)}" aria-label="Partage précédent">‹</a><span>${String(N_PART).padStart(2, '0')} · ${PARTAGES[N_PART - 1].nom}<em>${g} / ${100 - g}</em></span><a href="${lien(ap)}" aria-label="Partage suivant">›</a><button aria-label="Masquer (Échap)">×</button>`;
    bp.querySelector('button').onclick = () => document.body.classList.add('sans-partage');
    document.body.appendChild(bp);
  }
  if (REGLAGE) {
    if (!document.getElementById('p-inter-edition')) {
      const f = document.createElement('link'); f.rel = 'stylesheet'; f.id = 'p-inter-edition';
      f.href = 'polices-locales/polices.css';
      document.head.appendChild(f);
    }
    let tw = 0;
    voile.addEventListener('wheel', e => {
      if (!(couverture && couverture.ouverte)) return;
      e.stopImmediatePropagation();
      const C = couverture, f = Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .003)), t = C.texteSous(e);
      ouvrir();
      if (t && e.ctrlKey) { const n = C.nom(t), s = styleDe(n); s.fs = borne(Math.round((s.fs || parseFloat(getComputedStyle(t).fontSize)) * f * 2) / 2, 4, 400); refaire(); }
      else if (e.clientX < C.IW) {
        if (e.ctrlKey) RGv.photo.z = borne(RGv.photo.z * f, 1, 8);
        else { RGv.photo.dx -= e.deltaX / C.IW; RGv.photo.dy -= e.deltaY / innerHeight; }
        refaire();
      } else {
        if (e.ctrlKey) RGv.mur.k = borne(RGv.mur.k * f, .15, 20);
        else { RGv.mur.dx -= e.deltaX / innerWidth; RGv.mur.dy -= e.deltaY / innerHeight; }
        C.vueAngle(); majSel(); majPanneau();
      }
      clearTimeout(tw); tw = setTimeout(fermer, 300);
    }, { passive: false });
    const sb = document.createElement('style');
    sb.textContent = `#p-sel { position: fixed; z-index: 95; display: none; box-sizing: border-box; border: 1px solid #0A84FF; pointer-events: none; }
      #p-sel i { display: none; position: absolute; width: 8px; height: 8px; box-sizing: border-box; background: #fff; border: 1px solid #0A84FF; pointer-events: auto; }
      #p-sel i[data-h=se] { right: -5px; bottom: -5px; cursor: nwse-resize; } #p-sel i[data-h=nw] { left: -5px; top: -5px; cursor: nwse-resize; }
      #p-sel i[data-h=ne] { right: -5px; top: -5px; cursor: nesw-resize; } #p-sel i[data-h=sw] { left: -5px; bottom: -5px; cursor: nesw-resize; }
      #p-sel i[data-h=n] { left: calc(50% - 4px); top: -5px; cursor: ns-resize; } #p-sel i[data-h=s] { left: calc(50% - 4px); bottom: -5px; cursor: ns-resize; }
      #p-sel i[data-h=e] { top: calc(50% - 4px); right: -5px; cursor: ew-resize; } #p-sel i[data-h=w] { top: calc(50% - 4px); left: -5px; cursor: ew-resize; }
      #p-sel b { display: none; position: absolute; pointer-events: auto; }
      #p-sel b[data-h=n], #p-sel b[data-h=s] { left: 0; right: 0; height: 10px; cursor: ns-resize; } #p-sel b[data-h=n] { top: -5px; } #p-sel b[data-h=s] { bottom: -5px; }
      #p-sel b[data-h=e], #p-sel b[data-h=w] { top: 0; bottom: 0; width: 10px; cursor: ew-resize; } #p-sel b[data-h=e] { right: -5px; } #p-sel b[data-h=w] { left: -5px; }
      #p-sel.texte i[data-h=se], #p-sel.mur i, #p-sel.mur b { display: block; }
      #p-insp { position: fixed; top: 24px; right: 24px; z-index: 96; width: 272px; max-height: calc(100vh - 48px); overflow: auto; box-sizing: border-box; padding: 16px; background: #fff; color: #1D1D1F; font: 400 12px/16px "Inter Tight", "Helvetica Neue", sans-serif; -webkit-font-smoothing: antialiased; }
      #p-insp .nom { font-weight: 600; }
      #p-insp .g { display: grid; gap: 8px; margin-top: 20px; }
      #p-insp label { position: relative; display: grid; grid-template-columns: 1fr 100px; align-items: center; gap: 8px; }
      #p-insp label.area { grid-template-columns: 1fr; }
      #p-insp span { color: #6E6E73; }
      #p-insp span.tire { cursor: ew-resize; user-select: none; -webkit-user-select: none; }
      #p-insp input, #p-insp select, #p-insp textarea { width: 100%; box-sizing: border-box; margin: 0; padding: 6px 8px; font: inherit; color: inherit; background: #F2F2F4; border: 0; border-radius: 0; outline: none; }
      #p-insp input:focus, #p-insp select:focus, #p-insp textarea:focus { box-shadow: inset 0 0 0 1px #0A84FF; }
      #p-insp input[inputmode] { padding-right: 28px; font-variant-numeric: tabular-nums; }
      #p-insp input[type=color] { height: 28px; padding: 2px; }
      #p-insp textarea { min-height: 64px; resize: vertical; }
      #p-insp em { position: absolute; right: 8px; font-style: normal; color: #A1A1A6; pointer-events: none; }
      #p-insp button { padding: 8px 12px; font: inherit; color: #1D1D1F; text-align: left; background: #F2F2F4; border: 0; cursor: pointer; }
      #p-insp .aide { margin: 20px 0 0; color: #A1A1A6; }
      body.sans-reglage #p-insp, body.sans-reglage #p-sel, body:not(.couv) #p-insp, body:not(.couv) #p-sel { display: none !important; }`;
    document.head.appendChild(sb);
    selBox = document.createElement('div'); selBox.id = 'p-sel'; selBox.innerHTML = '<b data-h="n"></b><b data-h="s"></b><b data-h="e"></b><b data-h="w"></b><i data-h="n"></i><i data-h="s"></i><i data-h="e"></i><i data-h="w"></i><i data-h="nw"></i><i data-h="ne"></i><i data-h="sw"></i><i data-h="se"></i>';
    document.body.appendChild(selBox);
    // les poignées : un texte s'agrandit par son coin ; le mur se déforme par ses bords et ses coins (le côté opposé reste en place ; Maj : proportions gardées)
    selBox.addEventListener('pointerdown', e => {
      const h = e.target.dataset && e.target.dataset.h; if (!h || !sel) return;
      e.preventDefault(); e.stopPropagation();
      ouvrir();
      let suit;
      if (sel.type === 'texte') {
        const n = sel.n, w0 = texteEl(n).getBoundingClientRect().width, x0 = e.clientX;
        const s = styleDe(n), fs0 = s.fs || parseFloat(getComputedStyle(texteEl(n)).fontSize);
        suit = m => { s.fs = borne(Math.round(fs0 * (w0 + m.clientX - x0) / w0 * 2) / 2, 4, 400); refaire(); };
      } else if (sel.type === 'mur') {
        const [x, y, w, hh] = rectSel(), k0 = RGv.mur.k, ax0 = RGv.mur.ax || 1, ay0 = RGv.mur.ay || 1;
        const sx = h.includes('e') ? 1 : h.includes('w') ? -1 : 0, sy = h.includes('s') ? 1 : h.includes('n') ? -1 : 0;
        const c0 = [x + w / 2, y + hh / 2], A = [sx > 0 ? x : sx < 0 ? x + w : c0[0], sy > 0 ? y : sy < 0 ? y + hh : c0[1]];
        suit = m => {
          let fx = sx ? Math.max(.02, sx * (m.clientX - A[0]) / w) : 1, fy = sy ? Math.max(.02, sy * (m.clientY - A[1]) / hh) : 1;
          if (m.shiftKey) { // Maj : proportions gardées
            const f = sx && sy ? (fx + fy) / 2 : sx ? fx : fy;
            RGv.mur.k = borne(k0 * f, .15, 20); fx = fy = RGv.mur.k / k0; RGv.mur.ax = ax0; RGv.mur.ay = ay0;
          } else { RGv.mur.k = k0; RGv.mur.ax = borne(ax0 * fx, .1, 20); RGv.mur.ay = borne(ay0 * fy, .1, 20); fx = RGv.mur.ax / ax0; fy = RGv.mur.ay / ay0; }
          const C = couverture, L = innerWidth - C.IW;
          RGv.mur.dx = (A[0] + (c0[0] - A[0]) * fx - C.IW - L / 2) / innerWidth;
          RGv.mur.dy = (A[1] + (c0[1] - A[1]) * fy - innerHeight / 2) / innerHeight;
          C.vueAngle(); majSel(); majPanneau();
        };
      } else return;
      const lache = () => { removeEventListener('pointermove', suit); removeEventListener('pointerup', lache); fermer(); };
      addEventListener('pointermove', suit); addEventListener('pointerup', lache);
    });
    pan = document.createElement('div'); pan.id = 'p-insp';
    document.body.appendChild(pan);
    pan.addEventListener('focusin', ouvrir);
    pan.addEventListener('focusout', fermer);
    pan.addEventListener('input', e => {
      const x = FS[+e.target.dataset.i]; if (!x || !x.set) return;
      let v = e.target.value;
      if (x.k === 'num') { v = parseFloat(String(v).replace(',', '.')); if (isNaN(v)) return; }
      ouvrir(); x.set(v); refaire();
    });
    pan.addEventListener('click', e => {
      const b = e.target.closest('button[data-i]'); if (!b) return;
      const x = FS[+b.dataset.i]; ouvrir(); x.act(); fermer();
      if (x.act === copier) { b.textContent = 'Copié'; setTimeout(() => majPanneau(true), 1600); return; }
      refaire(); requestAnimationFrame(() => requestAnimationFrame(() => majPanneau(true)));
    });
    // glisser un libellé règle sa valeur, comme dans un logiciel
    pan.addEventListener('pointerdown', e => {
      const sp = e.target.closest('span.tire'); if (!sp) return;
      e.preventDefault();
      const inp = sp.parentNode.querySelector('input'), i = +inp.dataset.i, v0 = FS[i].v, x0 = e.clientX;
      ouvrir();
      const suit = m => { const x = FS[i], v = r1(v0 + Math.round((m.clientX - x0) / 2) * (x.pas || 1) * (m.shiftKey ? 10 : 1)); x.set(v); inp.value = v; refaire(); };
      const lache = () => { removeEventListener('pointermove', suit); removeEventListener('pointerup', lache); fermer(); };
      addEventListener('pointermove', suit); addEventListener('pointerup', lache);
    });
    if (document.fonts) document.fonts.addEventListener('loadingdone', () => requestAnimationFrame(() => { majSel(); majPanneau(); }));
  }
  // le clavier du mode édition ; vrai si la touche est prise
  function toucheEdition(e) {
    const k = e.key, cmd = e.metaKey || e.ctrlKey;
    if (cmd && k.toLowerCase() === 'z') { e.shiftKey ? retablir() : annuler(); return true; }
    if (cmd && k.toLowerCase() === 'y') { retablir(); return true; }
    if (k === 'Escape') { if (sel && !document.body.classList.contains('sans-reglage')) { choisirSel(null); return true; } return false; }
    if (!sel) return false;
    if (k.startsWith('Arrow')) {
      const d = e.shiftKey ? 10 : 1;
      ouvrir(); decaler(k === 'ArrowLeft' ? -d : k === 'ArrowRight' ? d : 0, k === 'ArrowUp' ? -d : k === 'ArrowDown' ? d : 0); fermer(); refaire(); return true;
    }
    if (k === 'Backspace' || k === 'Delete') { ouvrir(); supprimer(); fermer(); refaire(); return true; }
    if (k === 'Enter' && sel.type === 'texte') { const a = pan.querySelector('textarea'); if (a) { a.focus(); a.select(); } return true; }
    return true;
  }
  function toucheChamp(e) {
    const x = FS[+e.target.dataset.i];
    if (e.key === 'Escape' || (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA')) { e.preventDefault(); e.target.blur(); }
    else if (x && x.k === 'num' && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault(); ouvrir();
      const v = r1((parseFloat(String(e.target.value).replace(',', '.')) || 0) + (e.key === 'ArrowUp' ? 1 : -1) * (x.pas || 1) * (e.shiftKey ? 10 : 1));
      e.target.value = v; x.set(v); refaire();
    }
  }
  window.addEventListener('keydown', e => {
    if (TABLE) { if (e.target.isContentEditable) return; if (table) table.touche(e); else if (couverture && couverture.ouverte && ['ArrowRight', 'ArrowDown', ' ', 'Enter', 'PageDown'].includes(e.key)) { e.preventDefault(); couverture.jouer(); } return; }
    if (e.target.isContentEditable) return e.stopImmediatePropagation(); // on écrit (plan du site, textes du nom) : le mur ne doit pas prendre l'espace pour sa main
    if (e.target.closest && e.target.closest('#p-curseurs') && e.key.startsWith('Arrow')) return; // les curseurs se règlent aussi au clavier
    if (e.target.closest && e.target.closest('#p-insp')) { e.stopImmediatePropagation(); return toucheChamp(e); } // on écrit dans le panneau d'édition
    e.stopImmediatePropagation(); e.preventDefault();
    if (couverture && couverture.ouverte) {
      if (REGLAGE && toucheEdition(e)) return;
      if (['ArrowRight', 'ArrowDown', ' ', 'Enter', 'PageDown'].includes(e.key)) couverture.jouer();
      else if (e.key === 'Escape') { document.body.classList.toggle(REGLAGE ? 'sans-reglage' : 'sans-pastille'); if (N_PART) document.body.classList.toggle('sans-partage'); }
      else if (e.key.toLowerCase() === 'h') document.body.classList.toggle('sans-compteur');
      return;
    }
    const AV = ['ArrowRight', 'ArrowDown', ' ', 'Enter', 'PageDown'].includes(e.key), AR = ['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key);
    if ((AV || AR) && pasNom(AV ? 1 : -1)) return;
    if (couverture && etape === 0 && ['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) return couverture.remettre();
    const s = etapes[etape];
    if (s.type === 'duel' && (e.key === '1' || e.key === '2')) return choisir(+e.key - 1);
    if (s.type === 'roulette' && roulette.touche(e.key)) return;
    if (['ArrowRight', 'ArrowDown', ' ', 'Enter', 'PageDown'].includes(e.key)) aller(etape + 1);
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) aller(etape - 1);
    else if (e.key === 'Home') aller(0);
    else if (e.key === 'End') aller(etapes.length - 1);
    else if (e.key.toLowerCase() === 'h') document.body.classList.toggle('sans-compteur');
    else if (e.key === 'Escape') { document.body.classList.toggle('sans-pastille'); aller(etape, true); }
  }, true);
  window.addEventListener('resize', () => { if (!TABLE) aller(etape, true); });
  if (cle === 'atelier') {
    // une seule règle : → (ou espace, ou la télécommande) avance, ← recule ; glisser à deux doigts vers la gauche fait pareil
    document.body.classList.add('atelier');
    const cs = document.createElement('style');
    cs.textContent = `body.atelier.atelier #p-compteur { opacity: 1; pointer-events: auto; display: flex; align-items: center; gap: 16px; transition: color .4s; }
      body.atelier.atelier.sans-compteur #p-compteur { display: none; }
      body.atelier.atelier.couv #p-compteur { opacity: 0; pointer-events: none; }
      body.atelier.roulette #p-compteur { color: rgba(255,255,255,.72); }
      #p-compteur button { all: unset; cursor: pointer; padding: 6px 4px; margin: -6px -4px; font-size: 14px; }
      #p-compteur button:hover { color: #1D1D1F; } body.atelier.roulette #p-compteur button:hover { color: #fff; }
      #p-compteur button[disabled] { opacity: .3; cursor: default; }`;
    document.head.appendChild(cs);
    compteur.addEventListener('click', e => { const b = e.target.closest('button'); if (b) aller(etape + (+b.dataset.d)); });
    let gx = 0, gt = 0, bloque = 0;
    window.addEventListener('wheel', e => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const t = performance.now();
      if (t < bloque) return;
      if (t - gt > 200) gx = 0;
      gt = t; gx += e.deltaX;
      if (Math.abs(gx) > 70) {
        const d = Math.sign(gx); gx = 0; bloque = t + 900;
        if (couverture && couverture.ouverte) { if (d > 0) couverture.jouer(); }
        else if (couverture && etape === 0 && d < 0) couverture.remettre();
        else aller(etape + d);
      }
    }, { passive: false, capture: true });
  }

  /* ---------- la pastille : d'une proposition à l'autre ---------- */
  if (!NU && !OUV) {
    const i = ORDRE.indexOf(cle), av = ORDRE[(i + ORDRE.length - 1) % ORDRE.length], ap = ORDRE[(i + 1) % ORDRE.length];
    const pa = add(`<a href="banc-presentation.html#${cle}">Le banc</a><a href="?parcours=${av}" aria-label="Proposition précédente">‹</a><span>${String(i).padStart(2, '0')} · ${PROP.nom}</span><a href="?parcours=${ap}" aria-label="Proposition suivante">›</a><a href="index.html">Le mur</a><button aria-label="Masquer la pastille (Échap)">×</button>`, 'p-pastille');
    pa.querySelector('button').onclick = () => { document.body.classList.add('sans-pastille'); aller(etape, true); };
  }
  if (!NU && OUV) {
    const i = OUVERTURES.indexOf(OUV), av = OUVERTURES[(i + OUVERTURES.length - 1) % OUVERTURES.length], ap = OUVERTURES[(i + 1) % OUVERTURES.length];
    const pa = add(`<a href="banc-ouverture.html#${OUV}">Le banc</a><a href="?parcours=${cle}&ouverture=${av}" aria-label="Ouverture précédente">‹</a><span>${String(i + 1).padStart(2, '0')} · ${NOMS_OUV[OUV]}</span><a href="?parcours=${cle}&ouverture=${ap}" aria-label="Ouverture suivante">›</a><a href="?parcours=${cle}&ouverture=${OUV}">Rejouer</a><button aria-label="Masquer la pastille (Échap)">×</button>`, 'p-pastille');
    pa.querySelector('button').onclick = () => document.body.classList.add('sans-pastille');
  }


  /* ---------- la table : tout le parcours sur une seule surface ----------
     Le nom (le mur), la concurrence, le positionnement et le logo, toutes les ambiances, la couleur, le plan du site et le calendrier,
     posés dans l'ordre du parcours. Glisser pour se déplacer (ou deux doigts), pincer ou ⌘ + molette pour zoomer, 0 pour tout revoir. */
  let table = null;
  function poserTable() {
    document.body.classList.add('table');
    const st = document.createElement('style');
    st.textContent = `#p-table { position: fixed; inset: 0; z-index: 95; background: #F4F4F4; overflow: hidden; cursor: grab; touch-action: none; }
      #p-table.tire { cursor: grabbing; }
      #p-table .tm { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
      #p-table .tm.glisse { transition: transform 1.2s cubic-bezier(.65,0,.35,1); }
      #p-table .tu { position: absolute; overflow: hidden; background: #fff; }
      #p-table .tu > .ecr, #p-table .tu > #p-plan { position: absolute !important; inset: 0 !important; opacity: 1 !important; pointer-events: auto !important; z-index: 1 !important; }
      #p-table .tu > .ecr > .planche, #p-table .tu > #p-plan > .planche { left: 0 !important; top: 0 !important; transform: none !important; }
      #p-table .tu iframe { display: block; width: 100%; height: 100%; border: 0; pointer-events: none; }
      #p-table .tu.amb { background: #F4F4F4; }
      #p-table .tnote { position: absolute; z-index: 50; min-width: 1em; width: max-content; max-width: 22em; padding: .2em .3em; background: transparent; color: #111; font-weight: 500; font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; line-height: 1.35; white-space: pre-wrap; cursor: grab; outline: none; -webkit-user-select: none; user-select: none; }
      #p-table .tnote[contenteditable="plaintext-only"] { cursor: text; -webkit-user-select: text; user-select: text; }
      #p-table .tu.pal { display: grid; grid-template-columns: 58fr 42fr; font: 400 11px/1.6 ui-monospace, "SF Mono", Menlo, monospace; letter-spacing: .08em; text-transform: uppercase; }
      #p-table .pal .ch { position: relative; overflow: hidden; } #p-table .pal .ch span { position: absolute; left: 40px; top: 36px; }
      #p-table .pal .ch i { position: absolute; inset: 0; -webkit-mask-image: linear-gradient(180deg, transparent 18%, #000 86%); mask-image: linear-gradient(180deg, transparent 18%, #000 86%); }
      #p-table .pal .te { display: flex; flex-direction: column; } #p-table .pal .te div { padding: 26px 32px; min-height: 0; overflow: hidden; }
      #p-table .tm { will-change: transform; } #p-table img { -webkit-user-drag: none; }
      #p-table .tu.nu, #p-table .tu.nu > .ecr { background: transparent !important; }   /* posée sur le fond de la table, sans son fond blanc */
      #p-table .tu.sym { background: #F4F4F4; overflow: visible; isolation: isolate; }
      #p-table .tu.typ { background: transparent; overflow: visible; }
      #p-table .tu.typ span { position: absolute; line-height: 1; white-space: nowrap; color: #1D1D1F; }
      #p-table .tu.typ .lb { position: absolute; left: 5%; top: 3%; font: 400 22px/1.5 ui-monospace, "SF Mono", Menlo, monospace; letter-spacing: .08em; text-transform: uppercase; color: #111; }
      #p-table .tu.fiche { background: transparent; overflow: visible; font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; color: #111; -webkit-font-smoothing: antialiased; }
      #p-table .fiche .lb { position: absolute; left: 72px; top: 28px; font: 400 22px/1.5 ui-monospace, "SF Mono", Menlo, monospace; letter-spacing: .08em; text-transform: uppercase; }
      #p-table .fiche p { margin: 0; }
      #p-table .fiche .chapo { position: absolute; left: 220px; top: 96px; width: 1000px; text-align: center; font-size: 30px; line-height: 1.4; font-weight: 300; letter-spacing: -.005em; }
      #p-table .fiche .grand { position: absolute; left: 0; right: 0; top: 252px; text-align: center; }
      #p-table .fiche .grand b { display: inline-block; font-weight: 400; font-size: 148px; line-height: 1; letter-spacing: .02em; padding: 32px 60px 28px; border: 6px solid #111; background: #fff; }
      #p-table .fiche .colg, #p-table .fiche .cold { position: absolute; top: 524px; width: 580px; }
      #p-table .fiche .colg { right: 760px; text-align: right; } #p-table .fiche .cold { left: 760px; text-align: left; }
      #p-table .fiche h3 { margin: 0 0 12px; font-size: 48px; line-height: 1.1; font-weight: 400; letter-spacing: -.01em; }
      #p-table .fiche .mots { font-size: 24px; line-height: 1.6; }
      #p-table .fiche .mots span { display: inline-block; margin: 0 10px; } #p-table .fiche .colg .mots span { margin: 0 0 0 20px; } #p-table .fiche .cold .mots span { margin: 0 20px 0 0; }
      #p-table .fiche .colg p, #p-table .fiche .cold p { margin-top: 16px; font-size: 19px; line-height: 1.45; color: #6E6E73; }
      #p-table .fiche .logos { position: absolute; left: 0; right: 0; top: 150px; height: 190px; display: flex; justify-content: center; gap: 14px; }
      #p-table .fiche .logos img { height: 100%; width: auto; display: block; }
      #p-table .fiche .sign { position: absolute; left: 0; right: 0; top: 392px; text-align: center; font-size: 44px; line-height: 1.2; font-weight: 300; letter-spacing: -.01em; }
      #p-table .fiche .mots.centre { position: absolute; left: 0; right: 0; top: 540px; text-align: center; } #p-table .fiche .mots.centre span { margin: 0 20px; }
      #p-table .fiche .trois { position: absolute; left: 120px; right: 120px; top: 640px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 56px; }
      #p-table .fiche .trois p { font-size: 21px; line-height: 1.45; }
      #p-table .nomg .f2 { position: absolute; left: 0; top: 0; width: 2200px; height: 1400px; transform-origin: 0 0; }
      #p-table .nomg .chapo { left: 400px; top: 40px; width: 1400px; font-size: 40px; }
      #p-table .nomg .axe { position: absolute; left: 1099px; top: 250px; width: 2px; height: 1130px; background: #111; }
      #p-table .nomg .moitie { position: absolute; top: 250px; width: 1000px; }
      #p-table .nomg .moitie.g { right: 1160px; text-align: right; } #p-table .nomg .moitie.d { left: 1160px; text-align: left; }
      #p-table .nomg .moitie b { display: block; font-weight: 400; font-size: 340px; line-height: 1; letter-spacing: .01em; }
      #p-table .nomg .moitie h3 { margin: 56px 0 20px; font-size: 76px; }
      #p-table .nomg ul { list-style: none; margin: 0; padding: 0; font-size: 40px; line-height: 1.5; font-weight: 300; }
      #p-table .nomg .moitie p { margin-top: 22px; font-size: 25px; line-height: 1.45; color: #6E6E73; max-width: 620px; } #p-table .nomg .moitie.g p { margin-left: auto; }
      #p-table .tu.sym img { position: absolute; display: block; aspect-ratio: 1; mix-blend-mode: multiply; -webkit-user-drag: none; user-select: none; }
      #p-table .tu.sym .lb { position: absolute; left: 5%; top: 3%; font: 400 22px/1.5 ui-monospace, "SF Mono", Menlo, monospace; letter-spacing: .08em; text-transform: uppercase; color: #111; }
      /* le tri : la première tuile ne garde que ce qui parle du nom, la seconde que ce qui parle du logo actuel */
      #p-table .vue-nom .rn-i:not(.rn-p), #p-table .vue-logo .rn-i.rn-p { visibility: hidden !important; }
      body.table #p-compteur, body.table #p-pastille, body.table #p-voile, body.table #p-consigne { display: none !important; }`;
    document.head.appendChild(st);
    const T = add('<div class="tm"></div>', 'p-table'), W = T.firstChild;
    const AWt = 1440, AHt = 900, G = 160;
    const tuile = (x, y, w, h, cls = '') => { const d = document.createElement('div'); d.className = 'tu ' + cls; Object.assign(d.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); W.appendChild(d); return d; };
    const poser = (el, d) => { if (!el) return; el.classList.add('vu'); d.appendChild(el); };
    const col = i => i * (AWt + G);
    // 1 · le nom, ses quatre temps côte à côte (l'arrivée, EQUA | MOOV, le « oo », le logo actuel) : des vues figées du mur
    let y = 0, tLogo = null, tNom = null;
    const SPIRALE = P.get('table') !== 'bandes';   // ?presentation&table=spirale : tout en une grande spirale qui part du nom
    try {
      aller(0, true); preparerNom();
      const b = cadreNom(boite(Z.logo)), k = Math.min(AWt / b.w, AHt / b.h) * .9;   // cadré sur le nom et ses textes seuls
      const N = nom.el ? nom.N : 0;
      // sur la table il n'y a plus de transition : une seule vue du nom avec tous ses textes au premier plan, puis le logo actuel
      const vues = N ? [0, N] : [0];
      vues.forEach((tps, col2) => {
        if (nom.el) { nom.el.classList.add('rn-fige'); tempsNom(tps); nom.el.querySelectorAll('*').forEach(e => e.getBoundingClientRect()); }
        const cl = M.monde.cloneNode(true); cl.removeAttribute('id');
        Object.assign(cl.style, { position: 'absolute', left: '0', top: '0', transformOrigin: '0 0', pointerEvents: 'none',
          transform: `translate(${AWt / 2 - (b.x + b.w / 2) * k}px, ${AHt / 2 - (b.y + b.h / 2) * k}px) scale(${k})` });
        const d = tuile(0, 0, AWt, AHt, tps === 0 ? 'vue-nom' : 'vue-logo'); d.appendChild(cl); if (tps) tLogo = d; else tNom = d;
      });
      if (nom.el) { tempsNom(0); nom.el.classList.remove('rn-fige', 'rn-tout'); }
      /* Sur la table, ces deux tuiles ne sont plus des vues du mur : deux fiches composées, avec ses textes tels quels (lus sur l'écran du nom).
         Le nom : EQUAMOOV au centre, la tension au-dessus, puis deux colonnes en miroir, l'équilibre à gauche et la croissance à droite.
         Le logo actuel : les deux logos, la signature, puis ce qu'on prévoit, sur une ligne. */
      const T = k => { const e = nom.el && nom.el.querySelector(`.rn-i[data-cle="${k}"]`); return e ? e.innerHTML.replace(/\n/g, '<br>').trim() : ''; };
      const mots = l => l.map(T).filter(Boolean).map(m => `<span>${m}</span>`).join('');
      const phr = l => l.map(T).filter(Boolean).map(m => `<p>${m}</p>`).join('');
      // le nom ouvre la table : une fiche deux fois plus grande que les autres, sans cadre, EQUA et MOOV de part et d'autre d'un axe,
      // et sous chaque moitié son mot, ses mots un par ligne, puis ses phrases
      const liste = l => l.map(T).filter(Boolean).map(m => `<li>${m}</li>`).join('');
      if (tNom && nom.el) { tNom.className = 'tu fiche nomg'; Object.assign(tNom.style, SPIRALE ? { width: '2200px', height: '1400px' } : {});
        tNom.innerHTML = `<div class="f2" style="${SPIRALE ? '' : 'transform:scale(' + AWt / 2200 + ')'}">
        <p class="chapo">${T('n3')}</p>
        <i class="axe"></i>
        <div class="moitie g"><b>EQUA</b><h3>${T('eq')}</h3><ul>${liste(['amxs3unqt', 'amxs2mdc8', 'amxs2qm3s', 'amxs2rw7i', 'amxs2mhe3', 'amxs2sfx8', 'amxs3ujfa'])}</ul>${phr(['amxs3slim'])}</div>
        <div class="moitie d"><b>MOOV</b><h3>${T('mv')}</h3><ul>${liste(['amxs2wj8f', 'amxs2pj44', 'amxs2w15z', 'amxs2w71k', 'amxs2wwi7', 'amxs2xwyp'])}</ul>${phr(['amxs2z3wk', 'amxs3ormn', 'oo', 'n6'])}</div></div>`; }
      if (tLogo && nom.el) { tLogo.className = 'tu fiche'; tLogo.innerHTML = `
        <div class="logos"><img alt="" src="references/logo-actuel-symbole.png"><img alt="" src="references/logo-actuel.png"></div>
        <p class="sign">${T('lc')}</p>
        <div class="mots centre">${mots(['amxs30b8s'])}</div>
        <div class="trois">${phr(['n9', 'n12', 'n13'])}</div>`; }
    } catch (e) { console.warn('table : le nom', e); }
    /* Le placement (18 déc.) : quatre bandes lues de gauche à droite puis de haut en bas, au format de l'écran.
       1 · qui : le nom, la concurrence, le positionnement — 2 · le signe : le logo actuel, les symboles, les polices du nom
       3 · l'univers : les courants, puis les palettes — 4 · le concret : le plan du site, le calendrier.
       Une seule taille de tuile, un seul écart G entre tuiles, et trois fois G entre deux bandes : c'est le blanc qui range. */
    const BG = 3 * G;
    let LW = 3 * AWt + 2 * G;
    const tCarte = tuile(col(1), 0, AWt, AHt, 'nu'); poser(ecrans.carte, tCarte);
    const cadres = [['essais/logo-selection.html', 1], ['logotype-pistes.html', 2]].map(([src, c]) => {
      const d = tuile(col(c), 0, AWt, AHt), f = document.createElement('iframe'); f.src = src; d.appendChild(f);
      f.addEventListener('load', () => { try {
        const doc = f.contentDocument; doc.body.classList.add('sans-barre'); const bar = doc.getElementById('barre'); if (bar) bar.style.display = 'none';
        setTimeout(() => { d.dataset.h = Math.max(AHt, doc.documentElement.scrollHeight); if (!SPIRALE) d.style.height = d.dataset.h + 'px'; ranger(); tout(); }, 600);
      } catch (e) {} });
      return d;
    });
    // dans la spirale, les symboles ne sont plus une page réduite : une planche par famille, les signes posés librement, sans case ni cadre
    const tSym = [];
    if (SPIRALE) {
      cadres[0].remove(); cadres.splice(0, 1);
      const SL = { 1: [[30, 16, 40]], 2: [[8, 24, 36], [54, 10, 34]], 3: [[5, 26, 30], [37, 8, 28], [68, 32, 27]], 4: [[4, 10, 27], [34, 36, 27], [62, 6, 25], [70, 50, 24]],
        5: [[3, 8, 24], [29, 40, 24], [52, 6, 22], [76, 30, 21], [8, 56, 20]], 7: [[2, 6, 21], [25, 32, 21], [48, 4, 20], [72, 22, 21], [4, 52, 19], [50, 50, 20], [74, 62, 18]] };
      fetch('essais/logo-selection.html').then(r => r.text()).then(h => {
        const L = JSON.parse(h.match(/const COURANTS = (\[[\s\S]*?\]);\nconst CLE/)[1]);
        L.forEach((c, i) => { const d = tuile(0, 0, 1500, 1000, 'sym'), P2 = SL[c.images.length] || SL[7];
          d.innerHTML = `<div class="lb">${String(i + 1).padStart(2, '0')}<br>${c.nom.replace(/^Session \d · /, '').replace(/[&<>]/g, '')}</div>` + c.images.slice(0, P2.length).map((im, n) => `<img alt="" src="essais/${im.src}" style="left:${P2[n][0]}%; top:${P2[n][1] + 4}%; width:${P2[n][2]}%">`).join('');
          tSym.push(d); });
        ranger(); tout();
      }).catch(e => console.warn('table : les symboles', e));
    }
    // même chose pour les polices du nom : une planche par groupe, le mot composé en grand dans chaque police, posé librement
    const tTyp = [];
    if (SPIRALE) {
      const cad = cadres.pop(); cad.remove();
      fetch('logotype-pistes.html').then(r => r.text()).then(h => {
        const doc = new DOMParser().parseFromString(h, 'text/html');
        { const n = document.createElement('link'); n.rel = 'stylesheet'; n.href = 'polices-locales/polices.css'; document.head.appendChild(n); }   // les polices sont dans le projet
        const DEC = [5, 40, 16, 50, 9, 32, 22, 46];   // les mots occupent toute la largeur de la planche
        [...doc.querySelectorAll('.piste')].forEach((s, i) => {
          const mots = [...s.querySelectorAll('.mot')]; if (!mots.length) return;
          const n = mots.length, pas = 80 / n, corps = Math.min(210, 800 / n * .8), g = s.querySelector('.groupe');
          const d = tuile(0, 0, 1500, 1000, 'typ');
          d.innerHTML = `<div class="lb">${String(tTyp.length + 1).padStart(2, '0')}<br>${(g ? g.textContent : '').replace(/[&<>]/g, '')}</div>` +
            mots.map((m, k) => `<span style="${m.getAttribute('style') || ''}; left:${Math.max(4, Math.min(DEC[(k + i) % DEC.length], 95 - corps * 5 / 15))}%; top:${15 + k * pas}%; font-size:${corps}px">Equamoov</span>`).join('');
          tTyp.push(d);
        });
        ranger(); tout();
      }).catch(e => console.warn('table : les polices', e));
    }
    let ta = null;
    if (fresque) {
      fresque.F.querySelectorAll('img[data-src]').forEach(im => { im.src = im.dataset.src; im.removeAttribute('data-src'); });
      ta = tuile(0, 0, 100, 100, 'amb');
      fresque.monde.classList.remove('glisse'); ta.appendChild(fresque.monde);
      ta.id = 'p-fresque'; Object.assign(ta.style, { opacity: 1, pointerEvents: 'auto', position: 'absolute', zIndex: 'auto', background: '#F4F4F4' });
      fresque.F.remove();
    }
    // la couleur : chaque palette sur son propre écran, telle qu'elle s'ouvre dans le parcours
    const tPal = [];
    // dessinées directement dans la table (plus de cadre par palette : seize pages en moins à charger et à faire glisser)
    fetch('essais/palettes-selection.html').then(r => r.text()).then(h => {
      const L = new Function('return ' + h.match(/const PALETTES = (\[[\s\S]*?\n\]);/)[1])();
      L.forEach((q, k) => q.num = k + 1);
      const ret = (h.match(/RETIREES = \[([^\]]*)\]/) || [, ''])[1].split(',').map(Number).filter(Boolean);
      const lum = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
      const encre = c => lum(c) > .32 ? '#111214' : '#F4F4F4';
      L.filter(q => !ret.includes(q.num)).forEach(q => {
        const d = tuile(0, 0, AWt, AHt, 'pal'), haut = q.champ[0].slice(0, 7);
        d.innerHTML = `<div class="ch" style="background:${q.css || 'linear-gradient(180deg, ' + q.champ.join(', ') + ')'}">${q.bas ? `<i style="background:${q.bas}"></i>` : ''}<span style="color:${encre(haut)}">${String(q.num).padStart(2, '0')}</span></div>
          <div class="te">${q.teintes.map(([, c, , w]) => `<div style="flex:${w}; background:${c}; color:${encre(c)}">HEX ${c.slice(1)}<br>RGB ${[1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).join(', ')}</div>`).join('')}</div>`;
        tPal.push(d);
      });
      ranger(); tout();
    }).catch(e => console.warn('table : les palettes', e));
    const tP = tuile(0, 0, AWt, AHt), tK = tuile(0, 0, AWt, AHt);
    if (plan) { poser(document.getElementById('p-plan'), tP); plan.montrer(true); document.body.classList.remove('plan'); }
    poser(ecrans.calendrier, tK);
    let LH = 0;
    let ordre = [], ici = -1;   // l'ordre des cartes pour → et ←, et la carte ouverte
    function spirale() {
      // l'ordre de la réunion, enroulé : le nom au centre, puis la concurrence, le logo actuel, les symboles, les polices, les palettes, les courants, le plan, le calendrier
      const cts = ta ? [...fresque.monde.querySelectorAll('.ct')] : [];
      const suite = [tNom, tCarte, tLogo, ...tSym, ...tTyp, ...cadres, ...tPal, ...cts, tP, tK].filter(Boolean);
      ordre = suite;
      const PAS = 1750, c = PAS / (2 * Math.PI), ARC = 1900;   // écart entre deux tours, écart entre deux voisins le long de la spirale
      const pts = [[0, 0]]; let th = 2 * Math.PI * 1.02;
      for (let k = 1; k < suite.length; k++) { const r = c * th; pts.push([r * Math.cos(th - Math.PI / 2), r * Math.sin(th - Math.PI / 2)]); th += ARC / Math.sqrt(r * r + c * c); }
      const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), mx = Math.min(...xs) - 760, my = Math.min(...ys) - 520;
      LW = Math.max(...xs) + 760 - mx; LH = Math.max(...ys) + 520 - my;
      if (ta) { fresque.monde.style.transform = 'none'; Object.assign(ta.style, { left: '0px', top: '0px', width: LW + 'px', height: LH + 'px', overflow: 'visible', background: 'transparent', pointerEvents: 'none' }); fresque.monde.style.pointerEvents = 'none'; }
      suite.forEach((d, k) => { const estCt = d.classList.contains('ct') || d.classList.contains('sym') || d.classList.contains('typ'), w = estCt ? 1500 : parseFloat(d.style.width) || AWt, h = estCt ? 1000 : parseFloat(d.style.height) || AHt;
        d.style.left = (pts[k][0] - mx - w / 2) + 'px'; d.style.top = (pts[k][1] - my - h / 2) + 'px'; if (estCt) d.style.pointerEvents = 'auto'; });
      // les deux pages longues (symboles, polices) tiennent entières dans leur tuile, réduites
      cadres.forEach(d => { const h = +d.dataset.h || AHt, k = AHt / h, f = d.firstChild; d.style.height = AHt + 'px';
        Object.assign(f.style, { width: AWt + 'px', height: h + 'px', transformOrigin: '0 0', transform: `scale(${k})`, marginLeft: AWt * (1 - k) / 2 + 'px' }); });
    }
    function ranger() {
      if (SPIRALE) return spirale();
      // bande 2
      let yy = AHt + BG;
      if (tLogo) { tLogo.style.left = '0px'; tLogo.style.top = yy + 'px'; }
      cadres.forEach(d => d.style.top = yy + 'px');
      yy += Math.max(AHt, ...cadres.map(d => parseFloat(d.style.height))) + BG;
      // bande 3 : les courants à gauche, à la hauteur du bloc des palettes ; les palettes à droite, sur quatre colonnes
      const rg = Math.max(1, Math.ceil(tPal.length / 4)), HP = rg * AHt + (rg - 1) * G;
      let x3 = 0;
      if (ta) { const kA = HP / fresque.WH; fresque.monde.style.transform = `scale(${kA})`; Object.assign(ta.style, { left: '0px', top: yy + 'px', width: fresque.WW * kA + 'px', height: HP + 'px' }); x3 = fresque.WW * kA + G; }
      tPal.forEach((d, i) => { d.style.left = (x3 + col(i % 4)) + 'px'; d.style.top = (yy + Math.floor(i / 4) * (AHt + G)) + 'px'; });
      LW = Math.max(3 * AWt + 2 * G, x3 + (tPal.length ? 4 * AWt + 3 * G : -G));
      yy += HP + BG;
      // bande 4
      [tP, tK].forEach((d, i) => { d.style.left = col(i) + 'px'; d.style.top = yy + 'px'; });
      LH = yy + AHt;
    }
    ranger();
    // la caméra
    let cam = { x: 0, y: 0, z: 1 };
    const appliquer = doux => { W.classList.toggle('glisse', !!doux); W.style.transform = `translate(${cam.x}px, ${cam.y}px) scale(${cam.z})`; TZ.z = cam.z; };
    const tout = doux => { const z = Math.min(innerWidth / LW, innerHeight / LH) * .92; cam = { z, x: (innerWidth - LW * z) / 2, y: (innerHeight - LH * z) / 2 }; appliquer(doux); };
    const zoomer = (px, py, f) => { const z = Math.max(.02, Math.min(4, cam.z * f)), r = z / cam.z; cam = { z, x: px - (px - cam.x) * r, y: py - (py - cam.y) * r }; appliquer(); };
    const ACTIF = 'button, a, input, [contenteditable], .pt, .pole, .bille, .rail, .ch, .bt, label, .tnote';
    let tir = null;
    // un doigt (ou la souris) glisse ; deux doigts pincent pour zoomer, comme sur iPhone et iPad
    const doigts = new Map(); let pince = null;
    const ecart = () => { const [a, b] = [...doigts.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
    T.addEventListener('pointerdown', e => {
      if (e.target.closest && e.target.closest(ACTIF)) return;
      if (e.pointerType === 'touch') { doigts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (doigts.size === 2) { tir = null; pince = { ...ecart(), c: { ...cam } }; return; } }
      if (e.button !== 0) return; tir = { x: e.clientX, y: e.clientY, c: { ...cam } }; T.classList.add('tire'); });
    addEventListener('pointermove', e => {
      if (doigts.has(e.pointerId)) doigts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pince && doigts.size === 2) { const g = ecart(), z = Math.max(.02, Math.min(4, pince.c.z * g.d / pince.d)), r = z / pince.c.z;
        cam = { z, x: g.x - (pince.x - pince.c.x) * r, y: g.y - (pince.y - pince.c.y) * r }; appliquer(); return; }
      if (!tir) return; cam = { z: tir.c.z, x: tir.c.x + e.clientX - tir.x, y: tir.c.y + e.clientY - tir.y }; appliquer(); });
    const lacher = e => { doigts.delete(e.pointerId); if (doigts.size < 2) pince = null; tir = null; T.classList.remove('tire'); };
    addEventListener('pointerup', lacher); addEventListener('pointercancel', lacher);
    T.addEventListener('wheel', e => {
      e.preventDefault(); e.stopPropagation();
      if (e.ctrlKey || e.metaKey) zoomer(e.clientX, e.clientY, Math.exp(-e.deltaY * .01));
      else { cam = { ...cam, x: cam.x - e.deltaX, y: cam.y - e.deltaY }; appliquer(); }
    }, { passive: false, capture: true });
    // ouvrir une carte en plein écran, d'un coup ; → et ← (ou Espace) passent à la suivante et à la précédente dans l'ordre de la spirale
    function ouvrir(c) {
      const r = c.getBoundingClientRect(), w = r.width / cam.z, h = r.height / cam.z, x = (r.left - cam.x) / cam.z, yv = (r.top - cam.y) / cam.z;
      const z = Math.min(innerWidth / w, innerHeight / h) * .96, hv = Math.min(h, innerHeight / z);   // une tuile plus haute que l'écran : on en montre le haut
      cam = { z, x: (innerWidth - w * z) / 2 - x * z, y: (innerHeight - hv * z) / 2 - yv * z }; appliquer();
      ici = (ordre.length ? ordre : [...W.querySelectorAll('.tu:not(.amb), .ct')]).indexOf(c);
    }
    const pas = d => { const l = ordre.length ? ordre : [...W.querySelectorAll('.tu:not(.amb), .ct')]; if (!l.length) return; ouvrir(l[((ici < 0 ? (d > 0 ? 0 : -1) : ici + d) + l.length) % l.length]); };
    /* Les notes de réunion : double-clic dans le vide pour en poser une, on tape, Échap ou un clic ailleurs pour finir.
       Double-clic sur une note pour la reprendre, glisser pour la déplacer, la vider pour la supprimer. Gardées dans ce navigateur. */
    const CLE_NOTES = 'equamoov-table-notes';
    let notes = []; try { notes = JSON.parse(localStorage.getItem(CLE_NOTES) || '[]'); } catch {}
    const garderNotes = () => { try { localStorage.setItem(CLE_NOTES, JSON.stringify(notes)); } catch {} };
    const poserNote = n => {
      const d = document.createElement('div'); d.className = 'tnote'; d.textContent = n.t;
      Object.assign(d.style, { left: n.x + 'px', top: n.y + 'px', fontSize: n.c + 'px' }); W.appendChild(d);
      const ecrire = () => { d.contentEditable = 'plaintext-only'; d.spellcheck = false; d.focus(); const r = document.createRange(); r.selectNodeContents(d); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); };
      d.addEventListener('keydown', k => { if (k.key === 'Escape') d.blur(); k.stopPropagation(); });
      d.addEventListener('blur', () => { d.contentEditable = 'false'; n.t = d.innerText.trim(); if (!n.t) { d.remove(); notes = notes.filter(x => x !== n); } garderNotes(); });
      d.addEventListener('dblclick', k => { k.stopPropagation(); ecrire(); });
      d.addEventListener('pointerdown', k => { if (d.isContentEditable) return; k.stopPropagation(); const x0 = k.clientX, y0 = k.clientY, nx = n.x, ny = n.y; d.setPointerCapture(k.pointerId);
        const bouge = m => { n.x = nx + (m.clientX - x0) / cam.z; n.y = ny + (m.clientY - y0) / cam.z; d.style.left = n.x + 'px'; d.style.top = n.y + 'px'; };
        const fin = () => { d.removeEventListener('pointermove', bouge); d.removeEventListener('pointerup', fin); garderNotes(); };
        d.addEventListener('pointermove', bouge); d.addEventListener('pointerup', fin); });
      return ecrire;
    };
    notes.forEach(poserNote);
    T.addEventListener('dblclick', e => {
      const c = e.target.closest && (e.target.closest('.ct') || e.target.closest('.tu'));
      if (!c) { const n = { x: (e.clientX - cam.x) / cam.z, y: (e.clientY - cam.y) / cam.z, c: Math.round(20 / cam.z), t: '' }; notes.push(n); poserNote(n)(); return; }
      ouvrir(c);
    });
    addEventListener('resize', () => tout());
    tout();
    return { touche(e) {
      if (e.key === '0' || e.key === 'Escape') { e.preventDefault(); ici = -1; tout(true); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); pas(1); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); pas(-1); }
      else if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomer(innerWidth / 2, innerHeight / 2, 1.25); }
      else if (e.key === '-') { e.preventDefault(); zoomer(innerWidth / 2, innerHeight / 2, .8); }
    } };
  }
  etapes = PROP.etapes();
  if (TABLE) {
    // la table s'ouvre sur la couverture (celle du parcours, en deux) ; une touche ou un clic, et la spirale apparaît d'un coup, sans animation
    const stc = document.createElement('style'); stc.textContent = '#p-compteur, #p-pastille, #p-consigne { display: none !important; }'; document.head.appendChild(stc);
    if (P.has('direct')) { table = poserTable(); return; }
    aller(0, true);
    couverture = creerCouverture('colonnes');   // la couverture seule, en plein écran, sans le mur à côté
    couverture.jouer = () => { if (table) return; couverture.detruire(); couverture.ouverte = false; table = poserTable(); };
    // pendant qu'on regarde la couverture, les images de la table se chargent déjà
    setTimeout(() => { try { AMBIANCES.forEach(a => (a.imgs || []).forEach(u => { new Image().src = u; })); ['essais/logo-selection.html', 'logotype-pistes.html', 'essais/palettes-selection.html', 'polices-locales/polices.css'].forEach(u => fetch(u).catch(() => {})); } catch (e) {} }, 300);
    return;
  }
  // &etape=roulette : ouvrir directement sur cette partie (sans la couverture)
  const DEPART = etapes.findIndex(s => s.type === P.get('etape'));
  aller(Math.max(0, DEPART), true);
  if (OUV && DEPART < 0) couverture = creerCouverture(OUV);
  if (REGLAGE && couverture) majPanneau(true);
  // la couverture est calculée au pixel près pour la taille de la fenêtre : on la recalcule si la fenêtre change
  let attente = 0;
  window.addEventListener('resize', () => { clearTimeout(attente); attente = setTimeout(() => {
    if (couverture && couverture.ouverte) { couverture.detruire(); couverture = creerCouverture(OUV); if (REGLAGE) { majSel(); majPanneau(); } }
  }, 120); });
  if (AUTO && OUV) { setTimeout(() => couverture.jouer(), 2600); setTimeout(() => location.reload(), 9800); }
  else if (AUTO) setInterval(() => { if (etapes[etape].type !== 'duel') aller(etape + 1); }, 3400);
})();
