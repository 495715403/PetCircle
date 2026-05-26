import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import { api } from '../../api/client';

interface Friend {
  friendshipId: number;
  user: { id: number; nickname: string; avatarUrl: string };
}

export default function AddPartnerScreen({ route, navigation }: any) {
  const pet = route.params?.pet;
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const list = await api.get<Friend[]>('/friendships');
        setFriends(list);
      } catch {}
      setLoading(false);
    })();
  }, []);

  const handleAdd = (friend: Friend) => {
    Alert.alert(
      'Add Care Partner',
      `Add ${friend.user.nickname} as a care partner for "${pet.name}"?\n\nThey can add new content but cannot edit existing records.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Add',
          onPress: async () => {
            try {
              await api.post(`/pets/${pet.id}/collaborators`, {
                userId: friend.user.id,
                role: 'FAMILY',
              });
              Alert.alert('Done', `${friend.user.nickname} is now a care partner.`);
              navigation.goBack();
            } catch {
              Alert.alert('Error', 'Failed to add partner.');
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FF8A65" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.hint}>Select a friend to help care for "{pet.name}"</Text>
      <FlatList
        data={friends}
        keyExtractor={(item) => item.friendshipId.toString()}
        ListEmptyComponent={<Text style={styles.empty}>No friends yet</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.row} onPress={() => handleAdd(item)}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{item.user.nickname?.charAt(0) || '?'}</Text>
            </View>
            <Text style={styles.name}>{item.user.nickname}</Text>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hint: { padding: 16, fontSize: 14, color: '#666', textAlign: 'center' },
  empty: { textAlign: 'center', color: '#999', fontSize: 14, marginTop: 40 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 14, backgroundColor: '#fff', marginTop: 1 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#4FC3F7', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  name: { flex: 1, fontSize: 16, color: '#333' },
  arrow: { fontSize: 22, color: '#ccc' },
});
