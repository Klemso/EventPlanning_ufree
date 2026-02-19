// services/messaging/eventService.ts
import { API_BASE } from '../../api';
import { EventDetails } from '../../types/messaging';

export interface EventApiResponse {
  success: boolean;
  message?: string;
  data: {
    id: string;
    title: string;
    body?: string;
    date: string;
    location: string;
    ownerId: string;
    participantIds?: string[];
  };
}

export interface UsersResponse {
  users: Array<{
    id: string;
    username?: string;
    email: string;
  }>;
}

export interface UpdateEventRequest {
  eventId: string;
  title?: string;
  body?: string;
  location?: string;
  date?: string;
}

export interface DeleteEventRequest {
  eventId: string;
}

/**
 * Fetch event details by ID
 */
export const fetchEventById = async (
  eventId: string,
  token: string
): Promise<EventApiResponse> => {
  const response = await fetch(`${API_BASE}/events/get-by-id`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ eventId })
  });

  if (!response.ok) {
    throw new Error('Failed to fetch event details');
  }

  const data: EventApiResponse = await response.json();
  if (!data.success) {
    throw new Error(data.message || 'Failed to fetch event');
  }

  return data;
};

/**
 * Fetch users by IDs
 */
export const fetchUsersByIds = async (
  userIds: string[],
  token: string
): Promise<UsersResponse> => {
  const response = await fetch(`${API_BASE}/users/by-ids`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ userIds })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to fetch users: ${response.status} - ${errorText}`);
  }

  return response.json();
};

/**
 * Update event details
 */
export const updateEvent = async (
  request: UpdateEventRequest,
  token: string
): Promise<{ success: boolean; message?: string }> => {
  const response = await fetch(`${API_BASE}/events`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(request)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to update event: ${response.status} - ${errorText}`);
  }

  return response.json();
};

/**
 * Delete event
 */
export const deleteEvent = async (
  request: DeleteEventRequest,
  token: string
): Promise<{ success: boolean; message?: string }> => {
  const response = await fetch(`${API_BASE}/events`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(request)
  });

  if (!response.ok) {
    throw new Error('Failed to delete event');
  }

  return response.json();
};

/**
 * Transform API event data to UI format
 */
export const transformEventData = (
  apiEvent: EventApiResponse['data']
): EventDetails => ({
  id: apiEvent.id,
  title: apiEvent.title,
  body: apiEvent.body || '',
  time: new Date(apiEvent.date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }),
  location: apiEvent.location,
  creatorId: apiEvent.ownerId,
  creatorName: 'Loading...', // Will be updated when we fetch creator details
  creatorAvatar: `https://i.pravatar.cc/150?img=${apiEvent.ownerId.slice(-1)}`
});

/**
 * Transform users data to participants format
 */
export const transformParticipants = (users: UsersResponse['users']) => 
  users.map((user) => ({
    id: user.id,
    name: user.username || user.email,
    avatar: `https://i.pravatar.cc/150?img=${user.id.slice(-1)}`
  }));
