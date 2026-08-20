import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../hooks/useAuth';
import { getProfile, getUserPosts } from '../../services/profiles';
import { blockUser } from '../../services/reports';
import { Avatar } from '../../components/ui/Avatar';
import { PostCard } from '../../components/post/PostCard';
import { Button } from '../../components/ui/Button';
import { EmptyState, ErrorState } from '../../components/ui/EmptyState';
import { useTheme } from '../../components/ui/ThemeContext';
import { SPACING, FONT_SIZE } from '../../constants/layout';
import { formatDate } from '../../utils/format';

export default function ProfileDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { user } = useAuth();

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['profile', id],
    queryFn: () => getProfile(id!),
    enabled: !!id,
  });

  const { data: posts, isLoading: postsLoading } = useQuery({
    queryKey: ['userPosts', id],
    queryFn: () => getUserPosts(id!),
    enabled: !!id,
  });

  const handleBlock = () => {
    Alert.alert('Block User', `Block ${profile?.display_name || profile?.username}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Block',
        style: 'destructive',
        onPress: () => {
          blockUser(user!.id, id!);
          Alert.alert('Blocked', 'User has been blocked');
        },
      },
    ]);
  };

  if (profileLoading) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Stack.Screen options={{ title: 'Profile' }} />
        <ErrorState title="User not found" />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          title: profile.display_name || profile.username,
          headerTintColor: colors.primary,
          headerStyle: { backgroundColor: colors.background },
        }}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileSection}>
          <Avatar uri={profile.avatar_url} username={profile.username} size={80} />
          <Text style={[styles.displayName, { color: colors.text }]}>
            {profile.display_name || profile.username}
          </Text>
          <Text style={[styles.username, { color: colors.textSecondary }]}>
            @{profile.username}
          </Text>
          {profile.bio ? (
            <Text style={[styles.bio, { color: colors.textSecondary }]}>{profile.bio}</Text>
          ) : null}
          <Text style={[styles.joined, { color: colors.textTertiary }]}>
            Joined {formatDate(profile.created_at)}
          </Text>
          {user?.id !== id && (
            <Button
              title="Block User"
              variant="outline"
              size="sm"
              onPress={handleBlock}
              style={{ marginTop: SPACING.md }}
            />
          )}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Posts</Text>

        {postsLoading ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : posts && posts.length > 0 ? (
          posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              currentUserId={user?.id}
              onLike={() => {}}
            />
          ))
        ) : (
          <EmptyState icon="📝" title="No posts yet" />
        )}
      </ScrollView>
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
  content: {
    padding: SPACING.lg,
    paddingBottom: 100,
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  displayName: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    marginTop: SPACING.md,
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
  joined: {
    fontSize: FONT_SIZE.xs,
    marginTop: SPACING.sm,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    marginBottom: SPACING.md,
  },
});
