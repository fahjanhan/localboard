import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../ui/ThemeContext';
import { SPACING, BORDER_RADIUS, FONT_SIZE } from '../../constants/layout';
import type { Board } from '../../lib/types';

interface BoardCardProps {
  board: Board;
  isMember: boolean;
  memberCount?: number;
  onToggle: () => void;
  onPress?: () => void;
}

export function BoardCard({
  board,
  isMember,
  memberCount,
  onToggle,
  onPress,
}: BoardCardProps) {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: isMember ? colors.primary : colors.border,
          borderWidth: isMember ? 2 : 1,
        },
      ]}
    >
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>{board.icon}</Text>
      </View>
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.text }]}>{board.name}</Text>
        <Text style={[styles.description, { color: colors.textSecondary }]} numberOfLines={1}>
          {board.description}
        </Text>
        {memberCount !== undefined && (
          <Text style={[styles.members, { color: colors.textTertiary }]}>
            {memberCount} members
          </Text>
        )}
      </View>
      <TouchableOpacity
        onPress={onToggle}
        style={[
          styles.joinButton,
          {
            backgroundColor: isMember ? colors.errorLight : colors.primaryLight,
          },
        ]}
      >
        <Text
          style={[
            styles.joinText,
            { color: isMember ? colors.error : colors.primary },
          ]}
        >
          {isMember ? 'Leave' : 'Join'}
        </Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 24,
  },
  info: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  name: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
  },
  description: {
    fontSize: FONT_SIZE.sm,
    marginTop: 2,
  },
  members: {
    fontSize: FONT_SIZE.xs,
    marginTop: 4,
  },
  joinButton: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
  },
  joinText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
});
