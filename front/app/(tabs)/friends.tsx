import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Pressable, ActivityIndicator, Alert, RefreshControl, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as SecureStore from "expo-secure-store";
import { API_BASE } from "../../api";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import SectionHeader from '../../components/ui/SectionHeader';


// Helper to fetch user info by ID
async function getUserById(userId: string, token: string) {
  try {
    const res = await fetch(`${API_BASE}/user?id=${encodeURIComponent(userId)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return { id: userId, username: userId, name: userId };
    const data = await res.json();
    return { 
      id: userId, 
      username: data.user?.username || userId,
      name: data.user?.name || data.user?.username || userId
    };
  } catch {
    return { id: userId, username: userId, name: userId };
  }
}

export default function FriendsScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [friends, setFriends] = useState([]);

  const loadFriends = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const token = await SecureStore.getItemAsync("accessToken");
      if (!token) {
        if (isRefresh) setRefreshing(false);
        else setLoading(false);
        return;
      }

      const payload = JSON.parse(atob(token.split(".")[1]));
      const userId = payload.userId;

      // Fetch current friends
      const friendsResp = await fetch(`${API_BASE}/user/friends?id=${encodeURIComponent(userId)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      let friendIds: string[] = [];
      if (friendsResp.ok) {
        const friendsData = await friendsResp.json();
        friendIds = friendsData.friendIds || [];
      }

      // Get full friend info
      let fullFriends = [];
      if (friendIds.length > 0) {
        const usersResp = await fetch(`${API_BASE}/users/by-ids`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ userIds: friendIds }),
        });
        if (usersResp.ok) {
          const usersData = await usersResp.json();
          fullFriends = usersData.users || [];
        }
      }

      setFriends(fullFriends);
    } catch (err) {
      console.error("Error loading friends:", err);
    } finally {
      if (isRefresh) setRefreshing(false);
      else setLoading(false);
    }
  };

  useEffect(() => {
    loadFriends();

    // Auto-refresh every 60 seconds
    const intervalId = setInterval(() => {
      loadFriends(true);
    }, 60000);

    return () => clearInterval(intervalId);
  }, []);

  // Handle unfriending
  const handleUnfriend = async (friend) => {
    Alert.alert(
      "Remove Friend",
      `Remove ${friend.name || friend.username} from your friends?`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Remove", 
          style: "destructive", 
          onPress: async () => {
            try {
              const token = await SecureStore.getItemAsync("accessToken");
              if (!token) {
                Alert.alert("Error", "You must be logged in");
                return;
              }
              
              const payload = JSON.parse(atob(token.split(".")[1]));
              const userId = payload.userId;

              // Remove friend from current user's list
              const updatedFriendIds = friends
                .map(f => f.id)
                .filter(id => id !== friend.id);

              const response = await fetch(`${API_BASE}/user?id=${userId}`, {
                method: "PATCH",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ friendIds: updatedFriendIds }),
              });

              if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || "Failed to remove friend");
              }

              // Also remove current user from the friend's list
              try {
                const friendResp = await fetch(`${API_BASE}/user?id=${friend.id}`, {
                  headers: { Authorization: `Bearer ${token}` }
                });
                
                if (friendResp.ok) {
                  const friendData = await friendResp.json();
                  const friendsFriends = (friendData.user.friendIds || []).filter(id => id !== userId);
                  
                  await fetch(`${API_BASE}/user?id=${friend.id}`, {
                    method: "PATCH",
                    headers: {
                      "Content-Type": "application/json",
                      Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ friendIds: friendsFriends }),
                  });
                }
              } catch (e) {
                console.warn("Could not update friend's list:", e);
              }

              // Update local state
              setFriends(current => current.filter(f => f.id !== friend.id));
              Alert.alert("Success", `${friend.name || friend.username} removed from friends`);
              
            } catch (error) {
              console.error("Unfriend error:", error);
              Alert.alert("Error", error.message || "Failed to remove friend");
            }
          }
        },
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text className="mt-3 text-base text-gray-600">Loading friends...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F6FBF9' }}>
      <SectionHeader title="Friends" />
      
      <View className="flex-1 px-4">
        <FlatList
          data={friends}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={
            friends.length > 0 && (
              <View className="mb-4 mt-2">
                <Text className="text-gray-500 text-center">{friends.length} friends</Text>
              </View>
            )
          }
          renderItem={({ item: friend }) => (
            <View className="bg-white mb-3 rounded-lg shadow-sm border border-gray-100">
              <View className="px-6 py-4">
                <View className="flex-row items-center">
                  {/* Avatar placeholder */}
                  <View className="w-14 h-14 bg-[#84C7AE] rounded-full items-center justify-center mr-4">
                    <Text className="text-white font-semibold text-lg">
                      {friend.name?.[0]?.toUpperCase() || friend.username?.[0]?.toUpperCase() || '?'}
                    </Text>
                  </View>
                  
                  {/* Friend info */}
                  <View className="flex-1 mr-4">
                    <Text className="font-semibold text-gray-900 text-lg">
                      {friend.name || friend.username}
                    </Text>
                    <Text className="text-gray-500 text-sm">@{friend.username}</Text>
                  </View>
                  
                  {/* Unfriend button */}
                  <Pressable
                    className="bg-red-50 border border-red-200 px-4 py-2 rounded-lg"
                    onPress={() => handleUnfriend(friend)}
                  >
                    <Text className="text-red-600 font-semibold text-sm">Remove</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <View className="bg-white mt-4 rounded-xl shadow-sm border border-gray-100">
              <View className="px-6 py-12 items-center">
                <Ionicons name="person-add-outline" size={64} color="#9CA3AF" />
                <Text className="text-gray-500 mt-4 text-lg font-medium">No friends yet</Text>
                <Text className="text-gray-400 text-sm mt-2 text-center">
                  Add friends to see them here and stay connected
                </Text>
                <TouchableOpacity
                  className="bg-[#84C7AE] px-6 py-3 rounded-lg mt-4 shadow-sm"
                  onPress={() => router.push('/auth/addFriendsScreen')}
                >
                  <Text className="text-white font-semibold">Find Friends</Text>
                </TouchableOpacity>
              </View>
            </View>
          }
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => loadFriends(true)} />
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 140 }}
        />
      </View>

      {/* Floating Add Friends "+" button */}
      <TouchableOpacity
        onPress={() => router.push('/auth/addFriendsScreen')}
        className="absolute bottom-32 right-6 bg-[#84C7AE] rounded-full w-14 h-14 items-center justify-center shadow-lg"
        style={{ elevation: 5 }}
        accessibilityLabel="Add Friends"
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}
