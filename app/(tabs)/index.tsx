import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../hooks/useAuth';
import { useLocation } from '../../hooks/useLocation';
import { useNearbyPosts } from '../../hooks/useNearbyPosts';
import { useToggleLike } from '../../hooks/useLikes';
import { PostCard } from '../../components/post/PostCard';
import { PostSkeleton } from '../../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../../components/ui/EmptyState';
import { useTheme } from '../../components/ui/ThemeContext';
import { SPACING, FONT_SIZE, BORDER_RADIUS } from '../../constants/layout';
import { FEED_RADIUS_OPTIONS } from '../../constants/radii';
import type { FeedRadius } from '../../constants/radii';
import type { PostWithAuthor } from '../../lib/types';
import { supabase } from '../../lib/supabase/client';

export default function HomeScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { location, loading: locationLoading, refresh: refreshLocation } = useLocation();
  const [radius, setRadius] = useState<FeedRadius>(3);
  const [category] = useState<string | undefined>();

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useNearbyPosts({
    location,
    radius,
    category,
    enabled: !!location,
  });

  const toggleLikeMutation = useToggleLike('any');

  const posts: PostWithAuthor[] = data?.pages.flat() ?? [];

  const handleLike = useCallback(
    (postId: string, liked: boolean) => {
      if (!user) return;
      toggleLikeMutation.mutate({ userId: user.id, liked });
    },
    [user, toggleLikeMutation]
  );

  const handleDelete = useCallback(async (postId: string) => {
    const { error } = await supabase.from('posts').delete().eq('id', postId);
    if (!error) refetch();
  }, [refetch]);

  const renderItem = useCallback(
    ({ item }: { item: PostWithAuthor }) => (
      <PostCard
        post={item}
        currentUserId={user?.id}
        onLike={() => handleLike(item.id, item.liked_by_user)}
        onDelete={() => handleDelete(item.id)}
      />
    ),
    [user?.id, handleLike, handleDelete]
  );

  const renderFooter = () => {
    if (!hasNextPage || isFetchingNextPage) return null;
    return (
      <TouchableOpacity onPress={() => fetchNextPage()} style={styles.loadMore}>
        <Text style={[styles.loadMoreText, { color: colors.primary }]}>Load more</Text>
      </TouchableOpacity>
    );
  };

  if (locationLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Nearby</Text>
        </View>
        <View style={styles.skeletons}>
          <PostSkeleton />
          <PostSkeleton />
          <PostSkeleton />
        </View>
      </SafeAreaView>
    );
  }

  if (!location) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <EmptyState
          icon="📍"
          title="Location Required"
          description="Enable location access to see posts near you."
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Nearby</Text>
        <TouchableOpacity onPress={refreshLocation}>
          <Text style={[styles.refresh, { color: colors.primary }]}>Refresh</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={[styles.radiusBar, { backgroundColor: colors.surface }]}
        contentContainerStyle={styles.radiusContent}
      >
        {FEED_RADIUS_OPTIONS.map((r) => (
          <TouchableOpacity
            key={r}
            onPress={() => setRadius(r)}
            style={[
              styles.radiusChip,
              {
                backgroundColor: radius === r ? colors.primary : colors.surfaceSecondary,
              },
            ]}
          >
            <Text
              style={[
                styles.radiusText,
                {
                  color: radius === r ? '#FFFFFF' : colors.textSecondary,
                },
              ]}
            >
              {r} km
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {isError ? (
        <ErrorState message={(error as Error)?.message} />
      ) : (
        <FlatList
          data={posts}
          renderItem={renderItem}
          keyExtractor={(item: PostWithAuthor) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            !isLoading ? (
              <EmptyState
                icon="🔍"
                title="No posts nearby"
                description="Be the first to post something in this area!"
              />
            ) : null
          }
          ListFooterComponent={renderFooter}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) fetchNextPage();
          }}
          onEndReachedThreshold={0.5}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor={colors.primary}
            />
          }
          ListHeaderComponent={
            isLoading ? (
              <View style={styles.skeletons}>
                <PostSkeleton />
                <PostSkeleton />
              </View>
            ) : null
          }
        />
      )}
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
  refresh: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  radiusBar: {
    maxHeight: 52,
  },
  radiusContent: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },
  radiusChip: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
  },
  radiusText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  list: {
    padding: SPACING.lg,
    paddingBottom: 100,
  },
  skeletons: {
    padding: SPACING.lg,
  },
  loadMore: {
    paddingVertical: SPACING.lg,
    alignItems: 'center',
  },
  loadMoreText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
});
