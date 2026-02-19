// hooks/messaging/useAuth.ts
import * as SecureStore from 'expo-secure-store';
import { jwtDecode } from 'jwt-decode';
import { useEffect, useState } from 'react';

interface DecodedToken {
  userId?: string;
  id?: string;
  email?: string;
}

export const useAuth = () => {
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadAuthData = async () => {
    try {
      setIsLoading(true);
      const accessToken = await SecureStore.getItemAsync('accessToken');
      
      if (!accessToken) {
        setToken(null);
        setCurrentUserId(null);
        return;
      }

      // Decode JWT to get current user ID
      const decoded: DecodedToken = jwtDecode(accessToken);
      const userId = decoded.userId || decoded.id;

      setToken(accessToken);
      setCurrentUserId(userId || null);
    } catch (error) {
      console.log('❌ Error loading auth data:', error);
      setToken(null);
      setCurrentUserId(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAuthData();
  }, []);

  const refreshToken = async () => {
    await loadAuthData();
  };

  return {
    currentUserId,
    token,
    isLoading,
    refreshToken
  };
};
