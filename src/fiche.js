// Fiche détaillée d'une œuvre et permalien #oeuvre-<id>.
// La fiche est un <details> natif : lisible et utilisable au clavier sans script. Le script
// ne fait que l'ouvrir et y placer le focus quand on arrive par un permalien.
import { el, texteCache } from './dom.js';
import { URL_SITE, TEXTE_PARTAGE, liensDePartage, afficherPartage } from './partage.js';

const PREFIXE = 'oeuvre-';

export function ancreOeuvre(id) {
  return `${PREFIXE}${id}`;
}

// Toujours l'adresse publique : on ne partage jamais une copie locale ou Docker.
export function urlOeuvre(id, urlSite = URL_SITE) {
  return `${urlSite}#${ancreOeuvre(id)}`;
}

// '#oeuvre-alphago' → 'alphago' ; tout autre fragment → null.
export function idDepuisHash(hash) {
  const resultat = /^#oeuvre-([a-z0-9-]+)$/.exec(hash ?? '');
  return resultat ? resultat[1] : null;
}

export function texteDePartage(oeuvre) {
  const nature = oeuvre.fiction ? ', fiction' : '';
  return `${oeuvre.titre} (${oeuvre.annee}${nature}) · ${TEXTE_PARTAGE}`;
}

function ligne(doc, terme, definition) {
  return [el(doc, 'dt', '', terme), el(doc, 'dd', '', definition)];
}

export function creerFiche(doc, oeuvre, salle) {
  const fiche = el(doc, 'details', 'fiche');
  // Le titre caché distingue les 16 « Fiche détaillée » dans la liste des contrôles.
  const resume = el(doc, 'summary', 'fiche__resume', 'Fiche détaillée');
  resume.append(texteCache(doc, ` : ${oeuvre.titre}`));

  const infos = el(doc, 'dl', 'fiche__infos');
  infos.append(
    ...ligne(doc, 'Salle', `${salle.numero} · ${salle.titre}`),
    ...ligne(doc, 'Année', String(oeuvre.annee)),
    ...ligne(doc, 'Domaine', oeuvre.domaine),
    ...ligne(doc, 'Nature', oeuvre.fiction ? 'projection fictive' : 'fait vérifié'),
  );
  // Sources primaires, vérifiées en ligne (src/sources.js) ; pour une fiction, elles étayent la
  // « tendance réelle » qui l'ancre dans le présent. Simples liens : rien n'est chargé avant le clic.
  if (oeuvre.sources?.length) {
    const liste = el(doc, 'ul', 'fiche__sources');
    for (const source of oeuvre.sources) {
      const lien = el(doc, 'a', '', source.titre);
      lien.href = source.url;
      const item = el(doc, 'li', '');
      item.append(lien);
      liste.append(item);
    }
    const definition = el(doc, 'dd', '');
    definition.append(liste);
    infos.append(el(doc, 'dt', '', oeuvre.sources.length > 1 ? 'Sources' : 'Source'), definition);
  }

  const url = urlOeuvre(oeuvre.id);
  const permalien = el(doc, 'p', 'fiche__permalien', 'Lien permanent : ');
  const lien = el(doc, 'a', '', url);
  lien.href = `#${ancreOeuvre(oeuvre.id)}`;
  permalien.append(lien);

  const partage = el(doc, 'div', 'fiche__partage');
  const liens = liensDePartage(url, texteDePartage(oeuvre)).map((l) => ({
    ...l,
    precision: ` : ${oeuvre.titre}`,
  }));
  afficherPartage(doc, partage, liens);

  fiche.append(resume, infos, permalien, el(doc, 'p', 'fiche__titre-partage', 'Partager cette œuvre :'), partage);
  return fiche;
}

// Ouvre la fiche visée par le fragment et y place le focus. `reveler` est appelé d'abord si
// l'œuvre est masquée (par exemple par le filtre de domaine). Renvoie true si une fiche s'ouvre.
export function ouvrirFicheDepuisHash(doc, hash, reveler) {
  const id = idDepuisHash(hash);
  const carte = id && doc.getElementById(ancreOeuvre(id));
  if (!carte) return false;
  if (carte.closest('[hidden]')) reveler?.();
  carte.querySelector('details.fiche').open = true;
  carte.focus();
  return true;
}
