// Titre et description de chaque page du site : utilisés dans l'onglet du navigateur, par les moteurs de
// recherche et dans les aperçus de lien (scripts/publier.ts).

import { ALCOOLS, ARTICLES } from '../data/produits/alcools';
import { TOUS_COCKTAILS } from '../data/cocktails/tousCocktails';

export type InfosPage = { titre: string; description: string };

export const ACCUEIL: InfosPage = {
  titre: 'Knowtail · Cocktails, fiches techniques et culture bar',
  description:
    'Le site gratuit des professionnels et apprentis du bar : 104 cocktails officiels, culture produits, matériel, fiches techniques chiffrées et quiz.',
};

const FIXES: Record<string, InfosPage> = {
  '/': ACCUEIL,
  '/fiches': { titre: 'Mes fiches', description: 'Créez vos fiches techniques de cocktails : TAV, coût matière et prix de vente calculés en direct, export PDF.' },
  '/culture': { titre: 'Culture', description: 'Culture produits, culture bar, matériel, maisons et marques, et guide du socle des cocktails.' },
  '/outils': { titre: 'Outils', description: 'Quiz, mercuriale personnelle et calculateurs pour le bar.' },
  '/produits': { titre: 'Culture produits', description: 'Spiritueux, liqueurs, vins, bières, produits frais et acides : histoire, élaboration, arômes, maisons et cartes.' },
  '/culture-bar': { titre: 'Culture bar', description: 'L’histoire du cocktail, ses grandes figures, ses bars mythiques, ses livres et le métier de barman.' },
  '/marques': { titre: 'Maisons et marques', description: 'Histoire, dates clés et marques des grandes sociétés du bar et des spiritueux.' },
  '/materiel': { titre: 'Matériel de bar', description: 'Outils et verres du bar illustrés : à quoi ils servent et comment s’en servir.' },
  '/guide': { titre: 'Guide du socle', description: 'Bonnes pratiques, familles, méthodes, calcul du TAV et lexique professionnel du bar.' },
  '/credits': { titre: 'Sources et crédits', description: 'Documents, sites et photos utilisés par Knowtail.' },
  '/editeur': { titre: 'Fiche technique', description: 'Composez une fiche technique de cocktail chiffrée.' },
  '/outils/quiz': { titre: 'Quiz du bar', description: 'Testez vos connaissances : cocktails, produits, matériel, culture bar, histoire, lexique et marques.' },
  '/outils/calculs': { titre: 'Calculateurs', description: 'Coût d’une dose, prix de vente et conversions ml, cl et oz.' },
  '/outils/mercuriale': { titre: 'Ma mercuriale', description: 'Vos prix d’achat et TAV, repris dans vos fiches techniques.' },
};

/** Pages proposées aux moteurs de recherche : l'éditeur, vide sans données personnelles, n'en fait pas partie. */
export const ROUTES_PUBLIQUES = [
  ...Object.keys(FIXES).filter((r) => r !== '/editeur'),
  ...TOUS_COCKTAILS.map((c) => `/cocktail/${c.id}`),
  ...ALCOOLS.map((a) => `/alcool/${a.id}`),
  ...ARTICLES.map((a) => `/article/${a.id}`),
];

/** Adresses déjà diffusées, renvoyées vers la page qui les remplace. */
export const REDIRECTIONS: Record<string, string> = { '/partenaires': '/marques', '/outils/quiz-maf': '/outils/quiz' };

/** Renvoie null pour une adresse inconnue ou une fiche personnelle. */
export function infosPage(chemin: string): InfosPage | null {
  const route = chemin.replace(/\/+$/, '') || '/';
  if (FIXES[route]) return FIXES[route];
  const [, type, id] = route.split('/');
  if (type === 'cocktail') {
    const c = TOUS_COCKTAILS.find((x) => x.id === id);
    if (!c) return null;
    return {
      titre: `${c.nom} : recette et histoire`,
      description: `${c.nom}, ${c.source === 'iba' ? 'classique IBA' : 'cocktail du socle'} : ${c.ingredients.map((i) => i.nom).join(', ')}. ${c.descripteurs}. Recette en ml, technique, verre et garniture.`,
    };
  }
  if (type === 'alcool') {
    const a = ALCOOLS.find((x) => x.id === id);
    return a ? { titre: `${a.nom} : histoire, élaboration et marques`, description: a.accroche } : null;
  }
  if (type === 'article') {
    const a = ARTICLES.find((x) => x.id === id);
    return a ? { titre: id === 'acides' ? 'Les acides au bar : goût et dosage' : a.titre, description: a.accroche } : null;
  }
  return null;
}

export const titreComplet = (i: InfosPage) => (i.titre.startsWith('Knowtail') ? i.titre : `${i.titre} · Knowtail`);
