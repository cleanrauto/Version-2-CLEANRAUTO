import { Formula, VehicleOption, VehicleType } from '../types';

export const VEHICLE_OPTIONS: VehicleOption[] = [
  {
    id: 'citadine',
    label: 'CITADINE',
    examples: 'Fiat 500, C1, Twingo...',
  },
  {
    id: 'routiere',
    label: 'ROUTIÈRE',
    examples: 'Golf, 308, Série 1, A3...',
  },
  {
    id: 'suv',
    label: 'SUV & BREAK',
    examples: 'Classe C, 508 Break, 3008, Tiguan, Q5, X1, X3...',
  },
  {
    id: 'utilitaire_cat1',
    label: 'UTILITAIRE CATÉGORIE 1',
    examples: 'Kangoo, Partner, Berlingo, Caddy…',
  },
  {
    id: 'utilitaire_cat2',
    label: 'UTILITAIRE CATÉGORIE 2',
    examples: 'Trafic, Sprinter, Transporter…',
  },
  {
    id: 'utilitaire_sportive',
    label: 'AUTRES UTILITAIRES / SPORTIVES',
    examples: 'Poids lourds • Sur devis',
  },
  {
    id: 'remise_a_neuf',
    label: 'REMISE À NEUF',
    examples: 'Retour de location, revente, véhicule de mariage...',
  },
];

export const FORMULAS: Formula[] = [
  // --- SERVICE LAVAGE AUTO (INTÉRIEUR) ---
  {
    id: 'int-essentiel',
    category: 'interieur',
    name: 'Essentiel Intérieur',
    badge: 'À partir de 59€',
    tagline: 'Lavage d\'entretien régulier de l\'habitacle et des vitres.',
    description: 'La formule idéale pour maintenir la propreté de votre habitacle au quotidien avec un soin efficace et rapide.',
    duration: '1h30 – 2h',
    prices: {
      citadine: 59,
      routiere: 69,
      suv: 79,
      utilitaire_cat1: 79,
      utilitaire_cat2: 89,
      utilitaire_sportive: 'sur Devis',
      remise_a_neuf: 'sur Devis',
    },
    features: [
      'Aspiration complète de l\'habitacle + coffre',
      'Dépoussiérage et dégraissage des plastiques intérieurs',
      'Nettoyage des vitres intérieures & extérieures',
    ],
  },
  {
    id: 'int-confort',
    category: 'interieur',
    name: 'Confort Intérieur',
    badge: 'À partir de 79€',
    tagline: 'Soin approfondi avec shampoing des moquettes et finitions satinées.',
    description: 'Une rénovation intermédiaire ciblée pour éliminer taches et salissures incrustées dans les moquettes et encadrements.',
    duration: '1h45 – 2h15',
    prices: {
      citadine: 79,
      routiere: 89,
      suv: 99,
      utilitaire_cat1: 89,
      utilitaire_cat2: 109,
      utilitaire_sportive: 'sur Devis',
      remise_a_neuf: 'sur Devis',
    },
    features: [
      'Aspiration complète de l\'habitacle + coffre',
      'Dépoussiérage et dégraissage des plastiques intérieurs',
      'Nettoyage des vitres intérieures & extérieures',
      'Shampoing et détachage des tapis et moquettes',
      'Nettoyage des encadrements de portes et du pédalier',
      'Finition des plastiques avec protection satinée',
    ],
  },
  {
    id: 'int-prestige',
    category: 'interieur',
    name: 'Prestige Intérieur',
    badge: 'À partir de 99€',
    tagline: 'Le soin ultime de l\'habitacle avec shampouinage des sièges et traitement antibactérien.',
    description: 'Rénovation intégrale de l\'habitacle comprenant le lavage des sièges, le dégraissage du volant et la désinfection anti-odeurs.',
    duration: '1h45 – 2h45',
    isPopular: true,
    prices: {
      citadine: 99,
      routiere: 109,
      suv: 119,
      utilitaire_cat1: 119,
      utilitaire_cat2: 139,
      utilitaire_sportive: 'sur Devis',
      remise_a_neuf: 'sur Devis',
    },
    features: [
      'Aspiration complète de l\'habitacle + coffre',
      'Dépoussiérage et dégraissage des plastiques intérieurs',
      'Nettoyage des vitres intérieures & extérieures',
      'Shampoing et détachage des tapis et moquettes',
      'Nettoyage des encadrements de portes et du pédalier',
      'Finition des plastiques avec protection satinée',
      'Dégraissage complet du volant',
      'Shampoing et détachage des sièges (injecteur-extracteur)',
      'Traitement antibactérien et anti-odeurs',
    ],
  },

  // --- SERVICE LAVAGE EXTÉRIEUR ---
  {
    id: 'ext-essentiel',
    category: 'exterieur',
    name: 'Essentiel Extérieur',
    badge: 'À partir de 50€',
    tagline: 'Lavage manuel doux de la carrosserie et nettoyage des jantes.',
    description: 'Nettoyage de carrosserie haute précision avec prélavage à la mousse active et séchage microfibre pour raviver la brillance sans micro-rayures.',
    duration: '1h',
    prices: {
      citadine: 50,
      routiere: 55,
      suv: 60,
      utilitaire_cat1: 65,
      utilitaire_cat2: 82,
      utilitaire_sportive: 'sur Devis',
      remise_a_neuf: 'sur Devis',
    },
    features: [
      'Prélavage à la mousse active',
      'Lavage manuel de la carrosserie',
      'Nettoyage des jantes',
      'Rinçage haute pression',
      'Séchage à la microfibre premium',
    ],
  },
  {
    id: 'ext-premium',
    category: 'exterieur',
    name: 'Premium Extérieur',
    badge: 'À partir de 70€',
    tagline: 'Décontamination ferreuse, protection par cire et dressing des pneus.',
    description: 'Traitement complet de la carrosserie pour éliminer les particules métalliques, poser une cire brillante et rénover les plastiques extérieurs.',
    duration: '1h30 max.',
    isPopular: true,
    prices: {
      citadine: 70,
      routiere: 75,
      suv: 80,
      utilitaire_cat1: 93,
      utilitaire_cat2: 112,
      utilitaire_sportive: 'sur Devis',
      remise_a_neuf: 'sur Devis',
    },
    features: [
      'Prélavage à la mousse active',
      'Lavage manuel de la carrosserie',
      'Nettoyage des jantes',
      'Rinçage haute pression',
      'Séchage à la microfibre premium',
      'Décontamination ferreuse',
      'Pose de cire de protection express',
      'Nettoyage des passages de roues',
      'Dressing des pneus et plastiques extérieurs',
    ],
  },

  // --- PACK INTÉGRAL ---
  {
    id: 'pack-essentiel',
    category: 'pack_integral',
    name: 'Pack Intégral Essentiel',
    badge: 'À partir de 89€',
    tagline: 'Entretien complet intérieur & extérieur au meilleur tarif.',
    description: 'L\'association parfaite des formules Essentiel Intérieur et Essentiel Extérieur pour une remise au propre globale rapide.',
    duration: '2h – 2h30',
    prices: {
      citadine: 89,
      routiere: 99,
      suv: 109,
      utilitaire_cat1: 129,
      utilitaire_cat2: 149,
      utilitaire_sportive: 'sur Devis',
      remise_a_neuf: 'sur Devis',
    },
    features: [
      'Formule Essentiel Intérieur complète (habitacle + coffre + vitres)',
      'Formule Essentiel Extérieur complète (mousse active + lavage manuel + jantes)',
      'Intervention mobile à domicile ou sur lieu de travail',
    ],
  },
  {
    id: 'pack-confort',
    category: 'pack_integral',
    name: 'Pack Intégral Confort',
    badge: 'Formule Recommandée',
    tagline: 'Soin approfondi des moquettes + cire et décontamination extérieure.',
    description: 'Le choix équilibré pour un véhicule impeccable : shampoing des moquettes intérieures et protection brillante de la carrosserie.',
    duration: '2h45 – 3h15',
    prices: {
      citadine: 119,
      routiere: 129,
      suv: 149,
      utilitaire_cat1: 149,
      utilitaire_cat2: 169,
      utilitaire_sportive: 'sur Devis',
      remise_a_neuf: 'sur Devis',
    },
    features: [
      'Formule Confort Intérieur (shampoing des moquettes + finition satinée)',
      'Formule Premium Extérieur (décontamination ferreuse + cire + dressing pneus)',
      'Nettoyage approfondi des vitres et des encadrements',
    ],
  },
  {
    id: 'pack-prestige',
    category: 'pack_integral',
    name: 'Pack Intégral Prestige',
    badge: 'Formule Ultime',
    tagline: 'Habitacle comme neuf (sièges & volant) + rénovation extérieure complète.',
    description: 'Le summum de l\'esthétique automobile. Votre véhicule est traité de A à Z avec les meilleures techniques et des produits professionnels.',
    duration: '3h – 3h45',
    isPopular: true,
    prices: {
      citadine: 139,
      routiere: 149,
      suv: 169,
      utilitaire_cat1: 169,
      utilitaire_cat2: 199,
      utilitaire_sportive: 'sur Devis',
      remise_a_neuf: 'sur Devis',
    },
    features: [
      'Formule Prestige Intérieur complète (shampouinage des sièges + volant + antibactérien)',
      'Formule Premium Extérieur complète (cire express + passages de roues + dressing)',
      'Detailing minutieux des moindres recoins',
    ],
  },
];

export function isPricedUtility(vehicle: VehicleType): vehicle is 'utilitaire_cat1' | 'utilitaire_cat2' {
  return vehicle === 'utilitaire_cat1' || vehicle === 'utilitaire_cat2';
}

export const UTILITY_CARGO_INCLUDED = 'Le nettoyage courant de la zone de chargement est inclus dans les formules Intérieur et Pack Intégral.';
export const UTILITY_CARGO_EXTRA = 'Zone de chargement très encrassée : +20 € (catégorie 1), +30 € (catégorie 2).';

const UTILITY_DURATIONS: Record<string, [string,string]> = {
  'int-essentiel': ['1h30', '2h'],
  'int-confort': ['2h', '2h30'],
  'int-prestige': ['2h45', '3h15'],
  'ext-essentiel': ['1h15', '1h45'],
  'ext-premium': ['2h', '2h30'],
  'pack-essentiel': ['2h45 – 3h', '3h30'],
  'pack-confort': ['3h15', '3h45'],
  'pack-prestige': ['3h30', '4h30'],
};

const CAR_DURATIONS: Record<string, [string,string,string]> = {
  'int-essentiel': ['1h30', '1h45', '2h'],
  'int-confort': ['1h45', '2h', '2h15'],
  'int-prestige': ['1h45 – 2h', '2h – 2h20', '2h30 – 2h45'],
  'pack-essentiel': ['2h', '2h15', '2h30'],
  'pack-confort': ['2h45', '3h', '3h15'],
  'pack-prestige': ['3h', '3h20', '3h45'],
};

export function getFormulaDuration(formula: Formula, vehicle: VehicleType): string {
  if (isPricedUtility(vehicle)) return 'Env. ' + UTILITY_DURATIONS[formula.id][vehicle === 'utilitaire_cat1' ? 0 : 1];
  if (vehicle === 'utilitaire_sportive') return 'À confirmer';
  const carIndex = (['citadine','routiere','suv'] as VehicleType[]).indexOf(vehicle);
  if (carIndex !== -1 && CAR_DURATIONS[formula.id]) return 'Env. ' + CAR_DURATIONS[formula.id][carIndex];
  return formula.duration;
}

// Compare like-for-like car packs with the two equivalent standalone services.
export function getPackSavings(formula: Formula, vehicle: VehicleType): number | null {
  if (!['citadine','routiere','suv'].includes(vehicle) || formula.category !== 'pack_integral') return null;
  const interior = FORMULAS.find(f=>f.id===formula.id.replace('pack-','int-'))?.prices[vehicle];
  const exterior = FORMULAS.find(f=>f.id===(formula.id==='pack-essentiel'?'ext-essentiel':'ext-premium'))?.prices[vehicle];
  const pack = formula.prices[vehicle];
  return typeof interior==='number' && typeof exterior==='number' && typeof pack==='number' ? interior+exterior-pack : null;
}
