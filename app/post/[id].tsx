import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, router, Stack } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../hooks/useAuth';
import { fetchPostById, deletePost, toggleLike, fetchComments, createComment, deleteComment } from '../../services/posts';
import { createReport } from '../../services/reports';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { CommentItem, CommentInput } from '../../components/post/CommentItem';
import { EmptyState } from '../../components/ui/EmptyState';
import { useTheme } from '../../components/ui/ThemeContext';
import { SPACING, FONT_SIZE, BORDER_RADIUS } from '../../constants/layout';
import { CATEGORY_MAP, CategoryId } from '../../constants/categories';
import { formatDate, formatDistance, getExpirationLabel } from '../../utils/format';

export default function PostDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: post, isLoading } = useQuery({
    queryKey: ['post', id],
    queryFn: () => fetchPostById(id!),
    enabled: !!id,
  });

  const { data: comments, isLoading: commentsLoading } = useQuery({
    queryKey: ['comments', id],
    queryFn: () => fetchComments(id!),
    enabled: !!id,
  });

  const likeMutation = useMutation({
    mutationFn: () => toggleLike(id!, user!.id, post?.liked_by_user || false),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['post', id] });
      queryClient.invalidateQueries({ queryKey: ['nearbyPosts'] });
    },
  });

  const commentMutation = useMutation({
    mutationFn: (content: string) => createComment(id!, user!.id, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', id] });
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: () => deletePost(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nearbyPosts'] });
      router.back();
    },
  });

  const handleDelete = () => {
    Alert.alert('Delete Post', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deletePostMutation.mutate(),
      },
    ]);
  };

  const handleReport = () => {
    Alert.alert('Report Post', 'Select a reason', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Spam',
        onPress: () =>
          createReport({
            reporter_id: user!.id,
            post_id: id!,
            reason: 'spam',
          }),
      },
      {
        text: 'Inappropriate',
        onPress: () =>
          createReport({
            reporter_id: user!.id,
            post_id: id!,
            reason: 'inappropriate',
          }),
      },
      {
        text: 'Other',
        onPress: () =>
          createReport({
            reporter_id: user!.id,
            post_id: id!,
            reason: 'other',
          }),
      },
    ]);
  };

  if (isLoading) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!post) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Stack.Screen options={{ title: 'Post' }} />
        <EmptyState icon="😕" title="Post not found" />
      </View>
    );
  }

  const category = CATEGORY_MAP[post.category as CategoryId];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          title: 'Post',
          headerTintColor: colors.primary,
          headerStyle: { backgroundColor: colors.background },
          headerRight: () =>
            user?.id === post.user_id ? (
              <Button title="Delete" variant="danger" size="sm" onPress={handleDelete} />
            ) : (
              <Button title="Report" variant="outline" size="sm" onPress={handleReport} />
            ),
        }}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.postCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.header}>
            <Avatar uri={post.avatar_url} username={post.username} size={40} />
            <View style={styles.userInfo}>
              <Text style={[styles.username, { color: colors.text }]}>
                {post.display_name || post.username}
              </Text>
              <Text style={[styles.meta, { color: colors.textTertiary }]}>
                @{post.username} · {formatDate(post.created_at)}
              </Text>
            </View>
            {category && <Badge text={`${category.icon} ${category.label}`} />}
          </View>

          {post.content ? (
            <Text style={[styles.content_text, { color: colors.text }]}>{post.content}</Text>
          ) : null}

          {post.image_url && (
            <Image source={{ uri: post.image_url }} style={styles.image} resizeMode="cover" />
          )}

          {post.location_name && (
            <Text style={[styles.location, { color: colors.textTertiary }]}>
              📍 {post.location_name}
            </Text>
          )}

          <Text style={[styles.distance, { color: colors.textTertiary }]}>
            {post.distance_meters > 0
              ? `${formatDistance(post.distance_meters)} · `
              : ''}
            {getExpirationLabel(post.expires_at)}
          </Text>

          <View style={[styles.actions, { borderTopColor: colors.border }]}>
            <Button
              title={`${post.liked_by_user ? '❤️' : '🤍'} ${post.like_count || 'Like'}`}
              variant={post.liked_by_user ? 'primary' : 'outline'}
              size="sm"
              onPress={() => likeMutation.mutate()}
              disabled={!user}
            />
            <Text style={[styles.commentCount, { color: colors.textSecondary }]}>
              💬 {post.comment_count || 0} comments
            </Text>
          </View>
        </View>

        <Text style={[styles.commentsTitle, { color: colors.text }]}>Comments</Text>

        {commentsLoading ? (
          <ActivityIndicator size="small" color={colors.primary} style={{ marginTop: SPACING.lg }} />
        ) : comments && comments.length > 0 ? (
          comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              currentUserId={user?.id}
              onDelete={(commentId) => {
                Alert.alert('Delete Comment', 'Are you sure?', [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => {
                      deleteComment(commentId).then(() =>
                        queryClient.invalidateQueries({ queryKey: ['comments', id] })
                      );
                    },
                  },
                ]);
              }}
            />
          ))
        ) : (
          <EmptyState icon="💬" title="No comments yet" description="Be the first to comment!" />
        )}
      </ScrollView>

      <CommentInput
        onSubmit={(text) => commentMutation.mutate(text)}
        loading={commentMutation.isPending}
      />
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
    paddingBottom: SPACING.xxxl,
  },
  postCard: {
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userInfo: {
    flex: 1,
    marginLeft: SPACING.sm,
  },
  username: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
  },
  meta: {
    fontSize: FONT_SIZE.xs,
  },
  content_text: {
    fontSize: FONT_SIZE.md,
    lineHeight: 22,
    marginTop: SPACING.md,
  },
  image: {
    width: '100%',
    height: 250,
    borderRadius: BORDER_RADIUS.md,
    marginTop: SPACING.md,
  },
  location: {
    fontSize: FONT_SIZE.sm,
    marginTop: SPACING.sm,
  },
  distance: {
    fontSize: FONT_SIZE.xs,
    marginTop: SPACING.sm,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: SPACING.md,
  },
  commentCount: {
    fontSize: FONT_SIZE.sm,
  },
  commentsTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    marginTop: SPACING.xl,
    marginBottom: SPACING.md,
  },
});
