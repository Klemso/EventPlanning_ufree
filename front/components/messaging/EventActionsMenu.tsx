// components/messaging/EventActionsMenu.tsx
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Pressable, Text, TouchableOpacity, View } from 'react-native';

interface EventActionsMenuProps {
  visible: boolean;
  onClose: () => void;
  isOwner: boolean; // New prop to determine menu type
  onEdit?: () => void; // Optional for owners only
  onDelete?: () => void; // Optional for owners only  
  onLeave?: () => void; // Optional for participants
}

/**
 * EventActionsMenu Component
 * 
 * Conditional dropdown modal showing different options based on user role:
 * - Event Owner: Edit Event, Delete Event
 * - Participant: Leave Event, Mute Notifications (future)
 */
export default function EventActionsMenu({ 
  visible, 
  onClose, 
  isOwner,
  onEdit, 
  onDelete,
  onLeave
}: EventActionsMenuProps) {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable 
        className="flex-1 bg-black/30 justify-start items-end pt-24 pr-4"
        onPress={onClose}
      >
        <View className="bg-white rounded-lg min-w-[150px] shadow-lg">
          {isOwner ? (
            // Owner menu: Edit and Delete
            <>
              <TouchableOpacity 
                className="flex-row items-center px-4 py-3 gap-3"
                onPress={onEdit}
              >
                <Ionicons name="pencil-outline" size={20} color="#333" />
                <Text className="text-base text-gray-800">Edit Event</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                className="flex-row items-center px-4 py-3 gap-3 border-t border-gray-200"
                onPress={onDelete}
              >
                <Ionicons name="trash-outline" size={20} color="#ff4757" />
                <Text className="text-base text-red-500">Delete Event</Text>
              </TouchableOpacity>
            </>
          ) : (
            // Participant menu: Leave Event
            <>
              <TouchableOpacity 
                className="flex-row items-center px-4 py-3 gap-3"
                onPress={onLeave}
              >
                <Ionicons name="exit-outline" size={20} color="#ff4757" />
                <Text className="text-base text-red-500">Leave Event</Text>
              </TouchableOpacity>
              
              {/* Future: Add mute notifications option */}
              {/* <TouchableOpacity 
                className="flex-row items-center px-4 py-3 gap-3 border-t border-gray-200"
                onPress={onMute}
              >
                <Ionicons name="notifications-off-outline" size={20} color="#333" />
                <Text className="text-base text-gray-800">Mute Notifications</Text>
              </TouchableOpacity> */}
            </>
          )}
        </View>
      </Pressable>
    </Modal>
  );
}
