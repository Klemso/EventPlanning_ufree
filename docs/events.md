# Events System Documentation

## Overview

The events system is the core functionality of the application, allowing users to create, manage, and participate in events. Each event has associated metadata, participant management, and automatic chat room creation for communication.

## Event Architecture

### Event Model
Events support multiple participant types and privacy levels:

- **Owner**: User who created the event
- **Public Participants**: Visible to friends, can be seen by friend connections
- **Private Participants**: Only visible to owner and other private participants
- **Media Integration**: Support for event images and media attachments

### Privacy System
- **Public Events**: Visible to friends of participants
- **Private Events**: Only visible to explicitly invited users
- **Mixed Participation**: Support for both public and private participant lists

## Backend API

### Event Endpoints

#### **POST /events**
Creates a new event.

**Request Body:**
```json
{
  "title": "Event Title",
  "date": "2024-12-25T18:00:00.000Z",
  "location": "Event Location",
  "body": "Event description (optional)",
  "isPrivate": false,
  "image": "base64-encoded-image (optional)"
}
```

**Response:**
```json
{
  "success": true,
  "event": {
    "id": "event-uuid",
    "title": "Event Title",
    "date": "2024-12-25T18:00:00.000Z",
    "location": "Event Location",
    "ownerId": "owner-uuid",
    "creationDate": "2024-12-20T10:00:00.000Z"
  }
}
```

#### **GET /events/my**
Retrieves events where the user is owner or participant.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "event-uuid",
      "title": "My Event",
      "date": "2024-12-25T18:00:00.000Z",
      "location": "Location",
      "ownerId": "owner-uuid",
      "participantIds": ["user1", "user2"]
    }
  ]
}
```

#### **PATCH /events**
Updates an existing event (owner only).

**Request Body:**
```json
{
  "eventId": "event-uuid",
  "title": "Updated Title (optional)",
  "date": "2024-12-26T19:00:00.000Z (optional)",
  "location": "New Location (optional)",
  "body": "Updated description (optional)",
  "isPrivate": true
}
```

#### **DELETE /events**
Deletes an event (owner only).

**Request Body:**
```json
{
  "eventId": "event-uuid"
}
```

#### **POST /events/get-by-id**
Retrieves a specific event by ID (with access control).

**Request Body:**
```json
{
  "eventId": "event-uuid"
}
```

### Access Control

Events implement sophisticated access control:

1. **Owner Access**: Full CRUD operations
2. **Friend-based Visibility**: Public events visible to friends of participants
3. **Private Event Access**: Only explicitly invited users
4. **Participant Management**: Different visibility levels for different participant types

### Event Filtering

The system filters events based on user relationships:
- Events where user is the owner
- Public events where user's friends are participants
- Private events where user is explicitly invited
- Events where user is in any participant list

## Frontend Implementation

### Services (`/services/events/`)

#### **eventsService.ts**
Core API interaction functions:

- `fetchMyEvents(token)` - Get user's events (owned + participating)
- `fetchEventUserById(userId, token)` - Get user details for event display
- `fetchEventsByDateRange(request, token)` - Get events within date range

#### **transformationService.ts**
Data transformation utilities:

- `transformApiEventsToDateGroups(apiEvents, token)` - Convert API events to UI format
- User data caching and avatar management
- Date grouping (Today, Tomorrow, specific dates)

### Hooks (`/hooks/events/`)

#### **useEvents.ts**
Main events management hook:

```typescript
const useEvents = (token: string | null) => {
  return {
    events,           // DateGroup[] - Organized event data
    loading,          // boolean - Loading state
    refreshing,       // boolean - Pull-to-refresh state
    fetchEvents,      // () => Promise<void> - Manual fetch
    refreshEvents     // () => void - Pull-to-refresh trigger
  };
};
```

### Components (`/components/YourPlans/`)

#### **YourPlansContainer.tsx**
Main events display container:
- Coordinates authentication and events hooks
- Manages loading and refresh states
- Handles event navigation and interactions

#### **EventCard.tsx**
Individual event display component:
- Shows event title, time, location
- Displays creator information with avatar
- Handles event press for navigation to messaging

### Types (`/types/events.ts`)

#### **Event Interface**
```typescript
interface Event {
  id: string;
  title: string;
  time: string;              // Formatted time display
  location: string;
  creatorAvatar: string;
  creatorName: string;
  unreadMessages: number;    // Future: message count
  body?: string;
}
```

#### **DateGroup Interface**
```typescript
interface DateGroup {
  id: string;
  date: string;              // "Today", "Tomorrow", or formatted date
  events: Event[];
}
```

## Event Lifecycle

### Event Creation Flow
1. User fills out event creation form
2. Frontend validates required fields (title, date, location)
3. API call to POST /events with event data
4. Backend creates event with user as owner
5. Database stores event with generated UUID
6. Automatic chat room creation for event messaging
7. Event appears in user's "Your Plans" list

### Event Participation
1. Event owner invites participants (public or private)
2. Participants added to appropriate participant arrays
3. Friend-based visibility determines event visibility
4. Participants can access event and associated chat

### Event Updates
1. Only event owner can modify event details
2. Updates validated for ownership before processing
3. Participant lists can be modified by owner
4. Privacy settings can be changed by owner

### Event Display
1. Events fetched based on user participation
2. API returns only events user has access to
3. Events grouped by date for UI display
4. Creator information fetched and cached
5. Events sorted chronologically within date groups

## Data Flow

### Events Retrieval Flow
```
YourPlansContainer → useEvents() → fetchMyEvents() → Backend /events/my → Database Query → Filtered Results → Transform to UI → Display
```

### Event Creation Flow
```
Event Form → Validation → POST /events → Database Insert → Chat Creation → Response → UI Update
```

### Event Access Control Flow
```
Request → Authentication → User ID → Friend Relationships → Event Visibility Rules → Filtered Events → Response
```

## Database Schema

### Events Table Structure
```sql
CREATE TABLE Events (
    id UUID PRIMARY KEY,
    ownerId UUID NOT NULL,
    title VARCHAR NOT NULL,
    creationDate TIMESTAMP DEFAULT NOW(),
    date TIMESTAMP NOT NULL,
    location VARCHAR NOT NULL,
    body TEXT,
    participantIds UUID[],
    publicParticipantIds UUID[],
    privateParticipantIds UUID[],
    mediaIds UUID[],
    isPrivate BOOLEAN DEFAULT FALSE,
    image BYTEA
);
```

### Key Relationships
- **Events → Users**: `ownerId` links to user who created event
- **Events → Chats**: Each event automatically gets an associated chat
- **Events → Users**: Participant arrays link to user IDs
- **Events → Media**: `mediaIds` links to media attachments

## Security Features

### Access Control
- **Owner Verification**: Only event owners can modify events
- **Friend-based Access**: Public events visible through friend relationships
- **Privacy Respect**: Private events only visible to invited users
- **JWT Authentication**: All event operations require valid authentication

### Data Validation
- **Required Fields**: Title, date, and location validated
- **Date Validation**: Event dates must be valid timestamps
- **UUID Validation**: Event IDs validated for proper format
- **Input Sanitization**: All text inputs trimmed and validated

### Privacy Protection
- **Participant Privacy**: Private participants not exposed to public participants
- **Friend Network Respect**: Visibility follows friend relationship rules
- **Image Security**: Event images stored securely with size limits

## Performance Optimizations

### Frontend Optimizations
- **Data Caching**: User information cached to reduce API calls
- **Efficient Updates**: Only re-render when data actually changes
- **Lazy Loading**: Events loaded only when screen is accessed
- **Pull-to-refresh**: Efficient refresh mechanism

### Backend Optimizations
- **Efficient Queries**: Single query fetches all relevant events
- **Friend Caching**: Friend relationships cached during event filtering
- **Indexed Queries**: Database indexes on frequently queried fields
- **Bulk Operations**: Batch processing for multiple participant lookups

## Error Handling

### Common Event Errors

#### **400 Bad Request**
- Missing required fields (title, date, location)
- Invalid date format
- Invalid UUID format for event ID

#### **401 Unauthorized**
- Missing or invalid authentication token
- User not authenticated for protected operations

#### **403 Forbidden**
- User not authorized to modify event (not owner)
- User not authorized to view private event

#### **404 Not Found**
- Event does not exist
- Event not accessible to current user

### Frontend Error Handling
- Loading states during API calls
- Error messages for failed operations
- Retry mechanisms for network errors
- Graceful fallbacks for missing data

## Usage Examples

### Creating an Event
```typescript
const createEvent = async (eventData) => {
  const token = await SecureStore.getItemAsync('accessToken');
  
  const response = await fetch(`${API_BASE}/events`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      title: eventData.title,
      date: eventData.date,
      location: eventData.location,
      body: eventData.description,
      isPrivate: eventData.isPrivate
    })
  });
  
  return response.json();
};
```

### Fetching User Events
```typescript
const { events, loading, refreshEvents } = useEvents(token);

// Events are automatically fetched when component mounts
// Call refreshEvents() to manually refresh
```

### Event Display
```typescript
const EventsList = () => {
  const { events, loading } = useEvents(token);
  
  if (loading) return <LoadingSpinner />;
  
  return (
    <ScrollView>
      {events.map(dateGroup => (
        <View key={dateGroup.id}>
          <Text>{dateGroup.date}</Text>
          {dateGroup.events.map(event => (
            <EventCard key={event.id} event={event} />
          ))}
        </View>
      ))}
    </ScrollView>
  );
};
```

This events system provides a comprehensive platform for event planning with sophisticated privacy controls, efficient data management, and seamless user experience.
