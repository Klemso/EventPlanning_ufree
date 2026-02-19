import React, { useEffect, useState } from 'react';
import { View, Platform, KeyboardAvoidingView } from 'react-native';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import '../global.css';
import { useColorScheme } from '../hooks/useColorScheme';
import { UserProvider } from '../context/UserContext';

// Import LottieView
import LottieView from 'lottie-react-native';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [fontsLoaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        await SplashScreen.preventAutoHideAsync();
        if (!fontsLoaded) {
          await new Promise<void>((resolve) => {
            const check = () => (fontsLoaded ? resolve() : setTimeout(check, 50));
            check();
          });
        }
        await new Promise(resolve => setTimeout(resolve, 1500));
      } catch (e) {
        console.warn(e);
      } finally {
        await SplashScreen.hideAsync();
        setAppReady(true);
      }
    }
    prepare();
  }, [fontsLoaded]);

  // Show Lottie loader while preparing
  if (!appReady) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <LottieView
          source={require('../assets/images/Friends.json')}
          autoPlay
          loop
          style={{ width: 600, height: 2000 }}
        />
      </View>
    );
  }

  return (
    <UserProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <StatusBar style="dark" />
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <Stack screenOptions={{ headerShown: false }} initialRouteName="auth">
            <Stack.Screen name="(tabs)" options={{ headerShown: false, gestureEnabled: false }} />
            <Stack.Screen name="auth" options={{ headerShown: false }} />
            <Stack.Screen name="messaging" options={{ headerShown: false }} />
            <Stack.Screen name="+not-found" />
          </Stack>
        </KeyboardAvoidingView>
      </ThemeProvider>
    </UserProvider>
  );
}
