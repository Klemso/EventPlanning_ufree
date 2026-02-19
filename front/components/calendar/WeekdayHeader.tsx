// WeekdayHeader.tsx
import React from 'react';
import { View, Text } from 'react-native';

export default function WeekdayHeader() {
  return (
    <View className="flex-row mt-4 px-2 mb-3">
      {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
        <Text key={d} className="flex-1 text-center text-gray-600 text-sm">
          {d}
        </Text>
      ))}
    </View>
  );
}
