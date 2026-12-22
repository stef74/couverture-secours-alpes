// À lancer après toute modification du site ou des données : node outils/generer.mjs
// Recense les fichiers de chaque zone (fichiers.js) et met à jour la version de l'application (sw.js).
import {readFileSync, writeFileSync, readdirSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const sha = (f) => createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 16);
const parcourir = (d) => readdirSync(d, {withFileTypes: true}).flatMap(e => e.name.startsWith('.') ? [] : e.isDirectory() ? parcourir(`${d}/${e.name}`) : [`${d}/${e.name}`]).sort();

const ctx = {window: {}};
vm.runInNewContext(readFileSync('zones.js', 'utf8'), ctx);
const zones = {}, manque = [];
for (const z of ctx.window.ZONES) {
  const attendus = ['grille.js', 'fond.jpg', 'voile_bas.png', ...['alerte', 'mobile', 'gra', 'e'].map(k => `calque_${k}.png`),
    ...(z.fond13 ? z.fond13.dalles.map(([i, j]) => `f13/${i}_${j}.jpg`) : [])].map(f => `z/${z.code}/${f}`);
  const absents = attendus.filter(f => !existsSync(f));
  manque.push(...absents);
  // une zone incomplète n'est pas proposée au téléchargement
  zones[z.code] = absents.length ? [] : attendus.map(p => ({p, o: readFileSync(p).length, h: sha(p)}));
}
writeFileSync('fichiers.js', 'window.FICHIERS = ' + JSON.stringify(zones) + ';\n');

const coque = ['index.html', 'hors-ligne.js', 'fichiers.js', 'zones.js', 'relais_osm.js', 'manifest.webmanifest', 'vendor/leaflet.js',
  ...parcourir('polices').filter(f => f.endsWith('.woff2')), ...parcourir('icones')];
const corps = readFileSync('sw.js', 'utf8').replace(/^const VERSION = .*$/m, "const VERSION = '#';   // remplacé par outils/generer.mjs")
  .replace(/^const FICHIERS = .*$/m, 'const FICHIERS = [];     // remplacé par outils/generer.mjs');
const version = createHash('sha256').update(corps + coque.map(f => f + sha(f)).join()).digest('hex').slice(0, 10);
writeFileSync('sw.js', corps.replace("VERSION = '#'", `VERSION = '${version}'`)
  .replace(/^const FICHIERS = .*$/m, `const FICHIERS = ${JSON.stringify(coque)};     // remplacé par outils/generer.mjs`));

const mo = Object.values(zones).flat().reduce((s, f) => s + f.o, 0) / 1e6;
console.log(`version ${version} · ${Object.values(zones).filter(l => l.length).length}/${Object.keys(zones).length} zones complètes · ${mo.toFixed(1)} Mo`);
if (manque.length) { console.log(`${manque.length} fichiers manquants, dont : ${manque.slice(0, 5).join(', ')}`); process.exitCode = 1; }
