import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { jwtDecode } from 'jwt-decode';
import { API_BASE } from '../api';
interface User {
  userName: string;
  avatar: string | null;
  email: string;
}

const UserContext = createContext<User | null>(null);

export const useUser = () => useContext(UserContext);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    (async () => {
      const token = await SecureStore.getItemAsync('accessToken');
      if (!token) return;
      try {
        const decoded: any = jwtDecode(token);
        const email = decoded.email;
        if (!email) return;
        const res = await fetch(`${API_BASE}/user?email=${encodeURIComponent(email)}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error();
        const { user } = await res.json();
        setUser({
          userName: user.username,
          avatar: user.photo ?? null,
          email: user.email,
        });
      } catch {
        setUser(null);
      }
    })();
  }, []);

  return (
    <UserContext.Provider value={user}>
      {children}
    </UserContext.Provider>
  );
};
