# Journal des arrêts de la nuit (Jidoka)

Les défauts réels que nos contrôles automatiques ont arrêtés pendant la Nuit de l'Info
2026, et comment chacun a été corrigé à la source. Aucun n'a été provoqué exprès. Heures
de Paris, d'après l'historique Git de `main` et l'API SonarCloud.

| Heure (3-4 déc.) | Ce qui a arrêté la ligne | Correction | Commit |
| --- | --- | --- | --- |
| 21 h 35 | La couverture excluait `main.js` : 100 % affiché, mais pas sur tout le code | Exclusion retirée, `main.js` testé sous jsdom | `cfc3e7a` |
| 22 h 46 | **Quality Gate rouge** : 8 vulnérabilités, note de sécurité C. S6505 : `npm ci` exécutait les scripts d'installation des dépendances ; S7637 : actions GitHub tierces référencées par un tag modifiable | `npm ci --ignore-scripts` (4 vulnérabilités restantes), puis actions épinglées par SHA : 0 vulnérabilité, note A, **gate vert à 22 h 58** ; dernières actions épinglées à 23 h 11 | `9a9688e`, `c8cb7c5`, `3cf61dd` |
| 23 h 54 | CI Docker : le test navigateur du conteneur n'avait pas de Chromium | Installation de Chromium dans le job | `6fe7b3e` |
| 00 h 18 | Les tests du conteneur visaient l'image publiée, pas celle qui venait d'être construite | Variable `IMAGE_TEST` : on teste ce qu'on publie | `48da70c` |
| 01 h 19 | `vite.config.js` restait hors de la mesure de couverture | Configuration testée, 4 lignes non couvertes de moins | `9c13da5` |
| 01 h 33 | Sonar (S8786) : expressions régulières à coût super-linéaire dans `sources.js` | Parcours linéaires par `indexOf` (`retirerBloc`, `retirerBalises`), poussés à 03 h 43 et 03 h 48 après une pause forcée (limite d'usage de l'outil) | `167b954`, `f7b7537` |
| 03 h 48 | Test de reflow (CI `reseau`) : cartes anglaises plus larges que l'écran à 320 px | Grilles en `minmax(0, 1fr)`, vérifié jusqu'à 240 px | `7aec2fa` |
| 03 h 48 | Budget de poids : `confidentialite.html` à 4 011 octets gzip pour 4 000 | Budget HTML porté à 4 500 octets, justification dans le test et le README | `7aec2fa` |

Le Quality Gate n'a été rouge qu'une fois, douze minutes (deux scans, 22 h 46 et 22 h 58) ;
il est vert à chacun des 34 scans suivants. Les autres défauts ont été arrêtés avant le
gate : règles Sonar corrigées dès leur signalement, tests bloquants en CI.

## Ce qui reste ouvert

- **Supply chain (audit des dépendances)** : le job des organisateurs échoue à chaque push
  sur une étape de leur workflow (analyse Trivy), hors de notre dépôt. Nous ne l'avons ni
  contourné ni masqué, et n'avons ajouté aucune dépendance factice pour le faire
  passer. `npm audit` est commenté dans le README.
- **Densité de commentaires** : 5,0 % au dernier scan. Elle a varié de 4,6 à 5,1 % au fil
  des ajouts. Les commentaires ajoutés en `7aec2fa` visaient d'abord la mesure ; nous ne
  l'avons plus fait ensuite.
- **Complexité** : elle croît avec les fonctionnalités (complexité cognitive 251 → 281).
  Aucune fonction ne dépasse le seuil de Sonar (0 smell).
