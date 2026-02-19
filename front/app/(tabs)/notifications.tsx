import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Pressable, ActivityIndicator, Alert, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as SecureStore from "expo-secure-store";
import { API_BASE } from "../../api";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import SectionHeader from "../../components/ui/SectionHeader";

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

// Helper to get relative time
function getRelativeTime(dateString: string): string {
  const eventDate = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - eventDate.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffHours < 1) return "Just now";
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return eventDate.toLocaleDateString();
}

// Helper to format event date
function formatEventDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export default function NotificationsScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [friendRequests, setFriendRequests] = useState([]);
  const [friendsEvents, setFriendsEvents] = useState([]);

  const loadNotifications = async (isRefresh = false) => {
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

      // Fetch pending friend requests (received)
      const requestsResp = await fetch(`${API_BASE}/requests/received/search`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          requestsType: "FRIEND_REQUEST",
          isApproved: false,
        }),
      });

      let pendingRequests = [];
      if (requestsResp.ok) {
        const requestsData = await requestsResp.json();
        pendingRequests = requestsData.requests || [];
      } else if (requestsResp.status === 404) {
        pendingRequests = [];
      } else {
        console.error("Failed to fetch friend requests:", requestsResp.status);
        pendingRequests = [];
      }

      // Enrich requests with sender info
      const enrichedRequests = await Promise.all(
        pendingRequests.map(async (request) => ({
          ...request,
          sender: await getUserById(request.senderId, token),
        }))
      );

      // Get friend IDs for events filtering
      const friendsResp = await fetch(`${API_BASE}/user/friends?id=${encodeURIComponent(userId)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      let friendIds: string[] = [];
      if (friendsResp.ok) {
        const friendsData = await friendsResp.json();
        friendIds = friendsData.friendIds || [];
      }

      // Fetch recent events from friends (last 7 days)
      let recentFriendsEvents = [];
      if (friendIds.length > 0) {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

        const eventsResp = await fetch(`${API_BASE}/events/search`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            startDate: sevenDaysAgo.toISOString(),
            endDate: thirtyDaysFromNow.toISOString(),
          }),
        });

        if (eventsResp.ok) {
          const eventsData = await eventsResp.json();
          const allEvents = eventsData.data || [];
          
          // Filter events created by friends and created within last 7 days
          recentFriendsEvents = allEvents.filter(event => {
            const isFromFriend = friendIds.includes(event.ownerId);
            const creationDate = new Date(event.creationDate);
            const isRecent = creationDate >= sevenDaysAgo;
            const isNotMyEvent = event.ownerId !== userId;
            
            return isFromFriend && isRecent && isNotMyEvent;
          });

          // Sort by creation date (newest first)
          recentFriendsEvents.sort((a, b) => 
            new Date(b.creationDate).getTime() - new Date(a.creationDate).getTime()
          );

          // Enrich with creator info
          recentFriendsEvents = await Promise.all(
            recentFriendsEvents.map(async (event) => ({
              ...event,
              creator: await getUserById(event.ownerId, token),
            }))
          );
        }
      }

      setFriendRequests(enrichedRequests);
      setFriendsEvents(recentFriendsEvents);
    } catch (err) {
      console.error("Error loading notifications:", err);
    } finally {
      if (isRefresh) setRefreshing(false);
      else setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();

    // Auto-refresh every 30 seconds
    const intervalId = setInterval(() => {
      loadNotifications(true);
    }, 30000);

    return () => clearInterval(intervalId);
  }, []);

  // Handle adding back (when someone added you)
  const handleAddBack = async (request) => {
    try {
      const token = await SecureStore.getItemAsync("accessToken");
      if (!token) {
        Alert.alert("Error", "You must be logged in");
        return;
      }
      
      const payload = JSON.parse(atob(token.split(".")[1]));
      const userId = payload.userId;

      console.log("Adding back friend:", request.senderId);

      // 1. Get current user's friend list
      const userResp = await fetch(`${API_BASE}/user?id=${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (!userResp.ok) {
        throw new Error("Failed to get user data");
      }
      
      const userData = await userResp.json();
      const currentFriends = userData.user.friendIds || [];

      // 2. Get sender's friend list
      const senderResp = await fetch(`${API_BASE}/user?id=${request.senderId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (!senderResp.ok) {
        throw new Error("Failed to get sender data");
      }
      
      const senderData = await senderResp.json();
      const senderFriends = senderData.user.friendIds || [];

      const deleteResponse = await fetch(`${API_BASE}/requests?id=${request.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!deleteResponse.ok) {
        throw new Error("Failed to delete the friend request after acceptance");
      }

      // 3. Update both friend lists
      const updateCurrentUser = fetch(`${API_BASE}/user?id=${userId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ 
          friendIds: [...new Set([...currentFriends, request.senderId])]
        }),
      });

      const updateSender = fetch(`${API_BASE}/user?id=${request.senderId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ 
          friendIds: [...new Set([...senderFriends, userId])]
        }),
      });

      // Wait for both updates
      const [currentUserResp, senderUserResp] = await Promise.all([updateCurrentUser, updateSender]);

      if (!currentUserResp.ok || !senderUserResp.ok) {
        throw new Error("Failed to update friend lists");
      }

      Alert.alert("Success", `You and ${request.sender.name} are now friends!`);
      
      // Refresh notifications
      loadNotifications();
      
    } catch (error) {
      console.error("Add back error:", error);
      Alert.alert("Error", "Failed to add friend back");
    }
  };

  // Handle dismissing notification with server deletion
  const handleDismissRequest = async (request) => {
    Alert.alert(
      "Delete Request",
      `Delete friend request from ${request.sender.name}?`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive", 
          onPress: async () => {
            try {
              const token = await SecureStore.getItemAsync("accessToken");
              if (!token) {
                Alert.alert("Error", "You must be logged in");
                return;
              }
              
              const response = await fetch(`${API_BASE}/requests?id=${request.id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
              });
              
             if (response.ok) {
                setFriendRequests(current => current.filter(req => req.id !== request.id));
                Alert.alert("Request deleted successfully");
                loadNotifications();

            } else {
              let errorText = await response.text();
              console.log('Full error response:', errorText);
              let errorMessage = "Failed to delete request";
              try { 
                errorMessage = JSON.parse(errorText).message || errorMessage;
              } catch {}
              throw new Error(errorMessage);
            }
            } catch (error) {
              console.error("Delete request error:", error);
              Alert.alert("Error", error.message || "Failed to delete request");
            }
          }
        },
      ]
    );
  };

  // Handle viewing event details
  const handleViewEvent = (event) => {
    Alert.alert(
      event.title,
      `Created by: ${event.creator.name}\nDate: ${formatEventDate(event.date)}\nLocation: ${event.location}\n\n${event.body || 'No description provided'}`,
      [{ text: "OK", style: "default" }]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F6FBF9' }}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text className="mt-3 text-base text-gray-600">Loading notifications...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F6FBF9' }}>
      <SectionHeader title="Notifications" />

      <View className="flex-1 px-4">
        <FlatList
          data={[]} // We'll render everything in ListHeaderComponent
          renderItem={() => null}
          ListHeaderComponent={
            <View className="flex-1">
              {/* Friend Requests Section */}
              <View className="bg-white mt-2 rounded-xl shadow-sm border border-gray-100">
                <View className="px-6 py-4 border-b border-gray-100">
                  <Text className="text-xl font-semibold text-gray-800">Friend Requests</Text>
                  {friendRequests.length > 0 && (
                    <Text className="text-sm text-gray-500 mt-1">{friendRequests.length} notifications</Text>
                  )}
                </View>
                
                {friendRequests.length === 0 ? (
                  <View className="px-6 py-8 items-center">
                    <Ionicons name="people-outline" size={48} color="#9CA3AF" />
                    <Text className="text-gray-500 mt-3 text-center">No friend requests</Text>
                  </View>
                ) : (
                  <View className="divide-y divide-gray-100">
                    {friendRequests.map((request) => (
                      <View key={request.id} className="px-6 py-4">
                        <View className="flex-row items-center">
                          {/* Avatar placeholder */}
                          <View className="w-12 h-12 bg-[#84C7AE] rounded-full items-center justify-center mr-4">
                            <Text className="font-semibold text-lg text-white">
                              {request.sender.name?.[0]?.toUpperCase() || '?'}
                            </Text>
                          </View>
                          
                          {/* Request info */}
                          <View className="flex-1 mr-4">
                            <Text className="font-semibold text-gray-900">{request.sender.name}</Text>
                            <Text className="text-gray-500 text-sm">@{request.sender.username}</Text>
                            <Text className="text-green-700 text-sm mt-1 font-medium">is following you</Text>
                          </View>
                          
                          {/* Action buttons */}
                          <View className="flex-row space-x-2">
                            <Pressable
                              className="bg-[#84C7AE] px-4 py-2 rounded-lg"
                              onPress={() => handleAddBack(request)}
                            >
                              <Text className="text-white font-semibold text-sm">Follow Back</Text>
                            </Pressable>
                            <Pressable
                              className="bg-gray-200 px-3 py-2 rounded-lg"
                              onPress={() => handleDismissRequest(request)}
                            >
                              <Ionicons name="close" size={16} color="#6B7280" />
                            </Pressable>
                          </View>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>

              {/* Friends' Events Section */}
              <View className="bg-white mt-4 rounded-xl shadow-sm border border-gray-100">
                <View className="px-6 py-4 border-b border-gray-100">
                  <Text className="text-xl font-semibold text-gray-800">Recent Events</Text>
                  <Text className="text-sm text-gray-500 mt-1">Events from your friends</Text>
                  {friendsEvents.length > 0 && (
                    <Text className="text-sm text-gray-500">{friendsEvents.length} new events</Text>
                  )}
                </View>
                
                {friendsEvents.length === 0 ? (
                  <View className="px-6 py-8 items-center">
                    <Ionicons name="calendar-outline" size={48} color="#9CA3AF" />
                    <Text className="text-gray-500 mt-3 text-center">No recent events</Text>
                    <Text className="text-gray-400 text-sm mt-1 text-center">
                      New events from friends will appear here
                    </Text>
                  </View>
                ) : (
                  <View className="divide-y divide-gray-100">
                    {friendsEvents.map((event) => (
                      <View key={event.id} className="px-6 py-4">
                        <Pressable 
                          className="flex-row items-start"
                          onPress={() => handleViewEvent(event)}
                        >
                          {/* Creator avatar */}
                          <View className="w-12 h-12 bg-purple-500 rounded-full items-center justify-center mr-4 mt-1">
                            <Text className="font-semibold text-lg text-white">
                              {event.creator.name?.[0]?.toUpperCase() || '?'}
                            </Text>
                          </View>
                          
                          {/* Event info */}
                          <View className="flex-1">
                            <View className="flex-row items-center justify-between">
                              <Text className="font-semibold text-gray-900 flex-1" numberOfLines={1}>
                                {event.title}
                              </Text>
                              <Text className="text-gray-400 text-xs ml-2">
                                {getRelativeTime(event.creationDate)}
                              </Text>
                            </View>
                            
                            <Text className="text-gray-600 text-sm mt-1">
                              by {event.creator.name}
                            </Text>
                            
                            <View className="flex-row items-center mt-2">
                              <Ionicons name="calendar-outline" size={14} color="#6B7280" />
                              <Text className="text-gray-500 text-xs ml-1 flex-1" numberOfLines={1}>
                                {formatEventDate(event.date)}
                              </Text>
                            </View>
                            
                            <View className="flex-row items-center mt-1">
                              <Ionicons name="location-outline" size={14} color="#6B7280" />
                              <Text className="text-gray-500 text-xs ml-1 flex-1" numberOfLines={1}>
                                {event.location}
                              </Text>
                            </View>

                            {event.body && (
                              <Text className="text-gray-600 text-sm mt-2" numberOfLines={2}>
                                {event.body}
                              </Text>
                            )}
                          </View>
                          
                          {/* View indicator */}
                          <View className="ml-2 mt-1">
                            <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
                          </View>
                        </Pressable>
                      </View>
                    ))}
                  </View>
                )}
              </View>
              
              {/* Bottom spacing */}
              <View className="h-24" />
            </View>
          }
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => loadNotifications(true)} />
          }
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeAreaView>
  );
}