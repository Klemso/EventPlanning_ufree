// hooks/messaging/useMessageChat.ts
import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import {
    createMessage,
    fetchChatByEventId,
    fetchMessagesByIds,
    fetchOrCreateChat,
    fetchUserById,
    transformMessage,
    updateChat
} from '../../services/messaging';
import { Chat, Message } from '../../types/messaging';

export const useMessageChat = (
  eventId: string | undefined,
  token: string | null,
  currentUserId: string | null
) => {
  const [currentChat, setCurrentChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [loadingMoreMessages, setLoadingMoreMessages] = useState(false);
  const [hasMoreMessages, setHasMoreMessages] = useState(true);
  const [loadedMessagesCount, setLoadedMessagesCount] = useState(0);

  // Fetch messages for the chat
  const fetchMessages = useCallback(async (
    chat: Chat,
    userId: string,
    limit = 20,
    offset = 0
  ): Promise<Message[]> => {
    if (!token) {
      throw new Error('No token available');
    }

    try {
      if (!chat.messageIds || chat.messageIds.length === 0) {
        console.log('🔍 No messages in chat');
        setHasMoreMessages(false);
        return [];
      }

      console.log(`🔍 Fetching messages: limit=${limit}, offset=${offset}, total=${chat.messageIds.length}`);
      
      // Calculate which messages to fetch based on offset and limit
      const totalMessages = chat.messageIds.length;
      const startIndex = Math.max(0, totalMessages - limit - offset);
      const endIndex = totalMessages - offset;
      
      if (startIndex >= endIndex) {
        console.log('🔍 No more messages to fetch');
        setHasMoreMessages(false);
        return [];
      }

      const messagesToFetch = chat.messageIds.slice(startIndex, endIndex);
      console.log('🔍 Fetching message IDs:', messagesToFetch);
      
      const messagesData = await fetchMessagesByIds({ messageIds: messagesToFetch }, token);
      console.log('🔍 Raw messages received:', messagesData.messages);

      // Transform messages and fetch sender names
      const transformedMessages: Message[] = [];
      
      for (const msg of messagesData.messages) {
        // Fetch sender name
        let senderName = 'Unknown User';
        const userData = await fetchUserById(msg.senderId, token);
        if (userData?.user) {
          senderName = userData.user.username || userData.user.email || 'Unknown User';
        }

        transformedMessages.push(transformMessage(msg, senderName, userId));
      }

      // Sort messages by date (oldest first)
      transformedMessages.sort((a, b) => a.date.getTime() - b.date.getTime());
      
      // Check if there are more messages to load
      setHasMoreMessages(startIndex > 0);
      
      console.log('🔍 Transformed messages:', transformedMessages);
      return transformedMessages;

    } catch (err) {
      console.log('❌ Error fetching messages:', err);
      return [];
    }
  }, [token]);

  // Initialize chat and load messages
  const initializeChat = useCallback(async () => {
    if (!eventId || !token || !currentUserId) {
      return;
    }

    try {
      console.log('🔍 Loading chat for event...');
      const chat = await fetchOrCreateChat(eventId, token);
      
      if (chat) {
        setCurrentChat(chat);
        
        // Load messages for this chat
        setMessagesLoading(true);
        const chatMessages = await fetchMessages(chat, currentUserId);
        setMessages(chatMessages);
        setLoadedMessagesCount(chatMessages.length);
        setMessagesLoading(false);
      } else {
        console.log('❌ Failed to get/create chat');
      }
    } catch (error) {
      console.log('❌ Error initializing chat:', error);
      setMessagesLoading(false);
    }
  }, [eventId, token, currentUserId, fetchMessages]);

  // Load more messages for pagination
  const loadMoreMessages = useCallback(async () => {
    if (!currentChat || !currentUserId || loadingMoreMessages || !hasMoreMessages || !token) {
      return;
    }

    try {
      setLoadingMoreMessages(true);
      console.log(`🔍 Loading more messages. Current count: ${loadedMessagesCount}`);
      
      const olderMessages = await fetchMessages(currentChat, currentUserId, 20, loadedMessagesCount);
      
      if (olderMessages.length > 0) {
        // Prepend older messages to the beginning of the array
        setMessages(prev => [...olderMessages, ...prev]);
        setLoadedMessagesCount(prev => prev + olderMessages.length);
      }
    } catch (err) {
      console.log('❌ Error loading more messages:', err);
    } finally {
      setLoadingMoreMessages(false);
    }
  }, [currentChat, currentUserId, loadingMoreMessages, hasMoreMessages, token, loadedMessagesCount, fetchMessages]);

  // Send a new message
  const handleSendMessage = useCallback(async (messageText: string) => {
    if (!messageText.trim() || !currentChat || sendingMessage || !token || !currentUserId) {
      return false;
    }

    try {
      setSendingMessage(true);
      console.log('🔍 Sending message:', messageText);
      console.log('🔍 Current user ID:', currentUserId);

      // Send message to API
      const requestBody = {
        body: messageText.trim(),
        senderId: currentUserId,
        date: new Date().toISOString()
      };

      console.log('🔍 Message request body:', requestBody);
      const result = await createMessage(requestBody, token);

      if (result.saved_message) {
        console.log('🔍 Message sent successfully:', result.saved_message);
        
        // Update chat with new message ID
        try {
          const updatedMessageIds = [...(currentChat.messageIds || []), result.saved_message.id];
          console.log('🔍 Updating chat with new message ID:', result.saved_message.id);
          
          const chatUpdateResult = await updateChat(
            currentChat.id!,
            { messageIds: updatedMessageIds },
            token
          );

          console.log('🔍 Chat updated successfully:', chatUpdateResult);
          
          // Update local chat state
          setCurrentChat(prev => prev ? {
            ...prev,
            messageIds: updatedMessageIds
          } : null);
        } catch (chatUpdateError) {
          console.log('❌ Error updating chat:', chatUpdateError);
          // Don't throw - message creation was successful
        }
        
        // Add message to local state immediately for better UX
        const newMessage: Message = {
          id: result.saved_message.id,
          body: messageText.trim(),
          senderId: currentUserId,
          date: new Date(),
          senderName: 'You', // Current user
          isMe: true
        };
        
        setMessages(prev => [...prev, newMessage]);
        setLoadedMessagesCount(prev => prev + 1);
        
        return true;
      } else {
        throw new Error(result.message || 'Failed to send message');
      }
    } catch (error) {
      console.log('❌ Error sending message:', error);
      Alert.alert('Error', 'Failed to send message. Please try again.');
      return false;
    } finally {
      setSendingMessage(false);
    }
  }, [currentChat, sendingMessage, token, currentUserId]);

  // Polling for new messages
  useEffect(() => {
    if (!currentChat || !currentUserId || !eventId || !token) return;

    const pollForMessages = async () => {
      try {
        // Fetch updated chat to get latest message IDs
        const updatedChat = await fetchChatByEventId(eventId, token);

        if (updatedChat) {
          // Check if there are new messages
          const currentMessageCount = loadedMessagesCount;
          const serverMessageCount = updatedChat.messageIds ? updatedChat.messageIds.length : 0;
          
          if (serverMessageCount > currentMessageCount) {
            console.log('🔍 New messages detected, fetching latest...');
            
            // Get only the new messages (the difference)
            const newMessageCount = serverMessageCount - currentMessageCount;
            const newMessages = await fetchMessages(updatedChat, currentUserId, newMessageCount, 0);
            
            if (newMessages.length > 0) {
              // Append new messages to the end
              setMessages(prev => [...prev, ...newMessages]);
              setLoadedMessagesCount(serverMessageCount);
            }
            
            setCurrentChat(updatedChat);
          }
        }
      } catch (err) {
        console.log('❌ Error polling for messages:', err);
      }
    };

    // Poll every 3 seconds
    const interval = setInterval(pollForMessages, 3000);

    // Cleanup interval on component unmount or dependency change
    return () => clearInterval(interval);
  }, [currentChat, currentUserId, loadedMessagesCount, eventId, token, fetchMessages]);

  return {
    currentChat,
    messages,
    messagesLoading,
    sendingMessage,
    loadingMoreMessages,
    hasMoreMessages,
    loadedMessagesCount,
    initializeChat,
    loadMoreMessages,
    handleSendMessage
  };
};
