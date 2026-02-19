// services/events/transformationService.ts
import { DateGroup, Event } from '../../types/events';
import { ApiEvent, fetchEventUsersByIds } from './eventsService';

/**
 * Transform API events into DateGroup format for the UI
 */
export const transformApiEventsToDateGroups = async (
  apiEvents: ApiEvent[],
  token: string
): Promise<DateGroup[]> => {
  console.log('🔧 Transforming API events:', apiEvents);
  
  if (apiEvents.length === 0) {
    return [];
  }
  
  // Get all unique user IDs and fetch their details
  const uniqueUserIds = [...new Set(apiEvents.map(event => event.ownerId))];
  const userCache = await fetchEventUsersByIds(uniqueUserIds, token);
  
  // Group events by date
  const eventsByDate: { [key: string]: Event[] } = {};
  const dateKeyToActualDate: { [key: string]: Date } = {};
  
  apiEvents.forEach((apiEvent) => {
    const eventDate = new Date(apiEvent.date);
    const dateKey = formatDateKey(eventDate);
    
    // Store the actual date for proper sorting
    dateKeyToActualDate[dateKey] = eventDate;
    
    // Get user details from cache
    const ownerDetails = userCache[apiEvent.ownerId] || {
      name: 'Unknown User',
      avatar: 'https://i.pravatar.cc/150?img=3'
    };
    
    // Transform to UI event format
    const uiEvent: Event = {
      id: apiEvent.id,
      title: apiEvent.title,
      time: eventDate.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }),
      location: apiEvent.location,
      creatorAvatar: ownerDetails.avatar,
      creatorName: ownerDetails.name,
      unreadMessages: 0 // Default to 0 for now
    };
    
    if (!eventsByDate[dateKey]) {
      eventsByDate[dateKey] = [];
    }
    eventsByDate[dateKey].push(uiEvent);
  });
  
  // Convert to DateGroup array and sort
  const dateGroups: DateGroup[] = Object.entries(eventsByDate).map(([date, events], index) => ({
    id: `date-group-${index}`,
    date,
    events
  }));
  
  // Sort by date (Today first, then Tomorrow, then future dates)
  dateGroups.sort((a, b) => sortDateGroups(a, b, dateKeyToActualDate));
  
  console.log('🔧 Transformation complete:', dateGroups);
  return dateGroups;
};

/**
 * Format a date into a display key (Today, Tomorrow, or formatted date)
 */
const formatDateKey = (eventDate: Date): string => {
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  
  if (eventDate.toDateString() === today.toDateString()) {
    return 'Today';
  } else if (eventDate.toDateString() === tomorrow.toDateString()) {
    return 'Tomorrow';
  } else {
    // Format as "Dec 28, 2024"
    return eventDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }
};

/**
 * Sort date groups with Today first, Tomorrow second, then chronological order
 */
const sortDateGroups = (
  a: DateGroup,
  b: DateGroup,
  dateKeyToActualDate: { [key: string]: Date }
): number => {
  if (a.date === 'Today') return -1;
  if (b.date === 'Today') return 1;
  if (a.date === 'Tomorrow') return -1;
  if (b.date === 'Tomorrow') return 1;
  
  // For other dates, use actual date comparison
  const dateA = dateKeyToActualDate[a.date];
  const dateB = dateKeyToActualDate[b.date];
  return dateA.getTime() - dateB.getTime();
};
