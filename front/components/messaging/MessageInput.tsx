// components/messaging/MessageInput.tsx
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface MessageInputProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  disabled?: boolean;
  placeholder?: string;
}

/**
 * MessageInput Component
 * 
 * Text input with send button for composing messages.
 */
export default function MessageInput({ 
  value, 
  onChangeText, 
  onSend, 
  disabled = false,
  placeholder = "Type a message..."
}: MessageInputProps) {
  const canSend = value.trim().length > 0 && !disabled;
  const insets = useSafeAreaInsets();

  return (
    <View 
      className="flex-row items-end px-4 py-3 bg-white gap-3 border-t border-gray-100"
      style={{ paddingBottom: Math.max(insets.bottom, 12) }}
    >
      <TextInput
        className="flex-1 border border-gray-200 rounded-2xl px-4 py-2.5 max-h-24 text-base bg-gray-50"
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        multiline
        maxLength={1000}
        editable={!disabled}
      />
      
      <TouchableOpacity 
        className={`w-10 h-10 rounded-2xl justify-center items-center ${
          canSend ? 'bg-blue-50' : 'bg-gray-50'
        }`}
        onPress={onSend}
        disabled={!canSend}
      >
        <Ionicons 
          name="send" 
          size={20} 
          color={canSend ? '#007AFF' : '#999'} 
        />
      </TouchableOpacity>
    </View>
  );
}
