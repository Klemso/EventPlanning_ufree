# 📅 Event Planning Mobile App : üfree

A modern React Native mobile application for event planning and social coordination. Create events, invite friends, and communicate seamlessly within event-specific chat rooms.

## This is a general README.md. For detailed documentation on specific systems:
- 📨 [Messaging System](./messaging.md)
- 🏗️ [Screen Architecture](./screen-architecture.md)
- 🔐 [Authentication](./authentication.md)
- 🎯 [Events System](./events.md)

## ✨ Features

- **🔐 User Authentication** - Secure JWT-based login and registration
- **📋 Event Management** - Create, view, and manage events
- **👥 Friend System** - Add and manage friend connections
- **💬 Event Messaging** - Real-time chat within event contexts
- **📱 Modern UI** - Clean, responsive design with NativeWind/Tailwind CSS
- **🔄 Real-time Updates** - Live message updates and event synchronization

## 🛠️ Tech Stack

### Frontend (Mobile App)
- **React Native** with Expo SDK 53
- **TypeScript** for type safety
- **Expo Router** for file-based navigation
- **NativeWind** for styling (Tailwind CSS for React Native)
- **Expo Secure Store** for secure token storage
- **JWT Decode** for authentication handling

### Backend (API Server)
- **Node.js** with Express.js
- **TypeScript** for server-side development
- **PostgreSQL** database
- **JWT** for authentication
- **Bcrypt** for password hashing
- **Docker** for containerization


## 📱 App Structure

```
├── 🔐 Authentication - Login/Register flows
├── 🏠 Landing page - Calendar and navigation 
├── 📅 Your Plans - View your upcoming events
├── 👤 Profile - Manage account and settings
├── 👥 Friends - Friend management
└── 💬 Messaging - Event-specific chat rooms
```

## 🏗️ Architecture Overview

![UML Topology](img/UML_topologie.jpg)

**System Architecture:**
- **🔐 Backend API** - Node.js/Express server with PostgreSQL database
- **📱 Mobile App** - React Native with Expo for cross-platform development
- **🗄️ Database** - PostgreSQL with JWT authentication and secure cookies
- **🐳 Containerization** - Docker for consistent development and deployment
- **💬 Messaging** - Event-specific chat rooms

## 🚀 Getting Started

### Prerequisites

- **Docker** and **Docker Compose**
- A device or emulator with **Expo Go** (iOS, Android, or web browser)


### 🐳 Docker Setup

This project uses Docker Compose to orchestrate the entire application.

#### Included Services

- **PostgreSQL** : Main database
- **PgAdmin** : Database administration interface  
- **Backend** : Node.js/Express API
- **Frontend** : React Native/Expo application

#### Used Ports

- **PostgreSQL** : 5432
- **PgAdmin** : 5050
- **Backend API** : 3001
- **Frontend Expo** : 19000, 19001, 19002

#### Database Configuration

- **Database**: `ufree_db`
- **User**: `ufree`
- **Password**: `ufree`
- **Port**: `5432`

#### Service Access

- **Backend API** : http://localhost:3001
- **PgAdmin** : http://localhost:5050
  - Email : ufree@ufree.com
  - Password : ufree
- **Frontend Expo** : http://localhost:19000

#### Environment Variables

Environment variables are configured in the `docker-compose.yml` file. For production.

#### Server IP Configuration

**⚠️ IMPORTANT :** For the mobile application to connect to the backend, you must modify the server IP in the `.env` files.

**Backend** (`back/.env`):
```env
DB_HOST=postgres
DB_PORT=5432
DB_NAME=ufree_db
DB_USER=ufree
DB_PASSWORD=ufree
```

**Frontend** (`front/.env`):
```env
EXPO_PUBLIC_API_HOST=192.168.1.68  # ← Change this IP
EXPO_PUBLIC_API_PORT=3001
EXPO_PUBLIC_API_PROTOCOL=http
EXPO_PUBLIC_API_BASE_URL=http://192.168.1.68:3001  # ← Change this IP
```

**How to find your IP :**
- **macOS/Linux** : `ifconfig` or `ip addr`
- **Windows** : `ipconfig`

**Example :** If your IP is `10.0.0.100`, replace `192.168.1.95` with `10.0.0.100` in the 3 lines above.

#### Volumes

- `postgres_data` : Persistent PostgreSQL data
- `pgadmin_data` : Persistent PgAdmin configuration

#### Network

All services are connected to the `ufree-network` to enable inter-service communication.

#### Quick Commands

```bash
# Start all services
docker compose up -d

# Start a specific service
docker compose up -d postgres --build
docker compose up -d api --build
docker compose up -d front --build

# View logs
docker compose logs -f
docker compose logs -f api
docker compose logs -f front

# Stop services
docker compose down

# Stop and remove volumes
docker-compose down -v

# Rebuild images
docker compose build

# Rebuild images ( no cache )
docker compose build --no-cache

# Display the qrcode to scan
docker exec -it front npx expo start --tunnel
```

## 📁 Project Structure

```
├── back/                   # Backend API server
│   ├── services/           # API endpoint handlers
│   ├── models/             # Database models
│   ├── middleware/         # Authentication & middleware
│   ├── db/                 # Database connection & setup
│   ├── helpers/            # JWT, cookies, and utility functions
│   ├── config.ts           # Environment configuration
│   ├── .env                # Environment variables
│   └── docker/             # Docker configuration
│
├── front/                  # React Native mobile app
│   ├── app/                # Expo Router screens
│   ├── components/         # Reusable UI components
│   ├── services/           # API services
│   ├── hooks/              # Custom React hooks
│   ├── types/              # TypeScript type definitions
│   ├── utils/              # Utility functions
│   ├── api.ts              # API configuration with environment variables
│   ├── .env                # Environment variables for API configuration
│   └── metro.config.js     # Metro bundler configuration
│
├── docker-compose.yml      # Multi-container Docker setup
├── messaging.md            # Messaging system documentation
└── screen-architecture.md  # Architecture documentation
```

## 🔌 API Endpoints

### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login with email/password
- `POST /auth/refresh` - Refresh access token
- `POST /auth/logout` - User logout

### Events
- `POST /events` - Create new event
- `GET /events/my` - Get user's events (owned + participating)
- `POST /events/get-by-id` - Get event by ID
- `POST /events/search` - Get events by date range
- `GET /events/user` - Get events by user ID
- `PATCH /events` - Update event
- `DELETE /events` - Delete event

### Messaging
- `POST /chat` - Create new chat for event
- `GET /chat-by-event` - Get chat for event
- `GET /chat` - Get chat by ID
- `PATCH /chat` - Update chat
- `POST /messages` - Send message
- `POST /messages/search` - Get messages by search criteria
- `DELETE /messages` - Delete message

### Users & Friends
- `GET /user` - Get user by ID/email/param
- `POST /users/by-ids` - Get multiple users by IDs
- `GET /users/search/by-name` - Search users by name
- `GET /users/search/by-username` - Search users by username
- `PATCH /user` - Update user profile
- `DELETE /user` - Delete user
- `GET /user/friends` - Get friend list by user ID

### Requests
- `POST /requests` - Create new request (friend/event/group invite)
- `POST /requests/search` - Get requests by filters
- `POST /requests/by-ids` - Get requests by IDs
- `POST /requests/sent/search` - Get user's sent requests
- `POST /requests/received/search` - Get user's received requests
- `DELETE /requests` - Delete request

## 🧪 Development

### Code Architecture

The project follows a modular architecture pattern:

- **Services Layer**: API calls and data transformation
- **Hooks Layer**: State management and business logic
- **Components Layer**: UI components and user interactions
- **Screen Layer**: Route-level components

### Key Patterns

- **TypeScript First**: Full type safety across frontend and backend
- **Modular Structure**: Small, focused files for maintainability
- **Clean Separation**: Clear boundaries between layers
- **Error Handling**: Comprehensive error handling and user feedback


## 👥 Team

Developed as part of the T-YEP-600-NCE_7 project.
- Melody PARAS
- Kassi GENIN
- Rachid LAMKADEM
- Clément LORES
- Bastian ROUMENGOUS

---

