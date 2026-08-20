import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../ui/ThemeContext';
import { Avatar } from '../ui/Avatar';
import { SPACING, FONT_SIZE } from '../../constants/layout';
import { formatDate } from '../../utils/format';
import type { Notification } from '../../lib/types';

interface NotificationItemProps {
  notification: Notification;
  onMarkRead: () => void;
}

export function NotificationItem({ notification, onMarkRead }: NotificationItemProps) {
  const { colors } = useTheme();

  const getIcon = () => {
    switch (notification.type) {
      case 'like':
        return '❤️';
      case 'comment':
        return '💬';
      case 'board_invite':
        return '📋';
      default:
        return '🔔';
    }
  };

  const getMessage = () => {
    const actor = notification.actor?.display_name || notification.actor?.username || 'Someone';
    switch (notification.type) {
      case 'like':
        return `${actor} liked your post`;
      case 'comment':
        return `${actor} commented on your post`;
      case 'board_invite':
        return `${actor} invited you to a board`;
      default:
        return 'You have a new notification';
    }
  };

  const handlePress = () => {
    onMarkRead();
    if (notification.post_id) {
      router.push(`/post/${notification.post_id}`);
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={[
        styles.container,
        {
          backgroundColor: notification.read ? 'transparent' : colors.primaryLight,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <Avatar
        uri={notification.actor?.avatar_url}
        username={notification.actor?.username}
        size={36}
      />
      <View style={styles.content}>
        <Text style={[styles.message, { color: colors.text }]}>
          {getIcon()} {getMessage()}
        </Text>
        <Text style={[styles.time, { color: colors.textTertiary }]}>
          {formatDate(notification.created_at)}
        </Text>
      </View>
      {!notification.read && (
        <View style={[styles.unreadDot, { backgroundColor: colors.primary }]} />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  content: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  message: {
    fontSize: FONT_SIZE.sm,
    lineHeight: 20,
  },
  time: {
    fontSize: FONT_SIZE.xs,
    marginTop: 2,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: SPACING.sm,
  },
});
