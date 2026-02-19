// components/messaging/ParticipantsList.tsx
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { Participant } from '../../types/messaging';

interface ParticipantsListProps {
  participants: Participant[];
  onInvite: () => void;
  maxVisible?: number;
}

/**
 * ParticipantsList Component
 * 
 * Displays participant avatars with an add button and overflow count.
 */
export default function ParticipantsList({ 
  participants, 
  onInvite, 
  maxVisible = 6 
}: ParticipantsListProps) {
  const visibleParticipants = participants.slice(0, maxVisible);
  const remainingCount = participants.length - maxVisible;

  return (
    <View className="bg-background-light px-4 py-3">
      <View className="flex-row items-start gap-3">
        <TouchableOpacity 
          className="items-center"
          onPress={onInvite}
        >
          <View className="w-9 h-9 rounded-full bg-blue-50 justify-center items-center border-2 bg-background-dark border-dashed">
            <Ionicons name="add" size={20} color="bg-background-light" />
          </View>
          <Text className="text-xs text-gray-600 mt-1 text-center" numberOfLines={1}>
            Invite
          </Text>
        </TouchableOpacity>
        
        {visibleParticipants.map((participant) => (
          <View key={participant.id} className="items-center max-w-16">
            <Image
              source={{ uri: participant.avatar }}
              className="w-9 h-9 rounded-full border-2 border-white"
            />
            <Text className="text-xs text-gray-600 mt-1 text-center" numberOfLines={1}>
              {participant.name}
            </Text>
          </View>
        ))}
        
        {remainingCount > 0 && (
          <View className="items-center">
            <View className="w-9 h-9 rounded-full bg-background-dark justify-center items-center">
              <Text className="text-xs text-gray-200 font-medium">
                +{remainingCount}
              </Text>
            </View>
            <Text className="text-xs text-gray-600 mt-1 text-center" numberOfLines={1}>
              More
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}
