// Téléchargement des cartes d'une zone pour l'usage sans réseau.
// Chaque fichier est contrôlé (SHA-256) avant d'être gardé ; un téléchargement interrompu reprend où il en était.
(function () {
  const F = window.FICHIERS || {}, CACHE = 'zones', ETAT = './z/_etat.json';
  const possible = 'serviceWorker' in navigator && 'caches' in window && !!(window.crypto && crypto.subtle);
  let etat = {}, encours = null, arret = false;
  const abonnes = [];
  const prevenir = () => abonnes.forEach(f => f());
  const total = (code) => (F[code] || []).reduce((s, f) => s + f.o, 0);
  const manquants = (code) => { const e = etat[code] || {}; return (F[code] || []).filter(f => e[f.p] !== f.h); };

  async function sauver() {
    const c = await caches.open(CACHE);
    await c.put(ETAT, new Response(JSON.stringify(etat), {headers: {'Content-Type': 'application/json'}}));
  }
  const pret = (async () => {
    if (!possible) return;
    try {
      await navigator.serviceWorker.register('./sw.js');
    } catch (e) { console.warn('service worker', e); }
    const c = await caches.open(CACHE), r = await c.match(ETAT);
    if (r) etat = await r.json();
    // l'état écrit peut mentir si le téléphone a purgé le stockage : on vérifie que les fichiers sont là
    const la = new Set((await c.keys()).map(q => new URL(q.url).pathname));
    for (const code in etat) for (const p in etat[code])
      if (!la.has(new URL(p, document.baseURI).pathname)) delete etat[code][p];
  })().catch(e => console.warn('hors-ligne', e));

  async function sha(buf) {
    return [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
  }

  async function telecharger(code) {
    await pret;
    if (encours) return;
    if (!(F[code] || []).length) throw new Error('Cartes absentes de cette version.');
    encours = {code, fait: total(code) - manquants(code).reduce((s, f) => s + f.o, 0), total: total(code)}; arret = false; prevenir();
    try {
      if (navigator.storage && navigator.storage.persist) await navigator.storage.persist().catch(() => {});
      const c = await caches.open(CACHE), reste = manquants(code);
      etat[code] = etat[code] || {};
      let echec = null;
      const ouvrier = async () => {
        while (reste.length && !arret && !echec) {
          const f = reste.shift();
          try {
            const r = await fetch(f.p + '?v=' + f.h, {cache: 'no-store'});
            if (!r.ok) throw new Error('fichier indisponible (' + r.status + ')');
            const buf = await r.arrayBuffer();
            if (await sha(buf) !== f.h) throw new Error('fichier abîmé');
            await c.put(f.p, new Response(buf, {headers: {'Content-Type': r.headers.get('Content-Type') || ''}}));
            etat[code][f.p] = f.h; encours.fait += f.o; prevenir(); await sauver();
          } catch (e) { echec = e; }
        }
      };
      await Promise.all([ouvrier(), ouvrier(), ouvrier(), ouvrier()]);
      // fichiers d'une ancienne version de la zone
      if (!echec && !arret) for (const p of Object.keys(etat[code])) if (!F[code].some(f => f.p === p)) { await c.delete(p); delete etat[code][p]; }
      await sauver();
      if (echec) throw echec.name === 'QuotaExceededError' ? new Error('plus assez de place sur le téléphone') : echec instanceof TypeError ? new Error('réseau coupé') : echec;
    } finally { encours = null; prevenir(); }
  }

  async function supprimer(code) {
    await pret;
    if (encours) return;
    const c = await caches.open(CACHE);
    for (const p of Object.keys(etat[code] || {})) await c.delete(p);
    delete etat[code]; await sauver(); prevenir();
  }

  // absente · partielle · perimee (nouvelle version publiée) · prete
  function statut(code) {
    const e = etat[code];
    if (!e || !Object.keys(e).length) return 'absente';
    const m = manquants(code);
    if (!m.length) return 'prete';
    return m.some(f => !e[f.p]) ? 'partielle' : 'perimee';
  }

  window.HORSLIGNE = {possible, pret, telecharger, supprimer, statut, total, arreter: () => { arret = true; }, suivre: (f) => abonnes.push(f), get encours() { return encours; }};
})();
