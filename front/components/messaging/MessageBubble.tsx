// components/messaging/MessageBubble.tsx
import React from 'react';
import { Text, View } from 'react-native';
import { Message } from '../../types/messaging';

interface MessageBubbleProps {
  message: Message;
  showSender?: boolean;
}

/**
 * MessageBubble Component
 * 
 * Displays an individual message with sender info and timestamp.
 * Styles differently for user's own messages vs others.
 */
export default function MessageBubble({ message, showSender = true }: MessageBubbleProps) {
  return (
    <View className={`rounded-xl p-3 my-1 max-w-[80%] ${
      message.isMe 
        ? 'bg-blue-500 self-end' 
        : 'bg-gray-200 self-start'
    }`}>
      {!message.isMe && showSender && (
        <Text className="text-xs font-semibold text-gray-600 mb-1">
          {message.senderName || 'Unknown User'}
        </Text>
      )}
      
      <Text className={`text-sm leading-5 ${message.isMe ? 'text-white' : 'text-black'}`}>
        {message.body}
      </Text>
      
      <Text className={`text-xs mt-1 self-end ${message.isMe ? 'text-blue-200' : 'text-gray-500'}`}>
        {message.date.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        })}
      </Text>
    </View>
  );
}
