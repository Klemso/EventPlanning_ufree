import dotenv from 'dotenv';

// Charger les variables d'environnement en premier
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3001'),
  database: {
    host: process.env.DB_HOST || 'postgres',
    port: parseInt(process.env.DB_PORT || '5432'),
    name: process.env.DB_NAME || 'ufree_db',
    user: process.env.DB_USER || 'ufree',
    password: process.env.DB_PASSWORD || 'ufree',
    url: process.env.DB_URL || 'postgresql://ufree:ufree@postgres:5432/ufree_db'
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
  },
  cookies: {
    secret: process.env.COOKIE_SECRET,
    secure: process.env.COOKIE_SECURE === 'true'
  }
};

// Validation des variables requises
if (!config.jwt.accessSecret || !config.jwt.refreshSecret) {
  throw new Error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be defined in environment variables');
}

if (!config.cookies.secret) {
  throw new Error('COOKIE_SECRET must be defined in environment variables');
} 