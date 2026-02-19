import React, { useState } from 'react';
import { SafeAreaView, Text, View, Platform, ActivityIndicator } from 'react-native';
import Title from '../../assets/svg/Title';
import AuthInput from '../../components/auth/authInput';
import Login_txt from '../../assets/svg/Login_txt';
import PrimaryButton from '../../components/buttons/SubmitButton';
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { API_BASE } from '../../api';

export default function AuthScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    console.log('Login attempt with');
    setError(''); // Reset erreur à chaque tentative
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    try {

      const response = await fetch(`${API_BASE}/auth/login`, {

        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // Pour envoyer les cookies
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      console.log('Login response:', data); // Debug: affiche la réponse du serveur

      if (response.ok) {
        setError('');
        if (data.accessToken) {
          await SecureStore.setItemAsync('accessToken', data.accessToken);
          // Debug: vérifie que le token est bien stocké
          const stored = await SecureStore.getItemAsync('accessToken');
          console.log('AccessToken after login:', stored);
        }
        router.push('/(tabs)');
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('An error occurred while logging in');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F6FBF9] items-center px-8">
      <View className="mt-20 items-center">
        <Title />
      </View>
      <View className="mt-12 mb-6 items-center">
        <Login_txt />
      </View>
      <AuthInput
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        showPassword={showPassword} 
        setShowPassword={setShowPassword}
      />
      {isLoading ? (
        <ActivityIndicator
          size="large"
          color="#3EB489" // Changed color to a common Mint Green hex code
          style={{ marginTop: 20 }}
        />
      ) : (
        <PrimaryButton className="mt-12" label="Login" onPress={handleLogin} />
      )}
      {error ? (
        <Text style={{ color: 'red', marginTop: 12, textAlign: 'center' }}>{error}</Text>
      ) : null}
      <Text className="text-center text-[#3F4948] text-base mt-12">
        Don’t have an {'\n'} account?{' '}
        <Text
          className="text-[#006CA2] font-semibold"
          onPress={() => router.push('/auth/signUpScreen')}
        >
          Sign up
        </Text>
      </Text>
    </SafeAreaView>
  );
}