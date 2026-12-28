// Direction artistique : une carte de bar imprimée. Papier chaud, encre bordeaux, filets fins
// à la place des boîtes et des ombres, angles presque droits, titres en serif d'affichage.

export const C = {
  bg: '#FBF8F6',
  card: '#FFFFFF',
  cardAlt: '#F8F1F1',
  border: '#E3D5D2',
  text: '#26161B',
  muted: '#6F5C62',
  accent: '#7A1F3D',
  accentDeep: '#56122A',
  /** Fond teinté pour pastilles et étiquettes. */
  accentDark: '#F6E7EB',
  onAccent: '#FFFFFF',
  danger: '#B3261E',
  green: '#2E7D5B',
  greenSoft: '#E6F3EC',
  dangerSoft: '#FBE9E7',
  /** Touche de champagne, réservée aux détails précieux. */
  or: '#C2A06A',
};

/** Dégradés bordeaux : du plus lumineux au plus profond. */
export const DEGRADE = ['#9A2B50', '#7A1F3D', '#4E0F25'] as const;
export const DEGRADE_SCENE = ['#8B2648', '#5A1430', '#2E0915'] as const;

export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };

export const R = { sm: 4, md: 6, lg: 8, pill: 999 };

export const F = { display: 'DMSerifDisplay_400Regular' };

/** À partir de cette largeur : menu en haut de page et fiches sur deux colonnes. */
export const GRAND_ECRAN = 900;
export const LARGEUR = 1080;
