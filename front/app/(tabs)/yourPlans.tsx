// app/(tabs)/yourPlans.tsx
import React from 'react';
import { YourPlansContainer } from '../../components/YourPlans';

/**
 * YourPlans Tab Screen
 * 
 * Simple wrapper that renders the YourPlansContainer.
 * This keeps the route file minimal and delegates all logic
 * to the container component.
 */
export default function YourPlans() {
  return <YourPlansContainer />;
}
