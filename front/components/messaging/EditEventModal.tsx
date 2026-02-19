// components/messaging/EditEventModal.tsx
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { EventDetails } from '../../types/messaging';

interface EditEventModalProps {
  visible: boolean;
  event: EventDetails;
  onClose: () => void;
  onSave: (updatedEvent: EventDetails) => void;
}

/**
 * EditEventModal Component
 * 
 * Modal for editing event details including title, time, and location.
 */
export default function EditEventModal({
  visible,
  event,
  onClose,
  onSave
}: EditEventModalProps) {
  const [title, setTitle] = useState(event.title);
  const [body, setBody] = useState(event.body || ''); // Add body state
  const [time, setTime] = useState(event.time);
  const [location, setLocation] = useState(event.location);

  // Reset fields when modal opens with new event
  useEffect(() => {
    setTitle(event.title);
    setBody(event.body || '');
    setTime(event.time);
    setLocation(event.location);
  }, [event, visible]);

  const handleSave = () => {
    if (!title.trim() || !time.trim() || !location.trim()) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const updatedEvent: EventDetails = {
      ...event,
      title: title.trim(),
      body: body.trim(), // Include body in update
      time: time.trim(),
      location: location.trim()
    };

    onSave(updatedEvent);
    onClose();
  };

  const handleCancel = () => {
    // Reset to original values
    setTitle(event.title);
    setBody(event.body || '');
    setTime(event.time);
    setLocation(event.location);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={handleCancel}
    >
      <KeyboardAvoidingView 
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <Pressable 
          className="flex-1 justify-end"
          onPress={handleCancel}
        >
          <Pressable 
            className="bg-white border border-background-dark rounded-t-3xl p-6 min-h-[400px] max-h-[80%]"
            onPress={(e) => e.stopPropagation()}
          >
          {/* Header */}
          <View className="flex-row items-center justify-between mb-6">
            <Text className="text-xl font-bold text-background-dark">
              Edit Event
            </Text>
            <TouchableOpacity 
              className="p-2 -mr-2"
              onPress={handleCancel}
            >
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
            {/* Event Title */}
            <View className="mb-6">
              <Text className="text-base font-semibold text-gray-700 mb-2">
                Event Title
              </Text>
              <TextInput
                className="border border-gray-200 rounded-xl px-4 py-3 text-base bg-background-light"
                value={title}
                onChangeText={setTitle}
                placeholder="Enter event title"
                maxLength={100}
              />
            </View>

            {/* Event Description */}
            <View className="mb-6">
              <Text className="text-base font-semibold text-gray-700 mb-2">
                Description
              </Text>
              <TextInput
                className="border border-gray-200 rounded-xl px-4 py-3 text-base bg-background-light"
                value={body}
                onChangeText={setBody}
                placeholder="Enter event description (optional)"
                maxLength={500}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            {/* Event Time */}
            <View className="mb-6">
              <Text className="text-base font-semibold text-gray-700 mb-2">
                Time
              </Text>
              <TextInput
                className="border border-gray-200 rounded-xl px-4 py-3 text-base bg-background-light"
                value={time}
                onChangeText={setTime}
                placeholder="e.g., 14:30 or 2:30 PM"
                maxLength={20}
              />
            </View>

            {/* Event Location */}
            <View className="mb-8">
              <Text className="text-base font-semibold text-gray-700 mb-2">
                Location
              </Text>
              <TextInput
                className="border border-gray-200 rounded-xl px-4 py-3 text-base bg-background-light"
                value={location}
                onChangeText={setLocation}
                placeholder="Enter event location"
                maxLength={200}
                multiline
                numberOfLines={2}
              />
            </View>
          </ScrollView>

          {/* Action Buttons */}
          <View className="flex-row gap-3 pt-4 border-t border-gray-100">
            <TouchableOpacity 
              className="flex-1 bg-background-light rounded-xl py-4 items-center"
              onPress={handleCancel}
            >
              <Text className="text-base font-semibold text-gray-600">
                Cancel
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              className="flex-1 bg-background-dark rounded-xl py-4 items-center"
              onPress={handleSave}
            >
              <Text className="text-base font-semibold text-white">
                Save Changes
              </Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
