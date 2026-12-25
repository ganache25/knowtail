// Fabrique de vrais fichiers PDF A4, identiques sur téléphone et sur ordinateur.
// (L'impression du navigateur donnait un résultat différent sur chaque mobile.)
// jsPDF et les polices ne sont chargés qu'au premier export.

import type { jsPDF } from 'jspdf';

import { LIB_CATEGORIE, LIB_GLACE, LIB_METHODE, LIB_TYPE, type Fiche } from '../data/types';
import { calculer, categorieDe, euro, libelleQuantite, nombre } from './calc';
import { photoDe } from './photos';
import { normaliser } from './texte';

const L = 595.28; // A4, en points
const H = 841.89;
const M = 45;
const BAS = H - 58; // au-delà, on change de page (le pied occupe le bas)
const ENCRE = '#1B1B1B';
const GRIS = '#6B585D';
const BORDEAUX = '#7A1F3D';
const FILET = '#E6C9D1';
const OR = '#C2A06A';
const ABUS = 'L’abus d’alcool est dangereux pour la santé, à consommer avec modération.';

type Police = 'texte' | 'gras' | 'titre';

async function enBase64(url: string): Promise<string> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Police introuvable : ${url}`);
  const octets = new Uint8Array(await r.arrayBuffer());
  let s = '';
  for (let i = 0; i < octets.length; i += 0x8000) s += String.fromCharCode(...octets.subarray(i, i + 0x8000));
  return btoa(s);
}

type Outils = { JsPDF: typeof jsPDF; polices: Record<Police, string> };
let outils: Promise<Outils> | null = null;

function charger(): Promise<Outils> {
  outils ??= (async () => {
    const [{ jsPDF: JsPDF }, { Asset }, texte, gras, titre] = await Promise.all([
      import('jspdf'),
      import('expo-asset'),
      import('@expo-google-fonts/inter/400Regular'),
      import('@expo-google-fonts/inter/700Bold'),
      import('@expo-google-fonts/dm-serif-display/400Regular'),
    ]);
    const [t, g, d] = await Promise.all(
      [texte.Inter_400Regular, gras.Inter_700Bold, titre.DMSerifDisplay_400Regular].map((p) => enBase64(Asset.fromModule(p).uri)),
    );
    return { JsPDF, polices: { texte: t, gras: g, titre: d } };
  })();
  // Échec (réseau coupé…) : le prochain essai repart de zéro.
  outils.catch(() => (outils = null));
  return outils;
}

/** Les émojis n'existent pas dans les polices du PDF : ils sortiraient en carrés vides. */
const propre = (s: string) =>
  s
    .replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D]/gu, '')
    .replace(/[\u202F\u2009]/g, '\u00A0')
    .trim();

/** Feuille avec un curseur vertical et des sauts de page automatiques. */
class Feuille {
  readonly doc: jsPDF;
  y = M;

  constructor({ JsPDF, polices }: Outils) {
    this.doc = new JsPDF({ unit: 'pt', format: 'a4', compress: true });
    for (const p of ['texte', 'gras', 'titre'] as const) {
      this.doc.addFileToVFS(`${p}.ttf`, polices[p]);
      this.doc.addFont(`${p}.ttf`, p, 'normal');
    }
  }

  style(police: Police, taille: number, couleur = ENCRE) {
    this.doc.setFont(police, 'normal').setFontSize(taille).setTextColor(couleur);
  }

  couper(texte: string, largeur: number): string[] {
    return texte.split('\n').flatMap((l) => this.doc.splitTextToSize(propre(l), largeur) as string[]);
  }

  /** Change de page si la hauteur demandée ne tient plus. */
  place(hauteur: number) {
    if (this.y + hauteur <= BAS) return false;
    this.doc.addPage();
    this.y = M;
    return true;
  }

  /** Écrit un texte ligne à ligne et avance le curseur. */
  texte(texte: string, x: number, largeur: number, police: Police, taille: number, couleur = ENCRE, interligne = 1.42) {
    this.style(police, taille, couleur);
    for (const ligne of this.couper(texte, largeur)) {
      if (this.place(taille * interligne)) this.style(police, taille, couleur);
      this.doc.text(ligne, x, this.y + taille);
      this.y += taille * interligne;
    }
  }

  rubrique(titre: string, x = M, largeur = L - 2 * M) {
    this.place(52); // un titre ne reste jamais seul en bas de page
    this.y += 14;
    this.style('gras', 9, BORDEAUX);
    this.doc.text(titre.toUpperCase(), x, this.y + 9, { charSpace: 1 });
    this.y += 15;
    this.doc.setDrawColor(FILET).setLineWidth(0.8).line(x, this.y, x + largeur, this.y);
    this.y += 6;
  }

  /** Tableau à deux colonnes ; chaque ligne reste entière. */
  tableau(lignes: [string, string][], x: number, largeur: number, col: number, gauche: Police, couleurGauche: string) {
    const t = 10.5;
    const pas = t * 1.36;
    for (const [a, b] of lignes) {
      this.style(gauche, t, couleurGauche);
      const ga = this.couper(a, col - 8);
      this.style('texte', t);
      const dr = this.couper(b, largeur - col);
      const n = Math.max(ga.length, dr.length);
      this.place(n * pas + 4);
      this.style(gauche, t, couleurGauche);
      ga.forEach((l, k) => this.doc.text(l, x, this.y + t + k * pas));
      this.style('texte', t);
      dr.forEach((l, k) => this.doc.text(l, x + col, this.y + t + k * pas));
      this.y += n * pas + 4;
    }
  }

  /** Pied de page, sur toutes les pages. */
  pied(texte: string) {
    const n = this.doc.getNumberOfPages();
    for (let p = 1; p <= n; p++) {
      this.doc.setPage(p);
      this.style('texte', 7.5, '#8C777D');
      const lignes = this.couper(texte, L - 2 * M - 70);
      lignes.forEach((l, k) => this.doc.text(l, M, H - 38 + k * 10));
      this.doc.text(n > 1 ? `Knowtail · ${p}/${n}` : 'Knowtail', L - M, H - 38, { align: 'right' });
    }
  }
}

/** Recadre la photo en carré, en JPEG. Une photo illisible n'empêche pas l'export. */
async function photoCarree(src: string): Promise<string | null> {
  try {
    const img = new Image();
    img.src = src;
    await img.decode();
    const c = Math.min(img.naturalWidth, img.naturalHeight);
    const cote = Math.min(c, 700);
    const toile = document.createElement('canvas');
    toile.width = toile.height = cote;
    const ctx = toile.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, cote, cote);
    ctx.drawImage(img, (img.naturalWidth - c) / 2, (img.naturalHeight - c) / 2, c, c, 0, 0, cote, cote);
    return toile.toDataURL('image/jpeg', 0.86);
  } catch {
    return null;
  }
}

async function pdfFiche(f: Fiche): Promise<Blob> {
  const src = photoDe(f.id);
  const [o, photo] = await Promise.all([charger(), src ? photoCarree(src) : null]);
  const p = new Feuille(o);
  const large = L - 2 * M;
  const c = calculer(f.ingredients, f.ratio);
  const tav = f.tavOfficiel ?? Math.round(c.tav);

  const cote = 130;
  const largeTete = photo ? large - cote - 18 : large;
  if (photo) p.doc.addImage(photo, 'JPEG', L - M - cote, M, cote, cote);
  p.texte(f.nom, M, largeTete, 'titre', 28, BORDEAUX, 1.15);
  if (f.descripteurs) {
    p.y += 4;
    p.texte(f.descripteurs, M, largeTete, 'texte', 11, GRIS);
  }
  p.y += 6;
  p.doc.setFillColor(OR).rect(M, p.y, 46, 1.6, 'F');
  p.y += 4;
  if (photo && p.doc.getNumberOfPages() === 1) p.y = Math.max(p.y, M + cote + 2);

  if (f.historique) {
    p.rubrique('Historique');
    p.texte(f.historique, M, large, 'texte', 10.5);
  }

  // Ingrédients et caractéristiques côte à côte s'ils tiennent sur la page, sinon l'un sous l'autre.
  const ingredients = f.ingredients.map((i): [string, string] => [libelleQuantite(i), i.nom]);
  const infos: [string, string][] = [
    ['Méthode', LIB_METHODE[f.methode]],
    ['Verre', `${f.verre} · ${LIB_GLACE[f.glace].toLowerCase()}`],
    ['Garniture', f.garniture || '/'],
    ['Catégorie', LIB_CATEGORIE[categorieDe(f)]],
    ['Type', LIB_TYPE[f.type]],
    ['TAV', `${tav} %`],
    ['Contenance', `${nombre(c.volume)} ml`],
    ['Coût matière', `${euro(c.coutMatiere)} HT`],
    ['Prix conseillé', `${euro(c.prixTTC)} TTC (ratio ${nombre(f.ratio)} %)`],
  ];
  const col = (large - 24) / 2;
  p.style('texte', 10.5);
  const hauteur = (l: [string, string][], g: number) =>
    l.reduce((s, [a, b]) => s + Math.max(p.couper(a, g - 8).length, p.couper(b, col - g).length) * 14.3 + 4, 60);
  const besoin = Math.max(hauteur(ingredients, 78), hauteur(infos, 84));
  if (besoin < BAS - M) {
    p.place(besoin);
    const haut = p.y;
    p.rubrique('Ingrédients', M, col);
    p.tableau(ingredients, M, col, 78, 'gras', ENCRE);
    const finGauche = p.y;
    p.y = haut;
    p.rubrique('Fiche', M + col + 24, col);
    p.tableau(infos, M + col + 24, col, 84, 'texte', GRIS);
    p.y = Math.max(p.y, finGauche);
  } else {
    p.rubrique('Ingrédients');
    p.tableau(ingredients, M, large, 100, 'gras', ENCRE);
    p.rubrique('Fiche');
    p.tableau(infos, M, large, 100, 'texte', GRIS);
  }

  if (f.technique.length) {
    p.rubrique('Technique');
    p.tableau(f.technique.map((t, k): [string, string] => [`${k + 1}.`, t]), M, large, 30, 'gras', BORDEAUX);
  }
  if (f.variantes.length) {
    p.rubrique('Variantes');
    p.tableau(f.variantes.map((v): [string, string] => [v.nom, v.texte]), M, large, 120, 'gras', ENCRE);
  }
  if (f.nb.length) {
    p.rubrique('N.B.');
    for (const n of f.nb) p.texte(n, M, large, 'texte', 10.5);
  }
  if (f.notes) {
    p.rubrique('Notes');
    p.texte(f.notes, M, large, 'texte', 10.5);
  }

  const origine =
    f.source === 'iba'
      ? 'Recette officielle de l’IBA (International Bartenders Association). Coûts indicatifs.'
      : f.source === 'socle'
        ? 'Recette du Socle des cocktails de référence (édition 2025). Coûts indicatifs.'
        : 'Fiche technique personnelle.';
  p.pied(`${origine} ${ABUS}`);
  p.doc.setProperties({ title: f.nom, creator: 'Knowtail' });
  return p.doc.output('blob');
}

/** Carte du bar : toutes les fiches personnelles avec leur prix conseillé, arrondi aux 50 centimes. */
async function pdfCarte(fiches: Fiche[], titre: string): Promise<Blob> {
  const p = new Feuille(await charger());
  const x = 62;
  const large = L - 2 * x;
  p.y = 60;
  p.style('titre', 32, BORDEAUX);
  p.doc.text(propre(titre), L / 2, p.y + 30, { align: 'center' });
  p.y += 46;
  p.doc.setFillColor(OR).rect(L / 2 - 30, p.y, 60, 1.6, 'F');
  p.y += 24;
  for (const f of fiches) {
    const prix = euro(Math.ceil(calculer(f.ingredients, f.ratio).prixTTC * 2) / 2);
    const compo = f.ingredients
      .filter((i) => i.unite === 'ml')
      .map((i) => i.nom.toLowerCase())
      .join(', ');
    const largeTexte = large - 80;
    p.style('titre', 16);
    const nom = p.couper(f.nom, largeTexte).length * 20;
    p.style('texte', 9.5);
    const reste = ((compo ? p.couper(compo, largeTexte).length : 0) + (f.descripteurs ? p.couper(f.descripteurs, largeTexte).length : 0)) * 13.5;
    p.place(nom + reste + 24); // un cocktail n'est jamais coupé entre deux pages
    p.style('titre', 15, BORDEAUX);
    p.doc.text(prix, L - x, p.y + 16, { align: 'right' });
    p.texte(f.nom, x, largeTexte, 'titre', 16, ENCRE, 1.25);
    if (compo) p.texte(compo, x, largeTexte, 'texte', 9.5, GRIS);
    if (f.descripteurs) p.texte(f.descripteurs, x, largeTexte, 'texte', 9.5, BORDEAUX);
    p.y += 9;
    p.doc.setDrawColor(FILET).setLineWidth(0.5).line(x, p.y, L - x, p.y);
    p.y += 11;
  }
  p.pied(`Prix nets TTC, service compris. ${ABUS}`);
  p.doc.setProperties({ title: titre, creator: 'Knowtail' });
  return p.doc.output('blob');
}

/** Sur téléphone : menu de partage (enregistrer, imprimer, envoyer). Ailleurs : téléchargement. */
async function remettre(blob: Blob, titre: string) {
  const nom = `${normaliser(titre).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'fiche'}.pdf`;
  const fichier = new File([blob], nom, { type: 'application/pdf' });
  if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [fichier] })) {
    try {
      await navigator.share({ files: [fichier] });
      return;
    } catch (err) {
      if ((err as Error).name === 'AbortError') return; // menu refermé par la personne
      // Partage refusé par le navigateur : on télécharge.
    }
  }
  const url = URL.createObjectURL(fichier);
  const a = document.createElement('a');
  a.href = url;
  a.download = nom;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

async function exporter(fabriquer: () => Promise<Blob>, titre: string) {
  try {
    await remettre(await fabriquer(), titre);
  } catch {
    window.alert('Le PDF n’a pas pu être créé. Vérifiez votre connexion, puis réessayez.');
  }
}

export const exporterFiche = (f: Fiche) => exporter(() => pdfFiche(f), f.nom);
export const exporterCarte = (fiches: Fiche[], titre = 'La carte') => exporter(() => pdfCarte(fiches, titre), titre);
