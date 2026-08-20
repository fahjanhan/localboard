import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';
import { useLocation } from '../../hooks/useLocation';
import { useBoards } from '../../hooks/useBoards';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useTheme } from '../../components/ui/ThemeContext';
import { SPACING, FONT_SIZE, BORDER_RADIUS } from '../../constants/layout';
import { CATEGORIES, CategoryId } from '../../constants/categories';
import { POST_VISIBILITY_OPTIONS, EXPIRATION_OPTIONS } from '../../constants/radii';
import { supabase } from '../../lib/supabase/client';
import { uploadPostImage } from '../../services/storage';

export default function CreatePostScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { location } = useLocation();
  const { data: boards } = useBoards();

  const [content, setContent] = useState('');
  const [category, setCategory] = useState<CategoryId>('general');
  const [boardId, setBoardId] = useState<string | null>(null);
  const [locationName, setLocationName] = useState('');
  const [visibilityRadius, setVisibilityRadius] = useState(3);
  const [expiration, setExpiration] = useState(0);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: true,
      aspect: [4, 3],
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      allowsEditing: true,
      aspect: [4, 3],
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleCreate = async () => {
    if (!user || !location) return;
    if (!content.trim() && !imageUri) {
      Alert.alert('Error', 'Please add some content or an image');
      return;
    }

    setLoading(true);
    try {
      let imageUrl: string | null = null;
      if (imageUri) {
        imageUrl = await uploadPostImage(user.id, imageUri);
      }

      const expiresAt = expiration > 0
        ? new Date(Date.now() + expiration * 60 * 60 * 1000).toISOString()
        : null;

      const { error } = await supabase.rpc('create_post_with_location' as any, {
        p_user_id: user.id,
        p_content: content.trim(),
        p_image_url: imageUrl,
        p_category: category,
        p_board_id: boardId,
        p_location_name: locationName || null,
        p_visibility_radius_km: visibilityRadius,
        p_expires_at: expiresAt,
        p_lat: location.latitude,
        p_lng: location.longitude,
      } as any);

      if (error) throw error;

      Alert.alert('Posted!', 'Your post is now visible to nearby users.', [
        { text: 'OK', onPress: () => router.replace('/(tabs)') },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.text }]}>New Post</Text>
          <Button title="Post" onPress={handleCreate} loading={loading} size="sm" />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Input
            placeholder="What's happening nearby?"
            value={content}
            onChangeText={setContent}
            multiline
            numberOfLines={4}
            style={styles.textInput}
          />

          {imageUri && (
            <View style={styles.imageContainer}>
              <Image source={{ uri: imageUri }} style={styles.image} resizeMode="cover" />
              <TouchableOpacity
                onPress={() => setImageUri(null)}
                style={[styles.removeImage, { backgroundColor: colors.error }]}
              >
                <Text style={styles.removeImageText}>✕</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.imageButtons}>
            <TouchableOpacity
              onPress={pickImage}
              style={[styles.imageBtn, { backgroundColor: colors.surfaceSecondary }]}
            >
              <Text style={[styles.imageBtnText, { color: colors.text }]}>🖼 Gallery</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={takePhoto}
              style={[styles.imageBtn, { backgroundColor: colors.surfaceSecondary }]}
            >
              <Text style={[styles.imageBtnText, { color: colors.text }]}>📷 Camera</Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                onPress={() => setCategory(cat.id as CategoryId)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: category === cat.id ? colors.primary : colors.surfaceSecondary,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: category === cat.id ? '#FFFFFF' : colors.textSecondary },
                  ]}
                >
                  {cat.icon} {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Input
            label="Location name (optional)"
            placeholder="e.g. Central Park"
            value={locationName}
            onChangeText={setLocationName}
          />

          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Visibility radius
          </Text>
          <View style={styles.radiusRow}>
            {POST_VISIBILITY_OPTIONS.map((r) => (
              <TouchableOpacity
                key={r}
                onPress={() => setVisibilityRadius(r)}
                style={[
                  styles.radiusOption,
                  {
                    backgroundColor: visibilityRadius === r ? colors.primary : colors.surfaceSecondary,
                  },
                ]}
              >
                <Text
                  style={{
                    color: visibilityRadius === r ? '#FFFFFF' : colors.textSecondary,
                    fontWeight: '600',
                    fontSize: FONT_SIZE.sm,
                  }}
                >
                  {r} km
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Expiration
          </Text>
          <View style={styles.expiryRow}>
            {EXPIRATION_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                onPress={() => setExpiration(opt.value)}
                style={[
                  styles.expiryOption,
                  {
                    backgroundColor: expiration === opt.value ? colors.primary : colors.surfaceSecondary,
                  },
                ]}
              >
                <Text
                  style={{
                    color: expiration === opt.value ? '#FFFFFF' : colors.textSecondary,
                    fontWeight: '600',
                    fontSize: FONT_SIZE.xs,
                  }}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {boards && boards.length > 0 && (
            <>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                Board (optional)
              </Text>
              <View style={styles.boardRow}>
                <TouchableOpacity
                  onPress={() => setBoardId(null)}
                  style={[
                    styles.boardOption,
                    {
                      backgroundColor: !boardId ? colors.primary : colors.surfaceSecondary,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: !boardId ? '#FFFFFF' : colors.textSecondary,
                      fontWeight: '600',
                      fontSize: FONT_SIZE.sm,
                    }}
                  >
                    None
                  </Text>
                </TouchableOpacity>
                {boards.map((b) => (
                  <TouchableOpacity
                    key={b.id}
                    onPress={() => setBoardId(b.id)}
                    style={[
                      styles.boardOption,
                      {
                        backgroundColor: boardId === b.id ? colors.primary : colors.surfaceSecondary,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: boardId === b.id ? '#FFFFFF' : colors.textSecondary,
                        fontWeight: '600',
                        fontSize: FONT_SIZE.sm,
                      }}
                    >
                      {b.icon} {b.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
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
  content: {
    padding: SPACING.lg,
    paddingBottom: 100,
  },
  textInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  imageContainer: {
    position: 'relative',
    marginTop: SPACING.md,
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: BORDER_RADIUS.md,
  },
  removeImage: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeImageText: {
    color: '#FFFFFF',
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
  },
  imageButtons: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  imageBtn: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  imageBtnText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  chipScroll: {
    marginHorizontal: -SPACING.lg,
    paddingHorizontal: SPACING.lg,
  },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    marginRight: SPACING.sm,
  },
  chipText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
  },
  radiusRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  radiusOption: {
    flex: 1,
    paddingVertical: SPACING.sm + 2,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  expiryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  expiryOption: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
  boardRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  boardOption: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
  },
});
