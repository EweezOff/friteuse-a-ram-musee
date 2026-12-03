# Mesure d'audience : Umami Cloud, et pourquoi pas de bandeau de consentement

Site concerné : https://eweezoff.github.io/friteuse-a-ram-musee/ — statistiques publiques en
lecture : https://cloud.umami.is/share/gMPPSMbhRuIJoFBV

Faits relevés le 3 décembre 2026. Les affirmations sur le comportement du script viennent de
la lecture de son code (`https://cloud.umami.is/script.js`, 9 490 octets ce jour-là), celles
sur le fournisseur de ses documents publics (sources en fin de page).

## 1. Ce qui est installé

Dans le `<head>` de chaque page du site :

```html
<script
  defer
  src="https://cloud.umami.is/script.js"
  data-website-id="4fb233ce-367c-4636-938e-11e178a64a77"
  data-do-not-track="true"
  data-domains="eweezoff.github.io"
  data-exclude-search="true"
  data-exclude-hash="true"
></script>
```

| Attribut | Effet (vérifié dans le code du script) |
| --- | --- |
| `data-do-not-track="true"` | rien n'est envoyé si le navigateur annonce « Do Not Track » (`navigator.doNotTrack` à `1`) |
| `data-domains="eweezoff.github.io"` | rien n'est envoyé ailleurs que sur le site public : ni en local, ni depuis l'image Docker |
| `data-exclude-search` / `data-exclude-hash` | l'URL envoyée est tronquée de ses paramètres (`?…`) et de son ancre (`#…`) |

## 2. Ce que le script fait réellement

- **Requêtes** : chargement du script depuis `cloud.umami.is`, puis un envoi par page vue
  (`POST https://gateway.umami.is/api/send`). Aucun autre domaine tiers n'est contacté.
- **Données envoyées** : identifiant du site, taille d'écran (ex. `1920x1080`), langue du
  navigateur, titre de la page, nom d'hôte, adresse complète de la page (sans paramètres ni ancre),
  site référent. Aucun identifiant de visiteur : nous ne fixons pas `data-distinct-id`.
- **Pas de cookie** : les envois partent avec `credentials: "omit"` (aucun cookie transmis)
  et le script ne lit ni n'écrit `document.cookie`.
- **Stockage sur le terminal** : le script se contente de **lire** la clé
  `umami.disabled` du `localStorage`. Si elle contient une valeur non vide, rien n'est envoyé.
- **Ce que reçoit Umami en plus** : comme pour toute requête web, l'adresse IP et l'en-tête
  `User-Agent` du navigateur, dont il déduit le pays, le navigateur, le système et le type
  d'appareil affichés dans les statistiques. Umami indique ne pas stocker l'adresse IP dans les
  enregistrements d'analyse, la traiter de façon transitoire, mais pouvoir la conserver dans
  des journaux d'exploitation et de sécurité distincts (durée non publiée).

## 3. Droit d'opposition

- Lien-bouton **« Ne pas être compté »** en pied de chaque page : il écrit
  `umami.disabled = "1"` dans le `localStorage` du navigateur ; le script le relit avant
  chaque envoi, l'opposition est donc immédiate. Le même bouton (« Être de nouveau compté »)
  supprime la clé.
- Si le stockage local est bloqué par le navigateur, le site l'indique au lieu de prétendre
  avoir enregistré le choix, et renvoie vers « Do Not Track » ou un bloqueur.
- « Do Not Track » activé dans le navigateur : aucune visite comptée, sans rien faire d'autre.

## 4. Le sous-traitant

| | |
| --- | --- |
| Nom | Umami Software, Inc. (« Umami ») |
| Adresse | 28 Geary St, Suite 650 #243, San Francisco, Californie, États-Unis |
| Pays | États-Unis (société américaine) |
| Contrat | accord de traitement des données (DPA) appliqué automatiquement aux clients d'Umami Cloud, qui intègre les clauses contractuelles types de la Commission européenne (décision 2021/914) |
| Hébergement | Umami Cloud a des serveurs aux États-Unis et dans l'Union européenne ; le compte de ce site a été créé en **région UE** (choix fait à l'inscription ; le lien des statistiques publiques redirige vers `cloud.umami.is/analytics/eu/share/…`). Umami ne publie pas le pays ni le prestataire exact par région ; sa liste de sous-traitants ultérieurs cite notamment Hetzner Online GmbH (UE) et ClickHouse, Inc. (États-Unis/UE) |
| Data Privacy Framework | aucune certification trouvée dans les documents d'Umami |
| Conservation | 6 mois (offre gratuite « Hobby ») |

## 5. Exemption de consentement : analyse condition par condition

« Sans cookie » ne suffit pas à sortir du champ de l'article 82 de la loi Informatique et
Libertés : selon les lignes directrices de la CNIL (délibération n° 2020-091 du
17 septembre 2020), il vise toute lecture ou écriture d'informations dans le terminal, et le
script lit la taille d'écran, la langue et la clé `umami.disabled`. La question est donc de
savoir si nous remplissons les conditions de **l'exemption pour la mesure d'audience** posées
par la CNIL.

| Condition CNIL | Notre situation | Verdict |
| --- | --- | --- |
| Finalité strictement limitée à la mesure d'audience du site, pour le compte exclusif de l'éditeur | seule finalité : compter les pages vues de ce site ; aucun événement personnalisé, ni publicité, ni profilage ; Umami agit comme sous-traitant (DPA) | rempli |
| Données statistiques anonymes uniquement | aucun identifiant de visiteur envoyé, URL tronquée ; les statistiques ne montrent que des agrégats | rempli |
| Pas de recoupement avec d'autres traitements | les statistiques ne sont croisées avec aucune autre donnée (le site n'en collecte aucune autre) | rempli |
| Pas de suivi global de la navigation | pas de cookie ni d'identifiant partagé entre sites ; envoi limité au domaine `eweezoff.github.io` | rempli |
| Pas de réutilisation par le fournisseur pour son propre compte | engagement contractuel du DPA | rempli (contractuel) |
| Durée de vie des traceurs limitée (13 mois recommandés) | aucun traceur de mesure n'est déposé ; la seule clé stockée (`umami.disabled`) l'est à la demande de l'internaute pour retenir son opposition, ce qui relève des traceurs exemptés de conservation du choix | rempli |
| Conservation des données limitée (25 mois recommandés) | 6 mois | rempli |
| Information et droit d'opposition | politique de confidentialité, bouton « Ne pas être compté », respect de « Do Not Track » | rempli |
| Attention aux transferts hors UE | données en région UE, mais fournisseur américain : un accès depuis les États-Unis reste possible, encadré par les clauses contractuelles types | **point de vigilance** |

**Conclusion.** Nous considérons que la mesure d'audience relève de l'exemption de
consentement : aucun bandeau n'est affiché. Le risque résiduel identifié est la nationalité
américaine du fournisseur ; il est réduit par l'hébergement en région UE, par l'absence
d'identifiant et d'IP dans les données d'analyse, et encadré contractuellement. Pour le
supprimer, il faudrait auto-héberger Umami (logiciel libre, licence MIT) chez un hébergeur
européen, ce que GitHub Pages ne permet pas.

## 6. Limites assumées pour la « visite témoin »

Une visite n'apparaît pas dans les statistiques si le navigateur du visiteur envoie « Do Not
Track », s'il a cliqué sur « Ne pas être compté », ou si un bloqueur de publicité bloque
`cloud.umami.is` ou `gateway.umami.is`. C'est voulu : ces visiteurs ont exprimé leur refus.

## Sources

- Script analysé : https://cloud.umami.is/script.js
- Umami, configuration du traceur : https://docs.umami.is/docs/tracker-configuration
- Umami, confidentialité : https://umami.is/privacy — DPA : https://umami.is/dpa —
  sous-traitants : https://umami.is/subprocessors — offres et conservation :
  https://umami.is/pricing
- CNIL, solutions pour la mesure d'audience :
  https://www.cnil.fr/fr/cookies-solutions-pour-les-outils-de-mesure-daudience
