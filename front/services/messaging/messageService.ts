// services/messaging/messageService.ts
import { API_BASE } from '../../api';
import { Message } from '../../types/messaging';

export interface CreateMessageRequest {
  body: string;
  senderId: string;
  date: string;
}

export interface CreateMessageResponse {
  message: string;
  saved_message: {
    id: string;
    body: string;
    senderId: string;
    date: string;
  };
}

export interface FetchMessagesRequest {
  messageIds: string[];
}

export interface FetchMessagesResponse {
  messages: Array<{
    id: string;
    body: string;
    senderId: string;
    date: string;
  }>;
}

export interface UserResponse {
  user: {
    id: string;
    username?: string;
    email?: string;
  };
}

/**
 * Create a new message
 */
export const createMessage = async (
  request: CreateMessageRequest,
  token: string
): Promise<CreateMessageResponse> => {
  const response = await fetch(`${API_BASE}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(request)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to send message: ${response.status} - ${errorText}`);
  }

  return response.json();
};

/**
 * Fetch messages by IDs
 */
export const fetchMessagesByIds = async (
  request: FetchMessagesRequest,
  token: string
): Promise<FetchMessagesResponse> => {
  const response = await fetch(`${API_BASE}/messages/search`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(request)
  });

  if (!response.ok) {
    throw new Error('Failed to fetch messages');
  }

  const data = await response.json();
  if (!data.messages) {
    throw new Error('Invalid messages response');
  }

  return data;
};

/**
 * Fetch user information by ID
 */
export const fetchUserById = async (
  userId: string,
  token: string
): Promise<UserResponse | null> => {
  try {
    const response = await fetch(`${API_BASE}/user?id=${userId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!response.ok) {
      return null;
    }

    return response.json();
  } catch (error) {
    console.log('❌ Error fetching user by ID:', userId, error);
    return null;
  }
};

/**
 * Transform raw message data to UI format
 */
export const transformMessage = (
  rawMessage: FetchMessagesResponse['messages'][0],
  senderName: string,
  currentUserId: string
): Message => ({
  id: rawMessage.id,
  body: rawMessage.body,
  senderId: rawMessage.senderId,
  date: new Date(rawMessage.date),
  senderName,
  isMe: currentUserId === rawMessage.senderId
});
