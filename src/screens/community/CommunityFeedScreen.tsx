import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Image, StyleSheet, RefreshControl, Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { api } from '../../api/client';

interface Post {
  id: number;
  title: string;
  content: string;
  images: string[];
  category: string;
  createdAt: string;
  author: { id: number; nickname: string; avatarUrl: string };
}

const CATEGORIES = ['All', 'EXPERIENCE', 'RECOMMENDATION', 'RESCUE'];

export default function CommunityFeedScreen() {
  const navigation = useNavigation<any>();
  const [posts, setPosts] = useState<Post[]>([]);
  const [category, setCategory] = useState('All');
  const [refreshing, setRefreshing] = useState(false);

  const loadPosts = useCallback(async () => {
    try {
      const cat = category === 'All' ? '' : category;
      const data = await api.get<{ list: Post[] }>('/community/posts', { category: cat, size: '50' });
      setPosts(data.list || []);
    } catch {}
  }, [category]);

  useEffect(() => { loadPosts(); }, [loadPosts]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPosts();
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      {/* Category filter */}
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={CATEGORIES}
        keyExtractor={(item) => item}
        style={styles.catList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.catChip, category === item && styles.catActive]}
            onPress={() => setCategory(item)}
          >
            <Text style={[styles.catText, category === item && styles.catTextActive]}>
              {item === 'All' ? 'All' : item}
            </Text>
          </TouchableOpacity>
        )}
      />

      <FlatList
        data={posts}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <Text style={styles.empty}>No posts yet. Be the first!</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('PostDetail', { post: item })}
            activeOpacity={0.7}
          >
            <View style={styles.cardHeader}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {item.author?.nickname?.charAt(0) || '?'}
                </Text>
              </View>
              <View style={styles.authorInfo}>
                <Text style={styles.authorName}>{item.author?.nickname}</Text>
                <Text style={styles.time}>{item.createdAt?.slice(0, 10)}</Text>
              </View>
              <View style={styles.catBadge}>
                <Text style={styles.catBadgeText}>{item.category}</Text>
              </View>
            </View>

            {item.title ? <Text style={styles.postTitle}>{item.title}</Text> : null}
            <Text style={styles.postContent} numberOfLines={5}>{item.content}</Text>

            {item.images && item.images.length > 0 && (
              <View style={styles.imageRow}>
                {item.images.slice(0, 3).map((url, i) => (
                  <Image key={i} source={{ uri: url }} style={styles.postImg} />
                ))}
                {item.images.length > 3 && (
                  <View style={styles.moreImg}>
                    <Text style={styles.moreImgText}>+{item.images.length - 3}</Text>
                  </View>
                )}
              </View>
            )}
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('PostCreate')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const imgW = (Dimensions.get('window').width - 52) / 3;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  catList: { maxHeight: 44, paddingVertical: 8, paddingHorizontal: 16, backgroundColor: '#fff' },
  catChip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 14, backgroundColor: '#eee', marginRight: 8 },
  catActive: { backgroundColor: '#FF8A65' },
  catText: { fontSize: 13, color: '#666' },
  catTextActive: { color: '#fff' },
  empty: { textAlign: 'center', color: '#999', fontSize: 14, marginTop: 40 },
  card: { backgroundColor: '#fff', marginVertical: 6, marginHorizontal: 12, padding: 14, borderRadius: 12 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#FF8A65', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  authorInfo: { flex: 1, marginLeft: 10 },
  authorName: { fontSize: 15, fontWeight: '600', color: '#333' },
  time: { fontSize: 12, color: '#999' },
  catBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, backgroundColor: '#fff3e0' },
  catBadgeText: { fontSize: 11, color: '#FF8A65' },
  postTitle: { fontSize: 17, fontWeight: '600', color: '#333', marginBottom: 6 },
  postContent: { fontSize: 14, color: '#555', lineHeight: 20 },
  imageRow: { flexDirection: 'row', marginTop: 10, gap: 6 },
  postImg: { width: imgW, height: 100, borderRadius: 8 },
  moreImg: {
    width: imgW, height: 100, borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.5)', position: 'absolute', right: 0,
    alignItems: 'center', justifyContent: 'center',
  },
  moreImgText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  fab: { position: 'absolute', right: 20, bottom: 20, width: 52, height: 52, borderRadius: 26, backgroundColor: '#FF8A65', alignItems: 'center', justifyContent: 'center', elevation: 4 },
  fabText: { fontSize: 26, color: '#fff' },
});
