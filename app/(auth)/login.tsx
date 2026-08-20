import React, { useState } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { LoginForm, SignUpForm } from '../../components/auth/AuthForms';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../components/ui/ThemeContext';

export default function AuthScreen() {
  const { colors } = useTheme();
  const { signIn, signUp, loading: authLoading } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (email: string, password: string) => {
    setLoading(true);
    const result = await signIn(email, password);
    setLoading(false);
    if (!result.error) {
      router.replace('/(tabs)');
    }
    return result;
  };

  const handleSignUp = async (email: string, password: string, username: string) => {
    setLoading(true);
    const result = await signUp(email, password, username);
    setLoading(false);
    if (!result.error) {
      router.replace('/(tabs)');
    }
    return result;
  };

  if (authLoading) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {isSignUp ? (
        <SignUpForm
          onSignUp={handleSignUp}
          onSwitchToLogin={() => setIsSignUp(false)}
          loading={loading}
        />
      ) : (
        <LoginForm
          onLogin={handleLogin}
          onSwitchToSignUp={() => setIsSignUp(true)}
          loading={loading}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
