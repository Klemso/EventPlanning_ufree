// hooks/events/useEvents.ts
import { useCallback, useState } from 'react';
import { fetchMyEvents, transformApiEventsToDateGroups } from '../../services/events';
import { DateGroup } from '../../types/events';

export const useEvents = (token: string | null, currentUserId: string | null) => {
  const [events, setEvents] = useState<DateGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchEvents = useCallback(async (isRefresh = false) => {
    if (!token) {
      console.log('❌ Missing token');
      if (!isRefresh) setLoading(false);
      return;
    }

    try {
      console.log('🔥 Fetching my events (owned + participating)...');
      
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      
      // Fetch only events where user is owner or participant
      const apiEvents = await fetchMyEvents(token);
      
      // Transform API data to UI format
      const transformedEvents = await transformApiEventsToDateGroups(apiEvents, token);
      console.log('🔥 Transformed events:', transformedEvents);
      setEvents(transformedEvents);
      
    } catch (error) {
      console.log('❌ Error fetching events:', error);
      setEvents([]);
    } finally {
      if (isRefresh) {
        setRefreshing(false);
      } else {
        setLoading(false);
      }
    }
  }, [token]);

  const refreshEvents = useCallback(() => {
    fetchEvents(true);
  }, [fetchEvents]);

  return {
    events,
    loading,
    refreshing,
    fetchEvents,
    refreshEvents
  };
};
