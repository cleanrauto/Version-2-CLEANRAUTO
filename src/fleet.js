export const categories=['Citadine','Berline / routière','SUV / break','Utilitaire compact','Fourgon','Autre véhicule']
export const treatments=['Intérieur','Extérieur','Intérieur et extérieur','Cabine et zone de chargement','À définir ensemble']
export const frequencies=['Ponctuel','Mensuel','Tous les deux mois','Trimestriel','Autre rythme']

// Indicative offer: monthly upkeep only, minimum two vehicles at one site.
// Fleet submissions are still requests for an individual quote, not bookings.
export const monthlyUtilityOffer = {
  title: 'Entretien mensuel de flotte utilitaire',
  condition: 'À partir de 2 véhicules au même endroit. Tarifs par véhicule et par passage.',
  terms: 'Tarifs réservés à l’entretien régulier. Le premier nettoyage peut nécessiter un tarif ponctuel si les véhicules sont très sales. Demandez votre devis pour confirmer les conditions.',
  rows: [
    { label: 'Intérieur Essentiel', cat1: 75, cat2: 85 },
    { label: 'Extérieur Essentiel', cat1: 65, cat2: 75 },
    { label: 'Intégral Essentiel', cat1: 99.50, cat2: 119 },
  ],
};
