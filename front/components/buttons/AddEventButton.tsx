import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { AddEventModal } from '../calendar/AddEventModal';

interface AddEventButtonProps {
  onEventCreated: () => void;
}

export const AddEventButton: React.FC<AddEventButtonProps> = ({ onEventCreated }) => {
  const [showModal, setShowModal] = useState(false);
  
  return (
    <>
      {/* Floating Add Button with Gradient Border */}
      <View className="absolute bottom-32 right-6 z-20">
          <TouchableOpacity
            className="w-14 h-14 rounded-full bg-[#84C7AE] justify-center items-center shadow-xl active:scale-90"
            activeOpacity={0.85}
            onPress={() => setShowModal(true)}
            style={{
              elevation: 12,
            }}
          >
            <Text className="text-white text-4xl font-light" style={{ lineHeight: 44 }}>
              +
            </Text>
          </TouchableOpacity>
      </View>

      {/* Modal for Creating Event */}
      <AddEventModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        onEventCreated={() => {
          setShowModal(false);
          onEventCreated();  
        }}
      />
    </>
  );
};
