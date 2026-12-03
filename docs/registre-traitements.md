# Registre des activités de traitement (RGPD, article 30)

Site : https://eweezoff.github.io/friteuse-a-ram-musee/ — tenu le 3 décembre 2026 — à mettre
à jour à chaque changement du site (le test `src/conformite.test.js` vérifie que les pages
publiques restent alignées sur la configuration réelle).

**Responsable de traitement** : l'équipe « Friteuse à RAM » (Nuit de l'Info 2026), éditrice
du site à titre non professionnel. L'identité de ses membres n'est pas publiée (faculté
d'anonymat, article 1-1, II de la loi n° 2004-575 du 21 juin 2004, voir les mentions
légales). Contact : https://github.com/EweezOff/friteuse-a-ram-musee/issues. Pas de délégué
à la protection des données (non obligatoire : ni organisme public, ni suivi à grande
échelle, ni données sensibles).

Le site n'a ni compte, ni formulaire, ni cookie, ni base de données. Il fait l'objet de
deux traitements pour le compte de l'équipe (fiches 1 et 2). Deux autres opérations sont
consignées pour mémoire car elles touchent le terminal ou les données des visiteurs sans
être des traitements de l'équipe (fiches 3 et 4).

## Fiche 1 — Mesure d'audience

| Rubrique | Contenu |
| --- | --- |
| Finalité | Compter les pages vues du site (quelles salles intéressent) et montrer au jury de la Nuit de l'Info que la mesure fonctionne. Ni publicité, ni profilage, ni croisement. |
| Base légale | Intérêt légitime (RGPD, art. 6, 1, f) ; dispense de consentement au titre de l'article 82 de la loi Informatique et Libertés, conditions CNIL remplies (analyse : `docs/mesure-audience.md`). |
| Personnes concernées | Visiteurs du site `eweezoff.github.io/friteuse-a-ram-musee`, hors ceux qui envoient « Do Not Track » ou ont cliqué sur « Ne pas être compté ». |
| Données | Par page vue : identifiant du site, taille d'écran, langue, titre de la page, nom d'hôte, adresse de la page sans paramètres ni ancre, site référent. Reçues par Umami avec toute requête : adresse IP et `User-Agent`, dont il déduit pays, navigateur, système et type d'appareil. Aucun identifiant de visiteur, aucun cookie. |
| Destinataires | L'équipe (tableau de bord Umami) ; le public, sous forme d'agrégats uniquement (https://cloud.umami.is/share/gMPPSMbhRuIJoFBV). |
| Sous-traitant | Umami Software, Inc., 28 Geary St, Suite 650 #243, San Francisco, Californie, États-Unis ; accord de traitement des données (https://umami.is/dpa) appliqué automatiquement. |
| Transferts hors UE | Données hébergées en région UE d'Umami Cloud. Accès possible depuis les États-Unis par le sous-traitant (société américaine, sans certification Data Privacy Framework trouvée) : encadré par les clauses contractuelles types (décision 2021/914) intégrées au DPA. |
| Durée de conservation | 6 mois (offre gratuite « Hobby » d'Umami Cloud). Journaux d'exploitation et de sécurité d'Umami : durée non publiée par Umami. |
| Mesures de sécurité | Envoi en HTTPS uniquement ; adresse tronquée (`data-exclude-search`, `data-exclude-hash`) ; aucun envoi hors du domaine public (`data-domains`) ; respect de « Do Not Track » ; statistiques publiées en agrégats ; test Chromium en CI (`tests/navigateur/reseau.spec.js`) qui échoue si un autre domaine est contacté ou si un envoi contient un champ non annoncé. |
| Droits | Opposition en un clic (bouton « Ne pas être compté ») ; accès et effacement impossibles à exercer faute d'identifiant (RGPD, art. 11), ce que la politique de confidentialité explique. |

## Fiche 2 — Réponse aux demandes (contact et droits)

| Rubrique | Contenu |
| --- | --- |
| Finalité | Répondre aux questions et aux demandes d'exercice des droits reçues dans le suivi de questions (issues) du dépôt public. |
| Base légale | Intérêt légitime à répondre (art. 6, 1, f) ; obligation légale pour les demandes d'exercice des droits (art. 6, 1, c et art. 12). |
| Personnes concernées | Personnes qui ouvrent ou commentent une issue. |
| Données | Pseudonyme GitHub et contenu du message, rendus publics par la personne elle-même. La politique demande de n'y mettre aucune donnée personnelle. |
| Destinataires | L'équipe ; le public (issues publiques). |
| Sous-traitant / hébergement | GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis, qui héberge les issues selon ses propres conditions. |
| Transferts hors UE | Oui (GitHub, États-Unis). |
| Durée de conservation | Tant que le dépôt existe ; une issue peut être supprimée par l'équipe sur demande. |
| Mesures de sécurité | Avertissement de ne publier aucune donnée personnelle ; aucune copie hors de GitHub. |

## Fiche 3 (pour mémoire) — Journaux de l'hébergeur

GitHub Pages enregistre l'adresse IP de chaque visiteur « à des fins de sécurité » (documentation
GitHub Pages, section *Data collection*). GitHub le fait pour son propre compte et en fixe la durée ;
l'équipe n'a pas accès à ces journaux. Le visiteur en est informé dans la politique de
confidentialité (section 3).

## Fiche 4 (pour mémoire) — Mémorisation de l'opposition, partage

- **Clé `umami.disabled`** : écrite dans le `localStorage` du navigateur uniquement quand le
  visiteur clique sur « Ne pas être compté », supprimée par « Être de nouveau compté ». Elle ne
  quitte jamais le navigateur ; traceur exempté de consentement (conservation du choix du visiteur).
- **Partage** : liens d'intention simples vers Bluesky, LinkedIn et le courriel. Aucune donnée
  n'est transmise avant le clic ; le test Chromium le vérifie. Après le clic, le réseau choisi
  traite les données sous sa propre responsabilité.
