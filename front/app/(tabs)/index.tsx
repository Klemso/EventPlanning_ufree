import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StatusBar,
  Text,
  View,
  RefreshControl,
} from 'react-native';
import { SafeAreaView as RNASafeAreaView } from 'react-native-safe-area-context';
import * as SecureStore from 'expo-secure-store';
import { API_BASE } from '../../api';

import { AddEventButton } from '../../components/buttons/AddEventButton';
import CalendarGrid from '../../components/calendar/CalendarGrid';
import MonthNavigation from '../../components/calendar/MonthNavigation';
import WeekdayHeader from '../../components/calendar/WeekdayHeader';
import { buildWeeks, nextMonth, prevMonth } from '../../utils/calendar';
import ExpandableEventCard from '../../components/calendar/ExpandableEventCardWrapper';

const screenWidth = Dimensions.get('window').width;
const screenHeight = Dimensions.get('window').height;
const calendarHeight = screenHeight * 0.55;

export default function HomeScreen() {
  const [currentDate, setCurrentDate] = useState(() => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
});
  const [activePage, setActivePage] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  // Event Selecting
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Events data state
  const [events, setEvents] = useState<any[]>([]);

  // Loading states
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Trigger to refresh data after adding events
  const [refreshFlag, setRefreshFlag] = useState(0);

  // Build weeks array for current month (calendar grid)
  const weeks = useMemo(() => buildWeeks(currentDate), [currentDate]);

  // Scroll handler for horizontal paging dots
  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / screenWidth);
    setActivePage(index);
  };

  // Navigation for month change
  const handlePrev = () => setCurrentDate(prev => 
  new Date(Date.UTC(prev.getUTCFullYear(), prev.getUTCMonth() - 1, 1))
);
const handleNext = () => setCurrentDate(prev => 
  new Date(Date.UTC(prev.getUTCFullYear(), prev.getUTCMonth() + 1, 1))
);

  // Calculate first and last day of month for API range
  const getMonthRange = (date: Date) => {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const startDate = new Date(Date.UTC(year, month, 1));
  const endDate = new Date(Date.UTC(year, month + 1, 1));
  return {
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
  };
};

  function getLocalDateKey(dateString: string) {
  const date = new Date(dateString);
  const year = date.getUTCFullYear();
  const month = (date.getUTCMonth() + 1).toString().padStart(2, '0');
  const day = date.getUTCDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}


  const handleDayPress = (dateKey: string) => {
  setSelectedDate(dateKey);
  setActivePage(1);
  scrollRef.current?.scrollTo({ x: screenWidth, animated: true });
};


  // Group events by date string for rendering list
  function groupEventsByDate(events: any[]) {
    const map: Record<string, any[]> = {};
    for (const event of events) {
      const dateKey = getLocalDateKey(event.date);
      if (!map[dateKey]) map[dateKey] = [];
      map[dateKey].push(event);
    }
    return map;
  }

  // Unified fetchEvents function supporting initial load and pull-to-refresh
  const fetchEvents = async (isRefresh = false) => {
    const token = await SecureStore.getItemAsync('accessToken');
    if (!token) return;

    const { startDate, endDate } = getMonthRange(currentDate);
    console.log('Fetching events for:', startDate, endDate);

    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const response = await fetch(`${API_BASE}/events/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ startDate, endDate }),
      });

      if (!response.ok) {
        console.warn('Failed to fetch events:', response.status);
        return;
      }

      const data = await response.json();
      const apiEvents = data.data || [];

      // Enrich with user info (name, avatar)
      const uniqueUserIds = Array.from(new Set(apiEvents.map((e: any) => String(e.ownerId)))) as string[];
      const userInfo: Record<string, { name: string; avatar: string | null }> = {};

      await Promise.all(
        uniqueUserIds.map(async (userId) => {
          try {
            const res = await fetch(`${API_BASE}/user?id=${encodeURIComponent(userId)}`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
              const user = (await res.json()).user;
              userInfo[userId] = {
                name: user.username || user.email || 'Unknown',
                avatar: user.photo || null,
              };
            } else {
              userInfo[userId] = { name: 'Unknown', avatar: null };
            }
          } catch {
            userInfo[userId] = { name: 'Unknown', avatar: null };
          }
        })
      );

      // Map creator info to events
      const hydratedEvents = apiEvents.map((e: any) => ({
        ...e,
        creatorName: userInfo[e.ownerId]?.name ?? 'Unknown',
        creatorAvatar: userInfo[e.ownerId]?.avatar ?? null,
      }));

      setEvents(hydratedEvents);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      if (isRefresh) setRefreshing(false);
      else setLoading(false);
    }
  };

  // Initial fetch and re-fetch on date or refreshFlag change
  useEffect(() => {
    fetchEvents();
    if (activePage === 0) {
      const intervalId = setInterval(() => {
        fetchEvents(true);
      }, 3000); 
      return () => clearInterval(intervalId);
    }
  }, [currentDate, activePage]);

  // Pull-to-refresh handler calls fetchEvents with isRefresh=true
  const onRefresh = () => fetchEvents(true);

  // Prepare map of events for calendar grid (avatars + initials)
  const eventsByDate = useMemo(() => {
  const map: Record<string, { avatar: string | null; initials: string }[]> = {};

  for (const event of events) {
    const dateKey = getLocalDateKey(event.date);

    if (!map[dateKey]) {
      map[dateKey] = [];
    }

    const initials = event.creatorName
      ? event.creatorName
          .split(' ')
          .map((n) => n[0])
          .join('')
          .toUpperCase()
      : '?';

    const exists = map[dateKey].some(
      (item) => item.avatar === event.creatorAvatar && item.initials === initials
    );

    if (!exists) {
      map[dateKey].push({ avatar: event.creatorAvatar, initials });
    }
  }

  return map;
}, [events]);

  // Helper to format dates for event list header
    const formatDateLabel = (dateString: string): string => {
      const date = new Date(`${dateString}T12:00:00Z`);
      const today = new Date();
      
      const todayUTC = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
      const tomorrowUTC = new Date(todayUTC);
      tomorrowUTC.setUTCDate(todayUTC.getUTCDate() + 1);

      if (date.getTime() === todayUTC.getTime()) return 'Today';
      if (date.getTime() === tomorrowUTC.getTime()) return 'Tomorrow';

      return date.toLocaleDateString('en-US', {
      timeZone: 'UTC',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <RNASafeAreaView className="flex-1 bg-background-light">
      <StatusBar barStyle="dark-content" />

      <MonthNavigation date={currentDate} onPrev={handlePrev} onNext={handleNext} />

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={{ flex: 1 }}
      >
        {/* Calendar Grid Page */}
        <View style={{ width: screenWidth }} className="px-2">
          <WeekdayHeader />
          <View style={{ height: calendarHeight }}>
            <CalendarGrid 
            weeks={weeks} 
            eventsByDate={eventsByDate} 
            today={new Date()}
            onDayPress={handleDayPress}
             />
          </View>
        </View>

        {/* Event List Page */}
        <View style={{ width: screenWidth, flex: 1 }}>
          <ScrollView
            contentContainerStyle={{ paddingBottom: 0 }}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            <View className="px-4 pb-16">
              {events.length === 0 ? (
                <View className="flex-1 items-center justify-center mt-20">
                  <Text className="text-gray-500 text-lg font-medium">No events for this month</Text>
                </View>
              ) : (
                Object.entries(groupEventsByDate(events)).map(([date, eventsForDate]) => (
                  <View key={date} className="mb-6">
                    <Text className="text-xl font-bold text-gray-800 mb-3">{formatDateLabel(date)}</Text>
                    {eventsForDate.map((event) => (
                      <ExpandableEventCard key={event.id} event={event} />
                    ))}
                  </View>
                ))
              )}
            </View>
          </ScrollView>
        </View>
      </ScrollView>
      {/* Pagination Dots */}
      <View className="absolute bottom-[120px] left-0 right-0 flex-row justify-center gap-4">
        {[0, 1].map((index) => (
          <View
            key={index}
            style={{ width: 10, height: 10, borderRadius: 5 }}
            className={activePage === index ? 'bg-[#84C7AE]' : 'bg-gray-300'}
          />
        ))}
      </View>

      <AddEventButton onEventCreated={() => setRefreshFlag((f) => f + 1)} />
    </RNASafeAreaView>
  );
}
