import * as FileSystem from 'expo-file-system';
import { supabase } from '../lib/supabase/client';

export async function uploadPostImage(
  userId: string,
  uri: string
): Promise<string> {
  const ext = uri.split('.').pop() || 'jpg';
  const filePath = `${userId}/${Date.now()}.${ext}`;

  const formData = new FormData();
  formData.append('file', {
    uri,
    name: filePath,
    type: `image/${ext}`,
  } as any);

  const { data, error } = await supabase.storage
    .from('post-images')
    .upload(filePath, formData, {
      contentType: `image/${ext}`,
    });

  if (error) throw error;

  const { data: urlData } = supabase.storage
    .from('post-images')
    .getPublicUrl(data.path);

  return urlData.publicUrl;
}

export async function uploadAvatar(
  userId: string,
  uri: string
): Promise<string> {
  const ext = uri.split('.').pop() || 'jpg';
  const filePath = `avatars/${userId}.${ext}`;

  const { data, error } = await supabase.storage
    .from('avatars')
    .upload(filePath, uri, {
      contentType: `image/${ext}`,
      upsert: true,
    });

  if (error) throw error;

  const { data: urlData } = supabase.storage
    .from('avatars')
    .getPublicUrl(data.path);

  return urlData.publicUrl;
}

export async function deletePostImage(path: string): Promise<void> {
  const { error } = await supabase.storage.from('post-images').remove([path]);
  if (error) throw error;
}
