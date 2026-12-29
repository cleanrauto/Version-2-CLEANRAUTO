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
    badge: 'À partir de 44€',
    tagline: 'Lavage d\'entretien régulier de l\'habitacle et des vitres.',
    description: 'La formule idéale pour maintenir la propreté de votre habitacle au quotidien avec un soin efficace et rapide.',
    duration: '1h00 - 1h30',
    prices: {
      citadine: 44,
      routiere: 54,
      suv: 64,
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
    badge: 'À partir de 64€',
    tagline: 'Soin approfondi avec shampoing des moquettes et finitions satinées.',
    description: 'Une rénovation intermédiaire ciblée pour éliminer taches et salissures incrustées dans les moquettes et encadrements.',
    duration: '1h30 - 2h00',
    prices: {
      citadine: 64,
      routiere: 74,
      suv: 84,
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
    badge: 'À partir de 94€',
    tagline: 'Le soin ultime de l\'habitacle avec shampouinage des sièges et traitement antibactérien.',
    description: 'Rénovation intégrale de l\'habitacle comprenant le lavage des sièges, le dégraissage du volant et la désinfection anti-odeurs.',
    duration: '2h30 - 3h30',
    isPopular: true,
    prices: {
      citadine: 94,
      routiere: 104,
      suv: 114,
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
    badge: 'À partir de 34€',
    tagline: 'Lavage manuel doux de la carrosserie et nettoyage des jantes.',
    description: 'Nettoyage de carrosserie haute précision avec prélavage à la mousse active et séchage microfibre pour raviver la brillance sans micro-rayures.',
    duration: '45min - 1h00',
    prices: {
      citadine: 34,
      routiere: 34,
      suv: 49,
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
    badge: 'À partir de 49€',
    tagline: 'Décontamination ferreuse, protection par cire et dressing des pneus.',
    description: 'Traitement complet de la carrosserie pour éliminer les particules métalliques, poser une cire brillante et rénover les plastiques extérieurs.',
    duration: '1h30 - 2h00',
    isPopular: true,
    prices: {
      citadine: 49,
      routiere: 49,
      suv: 64,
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
    badge: 'À partir de 64€',
    tagline: 'Entretien complet intérieur & extérieur au meilleur tarif.',
    description: 'L\'association parfaite des formules Essentiel Intérieur et Essentiel Extérieur pour une remise au propre globale rapide.',
    duration: '1h45 - 2h30',
    prices: {
      citadine: 64,
      routiere: 74,
      suv: 94,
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
    duration: '3h00 - 4h00',
    prices: {
      citadine: 94,
      routiere: 104,
      suv: 134,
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
    duration: '4h - 5h',
    isPopular: true,
    prices: {
      citadine: 134,
      routiere: 144,
      suv: 164,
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

export function getFormulaDuration(formula: Formula, vehicle: VehicleType): string {
  if (isPricedUtility(vehicle)) return 'Env. ' + UTILITY_DURATIONS[formula.id][vehicle === 'utilitaire_cat1' ? 0 : 1];
  if (vehicle === 'utilitaire_sportive') return 'À confirmer';
  return formula.duration;
}
