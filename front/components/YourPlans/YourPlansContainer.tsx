import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import SectionHeader from '../ui/SectionHeader';
import EventCard from './EventCard';

import { useEvents } from '../../hooks/events';
import { useAuth } from '../../hooks/messaging';

/**
 * YourPlansContainer Component
 * 
 * Main container for the YourPlans screen that orchestrates:
 * - Authentication state
 * - Events data management
 * - UI state and navigation
 * 
 * Displays a chronological list of events that the user is attending,
 * fetched from the backend API. Events are grouped by date and show
 * creator info, event details, and unread message notifications.
 */
export default function YourPlansContainer() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  
  
  // Custom hooks
  const { token, isLoading: authLoading } = useAuth();
  const { events, loading, refreshing, fetchEvents, refreshEvents } = useEvents(token, null);
  
  // Fetch events when auth is ready
  useEffect(() => {
    if (!authLoading && token) {
      fetchEvents();
    }
  }, [authLoading, token, fetchEvents]);
  
  /**
   * Handle event card press - navigate to messaging screen
   */
  const handleEventPress = (eventId: string) => {
    router.push(`/messaging/messageScreen?eventId=${eventId}`);
  };

  /**
   * Handle pull-to-refresh
   */
  const onRefresh = () => {
    refreshEvents();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F6FBF9' }}>
      <SectionHeader title="Plans" />
      <View className="flex-1 px-4">
        <ScrollView 
          className="flex-1" 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#3EB489"
              colors={['#3EB489']}
            />
          }
        >
          {/* Show loading state */}
          {(loading || authLoading) && (
            <View className="flex-1 justify-center items-center pt-16">
              <Text className="text-base text-gray-500 mb-2">🔄 Loading events...</Text>
            </View>
          )}
          
          {/* Show events when loaded */}
          {!loading && !authLoading && events.map((dateGroup) => (
            <View key={dateGroup.id} className="mb-6">
              {/* Date header (e.g., Today, Tomorrow, Dec 28, 2024) */}
              <Text className="text-lg font-semibold text-gray-800 mb-3 ml-1">
                {dateGroup.date}
              </Text>
              
              {/* Event cards for this date */}
              {dateGroup.events.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onPress={() => handleEventPress(event.id)}
                />
              ))}
            </View>
          ))}
          
          {/* Empty state when no events are available */}
          {!loading && !authLoading && events.length === 0 && (
            <View className="flex-1 justify-center items-center pt-16">
              <Text className="text-base text-gray-500 mb-2">💬 No upcoming events</Text>
              <Text className="text-sm text-gray-400 text-center">
                Events you're attending will appear here
              </Text>
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
