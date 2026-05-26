import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, Image, StyleSheet, ActivityIndicator,
} from 'react-native';
import { api } from '../../api/client';

interface Moment {
  id: number;
  petId: number;
  petName: string;
  petAvatar: string;
  content: string;
  images: string[];
  mood?: string;
  diaryDate: string;
  createdAt: string;
  owner: { nickname: string; avatarUrl: string };
}

export default function MomentsScreen() {
  const [moments, setMoments] = useState<Moment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await api.get<Moment[]>('/community/moments');
        setMoments(data);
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
        data={moments}
        keyExtractor={(item) => item.id.toString()}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📸</Text>
            <Text style={styles.emptyTitle}>No Moments Yet</Text>
            <Text style={styles.emptyHint}>Add friends to see their pet diaries here</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{item.owner?.nickname?.charAt(0) || '?'}</Text>
              </View>
              <View style={styles.headerInfo}>
                <Text style={styles.ownerName}>{item.owner?.nickname}</Text>
                <Text style={styles.date}>
                  {item.diaryDate} {item.mood || ''}
                </Text>
              </View>
              <Text style={styles.petName}>{item.petName}</Text>
            </View>

            {/* Content */}
            <Text style={styles.content}>{item.content}</Text>

            {/* Images */}
            {item.images && item.images.length > 0 && (
              <View style={styles.imageRow}>
                {item.images.slice(0, 6).map((url, i) => (
                  <Image key={i} source={{ uri: url }} style={styles.img} />
                ))}
              </View>
            )}
          </View>
        )}
      />
    </View>
  );
}

import { Dimensions } from 'react-native';

const imgSize = (Dimensions.get('window').width - 52) / 3;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 56, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
  emptyHint: { fontSize: 14, color: '#999', marginTop: 6 },
  card: { backgroundColor: '#fff', marginHorizontal: 12, marginTop: 10, padding: 14, borderRadius: 12 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#4FC3F7', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  headerInfo: { flex: 1, marginLeft: 10 },
  ownerName: { fontSize: 15, fontWeight: '600', color: '#333' },
  date: { fontSize: 12, color: '#999' },
  petName: { fontSize: 13, color: '#FF8A65', fontWeight: '600' },
  content: { fontSize: 14, color: '#555', lineHeight: 20, marginBottom: 8 },
  imageRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  img: { width: imgSize, height: imgSize, borderRadius: 8, backgroundColor: '#eee' },
});
