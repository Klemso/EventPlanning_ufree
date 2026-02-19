// types/messaging.ts
export interface Message {
  id: string;
  body: string; // Match backend field name
  senderId: string; // Required field from backend
  date: Date; // Match backend field name
  senderName?: string; // For display purposes
  isMe: boolean; // Calculated field for UI
}

export interface Participant {
  id: string;
  name: string;
  avatar: string;
}

export interface Chat {
  id: string;
  eventId: string;
  messageIds: string[];
}

export interface EventDetails {
  id: string;
  title: string;
  body: string;
  time: string;
  location: string;
  creatorId?: string;
  creatorName: string;
  creatorAvatar: string;
  participants?: Participant[];
}
