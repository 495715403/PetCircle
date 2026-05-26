import React, { useState } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert,
} from 'react-native';
import { api } from '../../api/client';

interface UserInfo {
  id: number;
  nickname: string;
  avatarUrl: string;
}

export default function AddFriendScreen({ navigation }: any) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<UserInfo[]>([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setSearching(true);
    setSearched(true);
    try {
      const list = await api.get<UserInfo[]>('/users/search', { q: query.trim() });
      setResults(list);
    } catch {}
    setSearching(false);
  };

  const handleAdd = (user: UserInfo) => {
    Alert.alert('Add Friend', `Send friend request to ${user.nickname}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Send',
        onPress: async () => {
          try {
            await api.post('/friendships/request', { toUserId: user.id });
            Alert.alert('Sent', 'Friend request sent!');
            navigation.goBack();
          } catch {
            Alert.alert('Error', 'Failed to send request.');
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by nickname..."
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
          <Text style={styles.searchBtnText}>Search</Text>
        </TouchableOpacity>
      </View>

      {searching ? (
        <ActivityIndicator style={{ marginTop: 24 }} size="large" color="#FF8A65" />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id.toString()}
          ListEmptyComponent={
            searched ? <Text style={styles.empty}>No users found</Text> : null
          }
          renderItem={({ item }) => (
            <View style={styles.row}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{item.nickname?.charAt(0) || '?'}</Text>
              </View>
              <Text style={styles.name}>{item.nickname}</Text>
              <TouchableOpacity style={styles.addBtn} onPress={() => handleAdd(item)}>
                <Text style={styles.addBtnText}>+ Add</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  searchBox: { flexDirection: 'row', padding: 12, gap: 8, backgroundColor: '#fff' },
  searchInput: { flex: 1, padding: 10, borderRadius: 10, backgroundColor: '#f0f0f0', fontSize: 16 },
  searchBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, backgroundColor: '#FF8A65', justifyContent: 'center' },
  searchBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  empty: { textAlign: 'center', color: '#999', fontSize: 14, marginTop: 24 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 14, backgroundColor: '#fff', marginTop: 1 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#4FC3F7', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  name: { flex: 1, fontSize: 16, color: '#333' },
  addBtn: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 8, backgroundColor: '#FF8A65' },
  addBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
});
