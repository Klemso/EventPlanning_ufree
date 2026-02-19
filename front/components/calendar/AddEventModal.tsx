import React, { useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, Image, Switch } from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import * as SecureStore from 'expo-secure-store';
import { API_BASE } from '../../api';
import CalendarPicker from 'react-native-calendar-picker';
import { useUser } from '../../context/UserContext';
import { useRouter } from 'expo-router';

interface AddEventModalProps {
  visible: boolean;
  onClose: () => void;
  onEventCreated: () => void;
}

export const AddEventModal: React.FC<AddEventModalProps> = ({
  visible,
  onClose,
  onEventCreated,
}) => {
  const user = useUser();
  const avatar = user?.avatar ?? null;
  const userName = user?.userName ?? 'Unknown';
  const [isPrivate, setIsPrivate] = useState(false);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState<Date>(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [details, setDetails] = useState('');
  const [location, setLocation] = useState('');
  const router = useRouter();

  const handleTimeConfirm = (selectedTime: Date) => {
    // Combine the selected date with the new time
    const newDateTime = new Date(date);
    newDateTime.setHours(selectedTime.getHours());
    newDateTime.setMinutes(selectedTime.getMinutes());
    newDateTime.setSeconds(0);
    newDateTime.setMilliseconds(0);
    setDate(newDateTime);
    setShowTimePicker(false);
  };

  const handlePublish = async () => {
    if (!title || !date || !location) return;
    try {
      const token = await SecureStore.getItemAsync('accessToken');
      if (!token) throw new Error('Not authenticated');

      // Use the selected datetime directly (no need to force UTC noon)
      const response = await fetch(`${API_BASE}/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          date: date.toISOString(), // Send the complete datetime
          location,
          body: details,
          isPrivate,
          participantIds: [],
          publicParticipantIds: [],
          privateParticipantIds: []
        }),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || 'Could not create event');
      }

      const { data: newEvent } = await response.json();

      setTitle('');
      setDate(new Date());
      setDetails('');
      setLocation('');
      onClose();
      onEventCreated();

      if (newEvent && newEvent.id) {
        router.push(`/messaging/messageScreen?eventId=${newEvent.id}`);
      }
    } catch (err: any) {
      alert(err.message || 'Event creation failed');
    }
  };

  const handleCancel = () => {
    setTitle('');
    setDate(new Date());
    setDetails('');
    onClose();
    onEventCreated();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View className="flex-1 bg-black/40 justify-center items-center">
        <View className="bg-white rounded-2xl p-6 w-11/12 shadow-lg">

          {/* Avatar + Name row */}
          <View className="flex-row items-center mb-4">
            {avatar ? (
              <Image
                source={{ uri: avatar }}
                className="w-16 h-16 rounded-full mr-3"
                resizeMode="cover"
              />
            ) : (
              <View className="w-16 h-16 rounded-full bg-gray-300 mr-3 items-center justify-center">
                <Text className="text-2xl font-bold text-white">
                  {userName ? userName.charAt(0).toUpperCase() : '?'}
                </Text>
              </View>
            )}
            <Text className="text-lg font-semibold">{userName}</Text>
          </View>

          {/* Event Title */}
          <Text className="text-lg font-semibold mb-2 text-gray-800">Event Title</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Enter title"
            className="border border-gray-300 rounded-xl px-4 py-3 mb-4 bg-gray-100 text-base text-gray-900"
            placeholderTextColor="#888"
          />

          {/* Date and Time Section */}
          <Text className="text-lg font-semibold mb-2 text-gray-800">Date & Time</Text>
          
          {/* Date Selection */}
          <TouchableOpacity
            className="flex-row items-center border border-gray-300 rounded-xl px-4 py-3 mb-2 bg-gray-100"
            onPress={() => setShowPicker(true)}
            activeOpacity={0.7}
          >
            <Text className="text-base text-gray-900">
              Date: {date ? date.toLocaleDateString() : 'Select a date'}
            </Text>
          </TouchableOpacity>

          {/* Time Selection */}
          <TouchableOpacity
            className="flex-row items-center border border-gray-300 rounded-xl px-4 py-3 mb-4 bg-gray-100"
            onPress={() => setShowTimePicker(true)}
            activeOpacity={0.7}
          >
            <Text className="text-base text-gray-900">
              Time: {date.toLocaleTimeString('en-US', { 
                hour: 'numeric', 
                minute: '2-digit',
                hour12: true 
              })}
            </Text>
          </TouchableOpacity>

          {/* Calendar Picker Modal */}
          <Modal visible={showPicker} transparent animationType="fade">
            <View className="flex-1 bg-black/40 justify-center items-center">
              <View className="bg-white rounded-2xl p-4">
                <CalendarPicker
                  minDate={new Date()}
                  onDateChange={(selected) => {
                    setShowPicker(false);
                    let jsDate;
                    if (selected instanceof Date) {
                      jsDate = selected;
                    } else if (selected && typeof selected.toDate === 'function') {
                      jsDate = selected.toDate();
                    }
                    if (jsDate) {
                      // Preserve existing time when date changes
                      jsDate.setHours(date.getHours());
                      jsDate.setMinutes(date.getMinutes());
                      jsDate.setSeconds(0);
                      jsDate.setMilliseconds(0);
                      setDate(jsDate);
                    }
                  }}
                  selectedStartDate={date}
                  width={320}
                  todayBackgroundColor="#3EB489"
                  selectedDayColor="#3EB489"
                  selectedDayTextColor="#fff"
                />
                <TouchableOpacity
                  className="mt-2 px-5 py-2 bg-gray-200 rounded-xl items-center"
                  onPress={() => setShowPicker(false)}
                >
                  <Text className="text-gray-800">Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

          {/* Time Picker Modal */}
          <DateTimePickerModal
            isVisible={showTimePicker}
            mode="time"
            onConfirm={handleTimeConfirm}
            onCancel={() => setShowTimePicker(false)}
            is24Hour={false}
          />

          {/* Location */}
          <Text className="text-lg font-semibold mb-2 text-gray-800">Location</Text>
          <TextInput
            value={location}
            onChangeText={setLocation}
            placeholder="e.g. Nice, Cannes, Monaco"
            className="border border-gray-300 rounded-xl px-4 py-3 mb-4 bg-gray-100 text-base text-gray-900"
            placeholderTextColor="#888"
          />

          {/* Details */}
          <Text className="text-lg font-semibold mb-2 text-gray-800">Details</Text>
          <TextInput
            value={details}
            onChangeText={setDetails}
            placeholder="e.g. Dont forget to bring water"
            multiline
            className="border border-gray-300 rounded-xl px-4 py-3 mb-4 bg-gray-100 text-base text-gray-900 h-32"
            placeholderTextColor="#888"
            style={{ textAlignVertical: 'top' }}
          />

          {/* Private Switch */}
          <View className="flex-row items-center mb-4">
            <Text className="text-base mr-3">Private</Text>
            <Switch
              value={isPrivate}
              onValueChange={setIsPrivate}
            />
          </View>

          {/* Buttons */}
          <View className="flex-row justify-end space-x-3 gap-2">
            <TouchableOpacity
              className="bg-gray-300 rounded-xl px-5 py-2"
              onPress={handleCancel}
            >
              <Text className="text-gray-800 font-medium">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="bg-[#84C7AE] rounded-xl px-5 py-2"
              onPress={handlePublish}
            >
              <Text className="text-white font-semibold">Publish</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};
