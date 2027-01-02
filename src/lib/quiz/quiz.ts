import { normaliser } from '../texte';
import { ALCOOLS } from '../../data/produits/alcools';
import { COCKTAILS } from '../../data/cocktails/cocktails';
import { COCKTAILS_HS } from '../../data/cocktails/cocktailsHorsSocle';
import { BARS, FIGURES, LIVRES } from '../../data/culture/cultureBar';
import { FAMILLES, LEXIQUE } from '../../data/culture/guide';
import { MAISONS } from '../../data/marques/maisons';
import { OUTILS, VERRERIE_DETAIL } from '../../data/culture/materiel';
import { BANQUE_HISTOIRE, BANQUE_PRODUITS, LIENS_SUJETS, NOMS_SUJETS, type QuestionBanque } from '../../data/quiz/banqueQuiz';
import { BANQUE_SOCLE, PLUS_HISTOIRE, PLUS_PRODUITS } from '../../data/quiz/banqueQuizPlus';
import { PLUS_CIBLE } from '../../data/quiz/banqueQuizCible';
import { categorieDe } from '../calc';
import { LIB_CATEGORIE, LIB_GLACE, LIB_METHODE, LIB_TYPE, VERRES, type Fiche } from '../../data/types';
import { QUESTIONS_MARQUES } from './quizMarques';
import { GENERE_ABF, GENERE_FRISE, questionChronologie } from './quizGenere';

export type Theme = 'tout' | 'socle' | 'iba' | 'produits' | 'materiel' | 'culture' | 'histoire' | 'lexique' | 'marques';

export const THEMES: { v: Theme; l: string }[] = [
  { v: 'tout', l: 'Tout' },
  { v: 'socle', l: 'Socle' },
  { v: 'iba', l: 'Classiques IBA' },
  { v: 'produits', l: 'Produits' },
  { v: 'materiel', l: 'Matériel' },
  { v: 'culture', l: 'Culture bar' },
  { v: 'histoire', l: 'Histoire' },
  { v: 'lexique', l: 'Lexique' },
  { v: 'marques', l: 'Marques' },
];

export type Question = {
  theme: Exclude<Theme, 'tout'>;
  enonce: string;
  choix: string[];
  bonne: string;
  /** Ce qu'il faut revoir en cas d'erreur, et où. */
  sujet: string;
  /** Sujet affiché au-dessus de la question (produit, cocktail) quand il ne trahit pas la réponse. */
  rubrique?: string;
  /** Page où revoir la notion ; vide s'il n'y en a pas. */
  lien: string;
  /** Source et explication affichées après la réponse. */
  source?: string;
  explication?: string;
};

const hasard = (n: number) => Math.floor(Math.random() * n);

export function melanger<T>(t: T[]): T[] {
  const a = [...t];
  for (let i = a.length - 1; i > 0; i--) {
    const j = hasard(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Complète la bonne réponse par des leurres distincts, puis mélange. */
function choix(bonne: string, leurres: string[], n = 4): string[] {
  const uniques = [...new Set(leurres)].filter((l) => l !== bonne);
  return melanger([bonne, ...melanger(uniques).slice(0, n - 1)]);
}

// N'affiche le sujet que s'il ne figure dans aucun des choix (sinon il donnerait la réponse).
function avecRubrique(q: Question, rubrique: string): Question {
  const r = rubrique.toLowerCase();
  return q.choix.some((c) => c.toLowerCase().includes(r)) ? q : { ...q, rubrique };
}

const maj = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const min = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

// ───────────── Socle ─────────────

type Gen<T> = (x: T) => Omit<Question, 'theme' | 'sujet' | 'lien'> | null;

// Élision devant une voyelle : « de l’Americano », « l’Old-Fashioned ».
const voyelle = (nom: string) => /^[aeiouàâéèêëîïôûù]/i.test(nom);
const le = (nom: string) => (voyelle(nom) ? `l’${nom}` : `le ${nom}`);
const de = (nom: string) => (voyelle(nom) ? `de l’${nom}` : `du ${nom}`);
const a = (nom: string) => (voyelle(nom) ? `à l’${nom}` : `au ${nom}`);

// Mots significatifs d'un ingrédient, les synonymes étant ramenés à un même mot.
const SYNONYMES: [RegExp, string][] = [
  [/\b(rum|ron|cachaca)\b/g, 'rhum'],
  [/\b(whiskey|bourbon|rye|scotch)\b/g, 'whisky'],
  [/\b(cognac|armagnac)\b/g, 'brandy'],
  [/\b(champagne|prosecco|cremant|effervescent)\b/g, 'bulles'],
  [/\b(cointreau|curacao|triple sec)\b/g, 'triplesec'],
  [/\b(bitters?|campari)\b/g, 'bitter'],
  [/\boeufs?\b/g, 'oeuf'],
];
const VIDES = new Set(['jus', 'sirop', 'eau', 'liqueur', 'puree', 'nectar', 'autre', 'des', 'aux', 'une', 'quelques', 'gouttes', 'facultatif', 'blanc', 'rouge', 'vert', 'brune']);
const mots = (nom: string) =>
  SYNONYMES.reduce((t, [r, m]) => t.replace(r, m), normaliser(nom))
    .split(/[^a-z0-9]+/)
    .filter((m) => m.length > 2 && !VIDES.has(m));

/** Vrai si l'ingrédient ressemble trop à l'un de ceux de la recette (« Dry gin » et « Gin ») pour servir de mauvaise réponse. */
const proche = (nom: string, recette: { nom: string }[]) => {
  const presents = new Set(recette.flatMap((i) => mots(i.nom)));
  return /spiritueux/i.test(nom) || presents.has('spiritueux') || mots(nom).some((m) => presents.has(m));
};

/** Vrai si l'énoncé contient déjà la bonne réponse (« Dans quel verre sert-on le Mint Julep ? » → Julep). */
const trahit = (q: Pick<Question, 'enonce' | 'bonne' | 'choix'>) =>
  q.choix.length > 2 && q.bonne.length > 2 && q.enonce.toLowerCase().includes(q.bonne.toLowerCase());

// Chaque générateur reçoit le cocktail et la liste où piocher les leurres (socle ou classiques IBA).
const GEN_SOCLE: ((c: Fiche, pool: Fiche[]) => ReturnType<Gen<Fiche>>)[] = [
  (c, pool) => ({
    enonce: `Quelle est la méthode de réalisation ${de(c.nom)} ?`,
    bonne: LIB_METHODE[c.methode],
    choix: melanger(Object.values(LIB_METHODE)),
  }),
  (c, pool) => ({
    enonce: `Dans quel verre sert-on ${le(c.nom)} ?`,
    bonne: c.verre,
    choix: choix(c.verre, VERRES.slice(0, 10)),
  }),
  (c, pool) => ({
    enonce: `Quel ${c.source === 'iba' ? 'classique IBA' : 'cocktail du socle'} se compose de : ${c.ingredients.map((i) => min(i.nom)).join(', ')} ?`,
    bonne: c.nom,
    choix: choix(
      c.nom,
      pool.filter((x) => categorieDe(x) === categorieDe(c)).map((x) => x.nom),
    ),
  }),
  (c, pool) =>
    c.garniture
      ? {
          enonce: `Quelle est la garniture ${de(c.nom)} ?`,
          bonne: c.garniture,
          choix: choix(c.garniture, pool.map((x) => x.garniture).filter(Boolean)),
        }
      : null,
  (c, pool) => ({
    enonce: `${maj(le(c.nom))} est-il un short drink ou un long drink ?`,
    bonne: LIB_CATEGORIE[categorieDe(c)],
    choix: Object.values(LIB_CATEGORIE),
  }),
  (c, pool) => ({
    enonce: `À quel type appartient ${le(c.nom)} ?`,
    bonne: LIB_TYPE[c.type],
    choix: Object.values(LIB_TYPE),
  }),
  (c, pool) => ({
    enonce: `Quel cocktail est décrit par « ${c.descripteurs} » et servi en verre ${c.verre} ?`,
    bonne: c.nom,
    // Écarte les cocktails qui partagent descripteurs et verre : la réponse doit être unique.
    choix: choix(c.nom, pool.filter((x) => !(x.descripteurs === c.descripteurs && x.verre === c.verre)).map((x) => x.nom)),
  }),
  (c, pool) =>
    c.variantes.length
      ? (() => {
          const v = c.variantes[hasard(c.variantes.length)];
          // Les variantes sans nom propre (« Ratios », « Sans émulsifiant ») ne font pas de bonnes questions.
          if (!/^[A-Z].* /.test(v.nom) && !/^[A-Z][a-z]+$/.test(v.nom)) return null;
          if (['Ratios', 'Sans émulsifiant'].includes(v.nom)) return null;
          return {
            enonce: `De quel ${c.source === 'iba' ? 'classique IBA' : 'cocktail du socle'} ${le(v.nom)} est-il une variante ?`,
            bonne: c.nom,
            choix: choix(c.nom, pool.filter((x) => x.variantes.length).map((x) => x.nom)),
          };
        })()
      : null,
  (c) =>
    c.tavOfficiel == null
      ? null
      : {
    enonce: `Quel est le TAV publié par le socle pour ${le(c.nom)} ?`,
    bonne: `${c.tavOfficiel} %`,
    choix: choix(
      `${c.tavOfficiel} %`,
      [-12, -7, 7, 12, 18].map((d) => (c.tavOfficiel ?? 0) + d).filter((v) => v > 0 && v <= 45).map((v) => `${v} %`),
    ),
  },
  // Ingrédient intrus : trois ingrédients du cocktail et un qui n'y figure pas.
  (c, pool) => {
    const dans = new Set(c.ingredients.map((i) => i.nom.toLowerCase()));
    if (dans.size < 3) return null;
    const ailleurs = pool.flatMap((x) => x.ingredients.map((i) => i.nom)).filter((n) => !proche(n, c.ingredients));
    if (!ailleurs.length) return null;
    const intrus = ailleurs[hasard(ailleurs.length)];
    return {
      enonce: `Quel ingrédient n’entre PAS dans la recette ${de(c.nom)} ?`,
      bonne: intrus,
      choix: melanger([intrus, ...melanger([...new Set(c.ingredients.map((i) => i.nom))]).slice(0, 3)]),
    };
  },
  // Un ingrédient de la recette parmi des ingrédients d'autres cocktails.
  (c, pool) => {
    const bon = c.ingredients[hasard(c.ingredients.length)].nom;
    const autres = pool.flatMap((x) => x.ingredients.map((i) => i.nom)).filter((n) => !proche(n, c.ingredients));
    return { enonce: `Lequel de ces ingrédients entre dans la recette ${de(c.nom)} ?`, bonne: bon, choix: choix(bon, autres) };
  },
  // Dose de n'importe quel ingrédient mesuré en ml.
  (c) => {
    const mesures = c.ingredients.filter((i) => i.unite === 'ml' && i.qte);
    if (!mesures.length) return null;
    const i = mesures[hasard(mesures.length)];
    const q = i.qte!;
    const pas = q <= 20 ? 5 : 10;
    const leurres = [q - 2 * pas, q - pas, q + pas, q + 2 * pas, q + 3 * pas].filter((v) => v > 0).map((v) => `${v} ml`);
    return { enonce: `Dans ${le(c.nom)}, quelle dose de « ${min(i.nom)} » ?`, bonne: `${q} ml`, choix: choix(`${q} ml`, leurres) };
  },
  // Garniture → cocktail, seulement si la garniture est propre à ce cocktail.
  (c, pool) =>
    c.garniture && pool.filter((x) => x.garniture === c.garniture).length === 1
      ? { enonce: `Quel cocktail se garnit de : ${min(c.garniture)} ?`, bonne: c.nom, choix: choix(c.nom, pool.map((x) => x.nom)) }
      : null,
  // Historique → cocktail, si le texte ne cite pas le nom.
  (c, pool) => {
    if (!c.historique) return null;
    const mots = c.nom.toLowerCase().split(/[\s'’-]+/).filter((m) => m.length >= 4);
    const h = c.historique.toLowerCase();
    if (!mots.length || mots.some((m) => h.includes(m))) return null;
    const texte = c.historique.length > 230 ? c.historique.slice(0, c.historique.lastIndexOf(' ', 230)) + '…' : c.historique;
    return { enonce: `À quel cocktail se rapporte cet historique ? « ${texte} »`, bonne: c.nom, choix: choix(c.nom, pool.map((x) => x.nom)) };
  },
  (c, pool) => ({
    enonce: `Quels descripteurs donne-t-on ${a(c.nom)} ?`,
    bonne: c.descripteurs,
    choix: choix(c.descripteurs, pool.map((x) => x.descripteurs)),
  }),
  (c) => ({ enonce: `Comment sert-on ${le(c.nom)} ?`, bonne: LIB_GLACE[c.glace], choix: Object.values(LIB_GLACE) }),
  // Comparaison de TAV publiés.
  (c, pool) => {
    const avec = melanger(pool.filter((x) => x.tavOfficiel != null));
    const tire: Fiche[] = [];
    for (const x of avec) if (tire.length < 4 && !tire.some((t) => t.tavOfficiel === x.tavOfficiel)) tire.push(x);
    if (tire.length < 4) return null;
    const fort = Math.random() < 0.5;
    const bon = [...tire].sort((a, b) => (fort ? b.tavOfficiel! - a.tavOfficiel! : a.tavOfficiel! - b.tavOfficiel!))[0];
    return {
      enonce: fort ? 'Lequel de ces cocktails a le TAV publié le plus élevé ?' : 'Lequel de ces cocktails a le TAV publié le plus faible ?',
      bonne: bon.nom,
      choix: melanger(tire.map((t) => t.nom)),
      explication: tire.map((t) => `${t.nom} : ${t.tavOfficiel} %`).join(' ; '),
    };
  },
];

export function questionSocle(liste: Fiche[] = COCKTAILS, theme: 'socle' | 'iba' = 'socle'): Question {
  const c = liste[hasard(liste.length)];
  for (const g of melanger(GEN_SOCLE)) {
    const q = g(c, liste);
    if (!q || q.choix.length < 2 || trahit(q)) continue;
    const source = theme === 'socle' ? 'Socle des cocktails de référence' : 'IBA (iba-world.com)';
    const res = { ...q, source, theme, sujet: c.nom, lien: `/cocktail/${c.id}` };
    // Le nom n'est affiché que pour les questions qui portent sur ce cocktail.
    return q.enonce.includes(c.nom) ? avecRubrique(res, c.nom) : res;
  }
  return avecRubrique({ ...GEN_SOCLE[0](c, liste)!, theme, sujet: c.nom, lien: `/cocktail/${c.id}` }, c.nom);
}

// ───────────── Culture produits ─────────────

const AVEC_MATIERE = ALCOOLS.filter((a) => a.reperes.some((r) => r[0] === 'Matière première'));
const AVEC_DATES = ALCOOLS.filter((a) => (a.dates?.length ?? 0) > 0);
const TOUTES_DATES = AVEC_DATES.flatMap((a) => a.dates!.map((d) => d[0]));

function questionProduits(): Question {
  const q = questionProduitsBrute();
  const nom = q.sujet.split(' · ').pop()!;
  return avecRubrique(q, nom);
}

function questionProduitsBrute(): Question {
  const sorte = hasard(8);
  if (sorte >= 6) {
    const ids = Object.keys(MAISONS).filter((id) => MAISONS[id].length >= 4);
    const id = ids[hasard(ids.length)];
    const produit = ALCOOLS.find((x) => x.id === id)!;
    const maison = MAISONS[id][hasard(MAISONS[id].length)];
    if (sorte === 6) {
      return {
        theme: 'produits',
        enonce: `Où se trouve ${maison.nom} (${produit.nom}) ?`,
        bonne: maison.lieu,
        choix: choix(maison.lieu, MAISONS[id].map((x) => x.lieu)),
        sujet: `${maison.nom} · ${produit.nom}`,
        lien: `/alcool/${id}`,
      };
    }
    return {
      theme: 'produits',
      enonce: `${produit.nom} : quelle maison correspond à cette description ? ${maison.texte}`,
      bonne: maison.nom,
      choix: choix(maison.nom, MAISONS[id].map((x) => x.nom)),
      sujet: `${maison.nom} · ${produit.nom}`,
      lien: `/alcool/${id}`,
    };
  }
  if (sorte === 5) {
    const avec = ALCOOLS.filter((x) => (x.etiquette?.length ?? 0) >= 2);
    const a = avec[hasard(avec.length)];
    const e = a.etiquette![hasard(a.etiquette!.length)];
    return {
      theme: 'produits',
      enonce: `Sur une étiquette (${a.nom}), que signifie « ${e.titre} » ?`,
      bonne: e.texte,
      choix: choix(e.texte, a.etiquette!.map((x) => x.texte), 3),
      sujet: a.nom,
      lien: `/alcool/${a.id}`,
    };
  }
  if (sorte === 0) {
    const a = AVEC_MATIERE[hasard(AVEC_MATIERE.length)];
    const bonne = a.reperes.find((r) => r[0] === 'Matière première')![1];
    return {
      theme: 'produits',
      enonce: `Quelle est la matière première : ${a.nom} ?`,
      bonne,
      choix: choix(bonne, AVEC_MATIERE.map((x) => x.reperes.find((r) => r[0] === 'Matière première')![1])),
      sujet: a.nom,
      lien: `/alcool/${a.id}`,
    };
  }
  if (sorte === 1) {
    const a = AVEC_DATES[hasard(AVEC_DATES.length)];
    const [an, evenement] = a.dates![hasard(a.dates!.length)];
    return {
      theme: 'produits',
      enonce: `De quand date cet événement ? ${evenement}`,
      bonne: an,
      choix: choix(an, TOUTES_DATES),
      sujet: a.nom,
      lien: `/alcool/${a.id}`,
    };
  }
  if (sorte === 2) {
    const a = ALCOOLS[hasard(ALCOOLS.length)];
    const cat = a.categories[hasard(a.categories.length)];
    return {
      theme: 'produits',
      enonce: `À quoi correspond « ${cat.titre} » (${a.nom}) ?`,
      bonne: cat.texte,
      choix: choix(cat.texte, a.categories.map((x) => x.texte), 3),
      sujet: a.nom,
      lien: `/alcool/${a.id}`,
    };
  }
  if (sorte === 3) {
    const avec = ALCOOLS.filter((a) => (a.etapes?.length ?? 0) > 0);
    const a = avec[hasard(avec.length)];
    return {
      theme: 'produits',
      enonce: `Quel produit suit ces étapes d’élaboration : ${a.etapes!.map(min).join(' → ')} ?`,
      bonne: a.nom,
      choix: choix(a.nom, avec.filter((x) => x.etapes!.join() !== a.etapes!.join()).map((x) => x.nom)),
      sujet: a.nom,
      lien: `/alcool/${a.id}`,
    };
  }
  const a = ALCOOLS[hasard(ALCOOLS.length)];
  return {
    theme: 'produits',
    enonce: `Quel produit correspond à cette description ? « ${a.accroche} »`,
    bonne: a.nom,
    choix: choix(a.nom, ALCOOLS.filter((x) => x.famille !== a.famille || x.id === a.id).map((x) => x.nom)),
    sujet: a.nom,
    lien: `/alcool/${a.id}`,
  };
}

// ───────────── Matériel ─────────────

function questionMateriel(): Question {
  const sorte = hasard(4);
  if (sorte === 0) {
    const v = VERRERIE_DETAIL[hasard(VERRERIE_DETAIL.length)];
    return {
      theme: 'materiel',
      enonce: `Quel verre correspond à cette description ? ${v.usage}`,
      bonne: v.nom,
      choix: choix(v.nom, VERRERIE_DETAIL.map((x) => x.nom)),
      sujet: `Verre ${v.nom}`,
      lien: '/materiel',
    };
  }
  const o = OUTILS[hasard(OUTILS.length)];
  if (sorte === 1 && o.alias) {
    return {
      theme: 'materiel',
      enonce: `Quel outil appelle-t-on aussi « ${o.alias} » ?`,
      bonne: o.nom,
      choix: choix(o.nom, OUTILS.map((x) => x.nom)),
      sujet: o.nom,
      lien: '/materiel',
    };
  }
  if (sorte === 2) {
    return {
      theme: 'materiel',
      enonce: `À quoi sert : ${min(o.nom)} ?`,
      bonne: o.role,
      choix: choix(o.role, OUTILS.map((x) => x.role)),
      sujet: o.nom,
      lien: '/materiel',
    };
  }
  return {
    theme: 'materiel',
    enonce: `Quel outil a ce rôle ? ${o.role}`,
    bonne: o.nom,
    // Deux outils peuvent partager un rôle proche : on écarte ceux du même groupe.
    choix: choix(o.nom, OUTILS.filter((x) => x.groupe !== o.groupe).map((x) => x.nom)),
    sujet: o.nom,
    lien: '/materiel',
  };
}

// ───────────── Culture bar ─────────────

function questionCulture(): Question {
  const sorte = hasard(4);
  if (sorte === 0) {
    const b = BARS[hasard(BARS.length)];
    return {
      theme: 'culture',
      enonce: `Dans quelle ville se trouve ce bar : ${b.nom} ?`,
      bonne: b.ville,
      choix: choix(b.ville, [...BARS.map((x) => x.ville), 'Milan', 'Dublin']),
      sujet: b.nom,
      lien: '/culture-bar',
    };
  }
  if (sorte === 1) {
    const l = LIVRES[hasard(LIVRES.length)];
    return {
      theme: 'culture',
      enonce: `Qui a écrit « ${l.titre} » (${l.annee}) ?`,
      bonne: l.auteur,
      choix: choix(l.auteur, [...LIVRES.map((x) => x.auteur), ...FIGURES.map((x) => x.nom)]),
      sujet: l.titre,
      lien: '/culture-bar',
    };
  }
  const f = FIGURES[hasard(FIGURES.length)];
  if (sorte === 2) {
    return {
      theme: 'culture',
      enonce: `Qui est : ${min(f.role)} ?`,
      bonne: f.nom,
      choix: choix(f.nom, FIGURES.map((x) => x.nom)),
      sujet: f.nom,
      lien: '/culture-bar',
    };
  }
  return {
    theme: 'culture',
    enonce: `Que retient-on de ${f.nom} ?`,
    bonne: f.role,
    choix: choix(f.role, FIGURES.map((x) => x.role)),
    sujet: f.nom,
    lien: '/culture-bar',
  };
}

// ───────────── Lexique et familles ─────────────

function questionLexique(): Question {
  if (hasard(5) === 0) {
    const fam = FAMILLES[hasard(FAMILLES.length)];
    return {
      theme: 'lexique',
      enonce: `Quelle famille de cocktails correspond à cette définition ? ${fam.texte.replace(/ Le plus connu.*$/, '')}`,
      bonne: fam.titre,
      choix: choix(fam.titre, FAMILLES.map((x) => x.titre)),
      sujet: `Famille ${fam.titre}`,
      lien: '/guide',
    };
  }
  const [terme, definition] = LEXIQUE[hasard(LEXIQUE.length)];
  if (hasard(2) === 0) {
    return {
      theme: 'lexique',
      enonce: `Quel terme correspond à cette définition ? ${definition}`,
      bonne: terme,
      choix: choix(terme, LEXIQUE.map((x) => x[0])),
      sujet: terme,
      lien: '/guide',
    };
  }
  return {
    theme: 'lexique',
    enonce: `Que signifie « ${terme} » ?`,
    bonne: definition,
    choix: choix(definition, LEXIQUE.map((x) => x[1]), 3),
    sujet: terme,
    lien: '/guide',
  };
}

// Banques rédigées d'après les documents de référence (socle, fiches ABF, histoire du cocktail).
export const QUESTIONS_SOCLE = BANQUE_SOCLE;
export const QUESTIONS_PRODUITS = [...BANQUE_PRODUITS, ...PLUS_PRODUITS, ...PLUS_CIBLE, ...GENERE_ABF];
export const QUESTIONS_HISTOIRE = [...BANQUE_HISTOIRE, ...PLUS_HISTOIRE, ...GENERE_FRISE];

// Leurres supplémentaires : pour une réponse chiffrée (« 4 ans », « 1756 », « 37,5 % vol. »…), on ajoute
// les réponses de même forme posées sur le même sujet, pour que les choix changent d'une partie à l'autre.
const UNITES = /^(%|% vol\.|ans?|mois|semaines?|jours|heures|litres?|cl|kg|tonnes|g par litre|°C|°|mètres|hectares|bouteilles)$/;
function forme(r: string): string | null {
  const pre = r.match(/^(En|Vers|Environ|Le|Jusqu’à|Plus de|Moins de|Au moins|Entre) (.*)$/);
  const p = pre ? `${pre[1]} ` : '';
  const reste = pre ? pre[2] : r;
  if (/^\d{4}$/.test(reste)) return `${p}année`;
  const m = reste.match(/^(\d[\d\s,.]*)\s*(.+)$/);
  return m && UNITES.test(m[2]) ? p + m[2] : null;
}
const POOLS = new Map<string, Set<string>>();
for (const x of [...QUESTIONS_SOCLE, ...QUESTIONS_PRODUITS, ...QUESTIONS_HISTOIRE])
  for (const r of [x.bonne, ...x.faux]) {
    const f = forme(r);
    if (!f) continue;
    const cle = `${x.sujet}|${f}`;
    if (!POOLS.has(cle)) POOLS.set(cle, new Set());
    POOLS.get(cle)!.add(r);
  }

function leurres(x: QuestionBanque): string[] {
  const f = forme(x.bonne);
  const extra = f ? [...(POOLS.get(`${x.sujet}|${f}`) ?? [])] : [];
  return [...new Set([...x.faux, ...extra])].filter((r) => r !== x.bonne);
}

const VRAI = 'Vrai';
const FAUX = 'Faux';

export function depuisBanque(x: QuestionBanque, theme: Question['theme'], vraiFaux = Math.random() < 0.15): Question {
  const nom = x.sujet === 'histoire' || x.sujet === 'socle' ? undefined : NOMS_SUJETS[x.sujet];
  // Sujet affiché, sauf s'il apparaît dans la bonne réponse et la trahirait.
  const rubrique = nom && (vraiFaux || !x.bonne.toLowerCase().includes(nom.toLowerCase())) ? nom : undefined;
  // Les questions générées commencent par « Cognac : … » : inutile si la rubrique l'affiche déjà.
  const enonce = rubrique ? maj(x.enonce.replace(new RegExp(`^${rubrique} (:|—) `), '')) : x.enonce;
  if (vraiFaux) {
    // Variante « vrai ou faux » : une réponse est proposée, juste une fois sur deux.
    const juste = Math.random() < 0.5;
    const autres = leurres(x);
    const proposee = juste ? x.bonne : autres[hasard(autres.length)];
    return {
      rubrique,
      theme,
      enonce: `${enonce}\nRéponse proposée : « ${proposee} ». Vrai ou faux ?`,
      bonne: juste ? VRAI : FAUX,
      choix: [VRAI, FAUX],
      sujet: NOMS_SUJETS[x.sujet] ?? x.sujet,
      lien: LIENS_SUJETS[x.sujet] ?? '',
      source: x.source,
      explication: [`Bonne réponse : ${x.bonne}.`, x.explication].filter(Boolean).join(' '),
    };
  }
  return {
    rubrique,
    theme,
    enonce,
    bonne: x.bonne,
    choix: melanger([x.bonne, ...melanger(leurres(x)).slice(0, 3)]),
    sujet: NOMS_SUJETS[x.sujet] ?? x.sujet,
    lien: LIENS_SUJETS[x.sujet] ?? '',
    source: x.source,
    explication: x.explication,
  };
}

const piocher = (banque: QuestionBanque[], theme: Question['theme']) => depuisBanque(banque[hasard(banque.length)], theme);

const PAR_THEME: Record<Exclude<Theme, 'tout'>, () => Question> = {
  // Moitié questions générées sur les 36 fiches, moitié banque (bonnes pratiques, familles, historiques…).
  socle: () => (Math.random() < 0.5 ? questionSocle() : piocher(QUESTIONS_SOCLE, 'socle')),
  iba: () => questionSocle(COCKTAILS_HS, 'iba'),
  produits: () => (Math.random() < 0.5 ? questionProduits() : piocher(QUESTIONS_PRODUITS, 'produits')),
  materiel: questionMateriel,
  culture: questionCulture,
  histoire: () => (Math.random() < 0.12 ? depuisBanque(questionChronologie(), 'histoire', false) : piocher(QUESTIONS_HISTOIRE, 'histoire')),
  lexique: questionLexique,
  marques: () => piocher(QUESTIONS_MARQUES, 'marques'),
};

// En mode « Tout », le socle pèse double : c'est le cœur du référentiel.
const MELANGE: Exclude<Theme, 'tout'>[] = ['socle', 'socle', 'iba', 'produits', 'produits', 'materiel', 'culture', 'histoire', 'lexique', 'marques'];

export function genererQuiz(theme: Theme = 'tout', nombre = 10): Question[] {
  const questions: Question[] = [];
  const vus = new Set<string>();
  let essais = 0;
  while (questions.length < nombre && essais < nombre * 30) {
    essais++;
    const t = theme === 'tout' ? MELANGE[questions.length % MELANGE.length] : theme;
    // Un petit thème (culture bar) peut être épuisé avant le compte : on complète avec l'histoire du cocktail.
    const q = PAR_THEME[essais > nombre * 15 ? 'histoire' : t]();
    // Les questions des banques (avec source) sont relues à la main : seules les générées sont filtrées.
    if (!q.source && trahit(q)) continue;
    if (vus.has(q.enonce) || q.choix.length < 2 || !q.choix.includes(q.bonne)) continue;
    vus.add(q.enonce);
    questions.push(q);
  }
  return theme === 'tout' ? melanger(questions) : questions;
}
