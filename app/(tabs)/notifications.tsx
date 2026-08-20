import React, { useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../hooks/useAuth';
import { useNotifications, useMarkNotificationsRead } from '../../hooks/useNotifications';
import { NotificationItem } from '../../components/notification/NotificationItem';
import { EmptyState, ErrorState } from '../../components/ui/EmptyState';
import { useTheme } from '../../components/ui/ThemeContext';
import { SPACING, FONT_SIZE } from '../../constants/layout';

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { data: notifications, isLoading, error } = useNotifications(user?.id);
  const markReadMutation = useMarkNotificationsRead(user?.id || '');

  useEffect(() => {
    if (user?.id && notifications && notifications.length > 0) {
      const hasUnread = notifications.some((n) => !n.read);
      if (hasUnread) {
        markReadMutation.mutate();
      }
    }
  }, [notifications, user?.id]);

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <ErrorState />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Notifications</Text>
      </View>

      <FlatList
        data={notifications || []}
        renderItem={({ item }) => (
          <NotificationItem
            notification={item}
            onMarkRead={() => markReadMutation.mutate()}
          />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="🔔"
            title="No notifications yet"
            description="You'll see activity on your posts here."
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
  },
  list: {
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
