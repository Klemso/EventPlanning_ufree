# Messaging System Documentation

## Overview

The messaging system enables communication between users within event contexts. Each event has an associated chat where participants can exchange messages with proper message ownership tracking.

## Backend API

### Endpoints

#### **POST /messages**
Creates a new message in a chat.
- Request: `{ "chatId": "string", "content": "string" }`
- Response: `{ "success": true, "message": {...} }`

#### **GET /messages/chat/{chatId}**
Retrieves all messages for a specific chat.

#### **GET /chats/event/{eventId}**
Gets the chat associated with an event.

## Frontend Implementation

### Services (`/services/messaging/`)

#### **messageService.ts**
- `sendMessage(chatId, content, token)` - Send a new message
- `fetchMessages(chatId, token)` - Get messages for a chat
- `transformMessagesToUI(messages, currentUserId)` - Transform API data to UI format

#### **chatService.ts**
- `fetchChatByEventId(eventId, token)` - Get chat for an event
- `updateChatWithNewMessage(chatId, messageId, token)` - Update chat with new message

#### **eventService.ts**
- `fetchEventById(eventId, token)` - Get event details for messaging context

### Hooks (`/hooks/messaging/`)

#### **useMessageChat.ts**
Main messaging hook that manages:
- Message loading and sending
- Chat state management
- Loading states

Returns: `{ messages, loading, sending, chat, sendMessage, refreshMessages }`

#### **useEventData.ts**
Manages event information for messaging screen.
Returns: `{ event, loading }`

#### **useAuth.ts**
Handles authentication state.
Returns: `{ currentUserId, token, isLoading }`

### Components (`/components/messaging/`)

#### **MessageScreenContainer.tsx**
Main container that coordinates all messaging functionality and renders the UI.

### Screen (`/app/messaging/`)

#### **messageScreen.tsx**
Simple wrapper that renders MessageScreenContainer.

## Message Flow

### Sending a Message
1. User types message and presses send
2. Message immediately appears in UI (optimistic update)
3. API call sends to backend with JWT token
4. Message stored in database with senderId
5. Message ID added to chat's messageIds array
6. UI updated with server response

### Loading Messages
1. User navigates to messaging screen
2. Fetch event details for context
3. Get chat associated with event
4. Load all messages for the chat
5. Transform API messages to UI format
6. Display messages with proper ownership

### Message Ownership
- **Current User**: Messages appear on the right
- **Other Users**: Messages appear on the left with sender info
- Ownership determined by comparing `message.senderId` with current user's ID

## Authentication

Uses JWT-based authentication:
- Access tokens stored securely with `expo-secure-store`
- User ID extracted from JWT token for message ownership
- All messaging endpoints require valid JWT token
