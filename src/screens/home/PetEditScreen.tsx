import React, { useState } from 'react';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity,
  Image, StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { api } from '../../api/client';
import { Pet } from '../../models/types';
import DatePicker from '../../components/DatePicker';

const SPECIES_OPTIONS = ['Dog', 'Cat', 'Rabbit', 'Hamster', 'Bird', 'Fish', 'Other'];
const GENDER_OPTIONS = ['MALE', 'FEMALE'] as const;

export default function PetEditScreen({ route, navigation }: any) {
  const existing: Pet | undefined = route.params?.pet;
  const isEdit = !!existing;

  const [name, setName] = useState(existing?.name || '');
  const [species, setSpecies] = useState(
    existing?.species && !SPECIES_OPTIONS.includes(existing.species) ? 'Other' : (existing?.species || 'Dog')
  );
  const [customSpecies, setCustomSpecies] = useState(
    existing?.species && !SPECIES_OPTIONS.includes(existing.species) ? existing.species : ''
  );
  const [breed, setBreed] = useState(existing?.breed || '');
  const [gender, setGender] = useState(existing?.gender || '');
  const [birthday, setBirthday] = useState(existing?.birthday || '');
  const [appearance, setAppearance] = useState(existing?.appearance || '');
  const [habits, setHabits] = useState(existing?.habits || '');
  const [hobbies, setHobbies] = useState(existing?.hobbies || '');
  const [avatarUrl, setAvatarUrl] = useState(existing?.avatar_url || '');
  const [images, setImages] = useState<string[]>(existing?.images || []);
  const [saving, setSaving] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const pickImage = async (setter: (uri: string) => void) => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Allow access to photos in Settings.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setter(result.assets[0].uri);
    }
  };

  const addImages = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsMultipleSelection: true,
    });
    if (!result.canceled && result.assets.length > 0) {
      const uris = result.assets.map(a => a.uri);
      setImages(prev => [...prev, ...uris]);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Validation', 'Pet name is required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        species: species === 'Other' ? customSpecies.trim() || 'Other' : species,
        breed: breed.trim(),
        gender: gender || undefined,
        birthday: birthday || undefined,
        appearance: appearance.trim() || undefined,
        habits: habits.trim() || undefined,
        hobbies: hobbies.trim() || undefined,
        avatarUrl: avatarUrl || undefined,
        images: images.length > 0 ? images : undefined,
      };
      if (isEdit) {
        await api.put(`/pets/${existing.id}`, payload);
      } else {
        await api.post('/pets', payload);
      }
      navigation.goBack();
    } catch {
      Alert.alert('Error', 'Failed to save pet.');
    }
    setSaving(false);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Avatar */}
        <TouchableOpacity style={styles.avatarWrap} onPress={() => pickImage(setAvatarUrl)}>
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Text style={styles.avatarEmoji}>🐾</Text>
            </View>
          )}
          <Text style={styles.avatarHint}>Tap to set avatar</Text>
        </TouchableOpacity>

        {/* Name */}
        <Text style={styles.label}>Name *</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Pet name" />

        {/* Species */}
        <Text style={styles.label}>Species</Text>
        <View style={styles.chipRow}>
          {SPECIES_OPTIONS.map(s => (
            <TouchableOpacity
              key={s}
              style={[styles.chip, species === s && styles.chipActive]}
              onPress={() => setSpecies(s)}
            >
              <Text style={[styles.chipText, species === s && styles.chipTextActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {species === 'Other' && (
          <TextInput
            style={[styles.input, { marginTop: 8 }]}
            value={customSpecies}
            onChangeText={setCustomSpecies}
            placeholder="Enter species name..."
          />
        )}

        {/* Breed */}
        <Text style={styles.label}>Breed</Text>
        <TextInput style={styles.input} value={breed} onChangeText={setBreed} placeholder="e.g. Golden Retriever" />

        {/* Gender */}
        <Text style={styles.label}>Gender</Text>
        <View style={styles.chipRow}>
          {GENDER_OPTIONS.map(g => (
            <TouchableOpacity
              key={g}
              style={[styles.chip, gender === g && styles.chipActive]}
              onPress={() => setGender(gender === g ? '' : g)}
            >
              <Text style={[styles.chipText, gender === g && styles.chipTextActive]}>
                {g === 'MALE' ? '♂ Male' : '♀ Female'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Birthday */}
        <Text style={styles.label}>Birthday</Text>
        <TouchableOpacity
          style={[styles.input, styles.dateInput]}
          onPress={() => setShowDatePicker(true)}
        >
          <Text style={[birthday ? styles.dateText : styles.datePlaceholder]}>
            {birthday || 'YYYY-MM-DD'}
          </Text>
        </TouchableOpacity>
        <DatePicker
          visible={showDatePicker}
          value={birthday || `${new Date().getFullYear()}-01-01`}
          onConfirm={(d) => { setBirthday(d); setShowDatePicker(false); }}
          onCancel={() => setShowDatePicker(false)}
        />

        {/* Appearance */}
        <Text style={styles.label}>Appearance</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={appearance}
          onChangeText={setAppearance}
          placeholder="Color, size, distinctive features..."
          multiline
        />

        {/* Habits */}
        <Text style={styles.label}>Habits</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={habits}
          onChangeText={setHabits}
          placeholder="Daily routines, behavior patterns..."
          multiline
        />

        {/* Hobbies */}
        <Text style={styles.label}>Hobbies</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={hobbies}
          onChangeText={setHobbies}
          placeholder="Favorite toys, activities..."
          multiline
        />

        {/* Additional images */}
        <Text style={styles.label}>Photos</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoRow}>
          {images.map((uri, i) => (
            <Image key={i} source={{ uri }} style={styles.photo} />
          ))}
          <TouchableOpacity style={styles.addPhotoBtn} onPress={addImages}>
            <Text style={styles.addPhotoText}>+</Text>
          </TouchableOpacity>
        </ScrollView>
      </ScrollView>

      {/* Save button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveBtnText}>{isEdit ? 'Save Changes' : 'Create Pet'}</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scroll: { padding: 16, paddingBottom: 24 },
  avatarWrap: { alignItems: 'center', marginBottom: 20 },
  avatar: { width: 96, height: 96, borderRadius: 48, backgroundColor: '#eee' },
  avatarPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  avatarEmoji: { fontSize: 40 },
  avatarHint: { fontSize: 13, color: '#FF8A65', marginTop: 8 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginTop: 16, marginBottom: 6 },
  input: { backgroundColor: '#fff', padding: 12, borderRadius: 10, fontSize: 16, borderWidth: 1, borderColor: '#e0e0e0' },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, backgroundColor: '#eee' },
  chipActive: { backgroundColor: '#FF8A65' },
  chipText: { fontSize: 14, color: '#666' },
  chipTextActive: { color: '#fff' },
  dateInput: { justifyContent: 'center' },
  dateText: { fontSize: 16, color: '#333' },
  datePlaceholder: { fontSize: 16, color: '#ccc' },
  photoRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  photo: { width: 80, height: 80, borderRadius: 8, backgroundColor: '#eee' },
  addPhotoBtn: { width: 80, height: 80, borderRadius: 8, borderWidth: 2, borderColor: '#FF8A65', borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  addPhotoText: { fontSize: 28, color: '#FF8A65' },
  bottomBar: { padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee' },
  saveBtn: { paddingVertical: 14, backgroundColor: '#FF8A65', borderRadius: 12, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontSize: 18, fontWeight: '600' },
});
