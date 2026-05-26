import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator,
} from 'react-native';
import { api } from '../api/client';

export interface FriendItem {
  friendshipId: number;
  user: { id: number; nickname: string; avatarUrl: string };
}

interface Props {
  onSelect: (friend: FriendItem) => void;
  emptyText?: string;
  filterQuery?: string;
}

export default function FriendPicker({ onSelect, emptyText = 'No friends yet', filterQuery = '' }: Props) {
  const [friends, setFriends] = useState<FriendItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const list = await api.get<FriendItem[]>('/friendships');
        setFriends(list);
      } catch {}
      setLoading(false);
    })();
  }, []);

  const filtered = filterQuery.trim()
    ? friends.filter(f => f.user.nickname.toLowerCase().includes(filterQuery.toLowerCase()))
    : friends;

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FF8A65" />
      </View>
    );
  }

  return (
    <FlatList
      data={filtered}
      keyExtractor={(item) => item.friendshipId.toString()}
      ListEmptyComponent={<Text style={styles.empty}>{emptyText}</Text>}
      renderItem={({ item }) => (
        <TouchableOpacity style={styles.row} onPress={() => onSelect(item)}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{item.user.nickname?.charAt(0) || '?'}</Text>
          </View>
          <Text style={styles.name}>{item.user.nickname}</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { textAlign: 'center', color: '#999', fontSize: 14, marginTop: 40 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 14, backgroundColor: '#fff', marginTop: 1 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#4FC3F7', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  name: { flex: 1, fontSize: 16, color: '#333' },
  arrow: { fontSize: 22, color: '#ccc' },
});
