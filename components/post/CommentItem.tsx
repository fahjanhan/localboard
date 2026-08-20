import React from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { useTheme } from '../ui/ThemeContext';
import { Avatar } from '../ui/Avatar';
import { SPACING, BORDER_RADIUS, FONT_SIZE } from '../../constants/layout';
import { formatDate } from '../../utils/format';
import type { Comment } from '../../lib/types';

interface CommentItemProps {
  comment: Comment;
  currentUserId?: string;
  onDelete?: (id: string) => void;
}

export function CommentItem({ comment, currentUserId, onDelete }: CommentItemProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { borderBottomColor: colors.border }]}>
      <View style={styles.header}>
        <Avatar uri={comment.avatar_url} username={comment.username} size={28} />
        <View style={styles.userInfo}>
          <Text style={[styles.username, { color: colors.text }]} numberOfLines={1}>
            {comment.display_name || comment.username}
          </Text>
          <Text style={[styles.time, { color: colors.textTertiary }]}>
            {formatDate(comment.created_at)}
          </Text>
        </View>
      </View>
      <Text style={[styles.content, { color: colors.text }]}>{comment.content}</Text>
      {currentUserId === comment.user_id && (
        <TouchableOpacity onPress={() => onDelete?.(comment.id)}>
          <Text style={[styles.delete, { color: colors.error }]}>Delete</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

interface CommentInputProps {
  onSubmit: (text: string) => void;
  loading?: boolean;
}

export function CommentInput({ onSubmit, loading }: CommentInputProps) {
  const { colors } = useTheme();
  const [text, setText] = React.useState('');

  const handleSubmit = () => {
    if (text.trim()) {
      onSubmit(text.trim());
      setText('');
    }
  };

  return (
    <View style={[styles.inputContainer, { borderTopColor: colors.border }]}>
      <TextInput
        style={[styles.input, { color: colors.text, backgroundColor: colors.inputBackground }]}
        placeholder="Write a comment..."
        placeholderTextColor={colors.textTertiary}
        value={text}
        onChangeText={setText}
        multiline
        maxLength={500}
      />
      <TouchableOpacity
        onPress={handleSubmit}
        disabled={!text.trim() || loading}
        style={[
          styles.sendButton,
          {
            backgroundColor: text.trim() ? colors.primary : colors.surfaceSecondary,
          },
        ]}
      >
        <Text
          style={{
            color: text.trim() ? '#FFFFFF' : colors.textTertiary,
            fontSize: FONT_SIZE.sm,
            fontWeight: '600',
          }}
        >
          Send
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userInfo: {
    marginLeft: SPACING.sm,
    flex: 1,
  },
  username: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  time: {
    fontSize: FONT_SIZE.xs,
  },
  content: {
    fontSize: FONT_SIZE.md,
    lineHeight: 20,
    marginTop: SPACING.xs,
    marginLeft: 36,
  },
  delete: {
    fontSize: FONT_SIZE.xs,
    marginTop: SPACING.xs,
    marginLeft: 36,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingVertical: SPACING.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: SPACING.sm,
  },
  input: {
    flex: 1,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontSize: FONT_SIZE.md,
    maxHeight: 80,
  },
  sendButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
});
