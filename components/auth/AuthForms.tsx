import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useTheme } from '../ui/ThemeContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { SPACING, FONT_SIZE } from '../../constants/layout';

interface LoginFormProps {
  onLogin: (email: string, password: string) => Promise<{ error: any }>;
  onSwitchToSignUp: () => void;
  loading: boolean;
}

export function LoginForm({ onLogin, onSwitchToSignUp, loading }: LoginFormProps) {
  const { colors } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }
    setError('');
    const result = await onLogin(email.trim(), password);
    if (result.error) {
      setError(result.error.message || 'Login failed');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={[styles.logo, { color: colors.primary }]}>📍 LocalBoard</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Discover what's happening nearby
        </Text>
      </View>

      <View style={styles.form}>
        <Input
          label="Email"
          placeholder="you@example.com"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />
        <Input
          label="Password"
          placeholder="••••••••"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        {error ? (
          <Text style={[styles.error, { color: colors.error }]}>{error}</Text>
        ) : null}
        <Button
          title="Sign In"
          onPress={handleSubmit}
          loading={loading}
          fullWidth
          style={{ marginTop: SPACING.sm }}
        />
        <Button
          title="Create Account"
          onPress={onSwitchToSignUp}
          variant="outline"
          fullWidth
          style={{ marginTop: SPACING.sm }}
        />
      </View>
    </ScrollView>
  );
}

interface SignUpFormProps {
  onSignUp: (email: string, password: string, username: string) => Promise<{ error: any }>;
  onSwitchToLogin: () => void;
  loading: boolean;
}

export function SignUpForm({ onSignUp, onSwitchToLogin, loading }: SignUpFormProps) {
  const { colors } = useTheme();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!email.trim() || !username.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (username.length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setError('');
    const result = await onSignUp(email.trim(), password, username.trim());
    if (result.error) {
      setError(result.error.message || 'Sign up failed');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={[styles.logo, { color: colors.primary }]}>📍 LocalBoard</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Join your local community
        </Text>
      </View>

      <View style={styles.form}>
        <Input
          label="Username"
          placeholder="choose_a_username"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          autoComplete="username"
        />
        <Input
          label="Email"
          placeholder="you@example.com"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />
        <Input
          label="Password"
          placeholder="••••••••"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <Input
          label="Confirm Password"
          placeholder="••••••••"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
        />
        {error ? (
          <Text style={[styles.error, { color: colors.error }]}>{error}</Text>
        ) : null}
        <Button
          title="Create Account"
          onPress={handleSubmit}
          loading={loading}
          fullWidth
          style={{ marginTop: SPACING.sm }}
        />
        <Button
          title="Sign In"
          onPress={onSwitchToLogin}
          variant="outline"
          fullWidth
          style={{ marginTop: SPACING.sm }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING.xxl,
    paddingVertical: SPACING.xxxl,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xxxl,
  },
  logo: {
    fontSize: FONT_SIZE.xxxl,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: FONT_SIZE.md,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  form: {
    width: '100%',
  },
  error: {
    fontSize: FONT_SIZE.sm,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
});
