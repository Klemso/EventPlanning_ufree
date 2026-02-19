import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { Event } from '../../types/events';
import { useRouter } from 'expo-router';

// Enable animation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface Props {
  event: Event;
}

export default function ExpandableEventCard({ event }: Props) {
  const [expanded, setExpanded] = useState(false);
  const router = useRouter();

  const handleRequestClick = () => {
    router.push(`/messaging/messageScreen?eventId=${event.id}`);
  };

  const toggleExpand = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(prev => !prev);
  };

  return (
    <TouchableOpacity
      className="bg-white rounded-xl px-4 py-3 mb-3 border border-gray-300"
      onPress={toggleExpand}
      activeOpacity={0.8}
    >
      {/* Collapsed header: Avatar, Name, Title */}
      <View className="flex-row items-center">
        <View className="items-center mr-4">
          {event.creatorAvatar ? (
            <Image
              source={{ uri: event.creatorAvatar }}
              className="w-12 h-12 rounded-full mb-1.5"
            />
          ) : (
            <View className="w-12 h-12 rounded-full bg-gray-300 justify-center items-center mb-1.5">
              <Text className="text-2xl text-white font-bold">
                {event.creatorName ? event.creatorName.charAt(0).toUpperCase() : "?"}
              </Text>
            </View>
          )}
          <Text className="text-xs text-gray-700 text-center font-medium max-w-[60px] leading-tight">
            {event.creatorName || "Unknown"}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text className="text-lg font-semibold text-gray-800">
            {event.title}
          </Text>
        </View>
      </View>

      {/* Expanded content */}
      {expanded && (
        <View className="mt-3 ml-16">
          {/* <Text className="text-sm text-gray-600 mb-1">
            <Text className="font-bold">Time:</Text> {event.time}
          </Text> */}
          <Text className="text-sm text-gray-600 mb-1">
            <Text className="font-bold">Destination:</Text> {event.location}
          </Text>
          {event.body && (
            <Text className="text-sm text-gray-500 mb-2">
              <Text className="font-bold">Details:</Text> {event.body}
            </Text>
          )}
          <TouchableOpacity
            onPress={handleRequestClick}
            className="bg-violet-600 px-3 py-1 rounded-full self-end"
            activeOpacity={0.8}
          >
            <Text className="text-sm text-white font-medium">Join</Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );
}
