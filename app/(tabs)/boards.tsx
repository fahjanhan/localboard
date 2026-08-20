import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../hooks/useAuth';
import { useBoards, useBoardMemberships, useJoinBoard, useLeaveBoard } from '../../hooks/useBoards';
import { BoardCard } from '../../components/board/BoardCard';
import { EmptyState, ErrorState } from '../../components/ui/EmptyState';
import { useTheme } from '../../components/ui/ThemeContext';
import { SPACING, FONT_SIZE } from '../../constants/layout';

export default function BoardsScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { data: boards, isLoading, error } = useBoards();
  const { data: memberships } = useBoardMemberships(user?.id);
  const joinMutation = useJoinBoard(user?.id || '');
  const leaveMutation = useLeaveBoard(user?.id || '');

  const isMember = (boardId: string) => memberships?.includes(boardId) || false;

  const handleToggle = (boardId: string) => {
    if (!user) return;
    if (isMember(boardId)) {
      leaveMutation.mutate(boardId);
    } else {
      joinMutation.mutate(boardId);
    }
  };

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
        <Text style={[styles.title, { color: colors.text }]}>Boards</Text>
      </View>

      <FlatList
        data={boards || []}
        renderItem={({ item }) => (
          <BoardCard
            board={item}
            isMember={isMember(item.id)}
            onToggle={() => handleToggle(item.id)}
          />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState icon="📋" title="No boards yet" />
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
    padding: SPACING.lg,
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
