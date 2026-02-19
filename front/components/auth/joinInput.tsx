import React from 'react';
import { View, TextInput, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type JoinInputProps = {
  name: string;
  setName: (v: string) => void;
  username: string;
  setUsername: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  nameError?: string;
  usernameError?: string;
  emailError?: string;
  passwordError?: string;
  showPassword: boolean;
  setShowPassword: (v: boolean) => void;
};

export default function JoinInput({
  name,
  setName,
  username,
  setUsername,
  email,
  setEmail,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  nameError,
  usernameError,
  emailError,
  passwordError,
}: JoinInputProps) {
  return (
    <View className="w-[95%] mt-8">
      {/* Name Input */}
      <TextInput
        placeholder="Nom complet"
        autoCapitalize="words"
        placeholderTextColor="#9AA4A3"
        className={`h-[70px] border ${nameError ? 'border-red-500' : 'border-[#E3E9E8]'} rounded-xl px-4 bg-white text-base`}
        value={name}
        onChangeText={setName}
      />
      {nameError && <Text className="text-red-500 text-sm ml-1 mt-1">{nameError}</Text>}

      {/* Username Input */}
      <TextInput
        placeholder="Nom d'utilisateur"
        autoCapitalize="none"
        placeholderTextColor="#9AA4A3"
        className={`h-[70px] border ${usernameError ? 'border-red-500' : 'border-[#E3E9E8]'} rounded-xl px-4 bg-white text-base mt-4`}
        value={username}
        onChangeText={setUsername}
      />
      {usernameError && <Text className="text-red-500 text-sm ml-1 mt-1">{usernameError}</Text>}
      
      {/* Email Input */}
      <TextInput
        placeholder="Email Address"
        keyboardType="email-address"
        autoCapitalize="none"
        placeholderTextColor="#9AA4A3"
        className={`h-[70px] border ${emailError ? 'border-red-500' : 'border-[#E3E9E8]'} rounded-xl px-4 bg-white text-base mt-4`}
        value={email}
        onChangeText={setEmail}
      />
      {emailError && <Text className="text-red-500 text-sm ml-1 mt-1">{emailError}</Text>}

      {/* Password Input with Eye Toggle */}
      <View className={`h-[70px] border ${passwordError ? 'border-red-500' : 'border-[#E3E9E8]'} rounded-xl bg-white mt-4 flex-row items-center`}>
        <TextInput
          placeholder="Mot de passe"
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
      {passwordError && <Text className="text-red-500 text-sm ml-1 mt-1">{passwordError}</Text>}
      
    </View>
  );
}