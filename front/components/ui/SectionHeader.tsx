import React from 'react';
import { View, Text, TextProps, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type SectionHeaderProps = {
  title: string;
  right?: React.ReactNode;
  className?: string;
  style?: ViewStyle;
} & Omit<TextProps, 'style'>;

export default function SectionHeader({
  title,
  right,
  className = '',
  style,
  ...textProps
}: SectionHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className={`w-full flex-row justify-between items-center px-4 ${className}`}
    >
      <Text
        className="text-3xl text-black"
        {...textProps}
      >
        <Text className="font-bold">Your </Text>
        <Text className="font-normal">{title}</Text>
      </Text>
      {right}
    </View>
  );
}
