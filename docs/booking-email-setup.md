# Emails de réservation Clean’R Auto

Le formulaire appelle `/.netlify/functions/booking-email`. Les deux modèles HTML et texte sont définis dans `netlify/functions/booking-email.mts` : couleurs, textes, coordonnées, objets et récapitulatif sont personnalisables dans le dépôt.

## Configuration

1. Netlify : configurer `BOOKING_EMAIL_PROVIDER=ovh` en production et `OVH_SMTP_PASSWORD` comme secret réservé aux Functions. Aucun secret dans Git ni dans les variables VITE publiques.
2. SMTP chiffré sur `ssl0.ovh.net:465`, identifiant `contact@cleanrauto.fr`. Conserver les enregistrements DNS et les paramètres de réception OVH.
3. Les autres contextes doivent rester sans autorisation d'envoi ni mot de passe, sauf aperçu interne isolé autorisé avec jeton et destinataire de test du propriétaire. Ne jamais utiliser un aperçu pour contacter un vrai client.
4. Si OVH n'est pas configuré, le formulaire indique une indisponibilité et propose WhatsApp ou téléphone. Aucun fournisseur de secours ni transfert à un service tiers.

## Comportement

- Tarifs des formules et options recalculés côté serveur depuis les données du site. Frais calculés à 0,65 €/km au-delà de 10 km, selon la distance déclarée par le calculateur du navigateur. Il s’agit d’une estimation à confirmer, pas d’une vérification routière indépendante côté serveur.
- Validation des champs, contenu échappé, champ anti-robot et limite native Netlify de 3 requêtes par IP/domaine sur 180 secondes.
- Notification propriétaire envoyée en premier. Une erreur de ce premier envoi ne doit pas afficher une réussite.
- Si seule la confirmation client échoue, la demande reste reçue et le client est informé sans être invité à soumettre une seconde fois.
- L’acceptation SMTP ne garantit pas la livraison finale en boîte de réception. Contrôler les retours de livraison et la boîte OVH.
- Aucun accusé de réception automatique ne confirme le rendez-vous.

## Vérifications

`npm run lint`

`npm run build`

`node --import tsx --test tests/booking-email.test.mts`

## Registre clients

Le site envoie les confirmations via OVH uniquement. Le suivi programmé des demandes dans la messagerie professionnelle alimente le registre privé Clean’R Auto, en dédupliquant les références CRA et sans confirmer de rendez-vous ni de paiement automatiquement. Les tests de formulaire et les accusés automatiques ne sont pas des réponses client. Les anciennes fiches exportées et importées dans le registre restent conservées.

Avant tout déploiement, exécuter les tests isolés et vérifier le fonctionnement réel des demandes individuelles et de flotte avec des destinataires de test explicitement approuvés. Une fois la version OVH seule validée, supprimer les anciennes clés du prestataire uniquement après accord ; ne jamais supprimer les paramètres OVH.
