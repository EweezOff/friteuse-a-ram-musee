// Opposition à la mesure d'audience. Le script Umami ne compte plus aucune visite tant
// que localStorage contient une valeur non vide sous la clé « umami.disabled »
// (vérifié dans son code source). On écrit « 1 » pour s'opposer et on SUPPRIME la clé
// pour revenir en arrière : même « 0 » serait lu comme une opposition.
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

const TEXTES = {
  compte: {
    bouton: 'Ne pas être compté',
    etat: 'Vos visites sont comptées de façon anonyme.',
  },
  oppose: {
    bouton: 'Être de nouveau compté',
    etat: 'Vos visites ne sont plus comptées sur ce navigateur.',
  },
  // Le terme anglais est isolé pour être balisé lang="en" (RGAA 8.7).
  indisponible: [
    'Le stockage local de votre navigateur est bloqué : impossible d’y enregistrer votre opposition. Activez « ',
    'Do Not Track',
    ' » ou un bloqueur pour ne pas être compté.',
  ],
  echec: 'Votre choix n’a pas pu être enregistré (stockage local refusé).',
};

// Bouton (et non lien) : il déclenche une action, il ne mène nulle part.
export function monterOpposition(doc, conteneur, stockage) {
  const etat = doc.createElement('span');
  etat.className = 'opposition__etat';
  etat.setAttribute('aria-live', 'polite');

  if (!stockage) {
    const [debut, terme, fin] = TEXTES.indisponible;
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
    const textes = estOppose(stockage) ? TEXTES.oppose : TEXTES.compte;
    bouton.textContent = textes.bouton;
    etat.textContent = textes.etat;
  }

  bouton.addEventListener('click', () => {
    try {
      definirOpposition(stockage, !estOppose(stockage));
      afficher();
    } catch {
      etat.textContent = TEXTES.echec;
    }
  });

  conteneur.replaceChildren(bouton, ' ', etat);
  afficher();
}
