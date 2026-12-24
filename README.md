# Knowtail

Site gratuit pour les professionnels et apprentis du bar : fiches techniques rapides, cocktails de référence
et connaissance des alcools. En ligne : https://knowtail.fr

Construit avec Expo / React Native (version web).

## Contenu

- **Socle** : les 36 cocktails du *Socle des cocktails de référence* (référentiel officiel des cocktails
  classiques, version finale 12-2024, édition 2025, qui remplace le carnet de cocktails contemporains de
  l'APEB) — recette en ml, historique, méthode, verre, garniture, technique, variantes, TAV. Recherche,
  filtres par catégorie, base et méthode, favoris.
- **Hors socle** : 68 cocktails officiels de l'IBA (International Bartenders Association) absents du socle,
  classés Inoubliables, Classiques contemporains et Nouvelle ère (`src/data/cocktailsHorsSocle.ts`). Recettes
  reprises de la liste publiée sur iba-world.com ; historiques rédigés pour l'application.
- **Fiche** : quantités pour N verres (batch), allergènes repérés d'après les ingrédients, coûts, export PDF.
- **Mes fiches** : création de fiches techniques, de zéro ou en « revisite » d'un cocktail du socle.
  Contenance, catégorie, TAV, grammes d'alcool pur, coût matière et prix de vente sont calculés en direct.
  Les fiches sont enregistrées sur l'appareil.
- **Culture** (onglet) :
  - *Culture produits* : 27 fiches (spiritueux, mezcal, genièvre et aquavit, liqueurs, vins, bières, saké,
    agrumes, sucres, café, herbes et épices, œuf, sans alcool) avec frise, élaboration, arômes, dégustation,
    régions, lecture d'étiquette, conservation, idées reçues et classiques associés ; neuf articles.
  - *Culture bar* : frise du cocktail, grandes époques, figures, bars mythiques, livres, brigade, service.
  - *Maisons et marques* : 22 sociétés du bar (histoire, dates clés, marques), d'après leurs sites, Wikipédia et la
    presse professionnelle (`src/data/societes.ts`).
  - *Matériel de bar* : 21 outils et 20 verres illustrés, usage et conseils.
  - *Guide du socle* : bonnes pratiques, familles, méthodes, calcul du TAV, lexique.
- **Quiz** : un seul quiz, huit thèmes (socle, classiques IBA, produits, matériel, culture bar, histoire, lexique,
  marques) ou tout mélangé, de 10 à 50 questions. Il combine des générateurs (`src/lib/quiz.ts`, `quizGenere.ts`,
  `quizMarques.ts`) et une banque rédigée (`src/data/banqueQuiz*.ts`). Les réponses proposées changent à chaque partie
  et chaque correction cite sa source.
- **Outils** : mercuriale personnelle, calculateur de coût d'une dose et convertisseur de volumes.
- **Effets visuels** : écran d'ouverture animé, grande scène d'en-tête sur chaque fiche (verre qui se
  remplit, vague, bulles, garniture, parallaxe), tutoriel animé de chaque méthode, schémas d'alambics
  animés, dégradés, barre d'onglets en verre dépoli, compteurs animés, retour haptique.
- **Photos** : l'utilisateur peut attacher sa propre photo à chaque fiche (réduite et enregistrée sur
  l'appareil, reprise dans le PDF). S'y ajoutent 16 photos d'illustration
  des produits, de Wikimedia Commons sous licences libres (`assets/photos`, crédits dans `src/data/photos.ts` et sur
  l'écran « Sources et crédits »).
- **Fiches ABF** : au niveau Complet, 14 produits reprennent les fiches du classeur « Liste des produits » de
  l'Association des Barmen de France (2020) (`src/data/abf.json`), avec les
  points à vérifier ou mis à jour depuis 2020.
- **Cartes des maisons** : pour 21 produits, une carte dessinée (contours Natural Earth, domaine public,
  `src/data/monde.json`) situe plus de 200 distilleries, chais et brasseries avec leur histoire
  (`src/data/maisons.ts`), plus une liste de marques de référence.
- **Garnitures** : chaque cocktail du socle est dessiné avec sa garniture exacte (liste dans
  `src/data/cocktails.ts`, dessins dans `src/components/Illustrations.tsx`).
- **Niveau de détail** : les fiches produits s'affichent en Essentiel, Standard ou Complet (choix mémorisé).
- **Carte** : export PDF de la carte du bar à partir des fiches personnelles.

Direction artistique : blancs chauds et bordeaux, titres en DM Serif Display, animations légères.

## Règles de calcul

- TAV = Σ(volume × TAV) ÷ contenance, selon la partie 8 du socle (ingrédients en ml uniquement, sans dilution).
- Coût matière = ingrédients + 10 % de décoration (règle de la mercuriale du socle).
- Prix de vente HT = coût matière ÷ ratio matière visé ; TVA 20 % (10 % sans alcool).
- Les TAV et prix par défaut viennent de l'annexe « Mercuriale bar » du socle et sont modifiables par fiche.

## Démarrer

```bash
npm install
npm start          # puis ouvrir dans Expo Go, ou :
npm run android
npm run ios
npm run web
npm run typecheck
```

## Publication

Chaque envoi sur la branche publiée lance `npm run publier` puis met en ligne le dossier `dist` (branche `gh-pages`).
`scripts/publier.ts` écrit une page HTML par adresse, `sitemap.xml` et la page 404 ; titres et descriptions sont dans
`src/lib/titres.ts`.

L'adresse du site est dans `app.json` : `extra.site` et `experiments.baseUrl` (vide pour un domaine). Le fichier `CNAME`
est créé automatiquement.

Les données des visiteurs restent dans leur navigateur ; l'onglet « Mes fiches » permet de les télécharger et de les
restaurer.

## Organisation

- `src/app/` : écrans (Expo Router)
- `src/data/` : cocktails du socle, catalogue d'ingrédients, fiches alcools, guide
- `src/lib/` : calculs, stockage local, export PDF
- `src/components/` : composants d'interface

L'abus d'alcool est dangereux pour la santé, à consommer avec modération.
