import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';

export default function DayCell({
  day,
  isToday,
  avatarsWithInitials,
  onDayPress,
}: {
  day: number | null;
  isToday: boolean;
  avatarsWithInitials: { avatar: string | null; initials: string }[];
  onDayPress?: (day: number) => void;
}) {
  // If no day, render empty placeholder view (not pressable)
  if (!day) {
    return <View className="flex-1 h-[40px] pt-1" />;
  }

  return (
    <TouchableOpacity
      className="flex-1 items-center justify-start h-[40px] pt-1"
      onPress={() => {
        if (onDayPress) onDayPress(day);
      }}
      activeOpacity={0.7}
    >
      <Text
        className={`text-base ${
          isToday
            ? 'bg-indigo-600 text-white rounded-full w-8 h-8 text-center leading-8'
            : 'text-gray-800'
        }`}
      >
        {day}
      </Text>

      {/* Avatars or initials below the date */}
      {avatarsWithInitials.length > 0 && (
        <View className="mt-1 flex-row">
          {avatarsWithInitials.slice(0, 3).map(({ avatar, initials }, idx) =>
            avatar ? (
              <Image
                key={avatar + idx}
                source={{ uri: avatar }}
                className="w-6 h-6 rounded-full border border-white -ml-2"
                style={{ marginLeft: idx === 0 ? 0 : -10 }}
              />
            ) : (
              <View
                key={'initials-' + idx}
                className="w-6 h-6 rounded-full bg-gray-400 border border-white -ml-2 items-center justify-center"
                style={{ marginLeft: idx === 0 ? 0 : -10 }}
              >
                <Text className="text-white font-bold text-xs">{initials}</Text>
              </View>
            )
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}
