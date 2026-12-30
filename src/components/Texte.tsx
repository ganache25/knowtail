// Texte du site, compatible avec la traduction des navigateurs (Chrome, Edge, Safari…).
//
// Le traducteur remplace chaque morceau de texte de la page par le sien. React ne retrouve alors plus les morceaux
// d'une phrase assemblée (« {n} fiches ») : elle resterait figée, ou la page planterait. Ici, une phrase forme toujours
// un seul bloc, que React sait remplacer. À utiliser partout à la place du Text de react-native.

import { Children, type ReactNode } from 'react';
import { Platform, Text as TexteNatif, type TextProps } from 'react-native';

const estTexte = (x: ReactNode): x is string | number => typeof x === 'string' || typeof x === 'number';

function fusionner(children: ReactNode): ReactNode {
  const morceaux: ReactNode[] = [];
  Children.forEach(children, (c) => {
    if (c == null || typeof c === 'boolean') return;
    const k = morceaux.length - 1;
    const avant = morceaux[k];
    if (estTexte(c) && estTexte(avant)) morceaux[k] = `${avant}${c}`;
    else morceaux.push(c);
  });
  if (morceaux.length < 2) return morceaux[0];
  // Texte à côté d'un autre élément (libellé en gras…) : il reçoit son propre bloc.
  return morceaux.map((c, k) => (estTexte(c) ? <TexteNatif key={`t${k}`}>{c}</TexteNatif> : c));
}

export function Text({
  children,
  nomPropre,
  ...props
}: TextProps & {
  /** Nom de cocktail ou de marque : le traducteur du navigateur n'y touche pas. */
  nomPropre?: boolean;
}) {
  return (
    <TexteNatif
      {...props}
      ref={nomPropre && Platform.OS === 'web' ? (n) => (n as unknown as HTMLElement | null)?.setAttribute('translate', 'no') : undefined}>
      {fusionner(children)}
    </TexteNatif>
  );
}

// Dernier filet : si un traducteur ou une extension a déplacé un élément, React l'ignore au lieu d'effacer la page.
if (Platform.OS === 'web' && typeof Node !== 'undefined') {
  const retirer = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(this: Node, enfant: T): T {
    return enfant.parentNode === this ? (retirer.call(this, enfant) as T) : enfant;
  };
  const inserer = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(this: Node, nouveau: T, repere: Node | null): T {
    return inserer.call(this, nouveau, repere && repere.parentNode !== this ? null : repere) as T;
  };
}
