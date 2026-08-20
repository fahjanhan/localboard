import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../hooks/useAuth';
import { useLocation } from '../../hooks/useLocation';
import { useNearbyPosts } from '../../hooks/useNearbyPosts';
import { useBoardMemberships, useJoinBoard, useLeaveBoard } from '../../hooks/useBoards';
import { PostCard } from '../../components/post/PostCard';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { useTheme } from '../../components/ui/ThemeContext';
import { SPACING, FONT_SIZE, BORDER_RADIUS } from '../../constants/layout';
import { BOARDS_LIST } from '../../constants/radii';
import { supabase } from '../../lib/supabase/client';

export default function BoardDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { user } = useAuth();
  const { location } = useLocation();
  const { data: memberships } = useBoardMemberships(user?.id);
  const joinMutation = useJoinBoard(user?.id || '');
  const leaveMutation = useLeaveBoard(user?.id || '');

  const board = BOARDS_LIST.find((b) => b.id === id);
  const isMember = memberships?.includes(id || '') || false;

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useNearbyPosts({
    location,
    radius: 10,
    boardId: id || undefined,
    enabled: !!location && isMember,
  });

  const posts = data?.pages.flat() || [];

  const handleToggle = () => {
    if (!user || !id) return;
    if (isMember) {
      leaveMutation.mutate(id);
    } else {
      joinMutation.mutate(id);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          title: board?.name || 'Board',
          headerTintColor: colors.primary,
          headerStyle: { backgroundColor: colors.background },
          headerRight: () => (
            <Button
              title={isMember ? 'Leave' : 'Join'}
              variant={isMember ? 'danger' : 'primary'}
              size="sm"
              onPress={handleToggle}
            />
          ),
        }}
      />

      {board && (
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Text style={styles.boardIcon}>{board.icon}</Text>
          <Text style={[styles.boardName, { color: colors.text }]}>{board.name}</Text>
          <Text style={[styles.boardDesc, { color: colors.textSecondary }]}>
            {board.description}
          </Text>
        </View>
      )}

      {!isMember ? (
        <EmptyState
          icon="📋"
          title="Join this board"
          description="Join to see posts from this board in your feed."
        />
      ) : isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={posts}
          renderItem={({ item }) => (
            <PostCard
              post={item}
              currentUserId={user?.id}
              onLike={() => {}}
            />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <EmptyState
              icon="🔍"
              title="No posts in this board yet"
              description="Be the first to post!"
            />
          }
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) fetchNextPage();
          }}
          onEndReachedThreshold={0.5}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  boardIcon: {
    fontSize: 48,
  },
  boardName: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    marginTop: SPACING.sm,
  },
  boardDesc: {
    fontSize: FONT_SIZE.md,
    marginTop: SPACING.xs,
  },
  list: {
    padding: SPACING.lg,
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
