# Authentication System Documentation

## Overview

The authentication system uses JWT (JSON Web Tokens) with a dual-token approach for secure user authentication and session management. The system includes access tokens for API requests and refresh tokens for maintaining user sessions.

## Authentication Flow

### Registration Flow
1. User submits registration form with email, username, name, and password
2. Backend validates required fields and checks for existing users
3. Password is hashed using bcrypt before storage
4. User record created in PostgreSQL database
5. Access token and refresh token pair generated
6. Access token returned to client, refresh token stored in secure cookie
7. User automatically logged in after successful registration

### Login Flow
1. User submits email and password
2. Backend validates credentials against hashed password in database
3. If valid, new token pair generated and old refresh token invalidated
4. Access token returned to client, refresh token stored in secure cookie
5. Client stores access token in secure device storage

### Token Refresh Flow
1. When access token expires, client automatically requests new token
2. Backend validates refresh token from secure cookie
3. If valid, new access token generated and returned
4. Client updates stored access token seamlessly

## Backend Implementation

### JWT Configuration
```typescript
// Token types and expiration
ACCESS_TOKEN_EXPIRES_IN: '15m'
REFRESH_TOKEN_EXPIRES_IN: '7d'
```

### Authentication Endpoints

#### **POST /auth/register**
Creates a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "username": "username",
  "name": "Display Name", 
  "password": "securepassword",
  "friendIds": ["optional-friend-ids"],
  "photo": "optional-base64-image"
}
```

**Response:**
```json
{
  "success": true,
  "accessToken": "jwt-access-token",
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "username": "username"
  }
}
```

#### **POST /auth/login**
Authenticates existing user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password"
}
```

**Response:**
```json
{
  "success": true,
  "accessToken": "jwt-access-token",
  "user": {
    "id": "user-uuid",
    "email": "user@example.com"
  }
}
```

#### **POST /auth/refresh**
Refreshes expired access token.

**Request:** Automatic (uses refresh token from cookie)

**Response:**
```json
{
  "success": true,
  "accessToken": "new-jwt-access-token"
}
```

### Security Features

#### **Password Security**
- Passwords hashed using bcrypt with salt rounds
- Never stored in plain text
- Validated against hashed version during login

#### **Token Security**
- **Access Tokens**: Short-lived (15 minutes) for API requests
- **Refresh Tokens**: Longer-lived (7 days) stored in secure HTTP-only cookies
- Separate secrets for access and refresh tokens
- Tokens invalidated on logout

#### **Database Security**
- Refresh tokens hashed before database storage
- User lookup by email or ID with secure queries
- Proper SQL injection prevention

### Middleware Protection

#### **authenticateToken Middleware**
Protects API endpoints by validating access tokens.

```typescript
// Usage on protected routes
app.get('/protected-route', authenticateToken, handler);
```

**Token Validation:**
- Checks Authorization header format: `Bearer <token>`
- Verifies token signature and expiration
- Extracts user information (userId, email)
- Adds user data to request object

## Frontend Implementation

### Token Storage

#### **Secure Storage**
Uses Expo SecureStore for secure token storage on device:

```typescript
// Store access token securely
await SecureStore.setItemAsync('accessToken', token);

// Retrieve access token
const token = await SecureStore.getItemAsync('accessToken');
```

### Authentication Screens

#### **Login Screen**
- Email and password input validation
- Error handling for invalid credentials
- Loading states during authentication
- Automatic navigation after successful login

#### **Registration Screen**
- Form validation for required fields
- Email format validation
- Password strength requirements
- User feedback for registration errors

### User Context

#### **UserContext Provider**
Manages global user state throughout the application:

```typescript
// Provides user data across components
const user = useUser(); // Access current user info
```

**Features:**
- Automatic token validation on app start
- User profile data management
- Authentication state persistence

### API Integration

#### **Authenticated Requests**
All API requests to protected endpoints include authentication:

```typescript
// Example API call with authentication
const response = await fetch(`${API_BASE}/protected-endpoint`, {
  headers: {
    'Authorization': `Bearer ${accessToken}`,
    'Content-Type': 'application/json'
  }
});
```

#### **Automatic Token Refresh**
- Handles token expiration transparently
- Retries failed requests after token refresh
- Maintains user session continuity

## Security Considerations

### Token Management
- **Access tokens** stored securely on device
- **Refresh tokens** in HTTP-only cookies (web) or secure storage
- Automatic token cleanup on logout
- Token rotation on refresh

### API Security
- All sensitive endpoints protected with middleware
- Bearer token validation on every request
- Proper error handling for authentication failures
- Rate limiting on authentication endpoints

### Data Protection
- User passwords never stored in plain text
- Sensitive data encrypted in transit (HTTPS)
- Secure token generation with proper entropy
- SQL injection prevention in database queries

## Error Handling

### Common Authentication Errors

#### **400 Bad Request**
- Missing required fields
- Invalid email format
- Password too weak

#### **401 Unauthorized**
- Invalid credentials
- Expired access token
- Missing authorization header
- Invalid token format

#### **403 Forbidden**
- Account suspended
- Insufficient permissions

#### **404 Not Found**
- User account not found
- Invalid email during login

### Frontend Error States
- Clear error messages for users
- Loading indicators during authentication
- Graceful fallback for network errors
- Automatic retry for temporary failures

## Usage Examples

### User Registration
```typescript
const registerUser = async (userData) => {
  const response = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
  
  const data = await response.json();
  
  if (response.ok) {
    await SecureStore.setItemAsync('accessToken', data.accessToken);
    // Navigate to authenticated area
  }
};
```

### User Login
```typescript
const loginUser = async (email, password) => {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // Include cookies
    body: JSON.stringify({ email, password })
  });
  
  const data = await response.json();
  
  if (response.ok) {
    await SecureStore.setItemAsync('accessToken', data.accessToken);
  }
};
```

### Making Authenticated Requests
```typescript
const fetchUserData = async () => {
  const token = await SecureStore.getItemAsync('accessToken');
  
  const response = await fetch(`${API_BASE}/user/profile`, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  return response.json();
};
```

This authentication system provides robust security while maintaining a smooth user experience across the event planning application.
