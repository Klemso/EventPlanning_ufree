// components/messaging/MessageScreenContainer.tsx
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
    EditEventModal,
    EventActionsMenu,
    EventInfoCard,
    MessageHeader,
    MessageInput,
    MessageList,
    ParticipantsList
} from './';

import { useAuth, useEventData, useMessageChat } from '../../hooks/messaging';
import { EventDetails } from '../../types/messaging';

/**
 * MessageScreenContainer Component
 * 
 * Main container for the message screen that orchestrates:
 * - Authentication state
 * - Event data management
 * - Chat/message functionality
 * - UI state management
 */
export default function MessageScreenContainer() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  
  // UI state
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [messageText, setMessageText] = useState('');

  // Custom hooks
  const { currentUserId, token, isLoading: authLoading } = useAuth();
  
  const {
    currentEvent,
    participants,
    loading: eventLoading,
    error: eventError,
    fetchEventData,
    handleSaveEvent,
    handleDeleteEvent,
    handleLeaveEvent
  } = useEventData(token);

  const {
    messages,
    messagesLoading,
    sendingMessage,
    loadingMoreMessages,
    hasMoreMessages,
    initializeChat,
    loadMoreMessages,
    handleSendMessage
  } = useMessageChat(eventId, token, currentUserId);

  // Load event data and initialize chat when ready
  useEffect(() => {
    if (!eventId || !currentUserId || !token || authLoading) {
      return;
    }

    const loadData = async () => {
      try {
        await fetchEventData(eventId, currentUserId);
        await initializeChat();
      } catch (error) {
        console.log('❌ Error loading data:', error);
      }
    };

    loadData();
  }, [eventId, currentUserId, token, authLoading]);

  /**
   * Handle navigation
   */
  const handleGoBack = () => {
    router.back();
  };

  /**
   * Handle message sending
   */
  const onSendMessage = async () => {
    if (!messageText.trim()) {
      return;
    }

    const success = await handleSendMessage(messageText);
    if (success) {
      setMessageText('');
    }
  };

  /**
   * Handle menu actions
   */
  const handleMenuPress = () => {
    setIsMenuVisible(true);
  };

  const handleEditEvent = () => {
    setIsMenuVisible(false);
    setIsEditModalVisible(true);
  };

  const onSaveEvent = async (updatedEvent: EventDetails) => {
    await handleSaveEvent(updatedEvent);
    setIsEditModalVisible(false);
  };

  const onDeleteEvent = () => {
    setIsMenuVisible(false);
    handleDeleteEvent();
  };

  const onLeaveEvent = () => {
    setIsMenuVisible(false);
    handleLeaveEvent();
  };

  /**
   * Handle invite people (placeholder)
   */
  const handleInvitePeople = () => {
    console.log('Invite people');
  };

  // Check if current user is the event owner
  const isEventOwner = currentEvent && currentUserId && currentEvent.creatorId === currentUserId;

  // Show loading state
  if (authLoading || eventLoading) {
    return (
      <KeyboardAvoidingView 
        className="flex-1 bg-background-light"
        style={{ paddingTop: insets.top }}
      >
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text className="text-base text-gray-500 mt-2">Loading event...</Text>
        </View>
      </KeyboardAvoidingView>
    );
  }

  // Show error state
  if (eventError) {
    return (
      <KeyboardAvoidingView 
        className="flex-1 bg-background-light"
        style={{ paddingTop: insets.top }}
      >
        <View className="flex-1 justify-center items-center px-4">
          <Text className="text-base text-red-500 mb-4 text-center">❌ {eventError}</Text>
          <TouchableOpacity 
            className="bg-blue-500 px-6 py-3 rounded-lg"
            onPress={handleGoBack}
          >
            <Text className="text-white font-semibold">Go Back</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  // Show main content
  if (!currentEvent) {
    return (
      <KeyboardAvoidingView 
        className="flex-1 bg-background-light"
        style={{ paddingTop: insets.top }}
      >
        <View className="flex-1 justify-center items-center">
          <Text className="text-base text-gray-500">No event data available</Text>
          <TouchableOpacity 
            className="bg-blue-500 px-6 py-3 rounded-lg mt-4"
            onPress={handleGoBack}
          >
            <Text className="text-white font-semibold">Go Back</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView 
      className="flex-1 bg-background-light"
      style={{ paddingTop: insets.top }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      {/* Header with Navigation */}
      <MessageHeader 
        eventTitle={currentEvent.title}
        onBack={handleGoBack}
        onMenuPress={handleMenuPress}
      />

      {/* Event Info Section */}
      <View className="bg-background-light px-4 pb-4">
        <EventInfoCard 
          time={currentEvent.time}
          location={currentEvent.location}
          body={currentEvent.body}
        />
      </View>

      {/* Participants Section */}
      <ParticipantsList 
        participants={participants}
        onInvite={handleInvitePeople}
        maxVisible={6}
      />

      {/* Messages Section */}
      {messagesLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text className="text-base text-gray-500 mt-2">Loading messages...</Text>
        </View>
      ) : (
        <MessageList 
          messages={messages}
          currentUserId={currentUserId}
          onLoadMore={loadMoreMessages}
          isLoadingMore={loadingMoreMessages}
          hasMoreMessages={hasMoreMessages}
        />
      )}

      {/* Message Input - Fixed at bottom */}
      <MessageInput 
        value={messageText}
        onChangeText={setMessageText}
        onSend={onSendMessage}
        placeholder="Type a message..."
        disabled={sendingMessage}
      />

      {/* Actions Menu */}
      <EventActionsMenu 
        visible={isMenuVisible}
        onClose={() => setIsMenuVisible(false)}
        isOwner={isEventOwner || false}
        onEdit={isEventOwner ? handleEditEvent : undefined}
        onDelete={isEventOwner ? onDeleteEvent : undefined}
        onLeave={!isEventOwner ? onLeaveEvent : undefined}
      />

      {/* Edit Event Modal */}
      <EditEventModal 
        visible={isEditModalVisible}
        event={currentEvent}
        onClose={() => setIsEditModalVisible(false)}
        onSave={onSaveEvent}
      />
    </KeyboardAvoidingView>
  );
}
