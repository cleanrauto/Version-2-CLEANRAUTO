import { AddonOption, Formula, VehicleType } from '../types';

import { isPricedUtility } from './packages';

export const ADDONS: AddonOption[] = [
  {
    id: 'seat-shampoo-front',
    name: 'Shampouinage Sièges Avant (+15€)',
    tagline: 'Nettoyage injecteur-extracteur des 2 sièges avant',
    price: 15,
    description: 'Extraction en profondeur des salissures, auréoles et taches incrustées sur les sièges avant (+15€).',
    icon: 'Droplets',
    badge: '+15€ Avant',
  },
  {
    id: 'seat-shampoo-rear',
    name: 'Shampouinage Sièges Arrière (+15€)',
    tagline: 'Nettoyage injecteur-extracteur de la banquette arrière',
    price: 15,
    description: 'Extraction en profondeur des salissures et taches incrustées sur la banquette / sièges arrière (+15€).',
    icon: 'Droplets',
    badge: '+15€ Arrière',
  },
  {
    id: 'ext-essentiel-option',
    name: 'Ajouter un extérieur Essentiel',
    tagline: 'Ajoutez le lavage extérieur rapide à votre formule intérieure',
    price: 30,
    description: 'Prélavage mousse active, lavage manuel de la carrosserie, jantes et séchage microfibre.',
    icon: 'Sparkles',
  },
  {
    id: 'ext-premium-option',
    name: 'Ajouter un extérieur Premium',
    tagline: 'Ajoutez la formule extérieure complète avec cire et décontamination',
    price: 40,
    description: 'Comprend la décontamination ferreuse, la pose de cire express, passages de roues et dressing pneus.',
    icon: 'ShieldCheck',
  },
  {
    id: 'sand',
    name: 'Sable',
    tagline: 'Aspiration approfondie du sable incrusté',
    price: 10,
    description: 'Retrait du sable incrusté dans les tapis, moquettes et le coffre.',
    icon: 'Wind',
  },
  {
    id: 'dog-hair',
    name: 'Traitement Poils de Chien / Animaux',
    tagline: 'Élimination brossée et aspirée spécifique des poils incrustés',
    price: 10,
    description: 'Brossage spécial électrostatique des moquettes et coffre pour retirer intégralement les poils d\'animaux tenaces.',
    icon: 'Wind',
  },
];


export const CARGO_ADDON_ID = 'zone-chargement-encrassee';
export const SEAT_SHAMPOO_INCLUDED = 'Shampouinage des sièges avant et arrière inclus dans cette formule, sans supplément.';
export const isSeatShampooAddon = (id: string) => id === 'seat-shampoo-front' || id === 'seat-shampoo-rear';
export const includesSeatShampoo = (formula: Formula) => formula.id === 'int-prestige' || formula.id === 'pack-prestige';
export const isExteriorAddon=(id:string)=>id==='ext-essentiel-option'||id==='ext-premium-option';
export function getBookingAddons(vehicle: VehicleType, formula: Formula): AddonOption[] {
  const car = ['citadine','routiere','suv'].includes(vehicle);
  const available = ADDONS.filter(a => (!isExteriorAddon(a.id) || (car && formula.category==='interieur')) && !(includesSeatShampoo(formula) && isSeatShampooAddon(a.id))).map(a => a.id==='ext-premium-option' && vehicle==='suv' ? {...a,price:50}:a);
  if (isPricedUtility(vehicle) && formula.category !== 'exterieur') available.push({
    id: CARGO_ADDON_ID,
    name: 'Zone de chargement très encrassée',
    tagline: 'Nettoyage approfondi en complément du nettoyage courant inclus',
    price: vehicle === 'utilitaire_cat1' ? 20 : 30,
    description: 'Supplément si la zone de chargement est très encrassée.',
    icon: 'Sparkles',
  });
  return available;
}
