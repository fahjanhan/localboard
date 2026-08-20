import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../ui/ThemeContext';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Card';
import { SPACING, BORDER_RADIUS, FONT_SIZE } from '../../constants/layout';
import { formatDate, formatDistance, getExpirationLabel } from '../../utils/format';
import { CATEGORY_MAP } from '../../constants/categories';
import type { PostWithAuthor } from '../../lib/types';

interface PostCardProps {
  post: PostWithAuthor;
  currentUserId?: string;
  onLike: () => void;
  onReport?: () => void;
  onDelete?: () => void;
}

export function PostCard({
  post,
  currentUserId,
  onLike,
  onReport,
  onDelete,
}: PostCardProps) {
  const { colors } = useTheme();
  const isOwner = currentUserId === post.user_id;
  const category = CATEGORY_MAP[post.category as keyof typeof CATEGORY_MAP];

  const handlePress = () => {
    router.push(`/post/${post.id}`);
  };

  const handleUserPress = () => {
    router.push(`/profile/${post.user_id}`);
  };

  const handleLongPress = () => {
    if (isOwner) {
      Alert.alert('Delete Post', 'Are you sure you want to delete this post?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete?.() },
      ]);
    } else if (onReport) {
      Alert.alert('Report Post', 'Select a reason', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Spam', onPress: () => onReport?.() },
        { text: 'Inappropriate', onPress: () => onReport?.() },
      ]);
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      onLongPress={handleLongPress}
      activeOpacity={0.7}
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={handleUserPress} style={styles.userInfo}>
          <Avatar uri={post.avatar_url} username={post.username} size={36} />
          <View style={styles.userText}>
            <Text style={[styles.username, { color: colors.text }]} numberOfLines={1}>
              {post.display_name || post.username}
            </Text>
            <Text style={[styles.meta, { color: colors.textTertiary }]}>
              {formatDate(post.created_at)}
              {post.distance_meters > 0 && ` · ${formatDistance(post.distance_meters)}`}
            </Text>
          </View>
        </TouchableOpacity>
        {category ? (
          <Badge text={`${category.icon} ${category.label}`} />
        ) : null}
      </View>

      {post.content ? (
        <Text style={[styles.content, { color: colors.text }]} numberOfLines={6}>
          {post.content}
        </Text>
      ) : null}

      {post.image_url ? (
        <Image
          source={{ uri: post.image_url }}
          style={styles.image}
          resizeMode="cover"
        />
      ) : null}

      {post.location_name ? (
        <Text style={[styles.location, { color: colors.textTertiary }]}>
          📍 {post.location_name}
        </Text>
      ) : null}

      <View style={styles.footer}>
        <TouchableOpacity
          onPress={onLike}
          style={styles.actionButton}
          activeOpacity={0.6}
        >
          <Text
            style={[
              styles.actionText,
              {
                color: post.liked_by_user ? colors.like : colors.textSecondary,
              },
            ]}
          >
            {post.liked_by_user ? '❤️' : '🤍'} {post.like_count || ''}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handlePress}
          style={styles.actionButton}
          activeOpacity={0.6}
        >
          <Text style={[styles.actionText, { color: colors.textSecondary }]}>
            💬 {post.comment_count || ''}
          </Text>
        </TouchableOpacity>

        {post.expires_at ? (
          <Text style={[styles.expiry, { color: colors.textTertiary }]}>
            {getExpirationLabel(post.expires_at)}
          </Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userText: {
    marginLeft: SPACING.sm,
    flex: 1,
  },
  username: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  meta: {
    fontSize: FONT_SIZE.xs,
    marginTop: 1,
  },
  content: {
    fontSize: FONT_SIZE.md,
    lineHeight: 22,
    marginTop: SPACING.md,
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: BORDER_RADIUS.md,
    marginTop: SPACING.md,
  },
  location: {
    fontSize: FONT_SIZE.xs,
    marginTop: SPACING.sm,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
    gap: SPACING.lg,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
  },
  expiry: {
    fontSize: FONT_SIZE.xs,
    marginLeft: 'auto' as const,
  },
});
