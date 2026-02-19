# Proof of Concept – üfree

üfree est une application web permettant à un utilisateur de partager ses activités et disponibilités avec ses amis, de créer des événements, d’inviter ou d’accepter des participants, et de gérer la visibilité de ses événements (à tous les amis, ou aux amis choisis).

## Parcours principal
1. Un utilisateur s’inscrit, crée son profil et ajoute des amis.
2. Il crée un événement (ex : sortie plage), choisit la visibilité (tous les amis, ou choisit de rendre l'évènement privé et choisit des amis).
3. Ses amis concernés voient l’événement dans leur feed et peuvent demander à y participer.
4. Le créateur reçoit une notification et accepte ou refuse les demandes.
5. Les participants acceptés voient l’événement dans leur calendrier et sont marqués comme indisponibles sur ce créneau.
6. Les amis d’amis peuvent aussi demander à rejoindre si la visibilité le permet, avec validation du créateur.

---

## User Stories – Core Features

### Authentification & Profil
- En tant que nouvel utilisateur, je veux m’inscrire avec mon email et un mot de passe afin d’accéder à l’application.
- En tant qu’utilisateur, je veux me connecter et me déconnecter pour sécuriser mon accès.
- En tant qu’utilisateur, je veux renseigner et modifier mon profil (nom, prénom, ville).

### Gestion des amis
- En tant qu’utilisateur, je veux rechercher d’autres membres par nom afin de les ajouter à mes amis.
- En tant qu’utilisateur, je veux envoyer une demande d’ami et recevoir une notification lorsqu’elle est acceptée ou refusée.
<!-- - En tant qu’utilisateur, je veux organiser mes amis en groupes (ex : amis proches). -->

### Création et gestion d’événements
- En tant qu’utilisateur, je veux créer un événement en renseignant un titre, une date, une description, et choisir la visibilité (public ou privé).
- En tant qu’utilisateur, je veux inviter des amis à un événement.
- En tant qu’utilisateur, je veux voir la liste des événements à venir de mes amis dans un feed.
- En tant qu’utilisateur, je veux demander à participer à un événement visible dans mon feed.
- En tant que créateur d’événement, je veux recevoir une notification lorsqu’un ami (ou un +1) demande à participer, et pouvoir accepter ou refuser.
- En tant que participant accepté, je veux voir l’événement dans mon calendrier et être marqué comme indisponible sur ce créneau.

### Notifications
- En tant qu’utilisateur, je veux recevoir des notifications en temps réel pour les demandes d’amis, invitations à des événements, et réponses à mes demandes de participation.

### Calendrier & Disponibilités
- En tant qu’utilisateur, je veux visualiser dans un calendrier mes propres événements et ceux auxquels je participe.
- En tant qu’utilisateur, je veux voir les disponibilités de mes amis pour mieux planifier des activités.
