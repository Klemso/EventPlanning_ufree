// data/mockEvents.ts
import { DateGroup } from '../types/events';

export const mockEvents: DateGroup[] = [
  {
    id: '1',
    date: 'Today',
    events: [
      {
        id: 'e1',
        title: '🏖️ Beach Party 🏐',
        time: '🕗 14:30',
        location: 'Cannes Beach',
        creatorAvatar: 'https://i.pravatar.cc/150?img=1',
        creatorName: 'Alice',
        unreadMessages: 3
      },
      {
        id: 'e2',
        title: 'Movie Night',
        time: '20:00',
        location: 'Downtown Cinema',
        creatorAvatar: 'https://i.pravatar.cc/150?img=2',
        creatorName: 'Bob',
        unreadMessages: 0
      },
      {
        id: 'e3',
        title: 'Late Night Gaming',
        time: '22:30',
        location: 'Mike\'s Apartment',
        creatorAvatar: 'https://i.pravatar.cc/150?img=8',
        creatorName: 'Mike',
        unreadMessages: 7
      }
    ]
  },
  {
    id: '2',
    date: 'Tomorrow',
    events: [
      {
        id: 'e5',
        title: 'Morning Coffee Run',
        time: '08:30',
        location: 'Central Café',
        creatorAvatar: 'https://i.pravatar.cc/150?img=5',
        creatorName: 'Emma',
        unreadMessages: 2
      },
      {
        id: 'e4',
        title: 'Birthday Celebration',
        time: '18:00',
        location: 'Restaurant Le Jardin',
        creatorAvatar: 'https://i.pravatar.cc/150?img=3',
        creatorName: 'Charlie',
        unreadMessages: 12
      }
    ]
  },
  {
    id: '3',
    date: 'July, 15th, 2025',
    events: [
      {
        id: 'e6',
        title: 'Hiking Adventure',
        time: '09:00',
        location: 'Blue Mountains Trail',
        creatorAvatar: 'https://i.pravatar.cc/150?img=6',
        creatorName: 'Alex',
        unreadMessages: 0
      },
      {
        id: 'e7',
        title: 'BBQ & Pool Party',
        time: '15:00',
        location: 'Jessica\'s Backyard',
        creatorAvatar: 'https://i.pravatar.cc/150?img=7',
        creatorName: 'Jessica',
        unreadMessages: 18
      },
    ]
  },
  {
    id: '4',
    date: 'August, 20th, 2025',
    events: [
      {
        id: 'e10',
        title: 'Fitness Bootcamp',
        time: '06:30',
        location: 'City Park',
        creatorAvatar: 'https://i.pravatar.cc/150?img=11',
        creatorName: 'Jake',
        unreadMessages: 0
      },
      {
        id: 'e9',
        title: 'Art Gallery Opening',
        time: '19:00',
        location: 'Modern Art Museum',
        creatorAvatar: 'https://i.pravatar.cc/150?img=10',
        creatorName: 'Sophia',
        unreadMessages: 4
      }
    ]
  },
  {
    id: '5',
    date: 'Dec 28, 2024',
    events: [
      {
        id: 'e11',
        title: 'New Year Prep',
        time: '16:00',
        location: 'Sarah\'s House',
        creatorAvatar: 'https://i.pravatar.cc/150?img=4',
        creatorName: 'Sarah',
        unreadMessages: 1
      },
      {
        id: 'e12',
        title: 'Year-End Karaoke',
        time: '21:00',
        location: 'Karaoke Box Downtown',
        creatorAvatar: 'https://i.pravatar.cc/150?img=12',
        creatorName: 'Ryan',
        unreadMessages: 25
      }
    ]
  }
];
