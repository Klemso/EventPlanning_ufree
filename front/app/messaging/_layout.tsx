// app/messaging/_layout.tsx
import { Stack } from 'expo-router';

export default function MessagingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false, // Hide the default header since we have our own MessageHeader
      }}
    >
      <Stack.Screen 
        name="messageScreen" 
        options={{
          title: 'Message',
          headerShown: false,
        }}
      />
    </Stack>
  );
}
