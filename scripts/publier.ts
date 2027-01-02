/// <reference types="node" />

// Prépare le site après « expo export » : une page HTML par adresse (titre, description, aperçu de lien,
// texte lisible sans JavaScript), le plan du site et la page 404.
//
// L'adresse du site est dans app.json : « extra.site » (adresse complète) et « experiments.baseUrl » (chemin
// après le domaine, vide pour un domaine personnel).

import fs from 'node:fs';
import path from 'node:path';

import { ACIDES } from '../src/data/produits/acides';
import { ALCOOLS, ARTICLES } from '../src/data/produits/alcools';
import { TOUS_COCKTAILS } from '../src/data/cocktails/tousCocktails';
import { infosPage, REDIRECTIONS, ROUTES_PUBLIQUES, titreComplet } from '../src/lib/titres';

const { expo } = JSON.parse(fs.readFileSync('app.json', 'utf8'));
const base: string = expo.experiments?.baseUrl ?? '';
const site: string = expo.extra.site;
if (new URL(site).pathname.replace(/\/$/, '') !== base) throw new Error('app.json : extra.site et experiments.baseUrl ne correspondent pas.');

const DIST = process.argv[2] ?? 'dist';
const modele = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const e = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function remplacer(html: string, motif: RegExp, par: string) {
  if (!motif.test(html)) throw new Error(`Modèle HTML inattendu : ${motif}`);
  return html.replace(motif, () => par);
}

/** Contenu principal en HTML simple, affiché quand JavaScript est désactivé. */
function texteDe(route: string): string {
  const [, type, id] = route.split('/');
  const c = type === 'cocktail' ? TOUS_COCKTAILS.find((x) => x.id === id) : undefined;
  if (c) {
    const ing = c.ingredients.map((i) => `<li>${i.qte == null ? '' : `${String(i.qte).replace('.', ',')} ${i.unite} `}${e(i.nom)}</li>`).join('');
    return `<p>${e(c.historique)}</p><ul>${ing}</ul><ol>${c.technique.map((t) => `<li>${e(t)}</li>`).join('')}</ol>`;
  }
  const art = type === 'article' ? ARTICLES.find((x) => x.id === id) : undefined;
  if (art) {
    const fiches = id === 'acides' ? ACIDES.map((x) => ({ titre: `${x.nom} (${x.code})`, texte: `${x.accroche} ${x.gout} ${x.auBar}` })) : [];
    return [...art.sections, ...fiches].map((x) => `<h2>${e(x.titre)}</h2><p>${e(x.texte)}</p>`).join('');
  }
  const a = type === 'alcool' ? ALCOOLS.find((x) => x.id === id) : undefined;
  return a ? a.histoire.map((t) => `<p>${e(t)}</p>`).join('') : '';
}

function page(route: string, indexable: boolean): string {
  const infos = infosPage(route) ?? { titre: 'Page introuvable', description: 'Cette adresse ne correspond à aucune page de Knowtail.' };
  const titre = e(titreComplet(infos));
  const description = e(infos.description);
  const url = site + (route === '/' ? '/' : route);
  const tete = [
    `<title>${titre}</title>`,
    `<meta name="description" content="${description}" />`,
    indexable ? `<link rel="canonical" href="${url}" />` : '<meta name="robots" content="noindex" />',
    `<meta property="og:type" content="website" /><meta property="og:site_name" content="Knowtail" /><meta property="og:locale" content="fr_FR" />`,
    `<meta property="og:title" content="${titre}" /><meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${url}" /><meta property="og:image" content="${site}/apercu.png" />`,
    `<meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" /><meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="theme-color" content="#FBF8F6" />`,
    `<link rel="manifest" href="${base}/site.webmanifest" /><link rel="apple-touch-icon" href="${base}/icone-180.png" />`,
  ].join('\n    ');
  const html = remplacer(modele, /<title>.*?<\/title>/, tete);
  return remplacer(
    html,
    /<noscript>[\s\S]*?<\/noscript>/,
    `<noscript><main><h1>${e(infos.titre)}</h1><p>${description}</p>${texteDe(route)}<p>Activez JavaScript pour utiliser Knowtail.</p></main></noscript>`,
  );
}

const dossiers = new Set([...ROUTES_PUBLIQUES, '/editeur'].map((r) => path.dirname(r)));
for (const route of [...ROUTES_PUBLIQUES, '/editeur']) {
  const html = page(route, route !== '/editeur');
  // « /outils » est à la fois une page et un dossier : on écrit les deux formes.
  const fichiers = route === '/' ? ['index.html'] : [`${route}.html`, ...(dossiers.has(route) ? [`${route}/index.html`] : [])];
  for (const f of fichiers) {
    const cible = path.join(DIST, f);
    fs.mkdirSync(path.dirname(cible), { recursive: true });
    fs.writeFileSync(cible, html);
  }
}

for (const [ancienne, nouvelle] of Object.entries(REDIRECTIONS)) {
  const url = `${site}${nouvelle}`;
  fs.writeFileSync(
    path.join(DIST, `${ancienne}.html`),
    `<!doctype html><html lang="fr"><meta charset="utf-8"><title>Knowtail</title><link rel="canonical" href="${url}"><meta http-equiv="refresh" content="0; url=${base}${nouvelle}"><a href="${base}${nouvelle}">Continuer</a></html>\n`,
  );
}

fs.writeFileSync(path.join(DIST, '404.html'), page('/introuvable', false));
fs.writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ROUTES_PUBLIQUES.map((r) => `<url><loc>${site}${r}</loc></url>`).join('\n')}\n</urlset>\n`,
);
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');
// Domaine personnel : GitHub Pages lit son nom dans ce fichier.
const hote = new URL(site).hostname;
if (!hote.endsWith('.github.io')) fs.writeFileSync(path.join(DIST, 'CNAME'), `${hote}\n`);
console.log(`${ROUTES_PUBLIQUES.length} pages préparées pour ${site}`);
