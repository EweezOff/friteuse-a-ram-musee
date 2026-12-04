// Vérification des sources citées dans les fiches : chaque URL doit répondre et sa page doit
// contenir la « preuve », un extrait qui étaye ce que dit le cartel. Logique pure : la fonction
// qui récupère les pages est passée en paramètre (fetch en vrai, une doublure en test).
const ENTITES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };

// Retire chaque bloc <balise>…</balise> par simple recherche de texte : une expression
// régulière avec répétition paresseuse peut revenir en arrière longuement sur une grosse page.
// Un bloc jamais refermé emporte tout le reste de la page, comme le ferait un navigateur.
export function retirerBloc(html, balise) {
  const minuscules = html.toLowerCase();
  const fermeture = `</${balise}>`;
  let resultat = '';
  let position = 0;
  let debut = minuscules.indexOf(`<${balise}`, position);
  while (debut !== -1) {
    resultat += `${html.slice(position, debut)} `;
    const fin = minuscules.indexOf(fermeture, debut);
    if (fin === -1) return resultat;
    position = fin + fermeture.length;
    debut = minuscules.indexOf(`<${balise}`, position);
  }
  return resultat + html.slice(position);
}

// Remplace chaque balise <…> par une espace, en un seul passage. Un « < » jamais refermé reste
// tel quel, comme du texte.
export function retirerBalises(html) {
  let resultat = '';
  let position = 0;
  let debut = html.indexOf('<');
  while (debut !== -1) {
    const fin = html.indexOf('>', debut);
    if (fin === -1) break;
    resultat += `${html.slice(position, debut)} `;
    position = fin + 1;
    debut = html.indexOf('<', position);
  }
  return resultat + html.slice(position);
}

// Texte lisible d'une page HTML : sans scripts, styles ni balises, entités décodées, espaces
// (insécables compris) ramenés à un seul.
export function texteDePage(html) {
  return retirerBalises(retirerBloc(retirerBloc(html, 'script'), 'style'))
    .replaceAll(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(Number.parseInt(h, 16)))
    .replaceAll(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replaceAll(/&([a-z]+);/gi, (entite, nom) => ENTITES[nom.toLowerCase()] ?? entite)
    .replaceAll(/\s+/g, ' ')
    .trim();
}

// Une source sans preuve (un PDF, dont le texte est compressé) n'est contrôlée qu'en accès.
export async function verifierSource(source, recuperer) {
  let reponse;
  try {
    reponse = await recuperer(source.url);
  } catch (erreur) {
    return { url: source.url, ok: false, raison: `injoignable : ${erreur.message}` };
  }
  if (!reponse.ok) return { url: source.url, ok: false, raison: `statut ${reponse.status}` };
  // 202 sans contenu : le site met la requête en file d'attente (protection anti-robots, comme
  // EUR-Lex). On ne la contourne pas : la preuve est signalée à relire à la main.
  if (reponse.status === 202) {
    return { url: source.url, ok: true, aRevoir: true, raison: 'réponse différée (202) : preuve à relire à la main' };
  }
  if (source.preuve === null) return { url: source.url, ok: true, raison: 'répond (preuve lue à la main)' };
  const texte = texteDePage(await reponse.text()).toLowerCase();
  const trouvee = texte.includes(source.preuve.toLowerCase());
  return { url: source.url, ok: trouvee, raison: trouvee ? 'preuve trouvée' : `preuve absente : « ${source.preuve} »` };
}

// Toutes les sources de toutes les œuvres, l'une après l'autre (pas de rafale vers un site).
export async function verifierToutes(oeuvres, recuperer) {
  const resultats = [];
  for (const oeuvre of oeuvres) {
    for (const source of oeuvre.sources) {
      resultats.push({ oeuvre: oeuvre.id, ...(await verifierSource(source, recuperer)) });
    }
  }
  return resultats;
}
