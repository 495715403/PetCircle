import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, RefreshControl,
} from 'react-native';
import { api } from '../../api/client';

interface Friend {
  id: number;
  friendshipId: number;
  nickname: string;
  avatarUrl: string;
  createdAt: string;
}

export default function FriendsListScreen({ navigation }: any) {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const list = await api.get<Friend[]>('/friendships');
      setFriends(list);
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleRemove = (friend: Friend) => {
    Alert.alert('Remove Friend', `Remove ${friend.nickname}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', style: 'destructive',
        onPress: async () => {
          try {
            await api.del(`/friendships/${friend.friendshipId}`);
            load();
          } catch {}
        },
      },
    ]);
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
      <FlatList
        data={friends}
        keyExtractor={(item) => item.friendshipId.toString()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={<Text style={styles.empty}>No friends yet</Text>}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{item.nickname?.charAt(0) || '?'}</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.name}>{item.nickname}</Text>
              <Text style={styles.time}>Friend since {item.createdAt?.slice(0, 10)}</Text>
            </View>
            <TouchableOpacity style={styles.removeBtn} onPress={() => handleRemove(item)}>
              <Text style={styles.removeText}>Remove</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => navigation.navigate('AddFriend')}
        >
          <Text style={styles.actionBtnText}>+ Add Friend</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, styles.secondaryBtn]}
          onPress={() => navigation.navigate('FriendRequests')}
        >
          <Text style={styles.secondaryBtnText}>Requests</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { textAlign: 'center', color: '#999', fontSize: 14, marginTop: 40 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#fff', marginTop: 1 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#4FC3F7', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 20, fontWeight: '600' },
  info: { flex: 1, marginLeft: 12 },
  name: { fontSize: 16, fontWeight: '600', color: '#333' },
  time: { fontSize: 12, color: '#999', marginTop: 2 },
  removeBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#ff4444' },
  removeText: { color: '#ff4444', fontSize: 13 },
  actions: { flexDirection: 'row', padding: 16, gap: 12 },
  actionBtn: { flex: 1, paddingVertical: 14, backgroundColor: '#FF8A65', borderRadius: 12, alignItems: 'center' },
  actionBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  secondaryBtn: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#FF8A65' },
  secondaryBtnText: { color: '#FF8A65', fontSize: 16, fontWeight: '600' },
});
