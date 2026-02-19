import { getRequest } from '@/services/internal/requests/get-requests-by-filter';
import { postLogin } from '@services/auth/post-login';
import { postRegister } from '@services/auth/post-register';
import { refreshToken } from '@services/auth/refresh-token';
import { getChatByEventId } from '@services/internal/chats/get-chat-by-event-id';
import { getChatById } from '@services/internal/chats/get-chat-by-id';
import { patchChat } from '@services/internal/chats/patch-chat';
import { postChat } from '@services/internal/chats/post-chat';
import { deleteEvent } from '@services/internal/events/delete-event';
import { getEventById } from '@services/internal/events/get-event-by-id';
import { getEventsByDateRange } from '@services/internal/events/get-events-by-date-range';
import { getEventsByUserId } from '@services/internal/events/get-events-by-user-id';
import { getMyEvents } from '@services/internal/events/get-my-events';
import { patchEvent } from '@services/internal/events/patch-event';
import { postEvent } from '@services/internal/events/post-event';
import { deleteMessage } from '@services/internal/messages/delete-message';
import { getMessages } from '@services/internal/messages/get-messages';
import { postMessage } from '@services/internal/messages/post-message';
import { deleteRequest } from '@services/internal/requests/delete-request';
import { getMyReceivedRequests } from '@services/internal/requests/get-my-received-requests';
import { getMySentRequests } from '@services/internal/requests/get-my-sent-requests';
import { getRequestsByIds } from '@services/internal/requests/get-requests-by-ids';
import { postRequest } from '@services/internal/requests/post-request';
import { deleteUser } from '@services/internal/users/delete-user';
import { getFriends } from '@services/internal/users/get-friends';
import { getUser } from '@services/internal/users/get-user';
import { getUsers } from '@services/internal/users/get-users';
import { getUsersByName } from '@services/internal/users/get-users-by-name';
import { getUsersByUsername } from '@services/internal/users/get-users-by-username';
import { patchUser } from '@services/internal/users/patch-user';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { config } from './config';
import connectToDatabase from './db/postgres-connection';
import { withoutAuth, withRefreshAuth } from './middleware/route-wrapper';
import { postLogout } from './services/auth/post-logout';

console.log('🔍 Configuration chargée depuis .env:', {
  port: config.port,
  database: {
    host: config.database.host,
    port: config.database.port,
    name: config.database.name,
    user: config.database.user,
    password: config.database.password ? '***' : undefined
  }
});

const app = express();
const port = config.port;

// Configuration CORS - Autorise toutes les origines
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(express.json());
app.use(cookieParser());

connectToDatabase()
  .then(() => {
    console.log('🐘 Connecté à PostgreSQL');

    //Convention noms de configs:
    // ✅ GET : Récupération simple (params url) (/user, /user/friends)
    // ✅ POST /resource/search : Recherche avec body
    // ✅ POST /resource/by-ids : Récupération par array d'IDs
    // ✅ POST /resource : Création
    // ✅ DELETE /resource : Suppression
    // ✅ PATCH /resource : Modification


    // Authentification (routes publiques)
    app.post('/auth/register', ...withoutAuth(postRegister));
    app.post('/auth/login', ...withoutAuth(postLogin));
    app.post('/auth/refresh', ...withoutAuth(refreshToken));
    app.post('/auth/logout', ...withoutAuth(postLogout));

    // Routes internes (non protégées)
    app.post('/messages/search', ...withoutAuth(getMessages));
    app.post('/messages', ...withRefreshAuth(postMessage));
    app.post('/requests/search', ...withoutAuth(getRequest));
    app.post('/requests/by-ids', ...withoutAuth(getRequestsByIds));



    // Routes protégées avec auto-refresh (expérience utilisateur optimale)
    app.get('/user', ...withRefreshAuth(getUser));
    app.post('/users/by-ids', ...withRefreshAuth(getUsers));
    app.get('/users/search/by-name', ...withRefreshAuth(getUsersByName));
    app.get('/users/search/by-username', ...withRefreshAuth(getUsersByUsername));
    app.delete('/user', ...withRefreshAuth(deleteUser));
    app.patch('/user', ...withRefreshAuth(patchUser));
    app.get('/user/friends', ...withRefreshAuth(getFriends));
    app.post('/events/search', ...withRefreshAuth(getEventsByDateRange));
    app.get('/events/my', ...withRefreshAuth(getMyEvents));
    app.post('/events', ...withRefreshAuth(postEvent));
    app.post('/events/get-by-id', ...withRefreshAuth(getEventById)); //potentiellement passer en get
    app.get('/events/user', ...withRefreshAuth(getEventsByUserId));
    app.patch('/events', ...withRefreshAuth(patchEvent));
    app.delete('/events', ...withRefreshAuth(deleteEvent));
    app.delete('/messages', ...withRefreshAuth(deleteMessage));
    app.post('/requests/sent/search', ...withRefreshAuth(getMySentRequests));
    app.post('/requests/received/search', ...withRefreshAuth(getMyReceivedRequests));
    app.post('/requests', ...withRefreshAuth(postRequest));
    app.delete('/requests', ...withRefreshAuth(deleteRequest));
    
    // Routes pour les chats
    app.get('/chat', ...withRefreshAuth(getChatById));
    app.get('/chat-by-event', ...withRefreshAuth(getChatByEventId));
    app.post('/chat', ...withRefreshAuth(postChat));
    app.patch('/chat', ...withRefreshAuth(patchChat));

    app.get('/', (_req, res) => {
      res.send('API en place 🚀');
    });

    app.listen(port, () => {
      console.log(`🚀 Serveur démarré sur le port ${port}`);
    });
  })
  .catch(error => {
    console.error('❌ Erreur de connexion à PostgreSQL:', error);
    process.exit(1);
  });
