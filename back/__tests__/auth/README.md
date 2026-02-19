# Tests d'Authentification - Route /auth/login

Ce dossier contient des tests complets pour la route d'authentification `/auth/login` utilisant Jest et Supertest.

## 🎯 Objectif

Tester de vraies requêtes HTTP sur la route d'authentification pour vérifier :
- ✅ Connexion réussie avec de bonnes credentials
- ❌ Connexion échouée avec de mauvaises credentials
- 🚫 Validation des données d'entrée
- 🔧 Gestion des erreurs
- 🌐 Comportement HTTP

## 📁 Fichiers de Test

### 1. `login-integration.test.ts` - Tests d'intégration
- Tests d'intégration avec la base de données
- Scénarios complexes d'authentification
- Validation des tokens JWT

## 🚀 Exécution des Tests

### Tous les tests
```bash
npm test -- __tests__/auth/
```

## 🧪 Scénarios Testés

### Connexion Réussie
- ✅ Email et mot de passe valides
- ✅ Génération de tokens JWT
- ✅ Mise à jour du refresh token
- ✅ Réponse avec données utilisateur

### Connexion Échouée
- ❌ Mot de passe incorrect (401)
- ❌ Email inexistant (404)
- ❌ Erreurs de base de données (500)

### Validation des Données
- 🚫 Email manquant (400)
- 🚫 Mot de passe manquant (400)
- 🚫 Body vide (400)
- 🚫 Types de données invalides

### Gestion des Erreurs
- 🔧 Erreurs de connexion DB
- 🔧 Erreurs de génération de tokens
- 🔧 Erreurs de mise à jour utilisateur

## 🔧 Configuration

### Jest
- `ts-jest` pour TypeScript
- Mocks automatiques des dépendances
- Timeout de 10 secondes
- Couverture de code

### Supertest
- Tests d'intégration HTTP
- Validation des réponses
- Test des headers et statuts

## 📊 Résultats Attendus

```
Test Suites: 5 passed, 5 total
Tests:       35 passed, 35 total
Snapshots:   0 total
Time:        3.358 s
```

## 🎯 Points Clés

1. **Tests de Vraies Requêtes HTTP** : Utilisation de Supertest pour tester de vraies requêtes
2. **Mocks Appropriés** : Simulation des dépendances sans affecter la logique métier
3. **Validation Complète** : Test de tous les scénarios d'authentification
4. **Gestion des Erreurs** : Vérification de la gestion des cas d'erreur
5. **Performance** : Tests rapides et efficaces

## 🔍 Débogage

Si un test échoue :
1. Vérifier les mocks des dépendances
2. Contrôler les types TypeScript
3. Vérifier la configuration Jest
4. Consulter les logs de test

## 📝 Ajout de Nouveaux Tests

Pour ajouter un nouveau test :
1. Créer un fichier `.test.ts` dans le dossier approprié
2. Importer les dépendances nécessaires
3. Mocker les services externes
4. Tester les scénarios spécifiques
5. Vérifier la couverture de code
