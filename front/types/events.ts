// types/events.ts
export interface Event {
  id: string;
  title: string;
  time: string;
  location: string;
  creatorAvatar: string;
  creatorName: string;
  unreadMessages: number;
  body?: string;
}

export interface DateGroup {
  id: string;
  date: string;
  events: Event[];
}
