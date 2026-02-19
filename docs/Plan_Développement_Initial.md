# Plan de Développement Projet T-YEP-600
## Application Mobile de Planification d'Événements

**Document de Planification Initiale**  
**Version 1.0**  
**Date de création :** 20 juin 2025  
**Équipe :** Clément, Melody, Bastian, Rach, Kassi  

---

## 📋 Objectif du Projet

Développer une application mobile cross-platform permettant aux utilisateurs de :
- Créer et gérer des événements privés ou publics
- Inviter des amis et gérer les participants
- Communiquer via un système de messagerie intégré
- Visualiser les événements dans un calendrier interactif
- Gérer leur profil et leur réseau d'amis

---

## 🏗️ Architecture Technique Prévue

### Stack Technologique
- **Frontend :** React Native avec Expo
- **Styling :** NativeWind (Tailwind CSS pour React Native)
- **Backend :** Node.js avec TypeScript
- **Base de données :** PostgreSQL
- **Containerisation :** Docker & Docker Compose
- **Authentification :** JWT (JSON Web Tokens)

### Architecture Applicative
```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   React Native  │    │   Node.js API    │    │   PostgreSQL    │
│   (Frontend)    │◄──►│   (Backend)      │◄──►│   (Database)    │
│                 │    │                  │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

---

## 📅 Planning de Développement (Cycle en V)

### Phase 1 : Analyse et Conception (23-24 Juin)
**Objectifs :**
- Définir le scope complet du projet
- Créer les maquettes et wireframes
- Concevoir l'architecture de la base de données
- Établir l'architecture technique frontend/backend

**Livrables attendus :**
- [ ] Maquettes Figma complètes
- [ ] Schéma de base de données (ERD)
- [ ] Architecture technique documentée
- [ ] Spécifications fonctionnelles
- [ ] Structure de projet React Native
- [ ] Composants UI de base identifiés

### Phase 2 : Fondations Backend (24 Juin - 1er Juillet)
**Objectifs :**
- Mettre en place l'infrastructure backend
- Implémenter l'authentification
- Créer les modèles de données de base

**Tâches planifiées :**
- [ ] Initialisation projet Node.js/TypeScript
- [ ] Configuration PostgreSQL et Docker
- [ ] Implémentation modèle User
- [ ] Routes d'authentification (register/login)
- [ ] Système JWT
- [ ] Helpers et services base de données
- [ ] Modèle Events de base
- [ ] Gestion des relations User-Friends

### Phase 3 : Développement Frontend (24 Juin - 8 Juillet)
**Objectifs :**
- Créer l'interface utilisateur de base
- Implémenter la navigation
- Développer les composants réutilisables

**Tâches planifiées :**
- [ ] Structure de navigation React Native
- [ ] Écrans d'authentification (Login/Signup)
- [ ] Interface calendrier
- [ ] Composants Your Plans
- [ ] Interface de messaging
- [ ] Écran de profil utilisateur
- [ ] Modal de création/édition d'événements
- [ ] Composants d'ajout d'amis
- [ ] Migration vers NativeWind
- [ ] Design system et thème

### Phase 4 : Intégration (30 Juin - 8 Juillet)
**Objectifs :**
- Connecter le frontend au backend
- Tester les flux utilisateur complets
- Résoudre les problèmes d'intégration

**Tâches planifiées :**
- [ ] Configuration réseau et CORS
- [ ] Stack Docker complète
- [ ] Tests multiplateforme
- [ ] Connexion authentification
- [ ] Intégration profil utilisateur
- [ ] Gestion des cookies/sessions
- [ ] Tests d'intégration

### Phase 5 : Fonctionnalités Avancées (7-8 Juillet)
**Objectifs :**
- Implémenter le CRUD complet des événements
- Développer les fonctionnalités sociales
- Optimiser l'expérience utilisateur

**Tâches planifiées :**
- [ ] CRUD événements complet
- [ ] Population base de données de test
- [ ] Système de logging
- [ ] Configuration réseau global
- [ ] Composants calendrier avancés
- [ ] Interface Your Plans connectée
- [ ] Interface messaging connectée
- [ ] Système d'ajout d'amis complet

### Phase 6 : Tests et Optimisations (15 Juillet)
**Objectifs :**
- Tester l'application complètement
- Optimiser les performances
- Corriger les bugs identifiés

**Tâches planifiées :**
- [ ] Tests unitaires backend
- [ ] Tests d'intégration
- [ ] Optimisations UX (pull-to-refresh, etc.)
- [ ] Correction bugs de filtrage
- [ ] API de recherche utilisateurs
- [ ] Finalisation API
- [ ] Gestion photos de profil

### Phase 7 : Finalisation (21-22 Juillet)
**Objectifs :**
- Refactoriser le code
- Implémenter les dernières fonctionnalités
- Préparer la documentation

**Tâches planifiées :**
- [ ] Refactoring général
- [ ] Implémentation chat en temps réel
- [ ] Routes API personnalisées
- [ ] Logique calendrier avancée
- [ ] Documentation technique
- [ ] Guide utilisateur

### Phase 8 : Déploiement (Août)
**Objectifs :**
- Préparer l'environnement de production
- Finaliser la containerisation
- Déployer l'application

**Tâches planifiées :**
- [ ] Dockerisation complète
- [ ] Variables d'environnement production
- [ ] Documentation déploiement
- [ ] Optimisations base de données
- [ ] Tests de charge
- [ ] Mise en production

---

## 🎯 Répartition des Responsabilités

### Clément
- Architecture React Native
- Composants Your Plans et Messaging
- Intégration frontend-backend
- Refactoring et optimisations

### Melody
- Maquettes Figma
- Interface calendrier
- Composants réutilisables
- Expérience utilisateur

### Bastian
- Écrans d'authentification
- Navigation
- Gestion des amis
- Interface utilisateur

### Rach - Backend & DevOps
- Architecture base de données
- Configuration Docker
- API Events
- Tests et déploiement

### Kassi - Backend & API
- Modèles de données
- Services utilisateurs
- Routes API
- Authentification JWT

---

## 🔧 Outils et Environnement

### Développement
- **IDE :** VS Code avec extensions React Native/TypeScript
- **Versioning :** Git avec GitHub
- **Base de données :** PostgreSQL + pgAdmin
- **API Testing :** Postman/Insomnia
- **Mobile Testing :** Expo Go

### Production
- **Containerisation :** Docker & Docker Compose
- **CI/CD :** GitHub Actions (à définir)
- **Monitoring :** Logs applicatifs
- **Documentation :** Markdown + GitHub Pages

---

## ⚠️ Risques Identifiés

| Risque | Probabilité | Impact | Mitigation |
|--------|-------------|--------|------------|
| Problèmes d'intégration mobile | Moyenne | Élevé | Tests fréquents sur devices |
| Complexité Docker multi-services | Faible | Moyen | Documentation détaillée |
| Performance base de données | Faible | Moyen | Optimisation requêtes |
| Compatibilité cross-platform | Moyenne | Moyen | Tests iOS/Android |

---

## 📈 Critères de Succès

### Critères Fonctionnels
- ✅ Authentification complète (register/login)
- ✅ CRUD événements complet
- ✅ Système de messagerie fonctionnel
- ✅ Calendrier interactif
- ✅ Gestion des amis et invitations
- ✅ Interface responsive et intuitive

### Critères Techniques
- ✅ Application déployée via Docker
- ✅ Base de données optimisée
- ✅ API REST documentée
- ✅ Code versionné et documenté
- ✅ Tests d'intégration passants

### Critères Qualité
- ✅ Interface utilisateur conforme aux maquettes
- ✅ Performance acceptable (<2s chargement)
- ✅ Stabilité de l'application
- ✅ Documentation technique complète

---

## 📚 Ressources et Références

### Documentation Technique
- [React Native Documentation](https://reactnative.dev/)
- [Expo Documentation](https://docs.expo.dev/)
- [NativeWind Documentation](https://www.nativewind.dev/)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

### Guidelines de Développement
- Convention de nommage : camelCase (JS/TS), snake_case (SQL)
- Structure de commits : `type(scope): description`

---

**Document validé par l'équipe le 22 juin 2025**  
**Prochaine révision : 7 juillet 2025**
