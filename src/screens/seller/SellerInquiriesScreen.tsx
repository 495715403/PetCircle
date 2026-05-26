import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../../api/client';

interface Inquiry {
  id: number;
  pet_id: number;
  pet_name: string;
  from_user_name: string;
  message: string;
  contact: string;
  is_read: number;
  created_at: string;
}

export default function SellerInquiriesScreen() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const data = await api.get<Inquiry[]>('/seller/inquiries');
      setInquiries(data);
    } catch {}
    setLoading(false);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const markRead = async (id: number) => {
    try {
      await api.put(`/seller/inquiries/${id}/read`);
      load();
    } catch {}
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
        data={inquiries}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={<RefreshControl refreshing={false} onRefresh={load} />}
        ListEmptyComponent={
          <Text style={styles.empty}>No inquiries yet</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, !item.is_read && styles.cardUnread]}
            onPress={() => markRead(item.id)}
          >
            <View style={styles.header}>
              <Text style={styles.petName}>{item.pet_name}</Text>
              {!item.is_read && <View style={styles.badge} />}
            </View>
            <Text style={styles.from}>From: {item.from_user_name}</Text>
            <Text style={styles.message} numberOfLines={3}>{item.message}</Text>
            {item.contact ? (
              <Text style={styles.contact}>Contact: {item.contact}</Text>
            ) : null}
            <Text style={styles.time}>{item.created_at?.slice(0, 10)}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { textAlign: 'center', color: '#999', fontSize: 14, marginTop: 40 },
  card: { backgroundColor: '#fff', marginHorizontal: 12, marginTop: 8, padding: 14, borderRadius: 12 },
  cardUnread: { borderLeftWidth: 3, borderLeftColor: '#FF8A65' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  petName: { fontSize: 16, fontWeight: '600', color: '#333' },
  badge: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF8A65' },
  from: { fontSize: 13, color: '#999', marginTop: 4 },
  message: { fontSize: 14, color: '#555', lineHeight: 20, marginTop: 8 },
  contact: { fontSize: 13, color: '#FF8A65', marginTop: 4 },
  time: { fontSize: 11, color: '#ccc', marginTop: 6, textAlign: 'right' },
});
