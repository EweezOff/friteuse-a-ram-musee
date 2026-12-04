# Rendu national · Nuit de l'Info 2026

**Équipe « Friteuse à RAM »** · projet : *Musée des réussites du numérique et de l'IA (2006-2046)*

- Site : https://eweezoff.github.io/friteuse-a-ram-musee/
- Dépôt : https://github.com/EweezOff/friteuse-a-ram-musee
- Image Docker : `ghcr.io/eweezoff/friteuse-a-ram-musee:latest`

## Pitch

Le numérique a ses catastrophes, il a aussi ses réussites : nous leur avons ouvert un musée.
Cinq salles parcourent quarante ans, du smartphone et du cloud à l'IA générative,
d'AlphaFold au chiffrement de bout en bout et à la fin du mot de passe. Seize œuvres,
chacune datée, sourcée et rédigée au ton factuel d'un cartel de musée. Chaque salle a sa
propre identité : une couleur, un emblème dessiné à la main, un cartel d'entrée. La
cinquième salle, l'aile 2046, expose quatre projections plausibles, ancrées dans des
tendances réelles et signalées comme fictions par un badge : on ne confond jamais le vrai et
l'imaginé. Une visite guidée mène d'une œuvre phare à l'autre, salle par salle, avec sa
progression visible, et se termine par un quiz de sortie corrigé dans le navigateur, sans
rien enregistrer. Un filtre trie par domaine, chaque œuvre a sa fiche, ses sources vérifiées
en ligne et son lien permanent à partager. Le musée est ouvert à toutes et tous : il existe en
français et en anglais, ses cartels se lisent à voix haute avec une voix installée sur
l'appareil (rien n'est envoyé), il se visite au clavier comme au lecteur d'écran, ne pose aucun
cookie, et compte ses visiteurs sans les suivre. Il tient dans une image Docker d'environ
80 Ko à télécharger (35 Ko avec notre propre serveur écrit en C), construite sans Internet.

## Captures

Prises dans Chromium sur le site construit (1280 × 800, mobile 390 × 844), dans
`docs/rendus/captures/` :

| Capture | Ce qu'elle montre |
| --- | --- |
| `01-accueil.png` | L'entrée du musée, le sélecteur de langue et la visite guidée. |
| `02-visite-guidee.png` | Une étape de la visite : pastilles de progression, cartel et emblème de la salle. |
| `03-salle-et-fiche.png` | Une fiche ouverte par permalien : sources, lien permanent, partage. |
| `04-aile-2046-fiction.png` | L'aile 2046, ses fictions signalées et la lecture audio du cartel. |
| `05-quiz-corrige.png` | Le quiz de sortie corrigé, chaque correction menant à son œuvre. |
| `06-version-anglaise.png` | La version anglaise, sous `/en/`. |
| `07-mobile.png` | L'accueil sur téléphone. |
| `08-confidentialite.png` | La politique de confidentialité. |
| `09-a-propos.png` | La page « à propos » : équipe, défis relevés, choix techniques. |

## Choix techniques

| Choix | Pourquoi |
| --- | --- |
| Emblèmes SVG dessinés à la main, construits par le script en `currentColor` | Une identité par salle pour quelques centaines d'octets, sans image ni ressource externe. |
| Transitions par l'API Web Animations, coupées sous `prefers-reduced-motion` | Une visite vivante, sans gêner les personnes sensibles au mouvement. |
| Quiz en boutons radio natifs, chaque bonne réponse étayée par le catalogue (test) | Accessible sans effort, et incapable de contredire le musée. |
| Version anglaise sous `/en/`, `hreflang`, sélecteur de langue en simple lien | La langue est dans l'adresse : rien à mémoriser, chaque page est partageable dans sa langue. |
| Catalogue anglais construit à partir du français (seuls les mots changent) | Mêmes années, mêmes sources, mêmes bonnes réponses : une traduction ne peut pas dire autre chose. |
| Lecture audio par `speechSynthesis`, voix locales seulement | Accessible sans service tiers : les voix « en ligne » enverraient le texte, elles sont écartées. |
| Budget de performance testé (poids gzip, LCP, CLS, temps de blocage, DOM) | Le site reste léger : un ajout trop lourd fait échouer le build. |
| HTML, CSS et JavaScript sans framework, Vite pour le build | Un site de contenu n'a pas besoin de plus ; environ 14 Ko de JavaScript compressé pour l'accueil. |
| Contenu dans `src/catalogue.js`, rendu par le DOM (`textContent`) | Une seule source de vérité, aucun `innerHTML` : pas d'injection possible. |
| Vitest + jsdom, couverture LCOV à 100 % | Quality Gate SonarCloud vert à chaque push depuis 22 h 58 ; son seul passage au rouge, corrigé en douze minutes, est dans `docs/rendus/journal-jidoka.md` (défi Toyota). |
| Tests Chromium (Playwright + axe-core) sur le site construit | Accessibilité WCAG 2.2 AA vérifiée, et preuve que seul Umami est contacté. |
| Umami Cloud, sans cookie, Do Not Track respecté, bouton d'opposition | Mesure d'audience exemptée de consentement, documentée et testée (défi « Conforme by design »). |
| Partage par liens d'intention, polices système, image de partage auto-hébergée | Aucune ressource tierce chargée par le visiteur. |
| Image `FROM scratch` + busybox réduit au seul `httpd`, utilisateur `nobody` ; variante `:drame` avec notre serveur C sans libc | Image minimale, sans shell, construite avec `--network=none` (défi « dRAMe de la pénurie »). |
| Actions GitHub épinglées par SHA, `npm ci --ignore-scripts` | Chaîne d'approvisionnement maîtrisée. |
| Une seule dépendance de production, `clsx` (épinglée, sans dépendance, 0 vulnérabilité), ajoutée à la demande des organisateurs ([#108](https://github.com/Haingue/nuitdelinfo2026/issues/108)) | Elle sert vraiment (classes conditionnelles), coûte 385 octets et ne fait aucun appel réseau. |

## Défis suivis

- **Toyota (TPS)** : Quality Gate SonarCloud, couverture, commits petits et réguliers ; les
  arrêts réels de la nuit et leurs corrections sont dans `docs/rendus/journal-jidoka.md`.
- **Conforme by design** : mentions légales, politique de confidentialité, registre des
  traitements et dossier PDF (`docs/dossier-conformite.pdf`), tenus cohérents par des tests.
- **Le dRAMe de la pénurie** : voir `docs/rendus/mail-defi-drame.md`.
