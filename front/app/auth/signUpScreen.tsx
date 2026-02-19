import React, { useState } from 'react';
import { SafeAreaView, TouchableOpacity, Alert, View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import PrimaryButton from '../../components/buttons/SubmitButton';
import JoinInput from '../../components/auth/joinInput';
import ProfilePhoto from '../../components/auth/profilePhoto';
import Arrow_back from '../../assets/svg/Arrow_back';
import { API_BASE } from '../../api';
import * as SecureStore from 'expo-secure-store';

export default function SignupScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState(null); // null = avatar par défaut
  const [nameError, setNameError] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Fonction de validation d'email
  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Fonction de validation de mot de passe
  const isValidPassword = (password: string) => {
    // Au moins 8 caractères, 1 majuscule et 1 chiffre
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
    return passwordRegex.test(password);
  };

  const handleSubmit = async () => {
    // Réinitialiser les messages d'erreur
    setNameError('');
    setUsernameError('');
    setEmailError('');
    setPasswordError('');

    let hasError = false;

    if (!name) {
      setNameError('Le nom est requis');
      hasError = true;
    }

    if (!username) {
      setUsernameError('Le nom d\'utilisateur est requis');
      hasError = true;
    }

    if (!email) {
      setEmailError('L\'email est requis');
      hasError = true;
    } else if (!isValidEmail(email)) {
      setEmailError('Veuillez entrer une adresse email valide');
      hasError = true;
    }

    if (!password) {
      setPasswordError('Le mot de passe est requis');
      hasError = true;
    } else if (!isValidPassword(password)) {
      setPasswordError('Le mot de passe doit contenir au moins :\n- 8 caractères\n- 1 lettre majuscule\n- 1 chiffre');
      hasError = true;
    }

    if (hasError) {
      return;
    }

    try {
      console.log('Tentative d\'inscription avec:', { email, username, name }); // Debug

      const response = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          username,
          name,
          password,
        }),
      });

      const data = await response.json();
      console.log('Réponse du serveur:', data); // Debug

      if (response.ok && data.accessToken) {
        // Stockage du token d'authentification
        try {
          await SecureStore.setItemAsync('accessToken', data.accessToken);
          console.log('Token stocké avec succès:', data.accessToken); // Debug
          Alert.alert('Succès', 'Inscription réussie !');
          router.push('/auth/addFriendsScreen');
        } catch (storageError) {
          console.error('Erreur lors du stockage du token:', storageError);
          Alert.alert(
            'Attention',
            'Inscription réussie mais problème de connexion. Vous devrez peut-être vous reconnecter.'
          );
          router.push('/auth/addFriendsScreen');
        }
      } else if (!response.ok) {
        const errorMessage = data.message || 'Erreur lors de l\'inscription';
        console.error('Erreur d\'inscription:', errorMessage);
        Alert.alert('Erreur', errorMessage);
      }
    } catch (error) {
      console.error('Erreur de connexion:', error);
      Alert.alert('Erreur', 'Impossible de contacter le serveur');
    }
  };

  return (
    <SafeAreaView className="flex-1 items-center bg-[#F6FBF9] relative">
      {/* Back Arrow */}
      <TouchableOpacity
        onPress={() => router.push('/auth/loginScreen')}
        className="absolute top-24 left-5"
      >
        <Arrow_back />
      </TouchableOpacity>

      {/* Profile Photo + Name */}
      <View className="mt-24">
        <ProfilePhoto avatar={avatar} setAvatar={setAvatar} />
      </View>

      {/* Inputs */}
      <JoinInput
        name={name}
        setName={setName}
        username={username}
        setUsername={setUsername}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        showPassword={showPassword}
        setShowPassword={setShowPassword}
        nameError={nameError}
        usernameError={usernameError}
        emailError={emailError}
        passwordError={passwordError}
      />

      {/* Continue Button */}
      <View className="w-full px-8 mt-4 items-center">
        <PrimaryButton label="Continue" onPress={handleSubmit} />
      </View>
    </SafeAreaView>
  );
}