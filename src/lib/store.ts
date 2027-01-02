import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { PRODUITS, PRODUIT_PAR_ID, type Produit } from '../data/cocktails/mercuriale';
import type { Fiche, Ingredient } from '../data/types';

/** Petit magasin persistant : une valeur JSON par clé, relue au démarrage. */
function creerMagasin<T>(cle: string, initial: T, valide: (v: unknown) => boolean) {
  let valeur = initial;
  let charge = false;
  const abonnes = new Set<() => void>();
  const notifier = () => abonnes.forEach((f) => f());
  const sAbonner = (f: () => void) => {
    abonnes.add(f);
    return () => abonnes.delete(f);
  };

  const lecture = (async () => {
    try {
      const brut = await AsyncStorage.getItem(cle);
      const lu = brut ? JSON.parse(brut) : null;
      if (lu != null && valide(lu)) valeur = lu as T;
    } catch {
      // Stockage illisible : on garde la valeur initiale plutôt que de bloquer l'application.
    }
    charge = true;
    notifier();
  })();

  return {
    lire: () => valeur,
    /** Résolue quand la lecture initiale est finie. */
    pret: lecture,
    /**
     * Applique une modification et l'enregistre. Tant que la lecture initiale n'est pas finie, la modification
     * attend : sinon elle partirait d'une valeur vide et effacerait les données déjà enregistrées.
     */
    async modifier(f: (v: T) => T) {
      if (!charge) await lecture;
      valeur = f(valeur);
      notifier();
      await AsyncStorage.setItem(cle, JSON.stringify(valeur));
    },
    use(): { valeur: T; charge: boolean } {
      const v = useSyncExternalStore(sAbonner, () => valeur, () => valeur);
      const c = useSyncExternalStore(sAbonner, () => charge, () => charge);
      return { valeur: v, charge: c };
    },
  };
}

// Stockage plein ou indisponible : la modification reste visible jusqu'à la fermeture de l'application.
const ignorer = () => {};

// ───────────── Fiches personnelles ─────────────

const magasinFiches = creerMagasin<Fiche[]>('fiches.v1', [], Array.isArray);

export function enregistrerFiche(f: Fiche) {
  const maj = { ...f, updatedAt: Date.now() };
  return magasinFiches.modifier((fiches) =>
    fiches.some((x) => x.id === f.id) ? fiches.map((x) => (x.id === f.id ? maj : x)) : [maj, ...fiches],
  );
}

export const supprimerFiche = (id: string) => magasinFiches.modifier((fiches) => fiches.filter((x) => x.id !== id)).catch(ignorer);

export const nouvelId = () => `f${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function useFiches(): { fiches: Fiche[]; charge: boolean } {
  const { valeur, charge } = magasinFiches.use();
  return { fiches: valeur, charge };
}

// ───────────── Favoris du socle ─────────────

const magasinFavoris = creerMagasin<string[]>('favoris.v1', [], Array.isArray);

export const useFavoris = () => magasinFavoris.use().valeur;

export function basculerFavori(id: string) {
  return magasinFavoris.modifier((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])).catch(ignorer);
}

// ───────────── Mercuriale personnelle ─────────────

export type Mercuriale = {
  /** Prix et TAV saisis par l'utilisateur pour les produits du catalogue. */
  surcharges: Record<string, { prix?: number; tav?: number }>;
  /** Produits ajoutés par l'utilisateur. */
  perso: Produit[];
};

const magasinMercuriale = creerMagasin<Mercuriale>(
  'mercuriale.v1',
  { surcharges: {}, perso: [] },
  (v) => typeof v === 'object' && v !== null && 'surcharges' in v && 'perso' in v,
);

const modifierMercuriale = (f: (m: Mercuriale) => Mercuriale) => magasinMercuriale.modifier(f).catch(ignorer);

const fusionner = (m: Mercuriale): Produit[] => [
  ...PRODUITS.map((p) => ({ ...p, ...m.surcharges[p.id] })),
  ...m.perso,
];

export function useMercuriale(): { mercuriale: Mercuriale; catalogue: Produit[]; charge: boolean } {
  const { valeur, charge } = magasinMercuriale.use();
  return { mercuriale: valeur, catalogue: fusionner(valeur), charge };
}

export function surchargerProduit(id: string, patch: { prix?: number; tav?: number } | null) {
  return modifierMercuriale((m) => {
    const surcharges = { ...m.surcharges };
    if (patch === null) delete surcharges[id];
    else surcharges[id] = { ...surcharges[id], ...patch };
    return { ...m, surcharges };
  });
}

export function ajouterProduit(p: Produit) {
  return modifierMercuriale((m) => ({ ...m, perso: [...m.perso, p] }));
}

export function majProduitPerso(id: string, patch: Partial<Produit>) {
  return modifierMercuriale((m) => ({ ...m, perso: m.perso.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
}

export function supprimerProduit(id: string) {
  return modifierMercuriale((m) => ({ ...m, perso: m.perso.filter((p) => p.id !== id) }));
}

/** Applique les prix et TAV de la mercuriale personnelle aux ingrédients issus du catalogue. */
export function appliquerMercuriale(ingredients: Ingredient[]): Ingredient[] {
  const { surcharges } = magasinMercuriale.lire();
  return ingredients.map((i) => {
    const s = i.pid ? surcharges[i.pid] : undefined;
    if (!s || !i.pid || !PRODUIT_PAR_ID[i.pid]) return { ...i };
    return { ...i, prix: s.prix ?? i.prix, tav: s.tav ?? i.tav };
  });
}

// ───────────── Sauvegarde ─────────────

export type Donnees = { fiches: Fiche[]; favoris: string[]; mercuriale: Mercuriale };

export async function lireDonnees(): Promise<Donnees> {
  await Promise.all([magasinFiches.pret, magasinFavoris.pret, magasinMercuriale.pret]);
  return { fiches: magasinFiches.lire(), favoris: magasinFavoris.lire(), mercuriale: magasinMercuriale.lire() };
}

/** Ajoute des données à celles présentes ; à identifiant égal, la version restaurée l'emporte. */
export async function restaurerDonnees(d: Donnees) {
  const fusion = <T extends { id: string }>(anciens: T[], nouveaux: T[]) => {
    const ids = new Set(nouveaux.map((x) => x.id));
    return [...nouveaux, ...anciens.filter((x) => !ids.has(x.id))];
  };
  await magasinFiches.modifier((f) => fusion(f, d.fiches));
  await magasinFavoris.modifier((f) => [...new Set([...f, ...d.favoris])]);
  await magasinMercuriale.modifier((m) => ({
    surcharges: { ...m.surcharges, ...d.mercuriale.surcharges },
    perso: fusion(m.perso, d.mercuriale.perso),
  }));
}

// ───────────── Niveau de détail de la culture produits ─────────────

export type NiveauDetail = 'essentiel' | 'standard' | 'complet';

export const NIVEAUX: { v: NiveauDetail; l: string }[] = [
  { v: 'essentiel', l: 'Essentiel' },
  { v: 'standard', l: 'Standard' },
  { v: 'complet', l: 'Complet' },
];

const magasinNiveau = creerMagasin<NiveauDetail>('niveauDetail.v1', 'standard', (v) =>
  ['essentiel', 'standard', 'complet'].includes(v as string),
);

export const useNiveauDetail = () => magasinNiveau.use().valeur;
export const choisirNiveauDetail = (n: NiveauDetail) => magasinNiveau.modifier(() => n).catch(ignorer);
