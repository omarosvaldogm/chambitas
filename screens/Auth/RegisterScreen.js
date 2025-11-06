// screens/Auth/RegisterScreen.js
import React, { useState } from 'react';
import { View, StyleSheet, Alert, Image, KeyboardAvoidingView, Platform } from 'react-native';
import AuthForm from '../../components/AuthForm';
import { register } from '../../services/auth';
import { useAuth } from '../../context/AuthContext';

const RegisterScreen = ({ navigation }) => {
  const { setUser } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleRegister = async (email, password) => {
    try {
      setLoading(true);
      const userCredential = await register(email, password);
      setUser(userCredential.user);
      navigation.navigate('Main');
    } catch (error) {
      Alert.alert('Error', error.message);
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.innerContainer}>
        <Image 
          source={require('../../assets/logo.png')} 
          style={styles.logo}
          resizeMode="contain"
        />
        <AuthForm 
          onSubmit={handleRegister} 
          buttonText="Registrarse" 
          navigation={navigation}
          isLogin={false}
          loading={loading}
        />
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  innerContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  logo: {
    width: 150,
    height: 150,
    alignSelf: 'center',
    marginBottom: 30,
  },
});

export default RegisterScreen;