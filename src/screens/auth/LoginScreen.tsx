import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';
import { AuthResult } from '../../models/types';

export default function LoginScreen() {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleAppleLogin = async () => {
    setLoading(true);
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      // Send identity token to backend
      const result = await api.post<AuthResult>('/auth/apple-login', {
        identityToken: credential.identityToken,
        fullName: credential.fullName,
        email: credential.email,
      });
      await login(result);
    } catch (e: any) {
      if (e.code === 'ERR_REQUEST_CANCELED') {
        // User cancelled — do nothing
      } else {
        // Fallback to dev login
        handleDevLogin();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDevLogin = async () => {
    setLoading(true);
    try {
      const result = await api.post<AuthResult>('/auth/dev-login', { nickname: 'Pet Lover' });
      await login(result);
    } catch {
      try {
        const result = await api.post<AuthResult>('/auth/guest');
        await login(result);
      } catch {}
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>🐾</Text>
      <Text style={styles.title}>PetCircle</Text>
      <Text style={styles.subtitle}>Your Pet, Your Circle</Text>

      {Platform.OS === 'ios' ? (
        <AppleAuthentication.AppleAuthenticationButton
          buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
          buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
          cornerRadius={12}
          style={styles.appleBtn}
          onPress={handleAppleLogin}
        />
      ) : (
        <TouchableOpacity
          style={styles.appleBtn}
          onPress={handleDevLogin}
          disabled={loading}
        >
          <Text style={styles.appleBtnText}>Sign in with Apple</Text>
        </TouchableOpacity>
      )}

      {loading && <ActivityIndicator style={{ marginTop: 16 }} color="#FF8A65" />}

      <Text style={styles.privacyNote}>
        By signing in, you agree to our{' '}
        <Text style={styles.privacyLink}>Privacy Policy</Text>
        {' '}and{' '}
        <Text style={styles.privacyLink}>Terms of Service</Text>.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, backgroundColor: '#fff' },
  logo: { fontSize: 80, marginBottom: 16 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#333' },
  subtitle: { fontSize: 16, color: '#999', marginBottom: 48 },
  appleBtn: { width: '100%', height: 50 },
  appleBtnText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  privacyNote: { fontSize: 12, color: '#999', textAlign: 'center', marginTop: 24, paddingHorizontal: 20, lineHeight: 18 },
  privacyLink: { color: '#FF8A65' },
});
