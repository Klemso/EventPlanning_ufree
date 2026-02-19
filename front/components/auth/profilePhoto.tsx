import React from 'react';
import { View, Image, TouchableOpacity, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

import Add_button from '../../assets/svg/Add_button';

const DEFAULT_AVATAR = require('../../assets/images/Avatar.jpg');

type ProfilePhotoProps = {
  avatar: string | null;
  setAvatar: (uri: string | null) => void;
};

export default function ProfilePhoto({ avatar, setAvatar }: ProfilePhotoProps) {
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission requise',
        'Nous avons besoin de votre permission pour accéder à votre galerie.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length) {
      setAvatar(result.assets[0].uri);
    }
  };

  return (
    <View className="relative mb-3">
      <Image
        source={avatar ? { uri: avatar } : DEFAULT_AVATAR}
        className="w-48 h-48 rounded-full"
      />
      <TouchableOpacity
        onPress={pickImage}
        className="absolute bottom-5 right-7 w-7 h-7 rounded-full bg-[#7DCEBA] border-2 border-white items-center justify-center"
      >
        <Add_button />
      </TouchableOpacity>
    </View>
  );
}
