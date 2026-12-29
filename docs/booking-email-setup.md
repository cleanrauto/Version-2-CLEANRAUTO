# Emails de réservation Clean’R Auto

Le formulaire appelle `/.netlify/functions/booking-email`. Les deux modèles HTML et texte sont définis dans `netlify/functions/booking-email.mts` : couleurs, textes, coordonnées, objets et récapitulatif sont personnalisables dans le dépôt.

## Activation avant publication

1. Configurer le compte Brevo et son service d’emails transactionnels.
2. Vérifier l’expéditeur `contact@cleanrauto.fr` et authentifier le domaine avec les enregistrements fournis par Brevo. Conserver les enregistrements de messagerie existants.
3. Ajouter dans Netlify, pour les Functions uniquement, `BREVO_API_KEY`, `BOOKING_SENDER_EMAIL` (expéditeur vérifié). Les notifications de devis sont envoyées uniquement à `contact@cleanrauto.fr`, défini dans le code ; l’ancienne variable `BOOKING_OWNER_EMAIL` n’est plus utilisée. Aucune clé ne doit être ajoutée au dépôt ni aux variables VITE publiques.
4. Déployer en aperçu, puis envoyer une demande de test autorisée vers les boîtes du propriétaire. Vérifier réception, récapitulatif, réponses et courrier indésirable. Les tests locaux simulent l’API et ne prouvent pas la délivrabilité.
5. Publier après validation de ce test. Brevo assure les envois en production.

## Comportement

- Tarifs des formules et options recalculés côté serveur depuis les données du site. Frais calculés à 0,65 €/km au-delà de 10 km, selon la distance déclarée par le calculateur du navigateur. Il s’agit d’une estimation à confirmer, pas d’une vérification routière indépendante côté serveur.
- Validation des champs, contenu échappé, champ anti-robot et limite native Netlify de 3 requêtes par IP/domaine sur 180 secondes.
- Notification propriétaire envoyée en premier. Une erreur de ce premier envoi ne doit pas afficher une réussite.
- Si seule la confirmation client échoue, la demande reste reçue et le client est informé sans être invité à soumettre une seconde fois.
- L’acceptation par l’API ne garantit pas la livraison finale en boîte de réception. Consulter les journaux transactionnels Brevo pour les rejets ultérieurs.
- Aucun accusé de réception automatique ne confirme le rendez-vous.

## Vérifications

`npm run lint`

`npm run build`

`node --import tsx --test tests/booking-email.test.mts`

## Fichier clients automatique
Chaque demande POST validée enregistre un contact Brevo avant les emails. La liste « Clients site Clean’R Auto » a l’ID 5. Attributs texte existants : NOM, PRENOM, VEHICULE, VILLE, TELEPHONE. Ville et téléphone proviennent de chaque demande ; TELEPHONE conserve le numéro tel que saisi sans inscription SMS. Le formulaire collecte nom et prénom séparément. Les anciens formulaires conservent le nom complet dans NOM, sans deviner son découpage.
L’email normalisé identifie la fiche (`updateEnabled: true`) : les demandes suivantes actualisent le véhicule sans doublon. Aucun consentement marketing ni statut de blocage n’est modifié. Un échec d’enregistrement retourne une erreur au formulaire, sans annoncer une réception réussie. La liste est exportable depuis Brevo ; les téléchargements sont des copies à la date de l’export.

## Migration progressive vers OVH (non activée par défaut)

- Production actuelle : `BOOKING_EMAIL_PROVIDER` absent ou `brevo` conserve intégralement le fonctionnement existant.
- Aperçu isolé : `BOOKING_EMAIL_PROVIDER=ovh`, `OVH_SMTP_PASSWORD` secret Functions uniquement (jamais dans Git ni dans une variable publique). SMTP chiffré sur `ssl0.ovh.net:465`, identifiant `contact@cleanrauto.fr` ; à vérifier selon l'offre OVH réelle.
- L'envoi OVH conserve les deux modèles exacts et leurs destinataires, sans créer de contact Brevo. La notification propriétaire reste le premier envoi. Pas de repli automatique en cas d'erreur SMTP, pour éviter les doublons.
- Avant bascule, tester les deux types de demandes (dont deux véhicules) dans un aperçu avec des adresses de test du propriétaire uniquement après son accord, vérifier la réception OVH, le Reply-To, l'absence de dossier réel créé et le fonctionnement du suivi dans l'application privée. Aucun test client réel.
- Sur production, activer OVH seulement après ces vérifications et accord explicite. Pour revenir en arrière, rétablir `BOOKING_EMAIL_PROVIDER=brevo` sans supprimer la clé Brevo ni ses contacts.
