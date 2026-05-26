import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Pet } from '../models/types';

export default function PetCard({ pet, onPress, onLongPress }: {
  pet: Pet;
  onPress?: () => void;
  onLongPress?: () => void;
}) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} onLongPress={onLongPress}>
      {pet.avatar_url ? (
        <Image source={{ uri: pet.avatar_url }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatar, styles.placeholder]}>
          <Text style={{ fontSize: 24 }}>🐾</Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.name}>{pet.name}</Text>
        <Text style={styles.breed}>
          {[pet.species, pet.breed].filter(Boolean).join(' · ')}
        </Text>
      </View>
      {onLongPress && (
        <TouchableOpacity style={styles.moreBtn} onPress={onLongPress} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={styles.moreIcon}>⋯</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#fff', marginHorizontal: 16, marginTop: 12, borderRadius: 12, elevation: 2 },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#eee' },
  placeholder: { alignItems: 'center' as const, justifyContent: 'center' as const },
  info: { flex: 1, marginLeft: 12 },
  name: { fontSize: 18, fontWeight: '600', color: '#333' },
  breed: { fontSize: 13, color: '#999', marginTop: 2 },
  arrow: { fontSize: 24, color: '#ccc' },
  moreBtn: { paddingLeft: 8, paddingVertical: 4 },
  moreIcon: { fontSize: 20, color: '#999' },
});
