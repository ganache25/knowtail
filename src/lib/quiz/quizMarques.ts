// Questions du thème « Marques » du quiz : celles rédigées pour chaque société,
// plus des questions générées depuis leurs dates clés et leurs portefeuilles de marques.

import { SOCIETES, SOURCE_SOCIETES } from '../../data/marques/societes';
import type { QuestionBanque } from '../../data/quiz/banqueQuiz';

const melange = <T,>(t: T[]) => [...t].sort(() => Math.random() - 0.5);
const mots = (s: string) => s.toLowerCase().split(/[^a-zà-ÿ0-9]+/).filter((m) => m.length > 2);

// Sociétés dont les marques forment un vrai portefeuille, utilisables en « quelle maison possède… ».
const GROUPES = ['bacardi-martini', 'bardinet-martiniquaise', 'campari', 'pernod-ricard', 'remy-cointreau', 'spiribam', 'peureux', 'pages-vedrenne'];

function deMarques(): QuestionBanque[] {
  const groupes = SOCIETES.filter((p) => GROUPES.includes(p.id));
  const res: QuestionBanque[] = [];
  for (const p of groupes) {
    for (const m of p.marques) {
      // Une marque qui porte le nom du groupe donnerait la réponse.
      if (mots(m.nom).some((x) => mots(p.nom).includes(x))) continue;
      const autres = groupes.filter((g) => g !== p && !g.marques.some((b) => b.nom === m.nom)).map((g) => g.nom);
      res.push({
        sujet: 'marques',
        source: SOURCE_SOCIETES,
        enonce: `Quelle société commercialise la marque ${m.nom} ?`,
        bonne: p.nom,
        faux: melange(autres).slice(0, 5),
        explication: `${m.nom} : ${m.texte}`,
      });
    }
  }
  return res;
}

function deDates(): QuestionBanque[] {
  const annees = [...new Set(SOCIETES.flatMap((p) => p.dates.map(([a]) => a)))];
  return SOCIETES.flatMap((p) =>
    p.dates.map(([annee, evenement]) => {
      // Leurres proches : des années de la même époque.
      const proches = annees
        .filter((a) => a !== annee)
        .sort((a, b) => Math.abs(+a - +annee) - Math.abs(+b - +annee))
        .slice(0, 6);
      return {
        sujet: p.id,
        source: SOURCE_SOCIETES,
        enonce: `En quelle année ? ${evenement}.`,
        bonne: annee,
        faux: proches,
      };
    }),
  );
}

function rediges(): QuestionBanque[] {
  return SOCIETES.flatMap((p) =>
    p.questions.map(([enonce, bonne, faux]) => ({ sujet: p.id, source: SOURCE_SOCIETES, enonce, bonne, faux })),
  );
}

// Sans doublon d'énoncé : la question rédigée prime sur la générée.
export const QUESTIONS_MARQUES: QuestionBanque[] = (() => {
  const vus = new Set<string>();
  return [...rediges(), ...deDates(), ...deMarques()].filter((x) => !vus.has(x.enonce) && vus.add(x.enonce));
})();
