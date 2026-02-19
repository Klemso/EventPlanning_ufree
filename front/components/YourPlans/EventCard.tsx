// components/EventCard.tsx
import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { Event } from '../../types/events';

interface EventCardProps {
  event: Event;
  onPress: () => void;
}

/**
 * EventCard Component
 * 
 * Displays an event card with creator information, event details,
 * and unread message notification badge.
 * 
 * Uses NativeWind for styling with Tailwind CSS classes.
 */
export default function EventCard({ event, onPress }: EventCardProps) {
  return (
    <TouchableOpacity
      className="bg-gray-50 rounded-xl p-5 mb-3 border border-gray-200 active:bg-gray-100"
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View className="flex-row items-start">
        {/* Left section: Creator avatar and name */}
        <View className="items-center mr-4">
          <Image 
            source={{ uri: event.creatorAvatar }} 
            className="w-12 h-12 rounded-full mb-1.5 border-2 border-white"
          />
          <Text className="text-xs text-gray-500 text-center font-medium max-w-[60px] leading-tight">
            {event.creatorName}
          </Text>
        </View>
        
        {/* Center section: Event details */}
        <View className="flex-1 pt-1">
          <Text className="text-lg font-semibold text-gray-800 mb-1.5 leading-tight">
            {event.title}
          </Text>
          <Text className="text-sm text-gray-500 leading-5">
            {event.time}, {event.location}
          </Text>
        </View>

        {/* Show notification badge only if there are unread messages */}
        {event.unreadMessages > 0 && (
          <View className="items-center pt-1">
            <View className="bg-red-500 rounded-full min-w-[20px] h-5 px-1.5 justify-center items-center">
              <Text className="text-xs text-white font-semibold">
                {event.unreadMessages > 99 ? '99+' : event.unreadMessages}
              </Text>
            </View>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}
