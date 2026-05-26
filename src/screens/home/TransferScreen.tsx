import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import { api } from '../../api/client';

interface Friend {
  friendshipId: number;
  user: { id: number; nickname: string; avatarUrl: string };
}

export default function TransferScreen({ route, navigation }: any) {
  const pet = route.params?.pet;
  const [friends, setFriends] = useState<Friend[]>([]);
  const [query, setQuery] = useState('');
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

  const filtered = query.trim()
    ? friends.filter(f => f.user.nickname.toLowerCase().includes(query.toLowerCase()))
    : friends;

  const handleTransfer = (friend: Friend) => {
    Alert.alert(
      'Transfer Mode',
      `Choose how to transfer "${pet.name}" to ${friend.user.nickname}:`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Foster Care',
          onPress: async () => {
            try {
              await api.post(`/pets/${pet.id}/collaborators`, {
                userId: friend.user.id,
                role: 'FOSTER',
              });
              Alert.alert('Done', `${friend.user.nickname} is now fostering ${pet.name}. You remain the owner.`);
              navigation.popToTop();
            } catch {
              Alert.alert('Error', 'Failed to add foster parent.');
            }
          },
        },
        {
          text: 'Change Owner', style: 'destructive',
          onPress: async () => {
            Alert.alert(
              'Confirm Transfer',
              `This will permanently transfer ownership to ${friend.user.nickname}. Your profile will be archived. Continue?`,
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Transfer', style: 'destructive',
                  onPress: async () => {
                    try {
                      await api.post(`/pets/${pet.id}/transfer`, { toUserId: friend.user.id });
                      Alert.alert('Done', `${pet.name} has been transferred.`);
                      navigation.popToTop();
                    } catch {
                      Alert.alert('Error', 'Failed to transfer.');
                    }
                  },
                },
              ],
            );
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
      <Text style={styles.hint}>Select a friend to receive "{pet.name}"</Text>
      <TextInput
        style={styles.search}
        placeholder="Filter friends..."
        value={query}
        onChangeText={setQuery}
      />
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.friendshipId.toString()}
        ListEmptyComponent={<Text style={styles.empty}>No friends found</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.row} onPress={() => handleTransfer(item)}>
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
  search: { margin: 12, padding: 12, borderRadius: 10, backgroundColor: '#fff', fontSize: 16, borderWidth: 1, borderColor: '#e0e0e0' },
  empty: { textAlign: 'center', color: '#999', fontSize: 14, marginTop: 40 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 14, backgroundColor: '#fff', marginTop: 1 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#4FC3F7', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  name: { flex: 1, fontSize: 16, color: '#333' },
  arrow: { fontSize: 22, color: '#ccc' },
});
