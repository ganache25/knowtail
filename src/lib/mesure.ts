// Mesure d'audience avec GoatCounter, sans cookie ni script externe : une requête par page affichée, avec l'adresse
// de la page, son titre, le site de provenance et la largeur d'écran. Expliqué dans « Sources et crédits ».

import { Platform } from 'react-native';

import { infosPage } from './titres';

const COMPTEUR = 'https://knowtail.goatcounter.com/count';
const DOMAINE = 'knowtail.fr';
const CLE = 'sansMesure.v1';

let derniere = '';

export function mesureRefusee(): boolean {
  try {
    return localStorage.getItem(CLE) === '1';
  } catch {
    return false;
  }
}

export function refuserMesure(refus: boolean) {
  try {
    if (refus) localStorage.setItem(CLE, '1');
    else localStorage.removeItem(CLE);
  } catch {
    // Stockage indisponible : le choix ne peut pas être gardé.
  }
}

/** Compte l'affichage d'une page. Sans effet en dehors du site publié. */
export function compterVisite(chemin: string) {
  if (Platform.OS !== 'web' || location.hostname !== DOMAINE || navigator.webdriver || mesureRefusee()) return;
  const infos = infosPage(chemin);
  // L'identifiant d'une fiche personnelle ou une adresse inconnue ne sont jamais transmis.
  const page = infos ? chemin.replace(/\/+$/, '') || '/' : chemin.startsWith('/fiche/') ? '/fiche' : '/introuvable';
  if (page === derniere) return;
  const premiere = !derniere;
  derniere = page;
  const donnees = new URLSearchParams({
    p: page,
    t: infos?.titre ?? (page === '/fiche' ? 'Fiche personnelle' : 'Page introuvable'),
    r: premiere ? document.referrer : '',
    s: String(screen.width),
    rnd: Math.random().toString(36).slice(2, 7),
  });
  const url = `${COMPTEUR}?${donnees}`;
  try {
    if (!navigator.sendBeacon?.(url)) new Image().src = url;
  } catch {
    // Compteur bloqué : la page fonctionne normalement.
  }
}
