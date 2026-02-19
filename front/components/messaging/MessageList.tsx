// components/messaging/MessageList.tsx
import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, FlatList, ListRenderItem, View } from 'react-native';
import { Message } from '../../types/messaging';
import MessageBubble from './MessageBubble';

interface MessageListProps {
  messages: Message[];
  currentUserId?: string;
  onLoadMore?: () => void;
  isLoadingMore?: boolean;
  hasMoreMessages?: boolean;
}

/**
 * MessageList Component
 * 
 * Scrollable list of messages using MessageBubble components.
 * Supports pagination by loading older messages when scrolling to top.
 */
export default function MessageList({ 
  messages, 
  currentUserId, 
  onLoadMore, 
  isLoadingMore = false,
  hasMoreMessages = true 
}: MessageListProps) {
  const flatListRef = useRef<FlatList>(null);

  // Auto-scroll to bottom when component mounts or messages change
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
      }, 100);
    }
  }, [messages.length]);

  const renderMessage: ListRenderItem<Message> = ({ item }) => (
    <MessageBubble 
      message={item}
      showSender={!item.isMe}
    />
  );

  const renderLoadingHeader = () => {
    if (!isLoadingMore) return null;
    
    return (
      <View className="py-4 items-center">
        <ActivityIndicator size="small" color="#6B7280" />
      </View>
    );
  };

  const handleLoadMore = () => {
    if (hasMoreMessages && !isLoadingMore && onLoadMore) {
      onLoadMore();
    }
  };

  return (
    <FlatList
      ref={flatListRef}
      data={[...messages].reverse()} // Reverse for inverted list
      keyExtractor={(item) => item.id}
      renderItem={renderMessage}
      className="flex-1 px-4"
      contentContainerClassName="py-2"
      showsVerticalScrollIndicator={false}
      onContentSizeChange={() => flatListRef.current?.scrollToOffset({ offset: 0, animated: true })}
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.1}
      ListHeaderComponent={renderLoadingHeader}
      inverted={true}
    />
  );
}
