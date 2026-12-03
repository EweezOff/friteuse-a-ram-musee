// Partage par simples liens d'intention : aucun script ni widget tiers. Rien ne part vers
// un réseau social tant que l'internaute ne clique pas, et la page n'envoie pas de référent
// (meta referrer « no-referrer »).
export const URL_SITE = 'https://eweezoff.github.io/friteuse-a-ram-musee/';
export const TEXTE_PARTAGE = 'Musée des réussites du numérique et de l’IA (2006-2046)';

// URL canonique (et non location.href) : on ne partage jamais une adresse locale ou Docker.
export function liensDePartage(url, texte) {
  const enc = encodeURIComponent;
  return [
    {
      libelle: 'Partager sur Bluesky',
      href: `https://bsky.app/intent/compose?text=${enc(`${texte} ${url}`)}`,
    },
    {
      libelle: 'Partager sur LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`,
    },
    {
      libelle: 'Envoyer par courriel',
      href: `mailto:?subject=${enc(texte)}&body=${enc(url)}`,
    },
  ];
}

export function afficherPartage(doc, conteneur, liens) {
  const liste = doc.createElement('ul');
  liste.className = 'partage__liste';
  for (const { libelle, href } of liens) {
    const lien = doc.createElement('a');
    lien.href = href;
    lien.textContent = libelle;
    lien.rel = 'noreferrer';
    const li = doc.createElement('li');
    li.append(lien);
    liste.append(li);
  }
  conteneur.replaceChildren(liste);
}
