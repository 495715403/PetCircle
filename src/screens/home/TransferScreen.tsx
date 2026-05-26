import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert } from 'react-native';
import { api } from '../../api/client';
import FriendPicker, { FriendItem } from '../../components/FriendPicker';

export default function TransferScreen({ route, navigation }: any) {
  const pet = route.params?.pet;
  const [query, setQuery] = useState('');

  const handleSelect = (friend: FriendItem) => {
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

  return (
    <View style={styles.container}>
      <Text style={styles.hint}>Select a friend to receive "{pet.name}"</Text>
      <TextInput
        style={styles.search}
        placeholder="Filter friends..."
        value={query}
        onChangeText={setQuery}
      />
      <FriendPicker
        onSelect={handleSelect}
        emptyText="No friends found"
        filterQuery={query}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  hint: { padding: 16, fontSize: 14, color: '#666', textAlign: 'center' },
  search: { margin: 12, padding: 12, borderRadius: 10, backgroundColor: '#fff', fontSize: 16, borderWidth: 1, borderColor: '#e0e0e0' },
});
