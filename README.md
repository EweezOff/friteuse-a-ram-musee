# Musée des réussites de l'Humanité (2006-2046)

Projet de la **Nuit de l'Info 2026** : un musée en ligne qui retrace quarante ans de
réussites de l'Humanité, de 2006 à 2046. Les entrées postérieures à l'année en cours sont
présentées comme des **projections**.

Site statique : **Vite 5** + **JavaScript vanilla**, testé avec **Vitest 2.1**.

## Démarrage

Prérequis : Node.js 20 ou plus récent.

```bash
npm ci
```

```bash
npm run dev
```

| Script             | Rôle                                                   |
| ------------------ | ------------------------------------------------------ |
| `npm run dev`      | serveur de développement Vite                          |
| `npm run build`    | build de production dans `dist/`                       |
| `npm run preview`  | sert le contenu de `dist/` en local                    |
| `npm test`         | lance les tests une fois (`vitest run`)                |
| `npm run coverage` | tests + couverture (texte et `coverage/lcov.info`)     |

## Structure

```
index.html          page d'accueil du musée
public/             fichiers servis tels quels (favicon)
src/frise.js        logique pure de la frise (période, tri, statut passé/futur)
src/frise.test.js   tests Vitest du module
src/reussites.js    catalogue des réussites
src/main.js         rendu DOM (textContent uniquement, pas d'innerHTML)
src/style.css       styles, polices système uniquement
```

## Défis suivis

- **Toyota TPS** : tests Vitest avec couverture LCOV (`coverage/lcov.info`, le format lu par
  SonarCloud), commits petits et fréquents. La Quality Gate SonarCloud viendra dans une
  étape suivante.
- **Conforme by design** : aucun traceur, aucun cookie, pas de Google Fonts ni d'embed tiers.
  Le navigateur ne contacte que le domaine du site ; tout est auto-hébergé.
- **Le dRAMe de la pénurie** : le build produit uniquement des fichiers statiques (environ
  6 Ko avant compression), base d'une image Docker minimale à venir.

## Note sur `npm audit`

`npm audit` signale des failles modérées dans Vite 5 / esbuild et Vitest 2.1. Elles touchent
le serveur de développement et l'outillage de test, pas les fichiers de `dist/` qui seront
servis en production. Les versions sont imposées par le défi (Vitest `^2.1.0`) ; ne lancez
pas le serveur de dev sur un réseau non fiable.
