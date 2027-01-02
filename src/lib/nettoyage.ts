// Contrôle des données lues dans un fichier de sauvegarde : il peut être abîmé ou venir de quelqu'un d'autre.

import { UNITES, type Produit } from '../data/cocktails/mercuriale';
import { LIB_GLACE, LIB_METHODE, LIB_TYPE, type Fiche } from '../data/types';
import type { Mercuriale } from './store';

type Objet = Record<string, unknown>;
const objet = (v: unknown): Objet => (typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Objet) : {});
const liste = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const texte = (v: unknown) => (typeof v === 'string' ? v : '');
const textes = (v: unknown) => liste(v).filter((x): x is string => typeof x === 'string');
const nombre = (v: unknown, defaut: number, max = 1e6) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(0, v)) : defaut;
const parmi = <T extends string>(v: unknown, choix: Record<T, unknown>, defaut: T): T =>
  typeof v === 'string' && Object.hasOwn(choix, v) ? (v as T) : defaut;
const unite = (v: unknown) => UNITES.find((u) => u === v) ?? 'ml';

export function nettoyerFiche(v: unknown): Fiche | null {
  const f = objet(v);
  if (!texte(f.id) || !texte(f.nom)) return null;
  return {
    id: texte(f.id),
    source: 'perso',
    nom: texte(f.nom),
    descripteurs: texte(f.descripteurs),
    historique: texte(f.historique),
    type: parmi(f.type, LIB_TYPE, 'allday'),
    methode: parmi(f.methode, LIB_METHODE, 'shaker'),
    verre: texte(f.verre) || 'Coupe',
    glace: parmi(f.glace, LIB_GLACE, 'sans'),
    ingredients: liste(f.ingredients).map((x) => {
      const i = objet(x);
      return {
        nom: texte(i.nom),
        qte: i.qte === null ? null : nombre(i.qte, 0),
        unite: unite(i.unite),
        tav: nombre(i.tav, 0, 100),
        prix: nombre(i.prix, 0),
        ...(texte(i.pid) ? { pid: texte(i.pid) } : {}),
      };
    }),
    garniture: texte(f.garniture),
    technique: textes(f.technique),
    variantes: liste(f.variantes).map((x) => ({ nom: texte(objet(x).nom), texte: texte(objet(x).texte) })),
    nb: textes(f.nb),
    notes: texte(f.notes),
    ratio: Math.max(1, nombre(f.ratio, 20, 100)),
    ...(texte(f.baseId) ? { baseId: texte(f.baseId) } : {}),
    ...(typeof f.updatedAt === 'number' ? { updatedAt: f.updatedAt } : {}),
    ...(/^#[0-9a-f]{6}$/i.test(texte(f.couleur)) ? { couleur: texte(f.couleur) } : {}),
    ...(Array.isArray(f.decor) ? { decor: textes(f.decor) } : {}),
  };
}

export function nettoyerMercuriale(v: unknown): Mercuriale {
  const m = objet(v);
  const surcharges: Mercuriale['surcharges'] = {};
  for (const [id, x] of Object.entries(objet(m.surcharges))) {
    const s = objet(x);
    surcharges[id] = {
      ...(typeof s.prix === 'number' ? { prix: nombre(s.prix, 0) } : {}),
      ...(typeof s.tav === 'number' ? { tav: nombre(s.tav, 0, 100) } : {}),
    };
  }
  const perso = liste(m.perso).flatMap((x): Produit[] => {
    const p = objet(x);
    if (!texte(p.id) || !texte(p.nom)) return [];
    return [{ id: texte(p.id), nom: texte(p.nom), famille: texte(p.famille), tav: nombre(p.tav, 0, 100), prix: nombre(p.prix, 0), unite: unite(p.unite), dose: nombre(p.dose, 0) }];
  });
  return { surcharges, perso };
}
