# Couverture secours Alpes

Avec quoi alerter les secours, maille par maille (250 m) : téléphone, radio canal E, radio GRA ou balise satellite. Page statique installable sur téléphone, avec GPS et cartes hors-ligne.

- `z/<zone>/` : grille, calques et fonds de carte de chaque zone.
- `hors-ligne.js` : téléchargement des zones ; `sw.js` : fonctionnement sans réseau.

Après toute modification du site ou des données :

    node outils/generer.mjs

La commande recense les fichiers et change la version ; sans elle, les téléphones gardent l'ancienne. Elle signale les fichiers manquants : une zone incomplète n'est pas proposée au téléchargement.

Couverture théorique : ne jamais compter dessus pour sa sécurité.

Sources : ARCEP, OFCOM, AGCOM, RTR, ANFR, OpenStreetMap, Copernicus. Fonds © IGN, © swisstopo, © OpenTopoMap (CC-BY-SA). Leaflet (BSD-2), Barlow et IBM Plex Mono (OFL).
