// Questions générées automatiquement à partir des documents de référence :
//   - les fiches ABF (data/produits/abf.json) : étapes, tableaux, définitions, dates ;
//   - la frise de l'histoire du cocktail.
// Chaque question garde toutes les mauvaises réponses possibles : le quiz en tire 3 au hasard à chaque partie,
// si bien que les choix proposés changent d'une série à l'autre.

import ABF_BRUT from '../../data/produits/abf.json';
import type { QuestionBanque } from '../../data/quiz/banqueQuiz';

type Bloc = { t: string; texte?: string; n?: number; entete?: string[]; lignes?: string[][] };
type FicheAbf = { sections: { titre: string; blocs: Bloc[] }[] };
const ABF = ABF_BRUT as unknown as Record<string, FicheAbf>;

// Clés des fiches ABF → sujets du quiz.
const SUJET: Record<string, string> = { 'vins-mutes': 'porto', effervescents: 'champagne' };
const NOM: Record<string, string> = {
  vermouth: 'Vermouth', porto: 'Porto', champagne: 'Champagne', liqueurs: 'Liqueurs', armagnac: 'Armagnac',
  calvados: 'Calvados', cognac: 'Cognac', gin: 'Gin', vodka: 'Vodka', tequila: 'Tequila', rhum: 'Rhum',
  pisco: 'Pisco', cafe: 'Café', sodas: 'Sodas',
};

// Points signalés comme douteux ou corrigés depuis 2020 : jamais interrogés.
const EXCLU = /Chambéry|ABF 2020|2018|Sweet Gin|Mendele|gusano|\bver\b|Moka|Kadi|Kaldi|7 ?Up|Pisco Sour|corrig|vérifier/i;

const sansNum = (s: string) => s.replace(/\s*\(compte \d+\)/g, '').trim();
const maj = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Première phrase, coupée proprement au-delà de `max` caractères. */
function phrase(t: string, max = 150): string {
  let s = t.trim();
  const point = s.search(/(?<!\b(?:Dr|St|Mr|M|ex|Ex|etc))\.\s/);
  if (point > 25) s = s.slice(0, point);
  s = s.replace(/[.\s]+$/, '');
  if (s.length > max) s = s.slice(0, s.lastIndexOf(' ', max)) + '…';
  return s;
}

/** « en 1756 », « au XVIIe siècle », « dans les années 1770 »… */
function quand(d: string): string {
  if (/siècle/i.test(d)) return /^(au|le|du|fin|début)/i.test(d) ? d : `au ${d}`;
  if (/^années/i.test(d)) return `dans les ${d.toLowerCase()}`;
  if (/^(vers|entre)/i.test(d)) return d.charAt(0).toLowerCase() + d.slice(1);
  return `en ${d}`;
}

const GENRE: Record<string, string> = { mention: 'quelle mention', nom: 'quel nom', type: 'quel type' };

const DATE = /^(\d{3,4}|vers|années|entre|xe|x[ivx]+e|\d+e)|siècle/i;
const ANNEE = /^\d{4}$/;

function genererAbf(): QuestionBanque[] {
  const res: QuestionBanque[] = [];
  const ajoute = (x: QuestionBanque) => {
    const faux = [...new Set(x.faux)].filter((f) => f !== x.bonne && !EXCLU.test(f));
    if (faux.length >= 3 && !EXCLU.test(x.bonne) && !EXCLU.test(x.enonce)) res.push({ ...x, faux });
  };

  // Toutes les années citées dans les historiques, pour varier les leurres.
  const toutesAnnees = new Set<string>();
  for (const f of Object.values(ABF))
    for (const sec of f.sections)
      for (const b of sec.blocs) {
        const m = b.t === 'puce' && b.texte?.match(/^(\d{4}) : /);
        if (m) toutesAnnees.add(m[1]);
      }

  for (const [cle, fiche] of Object.entries(ABF)) {
    const sujet = SUJET[cle] ?? cle;
    const nom = NOM[sujet];
    const source = 'Fiche ABF';
    const q = (enonce: string, bonne: string, faux: string[]) => ajoute({ sujet, source, enonce, bonne: maj(bonne), faux: faux.map(maj) });

    for (const sec of fiche.sections) {
      const titreSec = sec.titre.replace(/^Particularités — /, '').replace(/ — .*$/, '').replace(/\.$/, '');

      // 1. Étapes d'élaboration : ordre et enchaînement.
      const etapes = sec.blocs
        .filter((b) => b.t === 'etape' && b.texte)
        .map((b) => ({ n: b.n!, titre: b.texte!.split(/\.(\s|$)/)[0].trim() }))
        .filter((e) => e.titre.length >= 3 && e.titre.length <= 70);
      const titres = etapes.map((e) => e.titre);
      if (etapes.length >= 4 && new Set(titres).size === titres.length) {
        etapes.forEach((e, i) => {
          q(`${nom} : quelle est l’étape n° ${e.n} de l’élaboration ?`, e.titre, titres);
          if (i > 0) q(`${nom} : quelle étape vient juste après « ${etapes[i - 1].titre} » ?`, e.titre, titres.filter((t) => t !== etapes[i - 1].titre));
          if (i < etapes.length - 1) q(`${nom} : quelle étape précède « ${etapes[i + 1].titre} » ?`, e.titre, titres.filter((t) => t !== etapes[i + 1].titre));
        });
        q(`${nom} : quelle est la dernière étape de l’élaboration ?`, titres[titres.length - 1], titres);
      }

      // 2. Tableaux (mentions d'âge, contenances, dosages) : dans les deux sens.
      for (const b of sec.blocs.filter((x) => x.t === 'table' && x.lignes && x.entete)) {
        const lignes = b.lignes!.filter((l) => l.length >= 2 && !EXCLU.test(l.join(' ')));
        const col = (i: number) => lignes.map((l) => sansNum(l[i] ?? '')).filter(Boolean);
        const [a, v] = [col(0), col(1)];
        lignes.forEach((l) => {
          const cle0 = sansNum(l[0]);
          const val = sansNum(l[1]);
          q(`${nom} — ${titreSec} : à quoi correspond « ${cle0} » ?`, maj(val), v.map(maj));
          const quoi = GENRE[b.entete![0].toLowerCase()] ?? 'quel terme';
          if (v.filter((x) => x === val).length === 1) q(`${nom} — ${titreSec} : ${quoi} correspond à « ${val} » ?`, cle0, a);
          if (l[2]) q(`${nom} : à combien de bouteilles équivaut un « ${cle0} » ?`, l[2], col(2));
        });
      }

      // 3. Puces « terme : définition » (et dates des historiques).
      const puces = sec.blocs
        .filter((b) => b.t === 'puce' && b.texte && !EXCLU.test(b.texte))
        .map((b) => {
          const i = b.texte!.indexOf(' : ');
          return i > 1 && i <= 60 ? { cle: b.texte!.slice(0, i).trim(), texte: phrase(b.texte!.slice(i + 3)) } : null;
        })
        .filter((x): x is { cle: string; texte: string } => !!x && x.texte.length > 8);

      const dates = puces.filter((p) => DATE.test(p.cle));
      const termes = puces.filter((p) => !DATE.test(p.cle));

      const clesDates = dates.map((d) => d.cle);
      for (const d of dates) {
        if (d.texte.includes(d.cle)) continue;
        const leurres = ANNEE.test(d.cle) ? [...clesDates.filter((c) => ANNEE.test(c)), ...toutesAnnees] : clesDates;
        q(`${nom} : de quand date cet événement ? « ${d.texte} »`, d.cle, leurres);
        if (clesDates.filter((c) => c === d.cle).length === 1)
          q(`${nom} : que se passe-t-il ${quand(d.cle)} ?`, d.texte, dates.filter((x) => x !== d).map((x) => x.texte));
      }

      if (termes.length >= 4) {
        const cles = termes.map((t) => t.cle);
        for (const t of termes) {
          q(`${nom} — ${titreSec} : que désigne « ${t.cle} » ?`, t.texte, termes.filter((x) => x !== t).map((x) => x.texte));
          const mot = t.cle.split(/[\s,(/]/)[0].toLowerCase();
          if (mot.length > 2 && !t.texte.toLowerCase().includes(mot))
            q(`${nom} — ${titreSec} : quel terme correspond à « ${t.texte} » ?`, t.cle, cles);
        }
      }
    }
  }

  // Une même formulation ne doit apparaître qu'une fois.
  const vus = new Set<string>();
  return res.filter((x) => (vus.has(x.enonce) ? false : (vus.add(x.enonce), true)));
}

export const GENERE_ABF: QuestionBanque[] = genererAbf();

// ───────────── Frise de l'histoire du cocktail ─────────────
const H = 'Histoire du cocktail';
const FRISE: [number, string, string][] = [
  [1632, 'vers 1632', 'Naissance du punch en Inde'],
  [1688, '1688', 'Les Anglais produisent leur propre genever'],
  [1740, 'vers 1740', 'L’amiral Vernon impose le grog dans la Royal Navy'],
  [1806, '1806', 'Le mot « cocktail » est imprimé pour la première fois'],
  [1830, '1830', 'Naissance de Jerry Thomas'],
  [1834, '1834', 'Machine à glace de Jacob Perkins, à l’éther'],
  [1851, '1851', 'Jerry Thomas ouvre son premier bar à New York'],
  [1859, '1859', 'Machine de Ferdinand Carré, à l’ammoniac'],
  [1862, '1862', 'Parution de « How to Mix Drinks or the Bon Vivant’s Companion »'],
  [1876, '1876', 'Parution de « The Bar-Tender’s Guide », 2e édition'],
  [1881, '1881', 'Harry Johnson publie son ouvrage'],
  [1891, '1891', 'William Boothby publie son ouvrage'],
  [1918, '1918', 'Constantino Ribalaigua devient propriétaire de la Florida'],
  [1920, '1920', 'Début de la Prohibition aux États-Unis'],
  [1922, '1922', 'Harry McElhone publie « ABC of Mixing Cocktails »'],
  [1923, '1923', 'Fondation du Harry’s New York Bar à Paris'],
  [1933, '1933', 'Fin de la Prohibition'],
  [1940, 'vers 1940', 'La Florida devient « El Floridita »'],
  [1945, '1945', 'Début de la période où le cocktail est « en sommeil »'],
];

export const GENERE_FRISE: QuestionBanque[] = FRISE.flatMap(([, date, evt]) => [
  { sujet: 'histoire', source: H, enonce: `Frise : de quand date cet événement ? « ${evt} »`, bonne: maj(date), faux: FRISE.filter((f) => f[1] !== date).map((f) => maj(f[1])) },
  { sujet: 'histoire', source: H, enonce: `Frise : que se passe-t-il en ${date} ?`, bonne: evt, faux: FRISE.filter((f) => f[1] !== date).map((f) => f[2]) },
]);

/** Question de chronologie tirée au hasard : quel événement est le plus ancien, ou le plus récent ? */
export function questionChronologie(): QuestionBanque {
  const tire = [...FRISE].sort(() => Math.random() - 0.5).slice(0, 4).sort((a, b) => a[0] - b[0]);
  const ancien = Math.random() < 0.5;
  const bonne = ancien ? tire[0] : tire[3];
  return {
    sujet: 'histoire',
    source: H,
    enonce: ancien ? 'Lequel de ces événements est le plus ancien ?' : 'Lequel de ces événements est le plus récent ?',
    bonne: bonne[2],
    faux: tire.filter((t) => t !== bonne).map((t) => t[2]),
    explication: tire.map((t) => `${maj(t[1])} : ${t[2]}`).join(' ; '),
  };
}
