import React, { useState } from 'react';
import {
  View, Text, ScrollView, Image, TouchableOpacity,
  StyleSheet, Alert, Modal, Dimensions,
} from 'react-native';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function PostDetailScreen({ route, navigation }: any) {
  const post = route.params?.post;
  const { user } = useAuth();
  const [previewImg, setPreviewImg] = useState<string | null>(null);
  const isAuthor = user?.id === post?.author?.id;

  const handleDelete = () => {
    Alert.alert('Delete Post', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await api.del(`/community/posts/${post.id}`);
            navigation.goBack();
          } catch {
            Alert.alert('Error', 'Failed to delete post.');
          }
        },
      },
    ]);
  };

  if (!post) return null;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Author header */}
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{post.author?.nickname?.charAt(0) || '?'}</Text>
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.authorName}>{post.author?.nickname}</Text>
            <Text style={styles.time}>{post.createdAt?.slice(0, 10)}</Text>
          </View>
          <Text style={styles.catBadge}>{post.category}</Text>
        </View>

        {/* Title */}
        {post.title ? <Text style={styles.title}>{post.title}</Text> : null}
        <Text style={styles.content}>{post.content}</Text>

        {/* Images */}
        {post.images && post.images.length > 0 && (
          <View style={styles.imageGrid}>
            {post.images.map((url: string, i: number) => (
              <TouchableOpacity key={i} onPress={() => setPreviewImg(url)}>
                <Image source={{ uri: url }} style={styles.img} />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Bottom actions */}
      <View style={styles.bottomBar}>
        {isAuthor ? (
          <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
            <Text style={styles.deleteText}>Delete Post</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <TouchableOpacity
              style={styles.reportBtn}
              onPress={() => {
                Alert.alert('Report Post', 'Report this post for inappropriate content?', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Report', style: 'destructive', onPress: async () => {
                    try {
                      await api.post(`/community/posts/${post.id}/report`);
                      Alert.alert('Reported', 'Thank you. We will review this post.');
                    } catch { Alert.alert('Error', 'Failed to report.'); }
                  }},
                ]);
              }}
            >
              <Text style={styles.reportText}>Report</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.reportBtn}
              onPress={() => {
                Alert.alert('Block User', `Block ${post.author?.nickname}? You won't see their posts anymore.`, [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Block', style: 'destructive', onPress: async () => {
                    try {
                      await api.post(`/users/${post.author.id}/block`);
                      Alert.alert('Blocked', `${post.author?.nickname} has been blocked.`);
                      navigation.goBack();
                    } catch { Alert.alert('Error', 'Failed to block.'); }
                  }},
                ]);
              }}
            >
              <Text style={styles.reportText}>Block</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Image preview modal */}
      <Modal visible={!!previewImg} transparent onRequestClose={() => setPreviewImg(null)}>
        <TouchableOpacity style={styles.modalBg} onPress={() => setPreviewImg(null)}>
          {previewImg && (
            <Image source={{ uri: previewImg }} style={styles.preview} resizeMode="contain" />
          )}
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const W = Dimensions.get('window').width;
const imgW = (W - 44) / 3;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scroll: { paddingBottom: 24 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#fff' },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#FF8A65', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 20, fontWeight: '600' },
  headerInfo: { flex: 1, marginLeft: 12 },
  authorName: { fontSize: 16, fontWeight: '600', color: '#333' },
  time: { fontSize: 12, color: '#999' },
  catBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, backgroundColor: '#fff3e0' },
  catBadgeText: { fontSize: 12, color: '#FF8A65' },
  title: { fontSize: 22, fontWeight: '600', color: '#333', padding: 16, paddingBottom: 4, backgroundColor: '#fff' },
  content: { fontSize: 15, color: '#555', lineHeight: 24, padding: 16, paddingTop: 12, backgroundColor: '#fff' },
  imageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, padding: 16, backgroundColor: '#fff' },
  img: { width: imgW, height: imgW, borderRadius: 8, backgroundColor: '#eee' },
  bottomBar: { padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee' },
  deleteBtn: { paddingVertical: 14, borderRadius: 12, borderWidth: 1, borderColor: '#e53935', alignItems: 'center' },
  deleteText: { color: '#e53935', fontSize: 16, fontWeight: '600' },
  reportBtn: { paddingVertical: 14, borderRadius: 12, borderWidth: 1, borderColor: '#ccc', alignItems: 'center' },
  reportText: { color: '#666', fontSize: 16 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.95)', alignItems: 'center', justifyContent: 'center' },
  preview: { width: W - 20, height: W - 20 },
});
