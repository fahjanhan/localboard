import React from 'react';
import { View, Text, Image, StyleSheet, ImageStyle } from 'react-native';
import { useTheme } from '../ui/ThemeContext';
import { BORDER_RADIUS, FONT_SIZE } from '../../constants/layout';

interface AvatarProps {
  uri?: string | null;
  username?: string;
  size?: number;
  style?: ImageStyle;
}

export function Avatar({ uri, username, size = 40, style }: AvatarProps) {
  const { colors } = useTheme();

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          },
          style,
        ]}
      />
    );
  }

  const initial = username ? username.charAt(0).toUpperCase() : '?';

  return (
    <View
      style={[
        styles.placeholder,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors.primaryLight,
        },
      ]}
    >
      <Text
        style={[
          styles.initial,
          {
            color: colors.primary,
            fontSize: size * 0.4,
          },
        ]}
      >
        {initial}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    fontWeight: '600',
  },
});
