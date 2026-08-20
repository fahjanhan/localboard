import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';
import { useProfile, useUpdateProfile, useUserPosts } from '../../hooks/useProfile';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { PostCard } from '../../components/post/PostCard';
import { EmptyState, ErrorState } from '../../components/ui/EmptyState';
import { useTheme } from '../../components/ui/ThemeContext';
import { SPACING, FONT_SIZE, BORDER_RADIUS } from '../../constants/layout';
import { uploadAvatar } from '../../services/storage';
import { supabase } from '../../lib/supabase/client';

export default function ProfileScreen() {
  const { colors } = useTheme();
  const { user, signOut } = useAuth();
  const { data: profile, isLoading: profileLoading } = useProfile(user?.id);
  const { data: userPosts, isLoading: postsLoading } = useUserPosts(user?.id);
  const updateProfileMutation = useUpdateProfile(user?.id || '');

  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [loading, setLoading] = useState(false);

  const startEditing = () => {
    setDisplayName(profile?.display_name || '');
    setBio(profile?.bio || '');
    setEditing(true);
  };

  const saveProfile = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await updateProfileMutation.mutateAsync({
        display_name: displayName,
        bio,
      });
      setEditing(false);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const pickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.5,
      allowsEditing: true,
      aspect: [1, 1],
    });

    if (!result.canceled && user) {
      setLoading(true);
      try {
        const url = await uploadAvatar(user.id, result.assets[0].uri);
        await updateProfileMutation.mutateAsync({ avatar_url: url });
      } catch (err: any) {
        Alert.alert('Error', err.message || 'Failed to upload avatar');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const handleDeletePost = async (postId: string) => {
    Alert.alert('Delete Post', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await supabase.from('posts').delete().eq('id', postId);
        },
      },
    ]);
  };

  if (profileLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={{ color: colors.textTertiary }}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Profile</Text>
        <TouchableOpacity onPress={handleSignOut}>
          <Text style={[styles.signOut, { color: colors.error }]}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileSection}>
          <TouchableOpacity onPress={pickAvatar}>
            <Avatar
              uri={profile?.avatar_url}
              username={profile?.username}
              size={80}
            />
            <Text style={[styles.changeAvatar, { color: colors.primary }]}>Change</Text>
          </TouchableOpacity>

          {editing ? (
            <View style={styles.editForm}>
              <Input
                label="Display Name"
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="Your name"
              />
              <Input
                label="Bio"
                value={bio}
                onChangeText={setBio}
                placeholder="Tell people about yourself"
                multiline
                numberOfLines={3}
              />
              <View style={styles.editButtons}>
                <Button
                  title="Cancel"
                  onPress={() => setEditing(false)}
                  variant="outline"
                  size="sm"
                />
                <Button
                  title="Save"
                  onPress={saveProfile}
                  loading={loading}
                  size="sm"
                />
              </View>
            </View>
          ) : (
            <View style={styles.infoSection}>
              <Text style={[styles.displayName, { color: colors.text }]}>
                {profile?.display_name || profile?.username}
              </Text>
              <Text style={[styles.username, { color: colors.textSecondary }]}>
                @{profile?.username}
              </Text>
              {profile?.bio ? (
                <Text style={[styles.bio, { color: colors.textSecondary }]}>
                  {profile.bio}
                </Text>
              ) : null}
              <Button
                title="Edit Profile"
                onPress={startEditing}
                variant="outline"
                size="sm"
                style={{ marginTop: SPACING.md }}
              />
            </View>
          )}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>My Posts</Text>
        {postsLoading ? (
          <Text style={{ color: colors.textTertiary, textAlign: 'center', padding: SPACING.xl }}>
            Loading...
          </Text>
        ) : userPosts && userPosts.length > 0 ? (
          userPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              currentUserId={user?.id}
              onLike={() => {}}
              onDelete={() => handleDeletePost(post.id)}
            />
          ))
        ) : (
          <EmptyState
            icon="📝"
            title="No posts yet"
            description="Create your first post to get started!"
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
  },
  signOut: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: 100,
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  changeAvatar: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
  infoSection: {
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  displayName: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
  },
  username: {
    fontSize: FONT_SIZE.sm,
    marginTop: 2,
  },
  bio: {
    fontSize: FONT_SIZE.md,
    textAlign: 'center',
    marginTop: SPACING.sm,
    lineHeight: 22,
  },
  editForm: {
    width: '100%',
    marginTop: SPACING.md,
  },
  editButtons: {
    flexDirection: 'row',
    gap: SPACING.sm,
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    marginBottom: SPACING.md,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
