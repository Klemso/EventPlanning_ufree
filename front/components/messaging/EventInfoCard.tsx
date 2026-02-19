// components/messaging/EventInfoCard.tsx
import React from 'react';
import { Text, View } from 'react-native';

interface EventInfoCardProps {
  time: string;
  location: string;
  body?: string; // Add optional body prop
}

/**
 * EventInfoCard Component
 * 
 * Displays event time, location, and description in a styled card.
 */
export default function EventInfoCard({ time, location, body }: EventInfoCardProps) {
  return (
    <View className="bg-gray-50 rounded-xl p-3 border border-gray-100">
      <Text className="text-sm text-gray-600 py-0.5">
        🕗 {time}
      </Text>
      <Text className="text-sm text-gray-600 py-0.5">
        📍 {location}
      </Text>
      {body && body.trim() && (
        <Text className="text-sm text-gray-700 py-1 mt-2 leading-5">
          📄 {body}
        </Text>
      )}
    </View>
  );
}
