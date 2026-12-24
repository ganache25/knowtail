// Copie des données personnelles dans un fichier : fiches, photos, favoris et mercuriale. Elles ne sont
// enregistrées que dans le navigateur ; le fichier permet de les garder ou de changer d'appareil.

import { nettoyerFiche, nettoyerMercuriale } from './nettoyage';
import { lirePhoto, restaurerPhoto } from './photos';
import { lireDonnees, restaurerDonnees } from './store';

export async function telechargerSauvegarde() {
  const donnees = await lireDonnees();
  const photos: Record<string, string> = {};
  // Une photo peut aussi être attachée à un cocktail officiel : on parcourt toutes les clés du navigateur.
  for (const cle of Object.keys(window.localStorage)) {
    if (!cle.startsWith('photo:')) continue;
    const id = cle.slice('photo:'.length);
    const photo = await lirePhoto(id);
    if (photo) photos[id] = photo;
  }
  const blob = new Blob([JSON.stringify({ knowtail: 1, ...donnees, photos })], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = `knowtail-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

const choisirFichier = () =>
  new Promise<File | null>((resolve) => {
    const champ = document.createElement('input');
    champ.type = 'file';
    champ.accept = '.json,application/json';
    champ.onchange = () => resolve(champ.files?.[0] ?? null);
    champ.oncancel = () => resolve(null);
    champ.click();
  });

/** Ajoute le contenu d'un fichier aux données présentes. Renvoie le message à afficher, ou null si rien n'est choisi. */
export async function restaurerSauvegarde(): Promise<string | null> {
  const fichier = await choisirFichier();
  if (!fichier) return null;
  let lu: Record<string, unknown>;
  try {
    lu = JSON.parse(await fichier.text());
  } catch {
    return 'Ce fichier est illisible.';
  }
  if (!lu || lu.knowtail !== 1) return 'Ce fichier n’est pas une sauvegarde Knowtail.';

  const fiches = (Array.isArray(lu.fiches) ? lu.fiches : []).map(nettoyerFiche).filter((f) => f !== null);
  const favoris = (Array.isArray(lu.favoris) ? lu.favoris : []).filter((x): x is string => typeof x === 'string');
  try {
    await restaurerDonnees({ fiches, favoris, mercuriale: nettoyerMercuriale(lu.mercuriale) });
  } catch {
    return 'La restauration a échoué : le stockage du navigateur est plein ou indisponible.';
  }
  let perdues = 0;
  for (const [id, uri] of Object.entries((lu.photos as object) ?? {})) if (!(await restaurerPhoto(id, uri))) perdues += 1;
  const bilan = `Sauvegarde restaurée : ${fiches.length} fiche${fiches.length > 1 ? 's' : ''}.`;
  return perdues ? `${bilan} ${perdues} photo${perdues > 1 ? 's n’ont' : ' n’a'} pas pu être reprise${perdues > 1 ? 's' : ''}.` : bilan;
}
