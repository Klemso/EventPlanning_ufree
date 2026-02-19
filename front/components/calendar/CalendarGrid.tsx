import React from 'react';
import { View } from 'react-native';
import WeekRow from './WeekRow';

export default function CalendarGrid({
  weeks,
  eventsByDate,
  today,
  onDayPress,
}: {
  weeks: (Date | null)[][];
  eventsByDate: Record<string, { avatar: string | null; initials: string }[]>;
  today: Date;
  onDayPress?: (dateKey: string) => void;
}) {
  return (
    <View className="flex-1 justify-between">
      {weeks.map((week, index) => (
        <WeekRow
          key={`week-${index}`}
          days={week}
          weekIndex={index}
          monthDate={today}
          eventsByDate={eventsByDate}
          onDayPress={onDayPress}
        />
      ))}
    </View>
  );
}
