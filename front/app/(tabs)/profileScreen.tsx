import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ProfilePhoto from '../../components/auth/profilePhoto';
import * as SecureStore from 'expo-secure-store';
import {jwtDecode} from 'jwt-decode';
import { API_BASE } from '../../api';
import { useRouter } from 'expo-router';
import SectionHeader from '../../components/ui/SectionHeader';

type DecodedToken = {
  userId?: string;
  id?: string;
  email?: string;
};

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [userId, setUserId] = useState<string | null>(null);
  const [avatar, setAvatar] = useState<string | null>(null);

  // Username (unique identifier)
  const [userName, setUserName] = useState<string>('');
  const [draftUserName, setDraftUserName] = useState<string>('');

  // Display name (the new "name" field)
  const [name, setName] = useState<string>('');
  const [draftDisplayName, setDraftDisplayName] = useState<string>('');

  const [email, setEmail] = useState<string>('');
  const [draftEmail, setDraftEmail] = useState<string>('');
  const [draftPassword, setDraftPassword] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState(false);


  // -----------------------------
  // Fetch account info
  // -----------------------------
  useEffect(() => {
    (async () => {
      const token = await SecureStore.getItemAsync('accessToken');
      if (!token) return;

      try {
        const decoded = jwtDecode<DecodedToken>(token);
        const id = decoded.userId ?? decoded.id ?? null;
        if (id) setUserId(id);

        const userEmail = decoded.email;
        if (!userEmail) return;

        const res = await fetch(`${API_BASE}/user?email=${encodeURIComponent(userEmail)}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const { user } = await res.json();

        setUserName(user.username);
        setDraftUserName(user.username);

        setName(user.name ?? '');
        setDraftDisplayName(user.name ?? '');

        setEmail(user.email);
        setDraftEmail(user.email);

        setDraftPassword('');
        setAvatar(user.photo ?? null);
      } catch {
        // silent failure
      }
    })();
  }, []);

  // -----------------------------
  // Save profile changes
  // -----------------------------
  const handleSave = async () => {
    if (!userId) return Alert.alert('Error', 'User ID is missing.');
    setSaving(true);

    const token = await SecureStore.getItemAsync('accessToken');
    if (!token) {
      Alert.alert('Not authenticated');
      setSaving(false);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/user?id=${encodeURIComponent(userId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          username: draftUserName,
          name: draftDisplayName,
          email: draftEmail,
          ...(draftPassword && { password: draftPassword }),
          ...(avatar && { photo: avatar }),
        }),
      });
      if (!res.ok) throw new Error(`Status ${res.status}`);
      const { user: updated } = await res.json();

      setUserName(updated.username);
      setName(updated.name ?? '');
      setEmail(updated.email);
      setDraftPassword('');
      Alert.alert('Profile saved!');
    } catch (err: any) {
      console.error(err);
      Alert.alert('Save failed', err.message);
    } finally {
      setSaving(false);
    }
  };

  // -----------------------------
  // Delete account
  // -----------------------------
  const handleDelete = () => {
    if (!userId) return Alert.alert('Error', 'User ID is missing.');
    Alert.alert(
      'Confirm account deletion',
      'This action is irreversible. Delete your account?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setSaving(true);
            const token = await SecureStore.getItemAsync('accessToken');
            if (!token) {
              Alert.alert('Not authenticated');
              setSaving(false);
              return;
            }
            try {
              const res = await fetch(`${API_BASE}/user?id=${encodeURIComponent(userId)}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
              });
              if (!res.ok) {
                const { message } = await res.json().catch(() => ({}));
                throw new Error(message || `Status ${res.status}`);
              }
              await SecureStore.deleteItemAsync('accessToken');
              Alert.alert('Account deleted');
              router.replace('/auth/loginScreen');
            } catch (err: any) {
              console.error(err);
              Alert.alert('Deletion failed', err.message);
            } finally {
              setSaving(false);
            }
          },
        },
      ]
    );
  };

  // -----------------------------
  // Logout with confirmation
  // -----------------------------
  const handleLogout = async () => {
    await SecureStore.deleteItemAsync('accessToken');
    router.replace('/auth/loginScreen');
  };
  const handleLogoutConfirm = () => {
    Alert.alert(
      'Confirm Logout',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: handleLogout },
      ]
    );
  };

  return (
   <SafeAreaView style={{ flex: 1, backgroundColor: '#F6FBF9' }}>
     <SectionHeader title="Profile" 
     right={
      <TouchableOpacity onPress={handleLogoutConfirm} accessibilityLabel="Logout">
        <Ionicons name="log-out-outline" size={28} color="#333" />
      </TouchableOpacity>
    }
     />

      <View className="flex-1 px-4">
      {/* Avatar & Username */}
      <View className="items-center mb-6 mt-6">
        <ProfilePhoto avatar={avatar} setAvatar={setAvatar} />
        <TextInput
          className="mt-2 text-4xl font-bold text-gray-800 w-2/3 text-center"
          value={draftUserName}
          onChangeText={setDraftUserName}
          placeholder="Your username"
        />
      </View>

      {/* Name input */}
      <View className="border rounded-md px-3 py-3 flex-row items-center bg-white mb-4">
        <TextInput
          placeholder="Name"
          placeholderTextColor="#888"
          className="flex-1 text-gray-900"
          value={draftDisplayName}
          onChangeText={setDraftDisplayName}
        />
        <Ionicons name="person-outline" size={20} color="#888" />
      </View>

      {/* Email & Password Inputs */}
      <View className="space-y-4 mb-6 gap-4">
        <View className="border rounded-md px-3 py-3 flex-row items-center bg-white">
          <TextInput
            placeholder="E-mail"
            placeholderTextColor="#888"
            className="flex-1 text-gray-900"
            value={draftEmail}
            onChangeText={setDraftEmail}
          />
          <Ionicons name="mail-outline" size={20} color="#888" />
        </View>

        <View className="border rounded-md px-3 py-3 flex-row items-center bg-white">
          <TextInput
            placeholder="New password"
            placeholderTextColor="#888"
            secureTextEntry={!showPassword} 
            className="flex-1 text-gray-900"
            value={draftPassword}
            onChangeText={setDraftPassword}
          />
        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
          <Ionicons 
            name={showPassword ? "eye-off-outline" : "eye-outline"} 
            size={20} 
            color="#888" 
          />
        </TouchableOpacity>
      </View>
      </View>

      {/* Action Buttons */}
      <View className="space-y-4 items-center mb-20 gap-3">
        <TouchableOpacity
          className="w-60 bg-[#84C7AE] py-3 rounded-full items-center"
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-bold">Save</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          className="w-60 bg-red-400 py-3 rounded-full items-center"
          onPress={handleDelete}
          disabled={saving}
        >
          <Text className="text-white font-bold">Delete Account</Text>
        </TouchableOpacity>
        </View>
      </View>
     </SafeAreaView>
   );
 }
 