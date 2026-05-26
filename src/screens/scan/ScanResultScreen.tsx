import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { api } from '../../api/client';

export default function ScanResultScreen({ route, navigation }: any) {
  const { type, data } = route.params || {};

  if (!data) {
    return (
      <View style={styles.centered}>
        <Text style={{ color: '#999' }}>No scan result</Text>
      </View>
    );
  }

  const handleAddFriend = async () => {
    if (data.user?.id) {
      try {
        await api.post('/friendships/request', { toUserId: data.user.id });
        Alert.alert('Sent', 'Friend request sent!');
        navigation.goBack();
      } catch {
        Alert.alert('Error', 'Failed to send request.');
      }
    }
  };

  const handleViewPet = () => {
    if (data.pet?.id) {
      navigation.navigate('Home', { screen: 'PetDetail', params: { petId: data.pet.id } });
    }
  };

  // User QR result
  if (type === 'user' && data.user) {
    const u = data.user;
    return (
      <View style={styles.container}>
        <View style={styles.card}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{u.nickname?.charAt(0) || '?'}</Text>
          </View>
          <Text style={styles.title}>{u.nickname}</Text>
          <Text style={styles.sub}>User QR Code</Text>
        </View>
        <TouchableOpacity style={styles.actionBtn} onPress={handleAddFriend}>
          <Text style={styles.actionText}>+ Add Friend</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Pet QR result
  if (type === 'pet' && data.pet) {
    const p = data.pet;
    return (
      <View style={styles.container}>
        <View style={styles.card}>
          {p.avatar_url ? (
            <Image source={{ uri: p.avatar_url }} style={styles.petAvatar} />
          ) : (
            <View style={[styles.petAvatar, styles.petAvatarPlaceholder]}>
              <Text style={{ fontSize: 40 }}>🐾</Text>
            </View>
          )}
          <Text style={styles.title}>{p.name}</Text>
          <Text style={styles.sub}>
            {[p.species, p.breed].filter(Boolean).join(' · ')}
          </Text>
          {data.scanCount !== undefined && (
            <Text style={styles.scans}>Scanned {data.scanCount || 0} times</Text>
          )}
        </View>
        <TouchableOpacity style={styles.actionBtn} onPress={handleViewPet}>
          <Text style={styles.actionText}>View Pet Details</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.centered}>
      <Text style={{ color: '#999' }}>Unknown QR code type</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 24 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f5f5' },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 32, alignItems: 'center',
    marginTop: 40,
  },
  avatar: { width: 88, height: 88, borderRadius: 44, backgroundColor: '#FF8A65', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  avatarText: { color: '#fff', fontSize: 36, fontWeight: '600' },
  petAvatar: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#eee', marginBottom: 16 },
  petAvatarPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '600', color: '#333' },
  sub: { fontSize: 15, color: '#999', marginTop: 6 },
  scans: { fontSize: 12, color: '#ccc', marginTop: 12 },
  actionBtn: {
    marginTop: 24, paddingVertical: 16, backgroundColor: '#FF8A65',
    borderRadius: 12, alignItems: 'center',
  },
  actionText: { color: '#fff', fontSize: 18, fontWeight: '600' },
});
