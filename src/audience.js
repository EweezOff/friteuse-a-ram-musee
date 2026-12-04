// Opposition à la mesure d'audience. Le script Umami ne compte plus aucune visite tant
// que localStorage contient une valeur non vide sous la clé « umami.disabled »
// (vérifié dans son code source). On écrit « 1 » pour s'opposer et on SUPPRIME la clé
// pour revenir en arrière : même « 0 » serait lu comme une opposition.
import { TEXTES } from './textes.js';

export const CLE_OPPOSITION = 'umami.disabled';

// localStorage peut manquer ou lever une exception (stockage bloqué par le navigateur).
export function stockageLocal(fenetre) {
  try {
    return fenetre.localStorage ?? null;
  } catch {
    return null;
  }
}

export function estOppose(stockage) {
  return Boolean(stockage.getItem(CLE_OPPOSITION));
}

export function definirOpposition(stockage, oppose) {
  if (oppose) stockage.setItem(CLE_OPPOSITION, '1');
  else stockage.removeItem(CLE_OPPOSITION);
}

// Bouton (et non lien) : il déclenche une action, il ne mène nulle part.
export function monterOpposition(doc, conteneur, stockage, { audience } = TEXTES.fr) {
  const etat = doc.createElement('span');
  etat.className = 'opposition__etat';
  etat.setAttribute('aria-live', 'polite');

  if (!stockage) {
    const [debut, terme, fin] = audience.indisponible;
    const anglais = doc.createElement('span');
    anglais.lang = 'en';
    anglais.textContent = terme;
    etat.append(debut, anglais, fin);
    conteneur.replaceChildren(etat);
    return;
  }

  const bouton = doc.createElement('button');
  bouton.type = 'button';
  bouton.className = 'opposition__bouton';

  function afficher() {
    const textes = estOppose(stockage) ? audience.oppose : audience.compte;
    bouton.textContent = textes.bouton;
    etat.textContent = textes.etat;
  }

  bouton.addEventListener('click', () => {
    try {
      definirOpposition(stockage, !estOppose(stockage));
      afficher();
    } catch {
      etat.textContent = audience.echec;
    }
  });

  conteneur.replaceChildren(bouton, ' ', etat);
  afficher();
}
