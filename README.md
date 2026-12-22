# Couverture secours Alpes

Avec quoi alerter les secours, maille par maille (250 m) : téléphone, radio canal E, radio GRA ou balise satellite. Page statique installable sur téléphone, avec GPS et cartes hors-ligne.

- `z/<zone>/` : grille, calques et fonds de carte de chaque zone.
- `hors-ligne.js` : téléchargement des zones ; `sw.js` : fonctionnement sans réseau.

Après toute modification du site ou des données :

    node outils/generer.mjs

La commande recense les fichiers et change la version ; sans elle, les téléphones gardent l'ancienne. Elle signale les fichiers manquants : une zone incomplète n'est pas proposée au téléchargement.

## Avertissement

Données théoriques et indicatives, sans garantie d'exactitude ni de mise à jour. Projet personnel, sans lien avec les services de secours, fourni en l'état : son auteur n'est pas responsable de l'usage qui en est fait. Ne pas s'y fier seul pour sa sécurité.

Sources : ARCEP, OFCOM, AGCOM, RTR, ANFR, OpenStreetMap, Copernicus, TINITALY 1.1 (INGV, CC BY 4.0), ESA WorldCover 2021 (CC BY 4.0). Fonds © IGN, © swisstopo, © OpenTopoMap (CC-BY-SA). Leaflet (BSD-2), Barlow et IBM Plex Mono (OFL).
