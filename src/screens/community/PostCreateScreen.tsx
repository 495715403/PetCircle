import React, { useState } from 'react';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity,
  Image, StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { api } from '../../api/client';

const CATEGORIES = [
  { key: 'EXPERIENCE', label: 'Experience' },
  { key: 'RECOMMENDATION', label: 'Recommend' },
  { key: 'RESCUE', label: 'Rescue' },
];

export default function PostCreateScreen({ navigation }: any) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('EXPERIENCE');
  const [images, setImages] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const pickImages = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], quality: 0.8, allowsMultipleSelection: true,
    });
    if (!result.canceled) {
      setImages(prev => [...prev, ...result.assets.map(a => a.uri)]);
    }
  };

  const handleSubmit = async () => {
    if (!content.trim()) { Alert.alert('Validation', 'Please write some content.'); return; }
    setSaving(true);
    try {
      await api.post('/community/posts', {
        title: title.trim() || undefined,
        content: content.trim(),
        category,
        images: images.length > 0 ? images : undefined,
      });
      navigation.goBack();
    } catch {
      Alert.alert('Error', 'Failed to create post.');
    }
    setSaving(false);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Category */}
        <Text style={styles.label}>Category</Text>
        <View style={styles.catRow}>
          {CATEGORIES.map(c => (
            <TouchableOpacity
              key={c.key}
              style={[styles.catBtn, category === c.key && styles.catBtnActive]}
              onPress={() => setCategory(c.key)}
            >
              <Text style={[styles.catBtnText, category === c.key && styles.catBtnTextActive]}>
                {c.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Title */}
        <Text style={styles.label}>Title (optional)</Text>
        <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="Give it a title..." />

        {/* Content */}
        <Text style={styles.label}>Content</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={content}
          onChangeText={setContent}
          placeholder="Share your pet story..."
          multiline
        />

        {/* Images */}
        <Text style={styles.label}>Photos</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoRow}>
          {images.map((uri, i) => (
            <Image key={i} source={{ uri }} style={styles.photo} />
          ))}
          <TouchableOpacity style={styles.addPhoto} onPress={pickImages}>
            <Text style={styles.addPhotoText}>+</Text>
          </TouchableOpacity>
        </ScrollView>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSubmit} disabled={saving}>
          {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Post</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scroll: { padding: 16, paddingBottom: 24 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginTop: 16, marginBottom: 6 },
  input: { backgroundColor: '#fff', padding: 12, borderRadius: 10, fontSize: 16, borderWidth: 1, borderColor: '#e0e0e0' },
  multiline: { minHeight: 120, textAlignVertical: 'top' },
  catRow: { flexDirection: 'row', gap: 8 },
  catBtn: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 16, backgroundColor: '#eee' },
  catBtnActive: { backgroundColor: '#FF8A65' },
  catBtnText: { fontSize: 14, color: '#666' },
  catBtnTextActive: { color: '#fff' },
  photoRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  photo: { width: 80, height: 80, borderRadius: 8, backgroundColor: '#eee' },
  addPhoto: { width: 80, height: 80, borderRadius: 8, borderWidth: 2, borderColor: '#FF8A65', borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  addPhotoText: { fontSize: 28, color: '#FF8A65' },
  bottomBar: { padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee' },
  saveBtn: { paddingVertical: 14, backgroundColor: '#FF8A65', borderRadius: 12, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontSize: 18, fontWeight: '600' },
});
