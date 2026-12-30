// Les acides utilisés au bar : page « Les acides » de la culture produits.
// Dosages en poids : 10 % = 10 g d'acide pour 90 g d'eau.

export type Acide = {
  id: string;
  nom: string;
  code: string;
  accroche: string;
  gout: string;
  sources: string;
  auBar: string;
  dosage: string;
  aSavoir: string;
  /** Réservé à un usage dilué ou déconseillé pur : affiché en tête de fiche. */
  prudence?: string;
};

export const ACIDES: Acide[] = [
  {
    id: 'citrique',
    nom: 'Acide citrique',
    code: 'E330',
    accroche: 'L’acide du citron : vif, net, immédiat.',
    gout: 'Une attaque franche qui monte vite et s’efface vite. C’est l’acidité que l’on associe aux agrumes.',
    sources: 'Citron jaune, citron vert, orange, pamplemousse, fruits rouges.',
    auBar: 'La base de presque tous les mélanges : renforcer un jus d’orange, préparer un cordial, une limonade ou un sirop acidulé.',
    dosage: 'Solution à 10 % pour ajuster au trait ou au doseur ; à 6 %, elle a à peu près l’acidité d’un jus de citron jaune.',
    aSavoir: 'Isolé en 1784 par le chimiste suédois Carl Wilhelm Scheele à partir de jus de citron. Il est aujourd’hui produit surtout par fermentation de sucres.',
  },
  {
    id: 'malique',
    nom: 'Acide malique',
    code: 'E296',
    accroche: 'L’acide de la pomme verte : mordant et persistant.',
    gout: 'Plus long en bouche que le citrique, avec une impression de pomme verte.',
    sources: 'Pomme, raisin, coing, rhubarbe ; environ un tiers de l’acidité du citron vert.',
    auBar: 'Associé au citrique, il redonne à un mélange le profil du citron vert. Seul, il souligne la pomme, la poire et les fruits rouges.',
    dosage: 'Solution à 10 %, ou en mélange : 2 parts de citrique pour 1 part de malique, façon citron vert.',
    aSavoir: 'Pendant la fermentation malolactique d’un vin, des bactéries le transforment en acide lactique, plus doux.',
  },
  {
    id: 'tartrique',
    nom: 'Acide tartrique',
    code: 'E334',
    accroche: 'L’acide du raisin : sec et vineux.',
    gout: 'Ferme, droit, avec une sensation sèche en fin de bouche.',
    sources: 'Raisin et vin, tamarin. Le verjus réunit surtout tartrique et malique.',
    auBar: 'Donner un caractère de vin à un cocktail sans alcool, tendre un mélange à base de vermouth ou de raisin.',
    dosage: 'En petite quantité : une solution à 5 % est plus facile à doser. Avec l’acide lactique, il forme l’« acide champagne ».',
    aSavoir: 'Les cristaux parfois visibles sur un bouchon ou au fond d’une bouteille de vin sont des sels de cet acide. Ils sont sans danger.',
  },
  {
    id: 'lactique',
    nom: 'Acide lactique',
    code: 'E270',
    accroche: 'L’acide du yaourt : rond et crémeux.',
    gout: 'Doux, enveloppant, sans attaque agressive ; il donne de la texture.',
    sources: 'Yaourt, lait fermenté, choucroute, kimchi, bières acides, vins après fermentation malolactique.',
    auBar: 'Arrondir une boisson, prolonger la coco, la fraise, la vanille ou un whey, ou recréer l’acidité d’un vin.',
    dosage: 'Solution à 5 %. Il est souvent vendu liquide et concentré (80 % par exemple) : lisez l’étiquette avant de calculer.',
    aSavoir: 'Son nom vient du lait, mais il est en général produit par fermentation de sucres végétaux. En cas d’allergie au lait ou de client végane, vérifiez la fiche du fournisseur.',
    prudence: 'Concentré, il est irritant pour la peau et corrosif pour les yeux. Diluez-le avec gants et lunettes.',
  },
  {
    id: 'phosphorique',
    nom: 'Acide phosphorique',
    code: 'E338',
    accroche: 'L’acide des colas : sec, sans goût de fruit.',
    gout: 'Une acidité sèche et neutre, presque minérale, qui n’évoque aucun fruit.',
    sources: 'Ajouté aux colas. Ce n’est pas un acide de fruit : il est d’origine minérale.',
    auBar: 'L’acidité des anciennes fontaines à soda américaines, sous le nom d’« acid phosphate ». Il acidifie sans apporter de goût d’agrume.',
    dosage: 'Uniquement une solution prête à l’emploi pour boissons, au trait, selon la dose du fabricant.',
    aSavoir: 'Dans l’Union européenne, sa quantité dans les boissons est limitée par la réglementation sur les additifs.',
    prudence: 'Vendu pur à environ 75 ou 85 %, il est corrosif. N’en diluez pas vous-même au bar.',
  },
  {
    id: 'acetique',
    nom: 'Acide acétique',
    code: 'E260',
    accroche: 'L’acide du vinaigre : piquant, au nez comme en bouche.',
    gout: 'Volatil : on le sent avant de le goûter. Très présent, il domine vite un cocktail.',
    sources: 'Vinaigres, kombucha, saumures de légumes.',
    auBar: 'Les shrubs (fruit, sucre et vinaigre), les cocktails salés comme le Bloody Mary, les pickles de garniture.',
    dosage: 'On l’apporte avec un bon vinaigre, souvent à 5 ou 6 % d’acidité, en commençant par quelques traits.',
    aSavoir: 'Le vinaigre de cidre se marie aux fruits et aux épices, celui de riz reste plus discret.',
    prudence: 'L’acide acétique pur est corrosif et n’a pas sa place au bar : utilisez du vinaigre.',
  },
  {
    id: 'ascorbique',
    nom: 'Acide ascorbique',
    code: 'E300',
    accroche: 'La vitamine C : pour protéger, pas pour acidifier.',
    gout: 'Légèrement acidulé, discret aux doses utiles.',
    sources: 'Agrumes, kiwi, cassis, poivron.',
    auBar: 'Antioxydant : il ralentit le brunissement des jus de pomme et de poire, des herbes mixées et des fruits coupés.',
    dosage: 'Une petite pincée, dissoute dès que le jus est pressé. Il ne remplace pas le citron dans une recette.',
    aSavoir: 'Il ralentit l’oxydation, mais ne conserve pas un jus : le froid et la date restent indispensables.',
  },
];

export const ACIDE_PAR_ID: Record<string, Acide> = Object.fromEntries(ACIDES.map((a) => [a.id, a]));

/** Acidité approximative des jus frais, en grammes d'acide pour 100 g. */
export const ACIDITE_JUS: [string, string, string][] = [
  ['Citron jaune', '6 %', 'Presque uniquement citrique'],
  ['Citron vert', '6 %', 'Environ 4 % citrique et 2 % malique'],
  ['Pamplemousse', '2 %', 'Surtout citrique'],
  ['Orange', '0,8 %', 'Surtout citrique'],
];

export type Preparation = { nom: string; usage: string; pesee: [string, string][]; methode: string };

export const PREPARATIONS: Preparation[] = [
  {
    nom: 'Solution citrique à 10 %',
    usage: 'Pour corriger un cocktail au trait.',
    pesee: [['10 g', 'Acide citrique'], ['90 g', 'Eau']],
    methode: 'Verser l’acide dans l’eau, remuer jusqu’à dissolution complète, étiqueter.',
  },
  {
    nom: 'Acidité citron vert',
    usage: 'Remplace l’acidité du jus, pas son parfum.',
    pesee: [['4 g', 'Acide citrique'], ['2 g', 'Acide malique'], ['94 g', 'Eau']],
    methode: 'À doser comme un jus de citron vert, avec un zeste ou un oléo-saccharum pour le parfum.',
  },
  {
    nom: 'Acide champagne',
    usage: 'Rappelle l’acidité d’un vin effervescent.',
    pesee: [['3 g', 'Acide tartrique'], ['3 g', 'Acide lactique (poudre)'], ['94 g', 'Eau']],
    methode: 'Utile avec un jus de raisin gazéifié ou un cocktail sans alcool.',
  },
  {
    nom: 'Orange acidifiée',
    usage: 'Un jus d’orange aussi acide qu’un citron vert.',
    pesee: [['1 l', 'Jus d’orange frais'], ['32 g', 'Acide citrique'], ['20 g', 'Acide malique']],
    methode: 'Dissoudre dans le jus filtré. L’orange tient alors le rôle du « sour » dans la recette.',
  },
  {
    nom: 'Super juice de citron vert',
    usage: 'Les zestes et les acides donnent bien plus de jus par fruit.',
    pesee: [['100 g', 'Zestes de citron vert'], ['44 g', 'Acide citrique'], ['7 g', 'Acide malique'], ['1 l', 'Eau froide']],
    methode: 'Laisser les zestes dans les acides 1 heure, ajouter l’eau, mixer, filtrer, puis ajouter le jus des fruits. Les recettes varient d’un bar à l’autre.',
  },
];

export const NOTIONS_ACIDES = [
  { titre: 'À quoi sert l’acidité', texte: 'Elle équilibre le sucre, allège l’alcool et réveille les arômes. C’est le « sour » de la règle des 3 S.' },
  { titre: 'Acidité et pH', texte: 'Le pH mesure la force d’un milieu acide. Pour doser, la quantité totale d’acide est plus utile : c’est elle qui se rapproche le plus de ce que l’on perçoit en bouche.' },
  { titre: 'Chaque acide a son profil', texte: 'Le citrique attaque, le malique dure, le tartrique assèche, le lactique arrondit. Les mélanger donne une acidité plus naturelle qu’un seul acide.' },
  { titre: 'Le gaz carbonique', texte: 'Dissous dans l’eau, il forme de l’acide carbonique. Une boisson gazeuse paraît donc plus acide que la même boisson éventée.' },
];

export const REGLES_ACIDES = [
  'Achetez des acides de qualité alimentaire, avec leur étiquette d’origine.',
  'Pesez au dixième de gramme : une cuillère n’est pas une mesure fiable.',
  'Versez toujours l’acide dans l’eau, jamais l’eau sur l’acide.',
  'Ne mélangez jamais un acide avec de l’eau de Javel : le mélange dégage un gaz toxique.',
  'Évitez de respirer la poudre et protégez vos yeux ; rincez abondamment en cas de contact.',
  'Utilisez du verre ou du plastique alimentaire, pas un récipient en cuivre ou en aluminium.',
  'Étiquetez chaque flacon : nom, concentration, date. Conservez les préparations au froid et jetez-les au moindre doute.',
  'Sur la carte, n’écrivez pas « citron pressé » si l’acidité vient d’une solution.',
];
