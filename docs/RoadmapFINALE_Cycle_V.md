# Roadmap finale Projet T-YEP-600 - Cycle en V

## Document de révision final au vu du rendu de projet
Ce tableau présente la roadmap du projet d'application mobile de planification d'événements üfree, organisée selon un modèle de cycle en V.

---

## Phase 1 : Spécifications et Conception (23-24 Juin 2025)

| **Tâche Planifiée** | **Date Prévue** | **Responsable** | **Statut** | **Date Réalisée** | **Détails de Réalisation** |
|---------------------|------------------|-----------------|------------|-------------------|---------------------------|
| **Analyse des besoins et scope** | 23/06 | Rach, Kassi | ✅ Terminé | 23/06 | Validation maquette/scope et faisabilité |
| **Architecture base de données** | 23/06 | Rach, Kassi | ✅ Terminé | 23/06 | Architecture DB conçue collaborativement |
| **Création maquettes Figma** | 23/06 | Melody | ✅ Terminé | 23/06 | Template Figma avec composants correspondants |
| **Architecture frontend React Native** | 24/06 | Melody | ✅ Terminé | 24/06 | Structure de dossiers et architecture créées |
| **Spécifications composants UI** | 23/06 | Bastian | ✅ Terminé | 23/06 | Première page (Login, Signup, Add Friends) |

---

## Phase 2 : Implémentation Backend (24 Juin - 1er Juillet 2025)

| **Tâche Planifiée** | **Date Prévue** | **Responsable** | **Statut** | **Date Réalisée** | **Détails de Réalisation** |
|---------------------|------------------|-----------------|------------|-------------------|---------------------------|
| **Initialisation projet backend** | 24/06 | Kassi | ✅ Terminé | 24/06 | Init backend et décision structure |
| **Modèle utilisateur** | 24/06 | Kassi | ✅ Terminé | 24/06 | User model créé |
| **Helpers base de données** | 24/06 | Kassi | ✅ Terminé | 24/06 | Helpers DB implémentés |
| **Routes d'authentification** | 24/06 | Kassi | ✅ Terminé | 24/06 | Routes register et login |
| **Configuration PostgreSQL** | 24/06 | Rach | ✅ Terminé | 24/06 | Création BDD PostgreSQL |
| **Dockerisation backend** | 24/06 | Rach | ✅ Terminé | 24/06 | Déploiement DB via Docker |
| **Services utilisateurs** | 30/06-01/07 | Kassi | ✅ Terminé | 30/06-01/07 | Get-by-id, Get-by-email, Patch, Delete |
| **Gestion des amis** | 01/07 | Kassi | ✅ Terminé | 01/07 | Get-friends implémenté |
| **Modèle événements** | 01/07 | Kassi | ✅ Terminé | 01/07 | Model basic Events créé |
| **Authentification JWT** | 01/07 | Kassi | ✅ Terminé | 01/07 | Auth JWT implémenté |

---

## Phase 3 : Implémentation Frontend (24 Juin - 8 Juillet 2025)

| **Tâche Planifiée** | **Date Prévue** | **Responsable** | **Statut** | **Date Réalisée** | **Détails de Réalisation** |
|---------------------|------------------|-----------------|------------|-------------------|---------------------------|
| **Interface calendrier** | 24/06 | Melody | ✅ Terminé | 24/06 | UI calendrier et écrans edit profile |
| **Navigation app** | 24/06 | Bastian | ✅ Terminé | 24/06 | Navigation et logique signup |
| **Composants Your Plans** | 24/06 | Clément | ✅ Terminé | 24/06 | UI components & screen Your Plans |
| **Migration NativeWind** | 24/06 | Clément | ✅ Terminé | 24/06 | Migration vers nouveau framework |
| **Interface messaging** | 24/06 | Clément | ✅ Terminé | 24/06 | UI components messaging |
| **Modal édition événements** | 30/06 | Clément | ✅ Terminé | 30/06 | EditEventModal.tsx avec UX améliorée |
| **Amélioration design** | 01/07 | Clément | ✅ Terminé | 01/07 | Background couleurs light/dark green |

---

## Phase 4 : Intégration Frontend-Backend (30 Juin - 8 Juillet 2025)

| **Tâche Planifiée** | **Date Prévue** | **Responsable** | **Statut** | **Date Réalisée** | **Détails de Réalisation** |
|---------------------|------------------|-----------------|------------|-------------------|---------------------------|
| **Configuration réseau** | 30/06 | Rach, Kassi | ✅ Terminé | 30/06 | Connection DB/routes, fix .env |
| **Stack Docker complète** | 30/06 | Rach | ✅ Terminé | 30/06 | API dans stack Docker |
| **Tests stack multiplateforme** | 30/06 | Rach | ✅ Terminé | 01/07 | Fix docker compose Windows |
| **Connexion register/login** | 01/07 | Bastian | ✅ Terminé | 01/07 | Connexion back-front authentification |
| **Connexion profil utilisateur** | 01/07 | Melody | ✅ Terminé | 01/07 | Connection edit profile screen |

---

## Phase 5 : Développement Fonctionnalités Avancées (7-8 Juillet 2025)

| **Tâche Planifiée** | **Date Prévue** | **Responsable** | **Statut** | **Date Réalisée** | **Détails de Réalisation** |
|---------------------|------------------|-----------------|------------|-------------------|---------------------------|
| **Population base de données** | 07/07 | Rach | ✅ Terminé | 07/07 | Jeu de données réelles |
| **Amélioration logging** | 07/07 | Rach | ✅ Terminé | 07/07 | Logging backend pour débogage |
| **CRUD événements** | 07/07 | Rach | ✅ Terminé | 07/07 | Routes POST/GET/DELETE/UPDATE events |
| **Configuration réseau global** | 07/07 | Melody | ✅ Terminé | 07/07 | Config IP globale multi-réseaux |
| **Composants calendrier réutilisables** | 07/07 | Melody | ✅ Terminé | 07/07 | Composants avec logique propre |
| **Gestion cookies utilisateur** | 07/07 | Bastian | ✅ Terminé | 07/07 | Cookies ID utilisateur et email |
| **Interface Your Plans connectée** | 07/07 | Clément | ✅ Terminé | 07/07 | Logique backend dans YourPlans |
| **Écran profil fonctionnel** | 08/07 | Melody | ✅ Terminé | 08/07 | Écran profil et fonctions calendrier |
| **Interface message connectée** | 08/07 | Clément | ✅ Terminé | 08/07 | Logique backend dans messageScreen |
| **Composants ajout amis** | 08/07 | Bastian | ✅ Terminé | 08/07 | Component addFriendScreen avec recherche |

---

## Phase 6 : Tests et Optimisations (15 Juillet 2025)

| **Tâche Planifiée** | **Date Prévue** | **Responsable** | **Statut** | **Date Réalisée** | **Détails de Réalisation** |
|---------------------|------------------|-----------------|------------|-------------------|---------------------------|
| **Optimisation UX** | 15/07 | Clément | ✅ Terminé | 15/07 | Pull-to-refresh, menu burger contextuel |
| **Correction filtrage événements** | 15/07 | Rach | ✅ Terminé | 15/07 | Filtrage événements privés |
| **API recherche utilisateurs** | 15/07 | Rach | ✅ Terminé | 15/07 | Route GET /users/search |
| **Finalisation API** | 15/07 | Kassi | ✅ Terminé | 15/07 | Finalisation complète API |
| **Gestion photos profil** | 15/07 | Bastian | ✅ Terminé | 15/07 | Système d'icônes prédéfinies |

---

## Phase 7 : Refactoring et Fonctionnalités Finales (21-22 Juillet 2025)

| **Tâche Planifiée** | **Date Prévue** | **Responsable** | **Statut** | **Date Réalisée** | **Détails de Réalisation** |
|---------------------|------------------|-----------------|------------|-------------------|---------------------------|
| **Refactoring Your Plans** | 21/07 | Clément | ✅ Terminé | 21/07 | Refactor complet Your Plans |
| **Implémentation chat** | 22/07 | Clément | ✅ Terminé | 22/07 | Chat avec polling DB (3s) |
| **Refactoring message screen** | 22/07 | Clément | ✅ Terminé | 22/07 | Refactor messageScreen |
| **Tests backend** | 21-22/07 | Rach | ✅ Terminé | 21-22/07 | Initialisation et nouveaux tests |
| **Routes personnalisées** | 21-22/07 | Kassi | ✅ Terminé | 21-22/07 | Routes spécifiques pour frontend |
| **Logique calendrier avancée** | 21-22/07 | Melody | ✅ Terminé | 21-22/07 | Dates correctes, navigation events |
| **Système d'amis complet** | 21-22/07 | Bastian | ✅ Terminé | 21-22/07 | Ajout amis depuis DB, recherche |
| **Documentation projet** | 22/07 | Clément | ✅ Terminé | 22/07 | README, authentication.md, etc. |

---

## Phase 8 : Finalisation et Déploiement (29 Août 2025)

| **Tâche Planifiée** | **Date Prévue** | **Responsable** | **Statut** | **Date Réalisée** | **Détails de Réalisation** |
|---------------------|------------------|-----------------|------------|-------------------|---------------------------|
| **Dockerisation complète** | 29/08 | Rach | ✅ Terminé | 29/08 | Docker full-stack avec pgAdmin |
| **Migration variables environnement** | 29/08 | Rach | ✅ Terminé | 29/08 | Migration complète vers .env |
| **Documentation finale** | 29/08 | Rach | ✅ Terminé | 29/08 | README, UML, instructions Docker |
| **Optimisations base de données** | 29/08 | Rach | ✅ Terminé | 29/08 | Cascade deletes, clés étrangères |
| **Routes adaptatives** | 29/08 | Kassi | ✅ Terminé | 29/08 | Routes supplémentaires (ex: DELETE) |

---

## Métriques du Projet

- **Tâches planifiées** : 52
- **Tâches réalisées** : 52 (100%)
- **Phases critiques respectées** : 8/8

## Conclusion

Le projet a été mené avec succès selon la méthodologie cycle en V, avec une planification initiale rigoureuse et une exécution disciplinée. Toutes les tâches prévues ont été réalisées dans les délais, démontrant une gestion de projet efficace et une coordination d'équipe exemplaire.
