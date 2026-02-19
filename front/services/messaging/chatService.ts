// services/messaging/chatService.ts
import { API_BASE } from '../../api';
import { Chat } from '../../types/messaging';

export interface ChatResponse {
  chat: Chat;
}

export interface UpdateChatRequest {
  messageIds?: string[];
  pendingRequestsIds?: string[];
}

export interface UpdateChatResponse {
  message: string;
  chat: Chat;
}

/**
 * Fetch chat by event ID
 */
export const fetchChatByEventId = async (
  eventId: string,
  token: string
): Promise<Chat | null> => {
  try {
    const response = await fetch(`${API_BASE}/chat-by-event?eventId=${eventId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (response.ok) {
      const data: ChatResponse = await response.json();
      return data.chat || null;
    }

    return null;
  } catch (error) {
    console.log('❌ Error fetching chat by event ID:', error);
    return null;
  }
};

/**
 * Create a new chat for an event
 */
export const createChat = async (
  eventId: string,
  token: string
): Promise<Chat | null> => {
  try {
    const response = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ eventId })
    });

    if (response.ok) {
      const data: ChatResponse = await response.json();
      return data.chat || null;
    } else {
      const errorText = await response.text();
      console.log('❌ Create chat failed with status:', response.status, 'Response:', errorText);
    }

    return null;
  } catch (error) {
    console.log('❌ Error creating chat:', error);
    return null;
  }
};

/**
 * Update chat (e.g., add message IDs)
 */
export const updateChat = async (
  chatId: string,
  updates: UpdateChatRequest,
  token: string
): Promise<UpdateChatResponse> => {
  const response = await fetch(`${API_BASE}/chat?id=${chatId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(updates)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to update chat: ${response.status} - ${errorText}`);
  }

  return response.json();
};

/**
 * Fetch or create chat for an event
 */
export const fetchOrCreateChat = async (
  eventId: string,
  token: string
): Promise<Chat | null> => {
  console.log('🔍 Fetching chat for eventId:', eventId);
  
  // First, try to get existing chat
  const existingChat = await fetchChatByEventId(eventId, token);
  if (existingChat) {
    console.log('🔍 Found existing chat:', existingChat);
    return existingChat;
  }

  // If no chat exists, create one
  console.log('🔍 Creating new chat for event');
  const newChat = await createChat(eventId, token);
  if (newChat) {
    console.log('🔍 Created new chat:', newChat);
    return newChat;
  }

  throw new Error('Failed to create chat');
};
