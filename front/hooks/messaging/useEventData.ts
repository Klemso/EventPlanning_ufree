// hooks/messaging/useEventData.ts
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import {
    deleteEvent,
    fetchEventById,
    fetchUsersByIds,
    transformEventData,
    transformParticipants,
    updateEvent,
    UpdateEventRequest
} from '../../services/messaging';
import { EventDetails } from '../../types/messaging';

export const useEventData = (token: string | null) => {
  const router = useRouter();
  const [currentEvent, setCurrentEvent] = useState<EventDetails | null>(null);
  const [originalEventData, setOriginalEventData] = useState<any>(null);
  const [participants, setParticipants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEventData = async (eventId: string, currentUserId: string) => {
    if (!token) {
      setError('No access token found');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Fetch event details
      const eventData = await fetchEventById(eventId, token);
      const event = eventData.data;
      
      console.log('🔍 Event data received:', event);
      console.log('🔍 Event participantIds:', event.participantIds);
      
      // Store original event data for later use
      setOriginalEventData(event);
      
      // Transform to EventDetails format
      const eventDetails = transformEventData(event);
      setCurrentEvent(eventDetails);

      // Fetch participants if there are any
      if (event.participantIds && event.participantIds.length > 0) {
        console.log('🔍 Fetching participants for IDs:', event.participantIds);
        
        try {
          const participantsData = await fetchUsersByIds(event.participantIds, token);
          console.log('🔍 Participants data received:', participantsData);
          
          if (participantsData.users) {
            const formattedParticipants = transformParticipants(participantsData.users);
            console.log('🔍 Formatted participants:', formattedParticipants);
            setParticipants(formattedParticipants);
          } else {
            console.log('❌ No users array in participants response');
            setParticipants([]);
          }
        } catch (participantsError) {
          console.log('❌ Error fetching participants:', participantsError);
          setParticipants([]);
        }
      } else {
        console.log('🔍 No participants to fetch (empty participantIds)');
        setParticipants([]);
      }

      return event;
    } catch (err) {
      console.log('❌ Error fetching event data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load event');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEvent = async (updatedEvent: EventDetails) => {
    if (!token || !originalEventData) {
      Alert.alert('Error', 'Missing required data for update');
      return;
    }

    try {
      // Parse the original date and update only the time portion
      const originalDate = new Date(originalEventData.date);
      const [hours, minutes] = updatedEvent.time.split(':');
      
      // Create new date with updated time but preserve original date
      const updatedDate = new Date(originalDate);
      updatedDate.setHours(parseInt(hours, 10));
      updatedDate.setMinutes(parseInt(minutes, 10));
      updatedDate.setSeconds(0);
      updatedDate.setMilliseconds(0);

      const requestBody: UpdateEventRequest = {
        eventId: updatedEvent.id,
        title: updatedEvent.title,
        body: updatedEvent.body,
        location: updatedEvent.location,
        date: updatedDate.toISOString()
      };

      console.log('🔍 Sending update request with body:', requestBody);

      const result = await updateEvent(requestBody, token);
      console.log('🔍 Update event result:', result);
      
      if (result.success) {
        setCurrentEvent(updatedEvent);
        Alert.alert('Success', 'Event updated successfully');
        // Refresh data to get latest from server
        if (currentEvent) {
          await fetchEventData(currentEvent.id, ''); // userId not needed for this call
        }
      } else {
        throw new Error(result.message || 'Failed to update event');
      }
    } catch (error) {
      console.log('❌ Error updating event:', error);
      Alert.alert('Error', 'Failed to update event. Please try again.');
    }
  };

  const handleDeleteEvent = async () => {
    if (!token || !currentEvent) {
      Alert.alert('Error', 'Missing required data for deletion');
      return;
    }

    Alert.alert(
      'Delete Event',
      'Are you sure you want to delete this event? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await deleteEvent({ eventId: currentEvent.id }, token);
              
              if (result.success) {
                Alert.alert('Success', 'Event deleted successfully', [
                  { text: 'OK', onPress: () => router.back() }
                ]);
              } else {
                throw new Error(result.message || 'Failed to delete event');
              }
            } catch (error) {
              console.log('❌ Error deleting event:', error);
              Alert.alert('Error', 'Failed to delete event. Please try again.');
            }
          }
        }
      ]
    );
  };

  const handleLeaveEvent = async () => {
    Alert.alert(
      'Leave Event',
      'Are you sure you want to leave this event?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Leave', 
          style: 'destructive',
          onPress: async () => {
            try {
              // TODO: Implement leave event API call
              // For now, just show a success message and go back
              Alert.alert('Success', 'You have left the event', [
                { text: 'OK', onPress: () => router.back() }
              ]);
            } catch (error) {
              console.log('❌ Error leaving event:', error);
              Alert.alert('Error', 'Failed to leave event. Please try again.');
            }
          }
        }
      ]
    );
  };

  return {
    currentEvent,
    originalEventData,
    participants,
    loading,
    error,
    fetchEventData,
    handleSaveEvent,
    handleDeleteEvent,
    handleLeaveEvent
  };
};
