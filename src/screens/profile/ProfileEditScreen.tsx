import React, { useState } from 'react';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity,
  Image, StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';

export default function ProfileEditScreen({ navigation }: any) {
  const { user, login } = useAuth();

  const [nickname, setNickname] = useState(user?.nickname || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [gender, setGender] = useState(user?.gender || '');
  const [address, setAddress] = useState(user?.address || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [addressVis, setAddressVis] = useState(user?.addressVisibility || 'FRIENDS_ONLY');
  const [phoneVis, setPhoneVis] = useState(user?.phoneVisibility || 'PUBLIC');
  const [saving, setSaving] = useState(false);

  const pickAvatar = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setAvatarUrl(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await api.put<any>('/users/me', {
        nickname: nickname.trim(),
        avatarUrl: avatarUrl || undefined,
        gender: gender || undefined,
        address: address.trim() || undefined,
        phone: phone.trim() || undefined,
        addressVisibility: addressVis,
        phoneVisibility: phoneVis,
      });
      // Refresh auth context
      await login({ token: '', user: updated, isNewUser: false });
      navigation.goBack();
    } catch {
      Alert.alert('Error', 'Failed to save profile.');
    }
    setSaving(false);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Avatar */}
        <TouchableOpacity style={styles.avatarWrap} onPress={pickAvatar}>
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Text style={styles.avatarEmoji}>🐾</Text>
            </View>
          )}
          <Text style={styles.avatarHint}>Tap to change</Text>
        </TouchableOpacity>

        <Text style={styles.label}>Nickname</Text>
        <TextInput style={styles.input} value={nickname} onChangeText={setNickname} />

        <Text style={styles.label}>Gender</Text>
        <View style={styles.chipRow}>
          {['MALE', 'FEMALE'].map(g => (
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

        <Text style={styles.label}>Address</Text>
        <TextInput style={styles.input} value={address} onChangeText={setAddress} placeholder="Optional" />
        <View style={styles.chipRow}>
          {[{ key: 'FRIENDS_ONLY', label: 'Friends Only' }, { key: 'PUBLIC', label: 'Public' }, { key: 'PRIVATE', label: 'Private' }].map(v => (
            <TouchableOpacity
              key={v.key}
              style={[styles.chip, addressVis === v.key && styles.chipActive]}
              onPress={() => setAddressVis(v.key)}
            >
              <Text style={[styles.chipText, addressVis === v.key && styles.chipTextActive]}>{v.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Phone</Text>
        <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="Optional" keyboardType="phone-pad" />
        <View style={styles.chipRow}>
          {[{ key: 'PUBLIC', label: 'Public' }, { key: 'FRIENDS_ONLY', label: 'Friends Only' }, { key: 'PRIVATE', label: 'Private' }].map(v => (
            <TouchableOpacity
              key={v.key}
              style={[styles.chip, phoneVis === v.key && styles.chipActive]}
              onPress={() => setPhoneVis(v.key)}
            >
              <Text style={[styles.chipText, phoneVis === v.key && styles.chipTextActive]}>{v.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.phoneHint}>Making your phone public helps others reach you if your pet gets lost. You can also hide it when not needed.</Text>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
          {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Save</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scroll: { padding: 16, paddingBottom: 24 },
  avatarWrap: { alignItems: 'center', marginBottom: 20 },
  avatar: { width: 88, height: 88, borderRadius: 44, backgroundColor: '#eee' },
  avatarPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  avatarEmoji: { fontSize: 36 },
  avatarHint: { fontSize: 13, color: '#FF8A65', marginTop: 8 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginTop: 16, marginBottom: 6 },
  input: { backgroundColor: '#fff', padding: 12, borderRadius: 10, fontSize: 16, borderWidth: 1, borderColor: '#e0e0e0' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, backgroundColor: '#eee' },
  chipActive: { backgroundColor: '#FF8A65' },
  chipText: { fontSize: 13, color: '#666' },
  chipTextActive: { color: '#fff' },
  phoneHint: { fontSize: 12, color: '#999', marginTop: 6, lineHeight: 18 },
  bottomBar: { padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee' },
  saveBtn: { paddingVertical: 14, backgroundColor: '#FF8A65', borderRadius: 12, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontSize: 18, fontWeight: '600' },
});
