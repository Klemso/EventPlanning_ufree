// services/events/eventsService.ts
import { API_BASE } from '../../api';

export interface ApiEvent {
  id: string;
  title: string;
  body: string;
  date: string;
  location: string;
  ownerId: string;
  participantIds: string[];
}

export interface EventsSearchRequest {
  startDate: string;
  endDate: string;
  userId: string;
}

export interface EventsApiResponse {
  success: boolean;
  data: ApiEvent[];
}

export interface UserDetails {
  name: string;
  avatar: string;
}

export interface UserApiResponse {
  user: {
    id: string;
    username?: string;
    email: string;
  };
}

/**
 * Fetch events where the current user is either owner or participant
 */
export const fetchMyEvents = async (token: string): Promise<ApiEvent[]> => {
  console.log('🔥 Fetching my events (owned + participating)');
  
  const response = await fetch(`${API_BASE}/events/my`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  console.log('🔥 My events API response status:', response.status);
  
  if (!response.ok) {
    throw new Error(`My events API failed with status: ${response.status}`);
  }
  
  const data: EventsApiResponse = await response.json();
  console.log('🔥 My events data received:', data);
  
  if (!data.success || !data.data || !Array.isArray(data.data)) {
    throw new Error('Invalid API response format');
  }
  
  return data.data;
};

/**
 * Fetch events for a user within a date range
 */
export const fetchEventsByDateRange = async (
  request: EventsSearchRequest,
  token: string
): Promise<ApiEvent[]> => {
  console.log('🔥 Fetching events for user:', request.userId);
  
  const response = await fetch(`${API_BASE}/events/search`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(request)
  });
  
  console.log('🔥 Events API response status:', response.status);
  
  if (!response.ok) {
    throw new Error(`Events API failed with status: ${response.status}`);
  }
  
  const data: EventsApiResponse = await response.json();
  console.log('🔥 Events data received:', data);
  
  if (!data.success || !data.data || !Array.isArray(data.data)) {
    throw new Error('Invalid API response format');
  }
  
  return data.data;
};

/**
 * Fetch user details by user ID for events
 */
export const fetchEventUserById = async (
  userId: string,
  token: string
): Promise<UserDetails> => {
  try {
    console.log(`🔍 Looking up user: ${userId}`);
    
    const response = await fetch(`${API_BASE}/user?id=${encodeURIComponent(userId)}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    console.log(`🔍 User API response status for ${userId}:`, response.status);
    
    if (response.ok) {
      const userData: UserApiResponse = await response.json();
      console.log(`🔍 User data for ${userId}:`, userData);
      
      if (userData.user) {
        return {
          name: userData.user.username || userData.user.email || 'Unknown User',
          avatar: `https://i.pravatar.cc/150?img=${userId.slice(-1)}`
        };
      }
    }
    
    // Fallback for failed requests
    console.log(`❌ User API failed for ${userId}`);
    return {
      name: 'Unknown User',
      avatar: 'https://i.pravatar.cc/150?img=3'
    };
    
  } catch (error) {
    console.log(`❌ Error fetching user ${userId}:`, error);
    return {
      name: 'Unknown User',
      avatar: 'https://i.pravatar.cc/150?img=3'
    };
  }
};

/**
 * Fetch multiple users by their IDs in parallel for events
 */
export const fetchEventUsersByIds = async (
  userIds: string[],
  token: string
): Promise<{ [userId: string]: UserDetails }> => {
  console.log('🔍 Fetching user details for:', userIds);
  
  const userCache: { [userId: string]: UserDetails } = {};
  
  // Fetch all user details in parallel
  const userPromises = userIds.map(async (userId) => {
    const userDetails = await fetchEventUserById(userId, token);
    userCache[userId] = userDetails;
  });
  
  await Promise.all(userPromises);
  console.log('🔍 User cache populated:', userCache);
  
  return userCache;
};
