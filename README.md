# Knowtail

Site gratuit pour les professionnels et apprentis du bar, en ligne sur **https://knowtail.fr**.
Construit avec Expo et React Native Web (TypeScript).

## Où trouver quoi

| Je veux modifier… | Fichier ou dossier |
| --- | --- |
| Les 36 cocktails du socle | `src/data/cocktails/cocktails.ts` |
| Les 68 classiques IBA (hors socle) | `src/data/cocktails/cocktailsHorsSocle.ts` |
| Les prix et TAV par défaut | `src/data/cocktails/mercuriale.ts` |
| Les fiches produits et les articles | `src/data/produits/` |
| La page « Les acides » | `src/data/produits/acides.ts` |
| Les crédits des photos | `src/data/produits/photos.ts` |
| Les maisons des cartes | `src/data/marques/maisons.ts` et `maisonsPlus.ts` |
| La page « Maisons et marques » | `src/data/marques/societes.ts` |
| Culture bar, matériel, guide du socle | `src/data/culture/` |
| Les questions du quiz | `src/data/quiz/` |
| Les couleurs, arrondis et largeurs | `src/theme.ts` |
| Les titres et descriptions pour Google | `src/lib/titres.ts` |
| Les sources et mentions | `src/app/credits.tsx` |

## Organisation

```
assets/               icône du site, photos des produits
public/               fichiers copiés tels quels (icônes, image d'aperçu des liens)
scripts/publier.ts    prépare une page par adresse, le plan du site et la page 404
src/
  app/                les pages : un fichier par adresse
  components/
    interface/        boutons, textes, listes, menu, frises
    cocktail/         fiche cocktail, animation des méthodes, bouton PDF
    produit/          carte des maisons, fiche ABF, page des acides
    Illustrations.tsx dessins des verres, bouteilles et outils
  data/               tout le contenu, classé par thème
  lib/                calculs, PDF, sauvegarde, mesure d'audience
    quiz/             fabrication des questions
```

## Publication

Chaque envoi sur la branche `main` vérifie le code, fabrique le site et le met en ligne, en quelques minutes.
La branche `gh-pages` contient le site fabriqué : ne pas la modifier à la main.

L'adresse du site est dans `app.json` (`extra.site`).

## Travailler sur un ordinateur

```bash
npm install
npm run web         # aperçu local
npm run typecheck   # vérification du code
npm run publier     # fabrique le site dans dist/
```

## Règles de calcul

- TAV = Σ(volume × TAV) ÷ contenance : ingrédients en ml uniquement, sans dilution (partie 8 du socle).
- Coût matière = ingrédients + 10 % de décoration.
- Prix de vente HT = coût matière ÷ ratio matière visé ; TVA 20 %, ou 10 % sans alcool.

## À respecter

- Importer `Text` depuis `src/components/interface/Texte.tsx`, pas depuis `react-native` : la traduction du navigateur
  en dépend.
- Les fiches, photos, favoris et prix des visiteurs restent dans leur navigateur. Ne pas renommer les clés de stockage
  de `src/lib/store.ts` : les données déjà enregistrées seraient perdues.
- La mesure d'audience (GoatCounter, sans cookie) est dans `src/lib/mesure.ts` et décrite dans « Sources et crédits ».
- Ajouter toute nouvelle source dans « Sources et crédits ».

L'abus d'alcool est dangereux pour la santé, à consommer avec modération.
