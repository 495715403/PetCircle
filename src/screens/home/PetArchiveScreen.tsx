import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, Image, StyleSheet, ActivityIndicator,
} from 'react-native';
import { api } from '../../api/client';

interface ArchivedPet {
  id: number;
  original_owner_id: number;
  pet_name: string;
  species: string;
  breed: string;
  avatar_url: string;
  archived_at: string;
}

export default function PetArchiveScreen() {
  const [pets, setPets] = useState<ArchivedPet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await api.get<ArchivedPet[]>('/pet-archive');
        setPets(data);
      } catch {}
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FF8A65" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={pets}
        keyExtractor={(item) => item.id.toString()}
        ListEmptyComponent={
          <Text style={styles.empty}>No archived pets</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            {item.avatar_url ? (
              <Image source={{ uri: item.avatar_url }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <Text style={{ fontSize: 20 }}>🐾</Text>
              </View>
            )}
            <View style={styles.info}>
              <Text style={styles.name}>{item.pet_name}</Text>
              <Text style={styles.breed}>
                {[item.species, item.breed].filter(Boolean).join(' · ')}
              </Text>
              <Text style={styles.date}>Archived: {item.archived_at?.slice(0, 10)}</Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { textAlign: 'center', color: '#999', fontSize: 14, marginTop: 40 },
  card: { flexDirection: 'row', alignItems: 'center', padding: 14, backgroundColor: '#fff', marginTop: 8, marginHorizontal: 12, borderRadius: 12 },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#eee' },
  avatarPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, marginLeft: 12 },
  name: { fontSize: 16, fontWeight: '600', color: '#333' },
  breed: { fontSize: 13, color: '#999', marginTop: 2 },
  date: { fontSize: 11, color: '#ccc', marginTop: 4 },
});
