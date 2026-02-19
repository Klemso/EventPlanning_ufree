# Backend Configuration

Ce backend utilise maintenant des variables d'environnement au lieu d'un fichier `config.json`.

## Configuration

1. Copiez le fichier `.env.example` vers `.env` :
   ```bash
   cp .env.example .env
   ```

2. Modifiez le fichier `.env` avec vos valeurs de configuration :
   ```env
   # Server Configuration
   PORT=3001

   # Database Configuration
   DB_HOST=postgres
   DB_PORT=5432
   DB_NAME=ufree_db
   DB_USER=ufree
   DB_PASSWORD=ufree
   DB_URL=postgresql://ufree:ufree@postgres:5432/ufree_db

   # JWT Configuration
   JWT_ACCESS_SECRET=your-super-secret-access-key-change-this-in-production
   JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production
   JWT_ACCESS_EXPIRES_IN=15m
   JWT_REFRESH_EXPIRES_IN=7d

   # Cookie Configuration
   COOKIE_SECRET=your-super-secret-cookie-encryption-key-change-this-in-production
   COOKIE_SECURE=false
   ```

## Variables d'environnement

### Serveur
- `PORT` : Port sur lequel le serveur écoute (défaut: 3001)

### Base de données
- `DB_HOST` : Hôte de la base de données (défaut: postgres)
- `DB_PORT` : Port de la base de données (défaut: 5432)
- `DB_NAME` : Nom de la base de données (défaut: ufree_db)
- `DB_USER` : Utilisateur de la base de données (défaut: ufree)
- `DB_PASSWORD` : Mot de passe de la base de données (défaut: ufree)
- `DB_URL` : URL complète de connexion à la base de données

### JWT
- `JWT_ACCESS_SECRET` : Clé secrète pour les tokens d'accès
- `JWT_REFRESH_SECRET` : Clé secrète pour les tokens de rafraîchissement
- `JWT_ACCESS_EXPIRES_IN` : Durée de vie des tokens d'accès (défaut: 15m)
- `JWT_REFRESH_EXPIRES_IN` : Durée de vie des tokens de rafraîchissement (défaut: 7d)

### Cookies
- `COOKIE_SECRET` : Clé secrète pour le chiffrement des cookies
- `COOKIE_SECURE` : Si les cookies doivent être sécurisés (défaut: false en développement)

## Démarrage

1. Assurez-vous que votre fichier `.env` est configuré
2. Installez les dépendances : `npm install`
3. Construisez le projet : `npm run build`
4. Démarrez le serveur : `npm start`

## Développement local

Pour le développement local, vous pouvez utiliser :
```bash
npm run start_local
```

## Sécurité

⚠️ **Important** : En production, assurez-vous de :
- Changer toutes les clés secrètes
- Utiliser des mots de passe forts pour la base de données
- Configurer `COOKIE_SECURE=true` si vous utilisez HTTPS
- Ne jamais commiter le fichier `.env` (il est déjà dans `.gitignore`) 