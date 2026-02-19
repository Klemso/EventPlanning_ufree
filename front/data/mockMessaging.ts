// data/mockMessaging.ts
import { EventDetails, Message, Participant } from '../types/messaging';

export const mockEvent: EventDetails = {
  id: 'e1',
  title: '🏖️ Beach Party 🏐',
  time: '14:30',
  location: 'Cannes Beach',
  creatorAvatar: 'https://i.pravatar.cc/150?img=1',
  creatorName: 'Alice'
};

export const mockParticipants: Participant[] = [
  { id: 'u1', avatar: 'https://i.pravatar.cc/150?img=1', name: 'Alice' },
  { id: 'u2', avatar: 'https://i.pravatar.cc/150?img=2', name: 'Bob' },
  { id: 'u3', avatar: 'https://i.pravatar.cc/150?img=3', name: 'Charlie' },
  { id: 'u4', avatar: 'https://i.pravatar.cc/150?img=4', name: 'Diana' },
  { id: 'u5', avatar: 'https://i.pravatar.cc/150?img=5', name: 'Emma' },
  { id: 'u6', avatar: 'https://i.pravatar.cc/150?img=6', name: 'Frank' },
  { id: 'u7', avatar: 'https://i.pravatar.cc/150?img=7', name: 'Grace' },
  { id: 'u8', avatar: 'https://i.pravatar.cc/150?img=8', name: 'Henry' },
];

export const mockMessages: Message[] = [
  { id: '1', text: 'Hello everyone! Excited for the beach party! 🏖️', sender: 'Alice', time: '14:20', isMe: false },
  { id: '2', text: 'Should we bring volleyball?', sender: 'Bob', time: '14:22', isMe: false },
  { id: '3', text: 'Great idea! I\'ll bring the net', sender: 'Charlie', time: '14:23', isMe: false },
  { id: '4', text: 'I\'ll handle drinks and snacks 🥤🍿', sender: 'Alice', time: '14:25', isMe: false },
  { id: '5', text: 'Perfect! I can bring some beach games too 🏐', sender: 'You', time: '14:27', isMe: true },
  { id: '6', text: 'Can\'t wait! What time should we meet?', sender: 'You', time: '14:28', isMe: true },
  { id: '7', text: 'Let\'s meet at 2 PM at the main entrance', sender: 'Alice', time: '14:30', isMe: false },
];
