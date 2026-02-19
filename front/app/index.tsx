// app/index.tsx
import React from 'react';
import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { tokenStorage } from '../utils/tokenStorage';

export default function Index() {
  const [token, setToken] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const getToken = async () => {
      try {
        const storedToken = await tokenStorage.getAccessToken();
        
        // Si on a un token, vérifions s'il est valide
        if (storedToken) {
          try {
            // Vérifier si le token est expiré en le décodant
            const payload = JSON.parse(atob(storedToken.split('.')[1]));
            const currentTime = Math.floor(Date.now() / 1000);
            
            if (payload.exp && payload.exp < currentTime) {
              // Token expiré, le supprimer
              console.log('Token expiré, suppression...');
              await tokenStorage.clearTokens();
              setToken(null);
            } else {
              setToken(storedToken);
            }
          } catch (error) {
            // Token invalide, le supprimer
            console.log('Token invalide, suppression...');
            await tokenStorage.clearTokens();
            setToken(null);
          }
        } else {
          setToken(null);
        }
      } catch (error) {
        console.error('Error getting token:', error);
        setToken(null);
      } finally {
        setChecked(true);
      }
    };
    
    getToken();
  }, []);

  // don't render anything until we know
  if (!checked) return null;

  // if the user has a valid token, send them into the tabs
  if (token) {
    return <Redirect href="/(tabs)" />;
  }

  // otherwise send them to login
  return <Redirect href="/auth/loginScreen" />;
}
