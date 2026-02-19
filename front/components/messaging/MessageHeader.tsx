// components/messaging/MessageHeader.tsx
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

interface MessageHeaderProps {
  eventTitle: string;
  onBack: () => void;
  onMenuPress: () => void;
}

/**
 * MessageHeader Component
 * 
 * Top navigation bar with back button, event title, and menu button.
 */
export default function MessageHeader({ eventTitle, onBack, onMenuPress }: MessageHeaderProps) {
  return (
    <View className="flex-row justify-between items-center px-4 py-3 bg-background-light gap-3">
      <TouchableOpacity 
        className="p-2 -ml-2"
        onPress={onBack}
      >
        <Ionicons name="arrow-back" size={24} color="#000" />
      </TouchableOpacity>
      
      <View className="flex-1 bg-gray-50 rounded-xl p-3 border border-gray-100 items-center">
        <Text className="text-lg font-semibold text-black">
          {eventTitle}
        </Text>
      </View>
      
      <TouchableOpacity 
        className="p-2 -mr-2"
        onPress={onMenuPress}
      >
        <Ionicons name="menu" size={24} color="#666" />
      </TouchableOpacity>
    </View>
  );
}
