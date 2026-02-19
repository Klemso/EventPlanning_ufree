import express from 'express';
import request from 'supertest';
import connectToDatabase from '../../db/postgres-connection';
import { User } from '../../models/user';
import { postLogin } from '../../services/auth/post-login';
import { postRegister } from '../../services/auth/post-register';

// Mock de la base de données pour les tests
jest.mock('../../db/postgres-connection');

// Créer une app Express de test
const app = express();
app.use(express.json());

// Ajouter les routes de test
app.post('/auth/register', postRegister);
app.post('/auth/login', postLogin);

describe('POST /auth/login - Tests d\'intégration', () => {
  let mockDb: any;
  let testUser: User;

  beforeAll(async () => {
    // Créer un utilisateur de test
    testUser = new User({
      id: 'test-user-id',
      email: 'test@example.com',
      username: 'testuser',
      name: 'Test User',
      password: 'hashedPassword123'
    });

    // Mock de la base de données
    mockDb = {
      query: jest.fn()
    };

    (connectToDatabase as jest.Mock).mockResolvedValue(mockDb);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Connexion réussie', () => {
    it('devrait authentifier un utilisateur avec des credentials valides', async () => {
      // Mock de la méthode findByIdOrEmailForAuth
      const mockUser = {
        ...testUser,
        verifyPassword: jest.fn().mockResolvedValue(true),
        setRefreshToken: jest.fn().mockResolvedValue(undefined),
        id: 'test-user-id'
      };

      // Mock de la méthode statique findByIdOrEmailForAuth
      jest.spyOn(User, 'findByIdOrEmailForAuth').mockResolvedValue(mockUser as any);
      jest.spyOn(User, 'updateById').mockResolvedValue(mockUser as any);

      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        })
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Login successful');
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user).toHaveProperty('id', 'test-user-id');
      expect(response.body.user).toHaveProperty('email', 'test@example.com');
      expect(response.body.user).toHaveProperty('username', 'testuser');
      expect(response.body.user).toHaveProperty('name', 'Test User');
    });
  });

  describe('Connexion échouée', () => {
    it('devrait rejeter un mot de passe invalide', async () => {
      // Mock de la méthode findByIdOrEmailForAuth
      const mockUser = {
        ...testUser,
        verifyPassword: jest.fn().mockResolvedValue(false),
        id: 'test-user-id'
      };

      jest.spyOn(User, 'findByIdOrEmailForAuth').mockResolvedValue(mockUser as any);

      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword'
        })
        .expect(401);

      expect(response.body).toHaveProperty('message', 'Invalid password.');
    });

    it('devrait rejeter un email inexistant', async () => {
      // Mock de la méthode findByIdOrEmailForAuth pour retourner null
      jest.spyOn(User, 'findByIdOrEmailForAuth').mockResolvedValue(null);

      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password123'
        })
        .expect(404);

      expect(response.body).toHaveProperty('message', 'Email or password incorrect');
    });
  });

  describe('Validation des données', () => {
    it('devrait rejeter une requête sans email', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          password: 'password123'
        })
        .expect(400);

      expect(response.body).toHaveProperty('message', 'Missing email or password.');
    });

    it('devrait rejeter une requête sans mot de passe', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'test@example.com'
        })
        .expect(400);

      expect(response.body).toHaveProperty('message', 'Missing email or password.');
    });

    it('devrait rejeter une requête avec un body vide', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('message', 'Missing email or password.');
    });
  });

  describe('Format des données', () => {
    it('devrait accepter un email en minuscules', async () => {
      const mockUser = {
        ...testUser,
        verifyPassword: jest.fn().mockResolvedValue(true),
        setRefreshToken: jest.fn().mockResolvedValue(undefined),
        id: 'test-user-id'
      };

      jest.spyOn(User, 'findByIdOrEmailForAuth').mockResolvedValue(mockUser as any);
      jest.spyOn(User, 'updateById').mockResolvedValue(mockUser as any);

      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'TEST@EXAMPLE.COM',
          password: 'password123'
        })
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Login successful');
    });

    it('devrait accepter un mot de passe avec des caractères spéciaux', async () => {
      const mockUser = {
        ...testUser,
        verifyPassword: jest.fn().mockResolvedValue(true),
        setRefreshToken: jest.fn().mockResolvedValue(undefined),
        id: 'test-user-id'
      };

      jest.spyOn(User, 'findByIdOrEmailForAuth').mockResolvedValue(mockUser as any);
      jest.spyOn(User, 'updateById').mockResolvedValue(mockUser as any);

      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'P@ssw0rd!@#'
        })
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Login successful');
    });
  });
});
