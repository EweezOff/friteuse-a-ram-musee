// Fiche détaillée d'une œuvre et permalien #oeuvre-<id>.
// La fiche est un <details> natif : lisible et utilisable au clavier sans script. Le script
// ne fait que l'ouvrir et y placer le focus quand on arrive par un permalien.
import { el, texteCache } from './dom.js';
import { URL_SITE, liensDePartage, afficherPartage } from './partage.js';
import { TEXTES } from './textes.js';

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

export function texteDePartage(oeuvre, t = TEXTES.fr) {
  const nature = oeuvre.fiction ? ', fiction' : '';
  return `${oeuvre.titre} (${oeuvre.annee}${nature}) · ${t.textePartage}`;
}

function ligne(doc, terme, definition) {
  return [el(doc, 'dt', '', terme), el(doc, 'dd', '', definition)];
}

export function creerFiche(doc, oeuvre, salle, t = TEXTES.fr) {
  const fiche = el(doc, 'details', 'fiche');
  // Le titre caché distingue les 16 « Fiche détaillée » dans la liste des contrôles.
  const resume = el(doc, 'summary', 'fiche__resume', t.fiche.resume);
  resume.append(texteCache(doc, t.precision(oeuvre.titre)));

  const infos = el(doc, 'dl', 'fiche__infos');
  infos.append(
    ...ligne(doc, t.fiche.salle, `${salle.numero} · ${salle.titre}`),
    ...ligne(doc, t.fiche.annee, String(oeuvre.annee)),
    ...ligne(doc, t.fiche.domaine, oeuvre.domaine),
    ...ligne(doc, t.fiche.nature, oeuvre.fiction ? t.fiche.fiction : t.fiche.reel),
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
    infos.append(el(doc, 'dt', '', oeuvre.sources.length > 1 ? t.fiche.sources : t.fiche.source), definition);
  }

  const url = urlOeuvre(oeuvre.id, t.urlSite);
  const permalien = el(doc, 'p', 'fiche__permalien', t.fiche.lienPermanent);
  const lien = el(doc, 'a', '', url);
  lien.href = `#${ancreOeuvre(oeuvre.id)}`;
  permalien.append(lien);

  const partage = el(doc, 'div', 'fiche__partage');
  const liens = liensDePartage(url, texteDePartage(oeuvre, t), t).map((l) => ({
    ...l,
    precision: t.precision(oeuvre.titre),
  }));
  afficherPartage(doc, partage, liens);

  fiche.append(resume, infos, permalien, el(doc, 'p', 'fiche__titre-partage', t.fiche.partager), partage);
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
