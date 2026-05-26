import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert,
} from 'react-native';
import { api } from '../../api/client';

interface FriendRequest {
  id: number;
  userId: number;
  nickname: string;
  avatarUrl: string;
  createdAt: string;
  type: 'received' | 'sent';
}

export default function FriendRequestsScreen() {
  const [received, setReceived] = useState<FriendRequest[]>([]);
  const [sent, setSent] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [r, s] = await Promise.all([
        api.get<FriendRequest[]>('/friendships/received'),
        api.get<FriendRequest[]>('/friendships/sent'),
      ]);
      setReceived(r);
      setSent(s);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleAccept = async (id: number) => {
    try {
      await api.put(`/friendships/${id}/accept`);
      load();
    } catch {}
  };

  const handleReject = async (id: number) => {
    Alert.alert('Reject', 'Reject this friend request?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reject', style: 'destructive',
        onPress: async () => {
          try { await api.put(`/friendships/${id}/reject`); load(); } catch {}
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
      {/* Received */}
      {received.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Received ({received.length})</Text>
          {received.map((r) => (
            <View key={r.id} style={styles.row}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{r.nickname?.charAt(0) || '?'}</Text>
              </View>
              <Text style={styles.name}>{r.nickname}</Text>
              <View style={styles.btnRow}>
                <TouchableOpacity style={styles.acceptBtn} onPress={() => handleAccept(r.id)}>
                  <Text style={styles.acceptText}>Accept</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.rejectBtn} onPress={() => handleReject(r.id)}>
                  <Text style={styles.rejectText}>Reject</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Sent */}
      {sent.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sent ({sent.length})</Text>
          {sent.map((r) => (
            <View key={r.id} style={styles.row}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{r.nickname?.charAt(0) || '?'}</Text>
              </View>
              <Text style={styles.name}>{r.nickname}</Text>
              <Text style={styles.pending}>Pending</Text>
            </View>
          ))}
        </View>
      )}

      {received.length === 0 && sent.length === 0 && (
        <Text style={styles.empty}>No friend requests</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { textAlign: 'center', color: '#999', fontSize: 14, marginTop: 40 },
  section: { marginTop: 12 },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: '#333', paddingHorizontal: 16, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 14, backgroundColor: '#fff', marginTop: 1 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FF8A65', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  name: { flex: 1, fontSize: 15, color: '#333' },
  btnRow: { flexDirection: 'row', gap: 8 },
  acceptBtn: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 8, backgroundColor: '#FF8A65' },
  acceptText: { color: '#fff', fontSize: 13 },
  rejectBtn: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 8, borderWidth: 1, borderColor: '#ccc' },
  rejectText: { color: '#999', fontSize: 13 },
  pending: { fontSize: 13, color: '#999' },
});
