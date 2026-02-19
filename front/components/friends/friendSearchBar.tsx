import React, { useState } from 'react';
import { View, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface FriendSearchBarProps {
  /** Reçoit la requête chaque fois qu’elle change */
  onSearch: (query: string) => void;
  /** Valeur initiale facultative */
  initialQuery?: string;
}

export default function FriendSearchBar({
  onSearch,
  initialQuery = '',
}: FriendSearchBarProps) {
  const [query, setQuery] = useState(initialQuery);

  const handleChange = (text: string) => {
    setQuery(text);
    onSearch(text.trim());
  };

  return (
    <View className="flex-row items-center bg-white border border-[#E3E9E8] rounded-xl px-3 h-12 w-full my-4">
      <Ionicons name="search" size={20} color="#9AA4A3" className="mr-2" />
      <TextInput
        className="flex-1 text-base"
        placeholder="Search by name or handle"
        placeholderTextColor="#9AA4A3"
        value={query}
        onChangeText={handleChange}
        returnKeyType="search"
        clearButtonMode="while-editing"
        autoCapitalize="none"
      />
    </View>
  );
}
