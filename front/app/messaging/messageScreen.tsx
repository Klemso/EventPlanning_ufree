// app/messaging/messageScreen.tsx
import React from 'react';
import { MessageScreenContainer } from '../../components/messaging';

/**
 * MessageScreen Route Component
 * 
 * Simple wrapper that renders the MessageScreenContainer.
 * This keeps the route file minimal and delegates all logic
 * to the container component.
 */
export default function MessageScreen() {
  return <MessageScreenContainer />;
}
