# Stage de build
FROM node:18-alpine AS builder

WORKDIR /app

# Copier les fichiers de dépendances
COPY package*.json ./
COPY tsconfig.json ./

# Installer les dépendances
RUN npm ci

# Installer Jest pour les tests
RUN npm install --save-dev jest @types/jest ts-jest

# Copier le code source et le fichier .env
COPY . .

# Build de l'application
RUN npm run build

# Stage de production
FROM node:18-alpine AS production

WORKDIR /app

# Copier les fichiers de dépendances
COPY package*.json ./

# Installer seulement les dépendances de production
RUN npm install

# Installer Jest pour les tests en production
RUN npm install --save-dev jest @types/jest ts-jest supertest @types/supertest

# Copier les fichiers buildés depuis le stage builder
COPY --from=builder /app/dist ./dist

# Copier les fichiers source TypeScript pour les tests
COPY --from=builder /app/services ./services
COPY --from=builder /app/models ./models
COPY --from=builder /app/db ./db
COPY --from=builder /app/helpers ./helpers
COPY --from=builder /app/middleware ./middleware
COPY --from=builder /app/config.ts ./config.ts

# Copier les tests depuis le stage builder
COPY --from=builder /app/__tests__ ./__tests__

# Copier la configuration Jest
COPY --from=builder /app/jest.config.js ./jest.config.js

# Copier la configuration TypeScript
COPY --from=builder /app/tsconfig.json ./tsconfig.json

# Copier le fichier .env pour la production
COPY --from=builder /app/.env ./.env

# Exposer le port
EXPOSE 3001

# Commande de démarrage
CMD ["npm", "start"] 