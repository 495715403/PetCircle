import * as ImagePicker from 'expo-image-picker';

export async function pickSingleImage(): Promise<string | null> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) return null;
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.8,
  });
  if (!result.canceled && result.assets[0]) return result.assets[0].uri;
  return null;
}

export async function pickMultipleImages(): Promise<string[]> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) return [];
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.8,
    allowsMultipleSelection: true,
  });
  if (!result.canceled) return result.assets.map(a => a.uri);
  return [];
}
