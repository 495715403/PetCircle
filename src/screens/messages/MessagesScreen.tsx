import React, { useState, useCallback, useEffect } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../../api/client';
import { useNotif } from '../../context/NotificationContext';

interface Notification {
  id: number;
  type: string;
  title: string;
  content: string;
  isRead: boolean;
  refId: number;
  createdAt: string;
}

const TYPE_ICONS: Record<string, string> = {
  FRIEND_REQUEST: '👋',
  FRIEND_ACCEPTED: '🤝',
  FRIEND_REJECTED: '💔',
  INQUIRY_REPLY: '💬',
  DIARY_UPDATE: '📝',
  TRANSFER_RECEIVED: '🎁',
};

export default function MessagesScreen({ navigation }: any) {
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const { unreadCount, refresh: refreshCount } = useNotif();

  // Set tab badge
  useEffect(() => {
    navigation.setOptions({
      tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
      tabBarBadgeStyle: { backgroundColor: '#FF8A65', fontSize: 12 },
    });
  }, [unreadCount, navigation]);

  const load = useCallback(async () => {
    try {
      const data = await api.get<{ list: Notification[] }>('/notifications');
      setNotifs(data.list || data as any);
    } catch {}
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const markAll = async () => {
    try {
      await api.put('/notifications/read-all');
      load();
      refreshCount();
    } catch {}
  };

  const pressItem = (item: Notification) => {
    // Mark as read
    if (!item.isRead) {
      api.put(`/notifications/${item.id}/read`).then(() => refreshCount()).catch(() => {});
      load();
    }
    // Navigate based on type
    if (item.type === 'FRIEND_REQUEST') {
      navigation.navigate('FriendRequests');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerBar}>
        <Text style={styles.header}>Messages</Text>
        <TouchableOpacity onPress={markAll}>
          <Text style={styles.markAll}>Mark All Read</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={notifs}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>✉️</Text>
            <Text style={styles.emptyText}>No Messages</Text>
            <Text style={styles.emptyHint}>Notifications from friends and pets will appear here</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.row, !item.isRead && styles.rowUnread]}
            onPress={() => pressItem(item)}
          >
            <Text style={styles.typeIcon}>{TYPE_ICONS[item.type] || '🔔'}</Text>
            <View style={styles.rowContent}>
              <Text style={[styles.rowTitle, !item.isRead && styles.rowTitleBold]}>
                {item.title}
              </Text>
              <Text style={styles.rowBody} numberOfLines={2}>{item.content}</Text>
              <Text style={styles.rowTime}>{item.createdAt?.slice(0, 10)}</Text>
            </View>
            {!item.isRead && <View style={styles.badge} />}
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  headerBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingTop: 60, backgroundColor: '#fff' },
  header: { fontSize: 24, fontWeight: 'bold' },
  markAll: { fontSize: 14, color: '#FF8A65' },
  empty: { alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 20, color: '#333' },
  emptyHint: { fontSize: 14, color: '#999', marginTop: 8 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#fff', marginTop: 1 },
  rowUnread: { backgroundColor: '#fff8f5' },
  typeIcon: { fontSize: 28, marginRight: 12 },
  rowContent: { flex: 1 },
  rowTitle: { fontSize: 15, color: '#333' },
  rowTitleBold: { fontWeight: '600' },
  rowBody: { fontSize: 13, color: '#999', marginTop: 2 },
  rowTime: { fontSize: 11, color: '#ccc', marginTop: 4 },
  badge: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF8A65' },
});
