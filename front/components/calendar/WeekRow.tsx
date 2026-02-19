// WeekRow.tsx
import React from 'react';
import { View } from 'react-native';
import DayCell from './DayCell';

export default function WeekRow({
  days,
  weekIndex,
  monthDate,
  eventsByDate,
  onDayPress,
}: {
  days: (Date | null)[];
  weekIndex: number;
  monthDate: Date;
  eventsByDate: Record<string, { avatar: string | null; initials: string }[]>;
  onDayPress?: (dateKey: string) => void;
}) {
  return (
    <View className="flex-row">
      {days.map((date, col) => {
        const isToday =
          date &&
          date.getDate() === new Date().getDate() &&
          date.getMonth() === new Date().getMonth() &&
          date.getFullYear() === new Date().getFullYear();

        function getLocalDateKeyFromDate(date: Date) {
          const year = date.getFullYear();
          const month = (date.getMonth() + 1).toString().padStart(2, '0');
          const day = date.getDate().toString().padStart(2, '0');
          return `${year}-${month}-${day}`;
        }

        const dateKey = date ? getLocalDateKeyFromDate(date) : '';

        const avatarsWithInitials = eventsByDate[dateKey] || [];


        return (
          <DayCell
            key={`${weekIndex}-${col}`}
            day={date?.getDate() ?? null}
            isToday={!!isToday}
            avatarsWithInitials={avatarsWithInitials}
            onDayPress={() => {
              if (onDayPress && date) {
                const dateKey = date.toISOString().split('T')[0];
                onDayPress(dateKey);
              }
            }}
          />
        );
      })}
    </View>
  );
}
