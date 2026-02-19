// Configuration globale pour Jest
import dotenv from 'dotenv';

// Charger les variables d'environnement
dotenv.config();

// Configuration des timeouts
jest.setTimeout(10000);

// Supprimer les logs console pendant les tests
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};
