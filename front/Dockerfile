# Stage de build
FROM node:18-alpine AS builder

WORKDIR /app

COPY . .

COPY package*.json ./
COPY tsconfig.json ./
COPY babel.config.js ./
COPY .env ./

# Installer les dépendances
RUN npm install

# installer ngrok et cli expo
RUN npm install -g @expo/cli @expo/ngrok

# Exposer le port
EXPOSE 3001

# Commande de démarrage
# CMD ["npx", "expo", "start", "--tunnel", "--non-interactive"] 
CMD ["tail", "-f", "/dev/null"] 