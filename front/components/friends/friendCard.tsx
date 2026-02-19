import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';

type FriendCardProps = {
  avatarUrl?: string;
  name: string;
  username: string;
  onAdd: () => void;
  disabled: boolean;
};

export default function FriendCard({
  avatarUrl,
  name,
  username,
  onAdd,
  disabled,
}: FriendCardProps) {
  return (
    <View className="flex-row items-center my-2 bg-white rounded-xl p-3 shadow">
      <Image
        source={require('../../assets/images/Avatar.jpg')}
        className="w-12 h-12 rounded-full mr-3"
      />
      <View className="flex-1">
        <Text className="font-bold text-base">{name}</Text>
        <Text className="text-[#888888]">@{username}</Text>
      </View>
      <TouchableOpacity
        className="bg-[#2ecc71] px-4 py-2 rounded-lg"
        onPress={onAdd}
      >
        <Text className="text-white">Add</Text>
      </TouchableOpacity>
    </View>
  );
}
