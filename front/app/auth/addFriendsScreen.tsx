import React, { useState } from 'react';
import { SafeAreaView, Text, FlatList, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PrimaryButton from '../../components/buttons/SubmitButton';
import FriendSearchBar from '../../components/friends/friendSearchBar';
import FriendCard from '../../components/friends/friendCard';
import BackButton from '../../components/buttons/BackButton';
import { API_BASE } from '../../api';
import * as SecureStore from 'expo-secure-store';

// User type definition
type User = {
  id: string;
  name: string;
  username: string;
  email: string;
  friendIds?: string[];
  photo?: {
    data: number[];
    type: string;
  } | null;
  password?: string;
};

export default function AddFriendsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [results, setResults] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentFriendIds, setCurrentFriendIds] = useState<string[]>([]);
  const [sentRequestIds, setSentRequestIds] = useState<string[]>([]);

  // Load current friends and sent requests
  const loadCurrentFriends = async () => {
    try {
      const token = await SecureStore.getItemAsync('accessToken');
      if (!token) return;

      const tokenPayload = JSON.parse(atob(token.split('.')[1]));
      
      // Get current friends
      const friendsResponse = await fetch(`${API_BASE}/user/friends?id=${tokenPayload.userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (friendsResponse.ok) {
        const friendsData = await friendsResponse.json();
        setCurrentFriendIds(friendsData.friendIds || []);
      }

      // Get sent friend requests to filter out users we've already requested
      const sentRequestsResponse = await fetch(`${API_BASE}/requests/sent/search`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          requestsType: 'FRIEND_REQUEST',
          isApproved: false
        })
      });

      if (sentRequestsResponse.ok) {
        const sentRequestsData = await sentRequestsResponse.json();
        const requestReceiverIds = (sentRequestsData.requests || []).map(req => req.receiverId);
        setSentRequestIds(requestReceiverIds);
      } else if (sentRequestsResponse.status === 404) {
        // No sent requests found, that's fine
        setSentRequestIds([]);
      }

    } catch (error) {
      console.error('Error loading current data:', error);
    }
  };

  // Load data on component mount
  React.useEffect(() => {
    loadCurrentFriends();
  }, []);

  const handleSearch = async (query: string) => {
    console.log('Starting search with:', query);
    setSearch(query);
    
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    try {
      await loadCurrentFriends();
      const token = await SecureStore.getItemAsync('accessToken');
      
      if (!token) {
        throw new Error('You must be logged in to search for friends');
      }

      const url = `${API_BASE}/users/search/by-name?name=${encodeURIComponent(query)}`;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.users && Array.isArray(data.users)) {
        // Get current user ID to exclude from results
        const tokenPayload = JSON.parse(atob(token.split('.')[1]));
        const currentUserId = tokenPayload.userId;
        
        // Filter out current user, existing friends, and users with pending requests
        const filteredUsers = data.users.filter(user => 
          user.id !== currentUserId && 
          !currentFriendIds.includes(user.id) &&
          !sentRequestIds.includes(user.id)
        );
        
        setResults(filteredUsers);
        console.log('Filtered users found:', filteredUsers.length);
      } else {
        setResults([]);
      }
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Send friend request instead of directly adding
  const handleAdd = async (friendId: string) => {
    try {
      const token = await SecureStore.getItemAsync('accessToken');
      if (!token) {
        alert('You must be logged in to send friend requests');
        return;
      }

      console.log('Sending friend request to:', friendId);

      // Send friend request
      const response = await fetch(`${API_BASE}/requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          requestsType: 'FRIEND_REQUEST',
          receiverId: friendId,
          isApproved: false
        })
      });

      const responseData = await response.json();
      console.log('Friend request response:', responseData);

      if (response.ok) {
        alert('Friend request sent successfully!');
        // Remove user from results and add to sent requests
        setResults(prevResults => prevResults.filter(user => user.id !== friendId));
        setSentRequestIds(prev => [...prev, friendId]);
      } else {
        alert(responseData.message || 'Failed to send friend request');
      }
    } catch (error) {
      console.error('Error sending friend request:', error);
      alert('Failed to send friend request');
    }
  };

  // Function to render appropriate empty message
  const renderEmptyMessage = () => {
    if (isLoading) {
      return "Searching...";
    }
    if (search.trim()) {
      return "No users found.";
    }
    return "Start typing to search for friends";
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F6FBF9] items-center px-8">
      {/* Back button */}
      <View
        style={{
          position: 'absolute',
          top: insets.top + 8,
          left: 16,
          zIndex: 10,
        }}
      >
        <BackButton size={30} color="gray" />
      </View>

      {/* Title */}
      <Text className="text-[50px] my-8 mt-[70px] text-center">
        Add your{'\n'}Friends!
      </Text>

      {/* Search bar */}
      <FriendSearchBar 
        onSearch={handleSearch}
        initialQuery={search}
      />

      {/* Results list */}
      <View className="flex-1 w-full max-h-[40%]">
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <FriendCard
              name={item.name}
              username={item.username}
              onAdd={() => handleAdd(item.id)} 
              disabled={false}
            />
          )}
          ListEmptyComponent={
            <View className="items-center mt-5">
              <Text className="text-gray-600">{renderEmptyMessage()}</Text>
            </View>
          }
        />
      </View>

      {/* Done button */}
      <View className="w-[80%] mt-12 items-center">
        <PrimaryButton 
          label="Done" 
          onPress={() => router.push('/')}
        />
      </View>
    </SafeAreaView>
  );
}