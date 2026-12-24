import type { Href, useRouter } from 'expo-router';

/** Revient en arrière ; si la page a été ouverte directement (lien, rechargement), va à la page de repli. */
export function retour(router: ReturnType<typeof useRouter>, repli: Href = '/') {
  if (router.canGoBack()) router.back();
  else router.replace(repli);
}
