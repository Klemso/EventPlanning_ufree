import { Stack } from 'expo-router';
import React from 'react';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="loginScreen" />
      <Stack.Screen name="signUpScreen" />
      <Stack.Screen name="addFriendsScreen" />
    </Stack>
  );
}