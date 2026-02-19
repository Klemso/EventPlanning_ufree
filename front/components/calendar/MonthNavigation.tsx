// components/calendar/MonthNavigation.tsx
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { ArrowLeft, ArrowRight } from './NavigationArrows';

const monthNames = [
  'January', 'February', 'March',    'April',
  'May',     'June',     'July',     'August',
  'September','October', 'November','December',
];

type Props = {
  date: Date;
  onPrev(): void;
  onNext(): void;
};

export default function MonthNavigation({ date, onPrev, onNext }: Props) {
  const month = monthNames[date.getUTCMonth()];
  const year = date.getUTCFullYear().toString();
  
  return (
    <View className="w-full px-4 pt-4">
      {/* Subtitle */}
    <Text className="font-mono text-sm text-gray-500 text-center mb-6 mt-2">
        See what your friends are doing…
      </Text>

      {/* Main row: arrows + label */}
      <View className="flex-row items-center justify-between px-4 mb-3">
        <TouchableOpacity
          onPress={onPrev}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <ArrowLeft />
        </TouchableOpacity>

       <View className="flex-row items-baseline space-x-1 gap-4">
        <Text className="text-4xl font-bold text-gray-800">
          {month}
        </Text>
        <Text className="text-4xl text-gray-800">
          {year}
        </Text>
      </View>

        <TouchableOpacity
          onPress={onNext}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <ArrowRight />
        </TouchableOpacity>
      </View>
    </View>
  );
}
