import React from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type AuthInputProps = {
  email: string;
  setEmail: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  showPassword: boolean;
  setShowPassword: (v: boolean) => void;
};

export default function AuthInput({
  email,
  setEmail,
  password,
  setPassword,
  showPassword,
  setShowPassword,
}: AuthInputProps) {
  return (
    <View className="w-[95%] mt-8">
      <TextInput
        placeholder="Email Address"
        keyboardType="email-address"
        autoCapitalize="none"
        placeholderTextColor="#9AA4A3"
        className="h-[70px] border border-[#E3E9E8] rounded-xl px-4 bg-white text-base"
        value={email}
        onChangeText={setEmail}
      />
      
      {/* Password input with eye icon */}
      <View className="h-[70px] border border-[#E3E9E8] rounded-xl bg-white mt-4 flex-row items-center">
        <TextInput
          placeholder="Password"
          secureTextEntry={!showPassword}
          placeholderTextColor="#9AA4A3"
          className="flex-1 px-4 text-base"
          value={password}
          onChangeText={setPassword}
        />
        <TouchableOpacity 
          onPress={() => setShowPassword(!showPassword)}
          className="pr-4"
        >
          <Ionicons 
            name={showPassword ? "eye-off-outline" : "eye-outline"} 
            size={24} 
            color="#9AA4A3" 
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}